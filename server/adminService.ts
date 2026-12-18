import crypto from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import { PUNTO_BRAND } from '../src/config/punto.ts';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const MAX_MEMORY_VISITS = 500;
const SCRYPT_KEYLEN = 64;

// Signing secret kept only in memory when env var is absent (never hardcoded or logged).
let fallbackSessionSecret: string | null = null;
function getSessionSecret(): string {
  const envSecret = readEnv('ADMIN_SESSION_SECRET');
  if (envSecret && envSecret.length >= 16) {
    return envSecret;
  }
  if (!fallbackSessionSecret) {
    fallbackSessionSecret = crypto.randomBytes(32).toString('hex');
  }
  return fallbackSessionSecret;
}

function readEnv(name: string): string | undefined {
  const netlifyEnv = (
    globalThis as { Netlify?: { env?: { get?: (key: string) => string | undefined } } }
  ).Netlify?.env;
  const raw = netlifyEnv?.get?.(name) ?? process.env[name];
  if (typeof raw !== 'string') {
    return undefined;
  }
  const trimmed = raw.trim().replace(/^["']|["']$/g, '').trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

// =============================================================================
// Password & Email Hashing (salted scrypt + constant-time comparison)
// =============================================================================

function hashValue(value: string, existingSalt?: string): { salt: string; hash: string } {
  const salt = existingSalt ?? crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(value, salt, SCRYPT_KEYLEN).toString('hex');
  return { salt, hash: derived };
}

function verifyHashedValue(value: string, salt: string, expectedHashHex: string): boolean {
  if (!value || !salt || !expectedHashHex) {
    return false;
  }
  try {
    const derived = crypto.scryptSync(value, salt, SCRYPT_KEYLEN);
    const expected = Buffer.from(expectedHashHex, 'hex');
    if (derived.length !== expected.length) {
      return false;
    }
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function safeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

// =============================================================================
// Rate Limiting (separate buckets for auth vs visits)
// =============================================================================

const authRateBuckets = new Map<string, { count: number; resetAt: number }>();
const visitRateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(
  bucket: Map<string, { count: number; resetAt: number }>,
  key: string,
  maxAttempts: number,
  windowMs: number,
): boolean {
  const now = Date.now();
  const entry = bucket.get(key);
  if (!entry || now > entry.resetAt) {
    bucket.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  if (entry.count >= maxAttempts) {
    return true;
  }
  entry.count += 1;
  return false;
}

// =============================================================================
// Session Tokens (HMAC-SHA256 signed Bearer token + server revocation set)
// =============================================================================

const revokedTokenIds = new Set<string>();

function createSessionToken(role: 'admin'): string {
  const payloadObj = {
    jti: crypto.randomBytes(16).toString('hex'),
    role,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const payload = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function extractBearerToken(authorizationHeader: string | null): string {
  const header = authorizationHeader ?? '';
  return header.startsWith('Bearer ') ? header.slice(7).trim() : '';
}

export function verifyAdminSession(authorizationHeader: string | null): boolean {
  const token = extractBearerToken(authorizationHeader);
  if (!token) {
    return false;
  }
  const parts = token.split('.');
  if (parts.length !== 2) {
    return false;
  }
  const [payload, sig] = parts;
  if (!payload || !sig) {
    return false;
  }
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');
  if (!safeEqualStrings(sig, expectedSig)) {
    return false;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      jti?: string;
      role?: string;
      exp?: number;
    };
    if (parsed.role !== 'admin' || typeof parsed.exp !== 'number' || !parsed.jti) {
      return false;
    }
    if (Date.now() > parsed.exp) {
      return false;
    }
    if (revokedTokenIds.has(parsed.jti)) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function revokeAdminSession(authorizationHeader: string | null): void {
  const token = extractBearerToken(authorizationHeader);
  const parts = token.split('.');
  if (parts.length !== 2 || !parts[0]) {
    return;
  }
  try {
    const parsed = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8')) as {
      jti?: string;
    };
    if (parsed.jti) {
      revokedTokenIds.add(parsed.jti);
    }
  } catch {
    // ignore malformed token on logout
  }
}

// =============================================================================
// Admin Credential Storage (env override > Supabase admin_config > memory)
// =============================================================================

interface StoredAdminCredential {
  emailSalt: string;
  emailHash: string;
  passwordSalt: string;
  passwordHash: string;
  source: 'supabase' | 'memory';
}

let memoryAdminCredential: StoredAdminCredential | null = null;
let claimInFlight = false;

function getEnvAdminCredentials(): { email: string | undefined; password: string | undefined } {
  const email = readEnv('ADMIN_EMAIL')?.toLowerCase();
  const password = readEnv('ADMIN_PASSWORD') ?? readEnv('ADMIN_PASSCODE');
  return { email, password };
}

async function loadStoredAdminCredential(
  supabase: SupabaseClient | null,
): Promise<{ credential: StoredAdminCredential | null; tableAvailable: boolean }> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('admin_config')
        .select('email_salt, email_hash, password_salt, password_hash')
        .eq('id', 'primary')
        .maybeSingle();

      if (!error) {
        if (data?.email_salt && data?.email_hash && data?.password_salt && data?.password_hash) {
          return {
            tableAvailable: true,
            credential: {
              emailSalt: data.email_salt,
              emailHash: data.email_hash,
              passwordSalt: data.password_salt,
              passwordHash: data.password_hash,
              source: 'supabase',
            },
          };
        }
        return { tableAvailable: true, credential: memoryAdminCredential };
      }

      if (error.code === 'PGRST205' || error.code === '42P01') {
        return { tableAvailable: false, credential: memoryAdminCredential };
      }
      console.error('[admin] error reading admin_config:', error.code);
    } catch (err) {
      console.error('[admin] unexpected error reading admin_config:', err);
    }
  }

  return { tableAvailable: false, credential: memoryAdminCredential };
}

function getEffectiveAuthMode(
  envCreds: { email: string | undefined; password: string | undefined },
  stored: StoredAdminCredential | null,
): {
  configured: boolean;
  emailConfigured: boolean;
  passwordConfigured: boolean;
  setupRequired: boolean;
  source: 'env' | 'supabase' | 'memory' | 'none';
} {
  if (envCreds.email && envCreds.password) {
    return {
      configured: true,
      emailConfigured: true,
      passwordConfigured: true,
      setupRequired: false,
      source: 'env',
    };
  }
  if (stored) {
    return {
      configured: true,
      emailConfigured: true,
      passwordConfigured: true,
      setupRequired: false,
      source: stored.source,
    };
  }
  return {
    configured: false,
    emailConfigured: Boolean(envCreds.email),
    passwordConfigured: Boolean(envCreds.password),
    setupRequired: true,
    source: 'none',
  };
}

function doesEmailMatchAdmin(
  normalizedEmail: string,
  envCreds: { email: string | undefined; password: string | undefined },
  stored: StoredAdminCredential | null,
): boolean {
  if (envCreds.email) {
    return safeEqualStrings(normalizedEmail, envCreds.email);
  }
  if (stored) {
    return verifyHashedValue(normalizedEmail, stored.emailSalt, stored.emailHash);
  }
  return false;
}

function doesPasswordMatchAdmin(
  password: string,
  envCreds: { email: string | undefined; password: string | undefined },
  stored: StoredAdminCredential | null,
): boolean {
  if (envCreds.password) {
    return safeEqualStrings(password, envCreds.password);
  }
  if (stored) {
    return verifyHashedValue(password, stored.passwordSalt, stored.passwordHash);
  }
  return false;
}

// =============================================================================
// Anonymous Page Visits Tracking (Supabase page_visits + memory ring buffer)
// =============================================================================

export interface VisitRecord {
  id: string;
  path: string;
  referrer: string;
  device: 'Móvil' | 'Tablet' | 'Ordenador';
  locale: 'es' | 'en';
  createdAt: string;
}

const memoryVisits: VisitRecord[] = [];

function sanitizePath(raw: unknown): string {
  if (typeof raw !== 'string') {
    return '/';
  }
  const trimmed = raw.trim().split('?')[0].split('#')[0];
  if (!trimmed.startsWith('/')) {
    return '/';
  }
  return trimmed.slice(0, 120) || '/';
}

function sanitizeReferrer(raw: unknown): string {
  if (typeof raw !== 'string' || !raw.trim()) {
    return 'Directo';
  }
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return 'Directo';
    }
    return parsed.hostname.replace(/^www\./, '').slice(0, 120) || 'Directo';
  } catch {
    return 'Directo';
  }
}

function parseDeviceType(userAgent: string): 'Móvil' | 'Tablet' | 'Ordenador' {
  const ua = userAgent.toLowerCase();
  if (/ipad|tablet|playbook|silk|(android(?!.*mobi))/i.test(ua)) {
    return 'Tablet';
  }
  if (/mobile|iphone|ipod|android.*mobi|windows phone|blackberry/i.test(ua)) {
    return 'Móvil';
  }
  return 'Ordenador';
}

function formatDateTimeMadrid(isoString: string | null | undefined): {
  date: string;
  time: string;
  full: string;
} {
  if (!isoString) {
    return { date: '—', time: '—', full: '—' };
  }
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return { date: '—', time: '—', full: '—' };
  }

  const date = new Intl.DateTimeFormat('es-ES', {
    timeZone: 'Europe/Madrid',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(parsed);

  const time = new Intl.DateTimeFormat('es-ES', {
    timeZone: 'Europe/Madrid',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(parsed);

  return { date, time, full: `${date} ${time}` };
}

function getEmailProvider(email: string): string {
  const domain = (email.split('@')[1] || '').toLowerCase();
  if (domain === 'gmail.com' || domain === 'googlemail.com') return 'Gmail';
  if (
    domain === 'outlook.com' ||
    domain === 'hotmail.com' ||
    domain === 'live.com' ||
    domain === 'msn.com'
  ) {
    return 'Outlook';
  }
  if (domain === 'icloud.com' || domain === 'me.com' || domain === 'mac.com') return 'iCloud';
  if (domain.startsWith('yahoo.')) return 'Yahoo';
  if (domain.includes('proton')) return 'Proton';
  return domain || 'Otro';
}

function isSameMadridDay(isoString: string, todayDateStr: string): boolean {
  const { date } = formatDateTimeMadrid(isoString);
  return date === todayDateStr;
}

// =============================================================================
// Route Handler for /api/analytics/* and /api/admin/*
// =============================================================================

export interface AdminApiContext {
  method: string;
  route: string;
  authorizationHeader: string | null;
  userAgent: string;
  body: Record<string, unknown>;
  clientIp: string;
  supabase: SupabaseClient | null;
  sessionSocialClicks: Map<'tiktok' | 'instagram' | 'youtube', { clicks: number; lastClickedAt: string | null }>;
}

const NO_STORE = { 'Cache-Control': 'no-store' };

export async function handleAdminOrAnalyticsRequest(
  ctx: AdminApiContext,
): Promise<{ status: number; headers: Record<string, string>; body: unknown } | null> {
  const { method, route, supabase } = ctx;

  // 1. Public anonymous visit tracker
  if (method === 'POST' && route === '/api/analytics/visit') {
    if (checkRateLimit(visitRateBuckets, ctx.clientIp || 'unknown', 60, 10 * 60 * 1000)) {
      return { status: 200, headers: NO_STORE, body: { ok: true } };
    }

    const path = sanitizePath(ctx.body?.path);
    if (path.startsWith('/admin')) {
      return { status: 200, headers: NO_STORE, body: { ok: true } };
    }

    const referrer = sanitizeReferrer(ctx.body?.referrer);
    const device = parseDeviceType(ctx.userAgent);
    const locale: 'es' | 'en' = ctx.body?.locale === 'en' ? 'en' : 'es';
    const createdAt = new Date().toISOString();

    const record: VisitRecord = {
      id: crypto.randomUUID(),
      path,
      referrer,
      device,
      locale,
      createdAt,
    };

    memoryVisits.unshift(record);
    if (memoryVisits.length > MAX_MEMORY_VISITS) {
      memoryVisits.length = MAX_MEMORY_VISITS;
    }

    if (supabase) {
      try {
        await supabase.from('page_visits').insert({
          path,
          referrer,
          device,
          locale,
          created_at: createdAt,
        });
      } catch {
        // Optional migration table page_visits may not exist yet
      }
    }

    return { status: 200, headers: NO_STORE, body: { ok: true } };
  }

  // 2. Admin status (never reveals the configured email)
  if (method === 'GET' && route === '/api/admin/status') {
    const envCreds = getEnvAdminCredentials();
    const { credential, tableAvailable } = await loadStoredAdminCredential(supabase);
    const mode = getEffectiveAuthMode(envCreds, credential);
    const authenticated = verifyAdminSession(ctx.authorizationHeader);

    return {
      status: 200,
      headers: NO_STORE,
      body: {
        ok: true,
        configured: mode.configured,
        setupRequired: mode.setupRequired,
        envManaged: mode.source === 'env',
        emailHintSet: mode.emailConfigured,
        passwordLocked: mode.source === 'env',
        adminTableReady: tableAvailable,
        authenticated,
      },
    };
  }

  // 3. Check if an email submitted on the landing form belongs to the configured admin
  if (method === 'POST' && route === '/api/admin/check-email') {
    if (checkRateLimit(authRateBuckets, `check:${ctx.clientIp}`, 12, 10 * 60 * 1000)) {
      return {
        status: 429,
        headers: NO_STORE,
        body: { ok: false, message: 'Demasiados intentos. Espera unos minutos.' },
      };
    }

    const rawEmail =
      typeof ctx.body?.email === 'string' ? ctx.body.email.trim().toLowerCase() : '';
    if (!rawEmail || !EMAIL_REGEX.test(rawEmail)) {
      return { status: 200, headers: NO_STORE, body: { isAdmin: false } };
    }

    const envCreds = getEnvAdminCredentials();
    const { credential } = await loadStoredAdminCredential(supabase);

    // Before initial setup is locked (no env var and no saved credential), route only
    // Punto's existing public contact address straight to the one-time /admin setup screen.
    if (!envCreds.email && !credential) {
      const initialContact = PUNTO_BRAND.contactEmail.trim().toLowerCase();
      const matchedInitial = Boolean(initialContact && safeEqualStrings(rawEmail, initialContact));
      return {
        status: 200,
        headers: NO_STORE,
        body: {
          isAdmin: matchedInitial,
          needsPasswordSetup: matchedInitial,
        },
      };
    }

    const matched = doesEmailMatchAdmin(rawEmail, envCreds, credential);
    return {
      status: 200,
      headers: NO_STORE,
      body: {
        isAdmin: matched,
        needsPasswordSetup: matched && Boolean(envCreds.email && !envCreds.password && !credential),
      },
    };
  }

  // 4. One-time first-run setup/claim (locks permanently once claimed or if env vars are set)
  if (method === 'POST' && route === '/api/admin/setup') {
    if (checkRateLimit(authRateBuckets, `setup:${ctx.clientIp}`, 8, 15 * 60 * 1000)) {
      return {
        status: 429,
        headers: NO_STORE,
        body: { ok: false, message: 'Demasiados intentos. Espera unos minutos.' },
      };
    }

    if (claimInFlight) {
      return {
        status: 409,
        headers: NO_STORE,
        body: { ok: false, message: 'Configuración en curso. Inténtalo de nuevo en un instante.' },
      };
    }

    const envCreds = getEnvAdminCredentials();
    const { credential, tableAvailable } = await loadStoredAdminCredential(supabase);
    const mode = getEffectiveAuthMode(envCreds, credential);

    if (!mode.setupRequired) {
      return {
        status: 409,
        headers: NO_STORE,
        body: { ok: false, message: 'El acceso administrador ya está configurado.' },
      };
    }

    const rawEmail =
      typeof ctx.body?.email === 'string' ? ctx.body.email.trim().toLowerCase() : '';
    const password = typeof ctx.body?.password === 'string' ? ctx.body.password : '';

    if (!rawEmail || rawEmail.length > 254 || !EMAIL_REGEX.test(rawEmail)) {
      return {
        status: 400,
        headers: NO_STORE,
        body: { ok: false, message: 'Introduce un correo electrónico válido.' },
      };
    }

    if (envCreds.email && !safeEqualStrings(rawEmail, envCreds.email)) {
      return {
        status: 403,
        headers: NO_STORE,
        body: { ok: false, message: 'Este correo no coincide con el configurado en el servidor.' },
      };
    }

    if (password.length < 8 || password.length > 128) {
      return {
        status: 400,
        headers: NO_STORE,
        body: { ok: false, message: 'La contraseña debe tener entre 8 y 128 caracteres.' },
      };
    }

    claimInFlight = true;
    try {
      const emailHashed = hashValue(rawEmail);
      const passwordHashed = hashValue(password);
      const nowIso = new Date().toISOString();

      let savedSource: 'supabase' | 'memory' = 'memory';

      if (supabase && tableAvailable) {
        const { error: insertErr } = await supabase.from('admin_config').insert({
          id: 'primary',
          email_salt: emailHashed.salt,
          email_hash: emailHashed.hash,
          password_salt: passwordHashed.salt,
          password_hash: passwordHashed.hash,
          created_at: nowIso,
          updated_at: nowIso,
        });

        if (insertErr) {
          if (insertErr.code === '23505') {
            return {
              status: 409,
              headers: NO_STORE,
              body: { ok: false, message: 'El acceso administrador ya está configurado.' },
            };
          }
          console.error('[admin/setup] supabase insert failed:', insertErr.code);
        } else {
          savedSource = 'supabase';
        }
      }

      memoryAdminCredential = {
        emailSalt: emailHashed.salt,
        emailHash: emailHashed.hash,
        passwordSalt: passwordHashed.salt,
        passwordHash: passwordHashed.hash,
        source: savedSource,
      };

      const token = createSessionToken('admin');
      return {
        status: 201,
        headers: NO_STORE,
        body: {
          ok: true,
          token,
          storage: savedSource,
        },
      };
    } finally {
      claimInFlight = false;
    }
  }

  // 5. Admin login
  if (method === 'POST' && route === '/api/admin/login') {
    if (checkRateLimit(authRateBuckets, `login:${ctx.clientIp}`, 8, 15 * 60 * 1000)) {
      return {
        status: 429,
        headers: NO_STORE,
        body: {
          ok: false,
          message: 'Demasiados intentos de acceso. Espera 15 minutos e inténtalo de nuevo.',
        },
      };
    }

    const rawEmail =
      typeof ctx.body?.email === 'string' ? ctx.body.email.trim().toLowerCase() : '';
    const password = typeof ctx.body?.password === 'string' ? ctx.body.password : '';

    if (!rawEmail || !password || rawEmail.length > 254 || password.length > 128) {
      return {
        status: 400,
        headers: NO_STORE,
        body: { ok: false, message: 'Introduce tu correo y contraseña.' },
      };
    }

    const envCreds = getEnvAdminCredentials();
    const { credential } = await loadStoredAdminCredential(supabase);
    const mode = getEffectiveAuthMode(envCreds, credential);

    if (mode.setupRequired) {
      return {
        status: 409,
        headers: NO_STORE,
        body: {
          ok: false,
          setupRequired: true,
          message: 'Primero debes configurar tu contraseña de administrador.',
        },
      };
    }

    const emailOk = doesEmailMatchAdmin(rawEmail, envCreds, credential);
    const passwordOk = doesPasswordMatchAdmin(password, envCreds, credential);

    if (!emailOk || !passwordOk) {
      return {
        status: 401,
        headers: NO_STORE,
        body: { ok: false, message: 'Correo o contraseña incorrectos.' },
      };
    }

    const token = createSessionToken('admin');
    return {
      status: 200,
      headers: NO_STORE,
      body: { ok: true, token },
    };
  }

  // 6. Change password (authenticated, non-env credentials)
  if (method === 'POST' && route === '/api/admin/change-password') {
    if (!verifyAdminSession(ctx.authorizationHeader)) {
      return { status: 401, headers: NO_STORE, body: { ok: false, message: 'No autorizado.' } };
    }

    const envCreds = getEnvAdminCredentials();
    if (envCreds.password) {
      return {
        status: 400,
        headers: NO_STORE,
        body: {
          ok: false,
          message:
            'La contraseña se gestiona desde las variables de entorno del servidor (ADMIN_PASSWORD).',
        },
      };
    }

    const currentPassword =
      typeof ctx.body?.currentPassword === 'string' ? ctx.body.currentPassword : '';
    const newPassword = typeof ctx.body?.newPassword === 'string' ? ctx.body.newPassword : '';

    if (newPassword.length < 8 || newPassword.length > 128) {
      return {
        status: 400,
        headers: NO_STORE,
        body: { ok: false, message: 'La nueva contraseña debe tener entre 8 y 128 caracteres.' },
      };
    }

    const { credential, tableAvailable } = await loadStoredAdminCredential(supabase);
    if (!credential || !doesPasswordMatchAdmin(currentPassword, envCreds, credential)) {
      return {
        status: 401,
        headers: NO_STORE,
        body: { ok: false, message: 'La contraseña actual no es correcta.' },
      };
    }

    const nextPwd = hashValue(newPassword);
    const updatedCred: StoredAdminCredential = {
      ...credential,
      passwordSalt: nextPwd.salt,
      passwordHash: nextPwd.hash,
    };

    if (supabase && tableAvailable) {
      const { error: updateErr } = await supabase
        .from('admin_config')
        .update({
          password_salt: nextPwd.salt,
          password_hash: nextPwd.hash,
          updated_at: new Date().toISOString(),
        })
        .eq('id', 'primary');

      if (updateErr) {
        return {
          status: 500,
          headers: NO_STORE,
          body: { ok: false, message: 'No se pudo guardar la nueva contraseña en la base de datos.' },
        };
      }
    }

    memoryAdminCredential = updatedCred;

    return {
      status: 200,
      headers: NO_STORE,
      body: { ok: true, message: 'Contraseña actualizada correctamente.' },
    };
  }

  // 7. Logout
  if (method === 'POST' && route === '/api/admin/logout') {
    revokeAdminSession(ctx.authorizationHeader);
    return { status: 200, headers: NO_STORE, body: { ok: true } };
  }

  // 8. Admin Dashboard data (protected)
  if (method === 'GET' && route === '/api/admin/dashboard') {
    if (!verifyAdminSession(ctx.authorizationHeader)) {
      return {
        status: 401,
        headers: NO_STORE,
        body: { ok: false, message: 'Sesión no válida o caducada.' },
      };
    }

    const todayMadrid = formatDateTimeMadrid(new Date().toISOString()).date;
    const envCreds = getEnvAdminCredentials();
    const { credential, tableAvailable: adminTableReady } = await loadStoredAdminCredential(supabase);
    const authMode = getEffectiveAuthMode(envCreds, credential);

    let waitlistRows: Array<Record<string, unknown>> = [];
    let supabaseConfigured = Boolean(supabase);

    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('waitlist')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(1000);

        if (!error && Array.isArray(data)) {
          waitlistRows = data as Array<Record<string, unknown>>;
        } else if (error) {
          console.error('[admin/dashboard] waitlist read error:', error.code);
          if (error.code === 'PGRST205' || error.code === '42P01') {
            supabaseConfigured = false;
          }
        }
      } catch (err) {
        console.error('[admin/dashboard] waitlist exception:', err);
      }
    }

    const waitlistFormatted = waitlistRows.map((row, idx) => {
      const email = typeof row.email === 'string' ? row.email : '';
      const createdAt = typeof row.created_at === 'string' ? row.created_at : null;
      const consentFlag =
        typeof row.marketing_consent === 'boolean'
          ? row.marketing_consent
          : typeof row.consent === 'boolean'
            ? row.consent
            : false;
      const notifiedAt = typeof row.notified_at === 'string' ? row.notified_at : null;
      const created = formatDateTimeMadrid(createdAt);
      const notified = formatDateTimeMadrid(notifiedAt);

      return {
        index: idx + 1,
        id: typeof row.id === 'string' ? row.id : String(idx + 1),
        email,
        provider: getEmailProvider(email),
        createdAt: createdAt ?? '',
        date: created.date,
        time: created.time,
        fullDateTime: created.full,
        consent: consentFlag,
        notified: Boolean(notifiedAt),
        notifiedAt: notified.full,
      };
    });

    // Load visits from Supabase page_visits if available, else memory buffer
    let visitsSource: 'supabase' | 'memory' = 'memory';
    let visitsRaw: VisitRecord[] = [...memoryVisits];
    let totalVisitsCount = memoryVisits.length;

    if (supabase) {
      try {
        const { data: vData, error: vError, count } = await supabase
          .from('page_visits')
          .select('id, path, referrer, device, locale, created_at', { count: 'exact' })
          .order('created_at', { ascending: false })
          .limit(300);

        if (!vError && Array.isArray(vData)) {
          visitsSource = 'supabase';
          totalVisitsCount = typeof count === 'number' ? count : vData.length;
          visitsRaw = vData.map((item) => ({
            id: String(item.id),
            path: String(item.path || '/'),
            referrer: String(item.referrer || 'Directo'),
            device:
              item.device === 'Móvil' || item.device === 'Tablet' || item.device === 'Ordenador'
                ? item.device
                : 'Ordenador',
            locale: item.locale === 'en' ? 'en' : 'es',
            createdAt: String(item.created_at || ''),
          }));
        }
      } catch {
        // Fallback to memoryVisits
      }
    }

    const visitsFormatted = visitsRaw.map((v) => {
      const dt = formatDateTimeMadrid(v.createdAt);
      return {
        id: v.id,
        path: v.path,
        referrer: v.referrer,
        device: v.device,
        locale: v.locale,
        createdAt: v.createdAt,
        date: dt.date,
        time: dt.time,
      };
    });

    // Social clicks
    const socials = [
      { platform: 'tiktok' as const, name: 'TikTok', handle: '@punto_app' },
      { platform: 'instagram' as const, name: 'Instagram', handle: '@punto.connect' },
      { platform: 'youtube' as const, name: 'YouTube', handle: '@punto.connect' },
    ];
    const socialMap = new Map<
      'tiktok' | 'instagram' | 'youtube',
      { clicks: number; lastClickedAt: string | null }
    >();
    let socialTableReady = false;

    if (supabase) {
      try {
        const { data: sData, error: sError } = await supabase
          .from('social_clicks')
          .select('platform, clicks, last_clicked_at');
        if (!sError && Array.isArray(sData)) {
          socialTableReady = true;
          for (const row of sData) {
            const p = row.platform as 'tiktok' | 'instagram' | 'youtube';
            socialMap.set(p, {
              clicks: typeof row.clicks === 'number' ? row.clicks : Number(row.clicks ?? 0),
              lastClickedAt: row.last_clicked_at ?? null,
            });
          }
        }
      } catch {
        // ignore
      }
    }

    const socialsFormatted = socials.map((s) => {
      const stats = socialTableReady
        ? socialMap.get(s.platform) ?? { clicks: 0, lastClickedAt: null }
        : ctx.sessionSocialClicks.get(s.platform) ?? { clicks: 0, lastClickedAt: null };
      return {
        ...s,
        clicks: stats.clicks,
        lastClickedAt: formatDateTimeMadrid(stats.lastClickedAt).full,
      };
    });

    // Aggregations
    const providerCounts = new Map<string, number>();
    let gmailCount = 0;
    let consentCount = 0;
    let todaySignups = 0;
    for (const row of waitlistFormatted) {
      providerCounts.set(row.provider, (providerCounts.get(row.provider) ?? 0) + 1);
      if (row.provider === 'Gmail') gmailCount += 1;
      if (row.consent) consentCount += 1;
      if (row.createdAt && isSameMadridDay(row.createdAt, todayMadrid)) todaySignups += 1;
    }

    const deviceCounts = new Map<string, number>();
    const referrerCounts = new Map<string, number>();
    let todayVisits = 0;
    for (const v of visitsFormatted) {
      deviceCounts.set(v.device, (deviceCounts.get(v.device) ?? 0) + 1);
      referrerCounts.set(v.referrer, (referrerCounts.get(v.referrer) ?? 0) + 1);
      if (v.createdAt && isSameMadridDay(v.createdAt, todayMadrid)) todayVisits += 1;
    }

    const topReferrers = Array.from(referrerCounts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    const deviceBreakdown = (['Móvil', 'Ordenador', 'Tablet'] as const).map((name) => ({
      name,
      count: deviceCounts.get(name) ?? 0,
    }));

    const providerBreakdown = Array.from(providerCounts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    const totalSocialClicks = socialsFormatted.reduce((sum, s) => sum + s.clicks, 0);

    return {
      status: 200,
      headers: NO_STORE,
      body: {
        ok: true,
        summary: {
          totalSignups: waitlistFormatted.length,
          gmailCount,
          consentCount,
          todaySignups,
          totalVisits: totalVisitsCount,
          todayVisits,
          totalSocialClicks,
          conversionRate:
            totalVisitsCount > 0
              ? Number(((waitlistFormatted.length / totalVisitsCount) * 100).toFixed(1))
              : null,
        },
        waitlist: waitlistFormatted,
        visits: visitsFormatted,
        socials: socialsFormatted,
        breakdowns: {
          devices: deviceBreakdown,
          referrers: topReferrers,
          providers: providerBreakdown,
        },
        meta: {
          supabaseConfigured,
          visitsSource,
          adminSource: authMode.source,
          adminTableReady,
          passwordEditable: authMode.source !== 'env',
          generatedAt: formatDateTimeMadrid(new Date().toISOString()).full,
        },
      },
    };
  }

  return null;
}
