-- =============================================================================
-- PUNTO (MCD Group) — Credenciales de administrador y analítica de visitas
-- =============================================================================

-- 1. Credenciales hash de administrador (solo accesible vía service_role)
CREATE TABLE IF NOT EXISTS public.admin_config (
  id text PRIMARY KEY CHECK (id = 'primary'),
  email_salt text NOT NULL,
  email_hash text NOT NULL,
  password_salt text NOT NULL,
  password_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_config ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.admin_config FROM anon, authenticated;

DROP POLICY IF EXISTS "Deny all public access on admin_config" ON public.admin_config;
CREATE POLICY "Deny all public access on admin_config"
  ON public.admin_config
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

-- 2. Registro de visitas anónimas (sin IPs ni datos personales)
CREATE TABLE IF NOT EXISTS public.page_visits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  path text NOT NULL CHECK (char_length(path) <= 120),
  referrer text NOT NULL DEFAULT 'Directo' CHECK (char_length(referrer) <= 120),
  device text NOT NULL CHECK (device IN ('Móvil', 'Tablet', 'Ordenador')),
  locale text NOT NULL DEFAULT 'es' CHECK (locale IN ('es', 'en')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_page_visits_created_at
  ON public.page_visits (created_at DESC);

ALTER TABLE public.page_visits ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.page_visits FROM anon, authenticated;

DROP POLICY IF EXISTS "Deny all public access on page_visits" ON public.page_visits;
CREATE POLICY "Deny all public access on page_visits"
  ON public.page_visits
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);
