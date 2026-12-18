import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  EyeOff,
  Globe,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Monitor,
  RefreshCw,
  Search,
  ShieldCheck,
  Smartphone,
  Tablet,
  Users,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { type FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { isValidEmail, normalizeEmail, PUNTO_BRAND } from '../config/punto';
import { PuntoBrandMark } from './PuntoLogo';

interface AdminPanelProps {
  initialEmail?: string;
  onNavigate: (path: string) => void;
}

interface AdminStatus {
  configured: boolean;
  setupRequired: boolean;
  envManaged: boolean;
  emailHintSet: boolean;
  passwordLocked: boolean;
  adminTableReady: boolean;
  authenticated: boolean;
}

interface WaitlistItem {
  index: number;
  id: string;
  email: string;
  provider: string;
  createdAt: string;
  date: string;
  time: string;
  fullDateTime: string;
  consent: boolean;
  notified: boolean;
  notifiedAt: string;
}

interface VisitItem {
  id: string;
  path: string;
  referrer: string;
  device: 'Móvil' | 'Tablet' | 'Ordenador';
  locale: 'es' | 'en';
  createdAt: string;
  date: string;
  time: string;
}

interface SocialItem {
  platform: 'tiktok' | 'instagram' | 'youtube';
  name: string;
  handle: string;
  clicks: number;
  lastClickedAt: string;
}

interface BreakdownItem {
  name: string;
  count: number;
}

interface DashboardData {
  summary: {
    totalSignups: number;
    gmailCount: number;
    consentCount: number;
    todaySignups: number;
    totalVisits: number;
    todayVisits: number;
    totalSocialClicks: number;
    conversionRate: number | null;
  };
  waitlist: WaitlistItem[];
  visits: VisitItem[];
  socials: SocialItem[];
  breakdowns: {
    devices: BreakdownItem[];
    referrers: BreakdownItem[];
    providers: BreakdownItem[];
  };
  meta: {
    supabaseConfigured: boolean;
    visitsSource: 'supabase' | 'memory';
    adminSource: 'env' | 'supabase' | 'memory' | 'none';
    adminTableReady: boolean;
    passwordEditable: boolean;
    generatedAt: string;
  };
}

type DashboardTab = 'waitlist' | 'visits' | 'socials';
type WaitlistFilter = 'all' | 'gmail' | 'other' | 'consent';

function escapeCsvCell(value: string | number | boolean): string {
  const raw = String(value ?? '');
  const trimmedStart = raw.replace(/^\s+/, '');
  const neutralized = /^[=+\-@\t\r]/.test(trimmedStart) ? `'${raw}` : raw;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export function AdminPanel({ initialEmail = '', onNavigate }: AdminPanelProps) {
  const [statusLoading, setStatusLoading] = useState(true);
  const [status, setStatus] = useState<AdminStatus | null>(null);
  // Token lives strictly in React memory (never persisted in localStorage/sessionStorage).
  const [token, setToken] = useState<string | null>(null);

  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [dashboardError, setDashboardError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<DashboardTab>('waitlist');
  const [searchQuery, setSearchQuery] = useState('');
  const [waitlistFilter, setWaitlistFilter] = useState<WaitlistFilter>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [pwdModalOpen, setPwdModalOpen] = useState(false);
  const [currentPwd, setCurrentPwd] = useState('');
  const [nextPwd, setNextPwd] = useState('');
  const [nextPwdConfirm, setNextPwdConfirm] = useState('');
  const [pwdSubmitting, setPwdSubmitting] = useState(false);
  const [pwdFeedback, setPwdFeedback] = useState<{ type: 'error' | 'ok'; text: string } | null>(
    null,
  );

  const loadStatus = useCallback(async () => {
    setStatusLoading(true);
    try {
      const res = await fetch('/api/admin/status', { cache: 'no-store' });
      const data = (await res.json()) as AdminStatus & { ok?: boolean };
      if (res.ok && data) {
        setStatus(data);
      }
    } catch {
      setAuthError('No pudimos conectar con el servidor. Recarga la página.');
    } finally {
      setStatusLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  useEffect(() => {
    if (initialEmail && !email) {
      setEmail(initialEmail);
    }
  }, [initialEmail, email]);

  const loadDashboard = useCallback(async (sessionToken: string) => {
    setDashboardLoading(true);
    setDashboardError(null);
    try {
      const res = await fetch('/api/admin/dashboard', {
        cache: 'no-store',
        headers: { Authorization: `Bearer ${sessionToken}` },
      });
      const json = (await res.json()) as DashboardData & { ok?: boolean; message?: string };
      if (res.status === 401) {
        setToken(null);
        setDashboard(null);
        setAuthError('Tu sesión ha caducado. Vuelve a iniciar sesión.');
        return;
      }
      if (!res.ok || !json.ok) {
        setDashboardError(json.message || 'No pudimos cargar los datos del panel.');
        return;
      }
      setDashboard(json);
    } catch {
      setDashboardError('Error de red al consultar los datos del panel.');
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      void loadDashboard(token);
    }
  }, [token, loadDashboard]);

  async function handleSetupSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (authSubmitting) return;
    setAuthError(null);

    const normalized = normalizeEmail(email);
    if (!isValidEmail(normalized)) {
      setAuthError('Introduce un correo electrónico válido.');
      return;
    }
    if (password.length < 8) {
      setAuthError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Las contraseñas no coinciden.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalized, password }),
      });
      const data = (await res.json()) as { ok?: boolean; token?: string; message?: string };
      if (!res.ok || !data.ok || !data.token) {
        setAuthError(data.message || 'No pudimos completar la configuración inicial.');
        if (res.status === 409) {
          void loadStatus();
        }
        return;
      }
      setPassword('');
      setConfirmPassword('');
      setToken(data.token);
      setStatus((prev) =>
        prev
          ? { ...prev, configured: true, setupRequired: false, authenticated: true }
          : {
              configured: true,
              setupRequired: false,
              envManaged: false,
              emailHintSet: true,
              passwordLocked: false,
              adminTableReady: false,
              authenticated: true,
            },
      );
    } catch {
      setAuthError('Error de conexión. Inténtalo de nuevo.');
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleLoginSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (authSubmitting) return;
    setAuthError(null);

    const normalized = normalizeEmail(email);
    if (!normalized || !password) {
      setAuthError('Introduce tu correo y contraseña.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalized, password }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        token?: string;
        setupRequired?: boolean;
        message?: string;
      };
      if (!res.ok || !data.ok || !data.token) {
        if (data.setupRequired) {
          void loadStatus();
        }
        setAuthError(data.message || 'Correo o contraseña incorrectos.');
        return;
      }
      setPassword('');
      setToken(data.token);
    } catch {
      setAuthError('Error de conexión. Inténtalo de nuevo.');
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleLogout() {
    if (token) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // ignore network errors during logout
      }
    }
    setToken(null);
    setDashboard(null);
    setPassword('');
    setConfirmPassword('');
    setAuthError(null);
  }

  async function handleChangePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || pwdSubmitting) return;
    setPwdFeedback(null);

    if (nextPwd.length < 8) {
      setPwdFeedback({ type: 'error', text: 'La nueva contraseña debe tener al menos 8 caracteres.' });
      return;
    }
    if (nextPwd !== nextPwdConfirm) {
      setPwdFeedback({ type: 'error', text: 'Las nuevas contraseñas no coinciden.' });
      return;
    }

    setPwdSubmitting(true);
    try {
      const res = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPassword: currentPwd, newPassword: nextPwd }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !data.ok) {
        setPwdFeedback({ type: 'error', text: data.message || 'No se pudo cambiar la contraseña.' });
        return;
      }
      setCurrentPwd('');
      setNextPwd('');
      setNextPwdConfirm('');
      setPwdFeedback({ type: 'ok', text: 'Contraseña actualizada correctamente.' });
    } catch {
      setPwdFeedback({ type: 'error', text: 'Error de conexión al actualizar la contraseña.' });
    } finally {
      setPwdSubmitting(false);
    }
  }

  const filteredWaitlist = useMemo(() => {
    const rows = dashboard?.waitlist ?? [];
    const q = searchQuery.trim().toLowerCase();
    return rows.filter((row) => {
      if (waitlistFilter === 'gmail' && row.provider !== 'Gmail') return false;
      if (waitlistFilter === 'other' && row.provider === 'Gmail') return false;
      if (waitlistFilter === 'consent' && !row.consent) return false;
      if (q && !row.email.toLowerCase().includes(q) && !row.provider.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [dashboard, searchQuery, waitlistFilter]);

  function handleExportCsv() {
    if (!dashboard || dashboard.waitlist.length === 0) return;
    const headers = ['#', 'Correo', 'Proveedor', 'Fecha', 'Hora', 'Consentimiento', 'Estado'];
    const lines = [
      headers.map(escapeCsvCell).join(','),
      ...dashboard.waitlist.map((row) =>
        [
          row.index,
          row.email,
          row.provider,
          row.date,
          row.time,
          row.consent ? 'Sí' : 'No',
          row.notified ? `Enviado (${row.notifiedAt})` : 'Pendiente',
        ]
          .map(escapeCsvCell)
          .join(','),
      ),
    ];
    const blob = new Blob([`\uFEFF${lines.join('\n')}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `punto-waitlist-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  async function handleCopyEmail(row: WaitlistItem) {
    try {
      await navigator.clipboard.writeText(row.email);
      setCopiedId(row.id);
      window.setTimeout(() => setCopiedId((prev) => (prev === row.id ? null : prev)), 1500);
    } catch {
      // Clipboard unavailable
    }
  }

  function renderDeviceIcon(device: VisitItem['device']) {
    if (device === 'Móvil') return <Smartphone className="h-3.5 w-3.5 text-[#A1A1AA]" />;
    if (device === 'Tablet') return <Tablet className="h-3.5 w-3.5 text-[#A1A1AA]" />;
    return <Monitor className="h-3.5 w-3.5 text-[#A1A1AA]" />;
  }

  // Auth / First-run setup gate
  if (!token) {
    const isSetup = Boolean(status?.setupRequired);

    return (
      <div className="min-h-dvh bg-[#030306] px-4 py-8 text-[#F5F5F7] sm:px-6">
        <div className="mx-auto flex min-h-[calc(100dvh-4rem)] max-w-[440px] flex-col justify-between">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/[0.12] bg-[#0B0B0E] px-3.5 py-2 text-[13px] font-medium text-[#D4D4D8] transition-colors hover:border-white/25 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Volver</span>
            </button>
            <PuntoBrandMark symbolSize={24} tone="light" />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="my-auto rounded-[28px] border border-white/[0.12] bg-[#0B0B0E] p-7 shadow-[0_28px_80px_rgba(0,0,0,0.8)] sm:p-9"
          >
            {statusLoading ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <Loader2 className="h-6 w-6 animate-spin text-white/70" aria-hidden="true" />
                <p className="mt-3 text-[14px] text-[#A1A1AA]">Comprobando acceso...</p>
              </div>
            ) : (
              <>
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/[0.12] bg-white/[0.06] text-white">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </div>

                <h1 className="font-display mt-5 text-[26px] font-bold tracking-[-0.03em] text-white">
                  {isSetup ? 'Configurar administrador' : 'Acceso administrador'}
                </h1>
                <p className="mt-2 text-[14px] leading-[1.55] text-[#A1A1AA]">
                  {isSetup
                    ? 'Primera configuración: elige el correo autorizado y crea tu contraseña. Después el registro quedará bloqueado.'
                    : 'Introduce tu correo autorizado y contraseña para ver registros, visitas y horarios.'}
                </p>

                <form
                  onSubmit={isSetup ? handleSetupSubmit : handleLoginSubmit}
                  noValidate
                  className="mt-6 space-y-3.5"
                >
                  <div>
                    <label htmlFor="admin-email" className="mb-1.5 block text-[12.5px] font-medium text-[#D4D4D8]">
                      Correo administrador
                    </label>
                    <div className="flex h-[50px] items-center gap-3 rounded-xl border border-white/[0.14] bg-[#121216] px-3.5 focus-within:border-white/45">
                      <Mail className="h-4 w-4 shrink-0 text-[#71717A]" aria-hidden="true" />
                      <input
                        id="admin-email"
                        type="email"
                        autoComplete="username"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (authError) setAuthError(null);
                        }}
                        placeholder="tu-correo@dominio.com"
                        className="dark-autofill h-full w-full bg-transparent text-[14.5px] text-white placeholder:text-[#71717A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="admin-password" className="mb-1.5 block text-[12.5px] font-medium text-[#D4D4D8]">
                      {isSetup ? 'Crear contraseña (mín. 8 caracteres)' : 'Contraseña'}
                    </label>
                    <div className="flex h-[50px] items-center gap-3 rounded-xl border border-white/[0.14] bg-[#121216] px-3.5 focus-within:border-white/45">
                      <Lock className="h-4 w-4 shrink-0 text-[#71717A]" aria-hidden="true" />
                      <input
                        id="admin-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={isSetup ? 'new-password' : 'current-password'}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (authError) setAuthError(null);
                        }}
                        placeholder="••••••••"
                        className="dark-autofill h-full w-full bg-transparent text-[14.5px] text-white placeholder:text-[#71717A] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                        className="cursor-pointer text-[#71717A] transition-colors hover:text-white"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {isSetup && (
                    <div>
                      <label htmlFor="admin-password-confirm" className="mb-1.5 block text-[12.5px] font-medium text-[#D4D4D8]">
                        Repetir contraseña
                      </label>
                      <div className="flex h-[50px] items-center gap-3 rounded-xl border border-white/[0.14] bg-[#121216] px-3.5 focus-within:border-white/45">
                        <Lock className="h-4 w-4 shrink-0 text-[#71717A]" aria-hidden="true" />
                        <input
                          id="admin-password-confirm"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          value={confirmPassword}
                          onChange={(e) => {
                            setConfirmPassword(e.target.value);
                            if (authError) setAuthError(null);
                          }}
                          placeholder="••••••••"
                          className="dark-autofill h-full w-full bg-transparent text-[14.5px] text-white placeholder:text-[#71717A] focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  {authError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-xl border border-[#F87171]/30 bg-[#F87171]/10 px-3.5 py-2.5 text-[13px] font-medium text-[#FCA5A5]"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{authError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className="mt-2 flex h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-white text-[14.5px] font-semibold text-[#050507] transition-colors hover:bg-[#E4E4E7] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {authSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>{isSetup ? 'Guardando...' : 'Entrando...'}</span>
                      </>
                    ) : (
                      <span>{isSetup ? 'Crear acceso seguro' : 'Entrar al panel'}</span>
                    )}
                  </button>
                </form>
              </>
            )}
          </motion.div>

          <p className="text-center text-[12px] text-[#71717A]">
            {PUNTO_BRAND.name} · Panel privado
          </p>
        </div>
      </div>
    );
  }

  const maxReferrerCount = Math.max(
    ...(dashboard?.breakdowns.referrers.map((r) => r.count) ?? [1]),
    1,
  );
  const maxDeviceCount = Math.max(
    ...(dashboard?.breakdowns.devices.map((d) => d.count) ?? [1]),
    1,
  );

  return (
    <div className="min-h-dvh bg-[#030306] text-[#F5F5F7]">
      {/* Barra superior del panel */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#07070A]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <PuntoBrandMark symbolSize={24} tone="light" />
            <span className="rounded-md border border-white/[0.12] bg-white/[0.05] px-2 py-0.5 text-[11px] font-semibold tracking-[0.04em] uppercase text-[#D4D4D8]">
              Admin
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void loadDashboard(token)}
              disabled={dashboardLoading}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.04] px-3 text-[12.5px] font-medium text-[#D4D4D8] transition-colors hover:bg-white/[0.09] hover:text-white disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${dashboardLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Actualizar</span>
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={!dashboard || dashboard.waitlist.length === 0}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.04] px-3 text-[12.5px] font-medium text-[#D4D4D8] transition-colors hover:bg-white/[0.09] hover:text-white disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Exportar CSV</span>
            </button>

            {dashboard?.meta.passwordEditable && (
              <button
                type="button"
                onClick={() => {
                  setPwdFeedback(null);
                  setPwdModalOpen(true);
                }}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.04] px-3 text-[12.5px] font-medium text-[#D4D4D8] transition-colors hover:bg-white/[0.09] hover:text-white whitespace-nowrap shrink-0"
              >
                <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Contraseña</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.04] px-3 text-[12.5px] font-medium text-[#D4D4D8] transition-colors hover:bg-white/[0.09] hover:text-white whitespace-nowrap shrink-0"
            >
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ver web</span>
            </button>

            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3 text-[12.5px] font-semibold text-[#050507] transition-colors hover:bg-[#E4E4E7] whitespace-nowrap shrink-0"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Salir</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
        {dashboardError && (
          <div className="mb-6 flex items-start gap-2.5 rounded-2xl border border-[#F87171]/30 bg-[#F87171]/10 px-4 py-3 text-[13.5px] text-[#FCA5A5]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{dashboardError}</span>
          </div>
        )}

        {/* Aviso útil si las tablas opcionales aún no se han creado en Supabase */}
        {dashboard &&
          (dashboard.meta.visitsSource === 'memory' || dashboard.meta.adminSource === 'memory') && (
            <div className="mb-6 rounded-2xl border border-[#FBBF24]/25 bg-[#FBBF24]/[0.07] px-4 py-3 text-[13px] leading-[1.5] text-[#FDE68A]">
              Los correos de la lista de espera se leen en vivo desde Supabase. Para conservar también
              las visitas y la contraseña tras reiniciar el servidor, ejecuta{' '}
              <code className="rounded bg-black/35 px-1.5 py-0.5 text-[12px]">
                supabase/migrations/003_create_admin_and_visits.sql
              </code>{' '}
              en Supabase (o define <code className="rounded bg-black/35 px-1.5 py-0.5 text-[12px]">ADMIN_EMAIL</code> y{' '}
              <code className="rounded bg-black/35 px-1.5 py-0.5 text-[12px]">ADMIN_PASSWORD</code> en tus variables de entorno).
            </div>
          )}

        {/* Tarjetas KPI */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/[0.1] bg-[#0B0B0E] p-5">
            <div className="flex items-center justify-between text-[#A1A1AA]">
              <span className="text-[12.5px] font-medium">Lista de espera</span>
              <Users className="h-4 w-4" aria-hidden="true" />
            </div>
            <p className="font-display mt-3 text-[30px] font-bold tracking-[-0.03em] text-white tabular-nums">
              {dashboard ? dashboard.summary.totalSignups : '—'}
            </p>
            <p className="mt-1 text-[12px] text-[#71717A] tabular-nums">
              {dashboard ? `+${dashboard.summary.todaySignups} hoy` : 'Cargando...'}
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.1] bg-[#0B0B0E] p-5">
            <div className="flex items-center justify-between text-[#A1A1AA]">
              <span className="text-[12.5px] font-medium">Visitas registradas</span>
              <Globe className="h-4 w-4" aria-hidden="true" />
            </div>
            <p className="font-display mt-3 text-[30px] font-bold tracking-[-0.03em] text-white tabular-nums">
              {dashboard ? dashboard.summary.totalVisits : '—'}
            </p>
            <p className="mt-1 text-[12px] text-[#71717A] tabular-nums">
              {dashboard ? `+${dashboard.summary.todayVisits} hoy` : 'Cargando...'}
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.1] bg-[#0B0B0E] p-5">
            <div className="flex items-center justify-between text-[#A1A1AA]">
              <span className="text-[12.5px] font-medium">Correos Gmail</span>
              <Mail className="h-4 w-4" aria-hidden="true" />
            </div>
            <p className="font-display mt-3 text-[30px] font-bold tracking-[-0.03em] text-white tabular-nums">
              {dashboard ? dashboard.summary.gmailCount : '—'}
            </p>
            <p className="mt-1 text-[12px] text-[#71717A] tabular-nums">
              {dashboard && dashboard.summary.totalSignups > 0
                ? `${Math.round((dashboard.summary.gmailCount / dashboard.summary.totalSignups) * 100)}% del total`
                : '0% del total'}
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.1] bg-[#0B0B0E] p-5">
            <div className="flex items-center justify-between text-[#A1A1AA]">
              <span className="text-[12.5px] font-medium">Conversión</span>
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </div>
            <p className="font-display mt-3 text-[30px] font-bold tracking-[-0.03em] text-white tabular-nums">
              {dashboard && dashboard.summary.conversionRate !== null
                ? `${dashboard.summary.conversionRate}%`
                : '—'}
            </p>
            <p className="mt-1 text-[12px] text-[#71717A] tabular-nums">
              {dashboard ? `${dashboard.summary.totalSocialClicks} clics en redes` : 'Cargando...'}
            </p>
          </div>
        </div>

        {/* Selector de pestañas */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
          <div className="inline-flex items-center gap-1 rounded-xl border border-white/[0.1] bg-[#0B0B0E] p-1">
            {(
              [
                { id: 'waitlist', label: 'Lista de espera' },
                { id: 'visits', label: 'Visitas' },
                { id: 'socials', label: 'Redes' },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`cursor-pointer rounded-lg px-4 py-2 text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active ? 'bg-white text-[#050507]' : 'text-[#A1A1AA] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {dashboard && (
            <p className="text-[12px] text-[#71717A] tabular-nums">
              Actualizado: {dashboard.meta.generatedAt} (hora Madrid)
            </p>
          )}
        </div>

        {/* TAB 1: LISTA DE ESPERA */}
        {activeTab === 'waitlist' && (
          <section className="mt-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex h-10 w-full items-center gap-2.5 rounded-xl border border-white/[0.12] bg-[#0B0B0E] px-3.5 sm:max-w-[320px]">
                <Search className="h-4 w-4 shrink-0 text-[#71717A]" aria-hidden="true" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar correo o proveedor..."
                  className="h-full w-full bg-transparent text-[13.5px] text-white placeholder:text-[#71717A] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all', label: 'Todos' },
                    { id: 'gmail', label: 'Gmail' },
                    { id: 'other', label: 'Otros' },
                    { id: 'consent', label: 'Con permiso' },
                  ] as const
                ).map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setWaitlistFilter(chip.id)}
                    className={`cursor-pointer rounded-lg border px-3 py-1.5 text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                      waitlistFilter === chip.id
                        ? 'border-white bg-white text-[#050507]'
                        : 'border-white/[0.1] bg-[#0B0B0E] text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0B0B0E]">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[13.5px]">
                  <thead className="border-b border-white/[0.08] bg-white/[0.02] text-[12px] font-medium text-[#A1A1AA]">
                    <tr>
                      <th className="px-4 py-3">#</th>
                      <th className="px-4 py-3">Correo</th>
                      <th className="px-4 py-3">Proveedor</th>
                      <th className="px-4 py-3">Fecha</th>
                      <th className="px-4 py-3">Hora</th>
                      <th className="px-4 py-3">Permiso</th>
                      <th className="px-4 py-3">Estado</th>
                      <th className="px-4 py-3 text-right">Copiar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {dashboardLoading && !dashboard ? (
                      <tr>
                        <td colSpan={8} className="px-4 py-12 text-center text-[#71717A]">
                          Cargando registros...
                        </td>
                      </tr>
                    ) : filteredWaitlist.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="px-4 py-12 text-center text-[#71717A]">
                          No hay correos que coincidan con este filtro.
                        </td>
                      </tr>
                    ) : (
                      filteredWaitlist.map((row) => (
                        <tr key={row.id} className="transition-colors hover:bg-white/[0.03]">
                          <td className="px-4 py-3 text-[#71717A] tabular-nums">{row.index}</td>
                          <td className="px-4 py-3 font-medium text-white">{row.email}</td>
                          <td className="px-4 py-3 text-[#D4D4D8]">{row.provider}</td>
                          <td className="px-4 py-3 text-[#D4D4D8] tabular-nums">{row.date}</td>
                          <td className="px-4 py-3 text-[#A1A1AA] tabular-nums">{row.time}</td>
                          <td className="px-4 py-3 text-[#D4D4D8]">{row.consent ? 'Sí' : 'No'}</td>
                          <td className="px-4 py-3 text-[#A1A1AA]">
                            {row.notified ? `Enviado (${row.notifiedAt})` : 'Pendiente'}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => void handleCopyEmail(row)}
                              aria-label={`Copiar ${row.email}`}
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/[0.1] bg-white/[0.03] text-[#A1A1AA] transition-colors hover:bg-white/[0.08] hover:text-white"
                            >
                              {copiedId === row.id ? (
                                <Check className="h-3.5 w-3.5 text-white" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* TAB 2: VISITAS */}
        {activeTab === 'visits' && (
          <section className="mt-6 space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-white/[0.1] bg-[#0B0B0E] p-5">
                <h2 className="font-display text-[15px] font-semibold text-white">
                  Orígenes principales
                </h2>
                <div className="mt-4 space-y-3">
                  {(dashboard?.breakdowns.referrers ?? []).length === 0 ? (
                    <p className="text-[13px] text-[#71717A]">Aún no hay visitas registradas.</p>
                  ) : (
                    dashboard?.breakdowns.referrers.map((item) => (
                      <div key={item.name}>
                        <div className="flex justify-between text-[13px]">
                          <span className="truncate text-[#D4D4D8]">{item.name}</span>
                          <span className="font-medium text-white tabular-nums">{item.count}</span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                          <div
                            className="h-full rounded-full bg-white"
                            style={{ width: `${Math.max((item.count / maxReferrerCount) * 100, 6)}%` }}
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-white/[0.1] bg-[#0B0B0E] p-5">
                <h2 className="font-display text-[15px] font-semibold text-white">Dispositivos</h2>
                <div className="mt-4 space-y-3">
                  {dashboard?.breakdowns.devices.map((item) => (
                    <div key={item.name}>
                      <div className="flex justify-between text-[13px]">
                        <span className="text-[#D4D4D8]">{item.name}</span>
                        <span className="font-medium text-white tabular-nums">{item.count}</span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                        <div
                          className="h-full rounded-full bg-white/85"
                          style={{
                            width:
                              item.count > 0
                                ? `${Math.max((item.count / maxDeviceCount) * 100, 6)}%`
                                : '0%',
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0B0B0E]">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[13.5px]">
                  <thead className="border-b border-white/[0.08] bg-white/[0.02] text-[12px] font-medium text-[#A1A1AA]">
                    <tr>
                      <th className="px-4 py-3">Fecha</th>
                      <th className="px-4 py-3">Hora</th>
                      <th className="px-4 py-3">Página</th>
                      <th className="px-4 py-3">Origen</th>
                      <th className="px-4 py-3">Dispositivo</th>
                      <th className="px-4 py-3">Idioma</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {(dashboard?.visits ?? []).length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-12 text-center text-[#71717A]">
                          Aún no hay visitas registradas desde el arranque del servidor.
                        </td>
                      </tr>
                    ) : (
                      dashboard?.visits.map((v) => (
                        <tr key={v.id} className="transition-colors hover:bg-white/[0.03]">
                          <td className="px-4 py-3 text-[#D4D4D8] tabular-nums">{v.date}</td>
                          <td className="px-4 py-3 text-[#A1A1AA] tabular-nums">{v.time}</td>
                          <td className="px-4 py-3 font-medium text-white">{v.path}</td>
                          <td className="px-4 py-3 text-[#D4D4D8]">{v.referrer}</td>
                          <td className="px-4 py-3 text-[#D4D4D8]">
                            <span className="inline-flex items-center gap-1.5">
                              {renderDeviceIcon(v.device)}
                              {v.device}
                            </span>
                          </td>
                          <td className="px-4 py-3 uppercase text-[#A1A1AA]">{v.locale}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* TAB 3: REDES */}
        {activeTab === 'socials' && (
          <section className="mt-6 grid gap-4 sm:grid-cols-3">
            {(dashboard?.socials ?? []).map((s) => (
              <div key={s.platform} className="rounded-2xl border border-white/[0.1] bg-[#0B0B0E] p-6">
                <p className="text-[12.5px] font-medium text-[#A1A1AA]">{s.handle}</p>
                <h2 className="font-display mt-1 text-[20px] font-bold text-white">{s.name}</h2>
                <p className="font-display mt-5 text-[34px] font-bold tracking-[-0.03em] text-white tabular-nums">
                  {s.clicks}
                </p>
                <p className="mt-1 text-[12px] text-[#71717A]">
                  Último clic: {s.lastClickedAt}
                </p>
              </div>
            ))}
          </section>
        )}
      </main>

      {/* Modal para cambiar contraseña */}
      {pwdModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-[420px] rounded-[24px] border border-white/[0.14] bg-[#0B0B0E] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[19px] font-bold text-white">Cambiar contraseña</h2>
              <button
                type="button"
                onClick={() => setPwdModalOpen(false)}
                aria-label="Cerrar"
                className="cursor-pointer rounded-lg p-1 text-[#A1A1AA] hover:bg-white/[0.08] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleChangePassword} className="mt-5 space-y-3">
              <input
                type="password"
                autoComplete="current-password"
                value={currentPwd}
                onChange={(e) => setCurrentPwd(e.target.value)}
                placeholder="Contraseña actual"
                className="h-11 w-full rounded-xl border border-white/[0.14] bg-[#121216] px-3.5 text-[14px] text-white placeholder:text-[#71717A] focus:border-white/45 focus:outline-none"
              />
              <input
                type="password"
                autoComplete="new-password"
                value={nextPwd}
                onChange={(e) => setNextPwd(e.target.value)}
                placeholder="Nueva contraseña (mín. 8 caracteres)"
                className="h-11 w-full rounded-xl border border-white/[0.14] bg-[#121216] px-3.5 text-[14px] text-white placeholder:text-[#71717A] focus:border-white/45 focus:outline-none"
              />
              <input
                type="password"
                autoComplete="new-password"
                value={nextPwdConfirm}
                onChange={(e) => setNextPwdConfirm(e.target.value)}
                placeholder="Repetir nueva contraseña"
                className="h-11 w-full rounded-xl border border-white/[0.14] bg-[#121216] px-3.5 text-[14px] text-white placeholder:text-[#71717A] focus:border-white/45 focus:outline-none"
              />

              {pwdFeedback && (
                <div
                  className={`flex items-start gap-2 rounded-xl px-3 py-2 text-[12.5px] font-medium ${
                    pwdFeedback.type === 'ok'
                      ? 'border border-white/20 bg-white/10 text-white'
                      : 'border border-[#F87171]/30 bg-[#F87171]/10 text-[#FCA5A5]'
                  }`}
                >
                  {pwdFeedback.type === 'ok' ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  )}
                  <span>{pwdFeedback.text}</span>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPwdModalOpen(false)}
                  className="h-10 cursor-pointer rounded-xl border border-white/[0.12] px-4 text-[13.5px] font-medium text-[#D4D4D8] hover:bg-white/[0.06]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={pwdSubmitting}
                  className="h-10 cursor-pointer rounded-xl bg-white px-4 text-[13.5px] font-semibold text-[#050507] hover:bg-[#E4E4E7] disabled:opacity-60"
                >
                  {pwdSubmitting ? 'Guardando...' : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
