import { AnimatePresence } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { ChildSafetyPage } from './components/ChildSafetyPage';
import { ConfirmationView } from './components/ConfirmationView';
import { DeleteAccountPage } from './components/DeleteAccountPage';
import { IntroSequence } from './components/IntroSequence';
import { LegalNoticePage } from './components/LegalNoticePage';
import { NotFoundPage } from './components/NotFoundPage';
import { PrivacyPolicyPage } from './components/PrivacyPolicyPage';
import { ScreenShell } from './components/ScreenShell';
import { TermsPage } from './components/TermsPage';
import { UnsubscribeView } from './components/UnsubscribeView';
import { WaitlistView } from './components/WaitlistView';
import { I18nProvider, useI18n } from './i18n';

type AppScreen = 'intro' | 'waitlist' | 'confirmation' | 'unsubscribe';

function normalizePathname(rawPath: string): string {
  if (!rawPath || rawPath === '/') {
    return '/';
  }
  const trimmed = rawPath.replace(/\/+$/, '');
  return trimmed || '/';
}

function getCurrentPathname(): string {
  if (typeof window === 'undefined') {
    return '/';
  }
  return normalizePathname(window.location.pathname);
}

function getUnsubscribeTokenFromUrl(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const params = new URLSearchParams(window.location.search);
  const token = params.get('unsubscribe');
  return token && token.trim().length > 0 ? token.trim() : null;
}

function getInitialScreen(): AppScreen {
  if (getUnsubscribeTokenFromUrl()) {
    return 'unsubscribe';
  }
  return 'waitlist';
}

export default function App() {
  return (
    <I18nProvider>
      <AppContent />
    </I18nProvider>
  );
}

function AppContent() {
  const { locale } = useI18n();
  const [pathname, setPathname] = useState<string>(() => getCurrentPathname());
  const [unsubscribeToken, setUnsubscribeToken] = useState<string | null>(() =>
    getUnsubscribeTokenFromUrl(),
  );
  const [screen, setScreen] = useState<AppScreen>(() => getInitialScreen());
  const [pendingAdminEmail, setPendingAdminEmail] = useState<string>('');

  useEffect(() => {
    const handlePopState = () => {
      setPathname(getCurrentPathname());
      setUnsubscribeToken(getUnsubscribeTokenFromUrl());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    let title = 'Punto – Encuentra a las personas que pueden hacer tu idea realidad';
    let description =
      'Conecta con personas con talento, encuentra colaboradores y construye proyectos juntos. Únete a la lista de espera de Punto.';

    if (pathname === '/privacidad') {
      title = 'Política de privacidad – Punto app';
      description =
        'Política de privacidad de Punto app (MCD Group): cómo recopilamos, utilizamos, protegemos y gestionamos los datos de los usuarios.';
    } else if (pathname === '/terminos') {
      title = 'Términos y condiciones – Punto app';
      description =
        'Términos y condiciones de uso de Punto app (MCD Group), la aplicación para emprendedores que buscan cofundador o socio.';
    } else if (pathname === '/aviso-legal') {
      title = 'Aviso legal – Punto app';
      description =
        'Aviso legal e información identificativa de Punto app y MCD Group conforme a la LSSI-CE.';
    } else if (pathname === '/seguridad-infantil') {
      title = 'Estándares de seguridad infantil – Punto app';
      description =
        'Estándares de seguridad infantil de Punto app (MCD Group): directrices sobre conductas prohibidas y protocolos de denuncia CSAE/CSAM.';
    } else if (pathname === '/eliminar-cuenta') {
      title = 'Eliminar cuenta – Punto app';
      description =
        'Cómo solicitar la eliminación de tu cuenta y datos personales en Punto app (MCD Group): desde la app o por correo electrónico.';
    } else if (pathname === '/admin') {
      title = 'Administración – Punto';
      description = 'Panel privado de administración de Punto.';
    } else if (pathname !== '/') {
      title = 'Página no encontrada – Punto app';
    }

    document.title = title;
    let robotsMeta = document.querySelector('meta[name="robots"]');
    if (pathname === '/admin') {
      if (!robotsMeta) {
        robotsMeta = document.createElement('meta');
        robotsMeta.setAttribute('name', 'robots');
        document.head.appendChild(robotsMeta);
      }
      robotsMeta.setAttribute('content', 'noindex, nofollow');
    } else if (robotsMeta) {
      robotsMeta.remove();
    }

    const canonicalUrl = `https://usepunto.com${pathname === '/' ? '/' : pathname}`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', description);
    }
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) {
      ogTitle.setAttribute('content', title);
    }
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) {
      ogDesc.setAttribute('content', description);
    }
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) {
      ogUrl.setAttribute('content', canonicalUrl);
    }
    const canonicalLink = document.querySelector('link[rel="canonical"]');
    if (canonicalLink) {
      canonicalLink.setAttribute('href', canonicalUrl);
    }
  }, [pathname]);

  // Anonymous visit tracking (no cookies, no IP stored, deduplicated per path per session)
  useEffect(() => {
    if (typeof window === 'undefined' || pathname === '/admin') {
      return;
    }
    const key = `punto_visit_${pathname}`;
    try {
      if (window.sessionStorage.getItem(key)) {
        return;
      }
      window.sessionStorage.setItem(key, '1');
    } catch {
      // Ignore storage errors
    }
    void fetch('/api/analytics/visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        path: pathname,
        referrer: document.referrer || '',
        locale,
      }),
      keepalive: true,
    }).catch(() => {
      // Ignore transient analytics failures
    });
  }, [pathname, locale]);

  const navigate = useCallback((targetPath: string) => {
    const normalized = normalizePathname(targetPath);
    if (typeof window !== 'undefined' && normalizePathname(window.location.pathname) !== normalized) {
      window.history.pushState({}, '', normalized);
    }
    setPathname(normalized);
    if (normalized === '/' && screen === 'intro') {
      setScreen('waitlist');
    }
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [screen]);

  const handleIntroComplete = useCallback(() => {
    setScreen((prev) => (prev === 'intro' ? 'waitlist' : prev));
  }, []);

  const handleRegistrationSuccess = useCallback(() => {
    setScreen('confirmation');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleBackToWaitlist = useCallback(() => {
    if (typeof window !== 'undefined' && unsubscribeToken) {
      const url = new URL(window.location.href);
      url.searchParams.delete('unsubscribe');
      setUnsubscribeToken(null);
      window.history.replaceState({}, '', url.pathname + url.search);
    }
    setScreen('waitlist');
  }, [unsubscribeToken]);

  if (pathname === '/privacidad') {
    return <PrivacyPolicyPage onNavigate={navigate} />;
  }

  if (pathname === '/terminos') {
    return <TermsPage onNavigate={navigate} />;
  }

  if (pathname === '/aviso-legal') {
    return <LegalNoticePage onNavigate={navigate} />;
  }

  if (pathname === '/seguridad-infantil') {
    return <ChildSafetyPage onNavigate={navigate} />;
  }

  if (pathname === '/eliminar-cuenta') {
    return <DeleteAccountPage onNavigate={navigate} />;
  }

  if (pathname === '/admin') {
    return <AdminPanel initialEmail={pendingAdminEmail} onNavigate={navigate} />;
  }

  if (pathname !== '/') {
    return <NotFoundPage onNavigate={navigate} />;
  }

  if (screen === 'waitlist') {
    return (
      <WaitlistView
        onSuccess={handleRegistrationSuccess}
        onNavigate={navigate}
        onAdminDetected={(adminEmail) => {
          setPendingAdminEmail(adminEmail);
          navigate('/admin');
        }}
      />
    );
  }

  return (
    <div className="relative min-h-dvh overflow-x-hidden bg-[#050507] text-[#F5F5F7]">
      <ScreenShell dark>
        <AnimatePresence mode="wait">
          {screen === 'intro' && (
            <IntroSequence key="intro" onComplete={handleIntroComplete} />
          )}

          {screen === 'confirmation' && (
            <ConfirmationView
              key="confirmation"
              onBack={handleBackToWaitlist}
              onNavigate={navigate}
            />
          )}

          {screen === 'unsubscribe' && unsubscribeToken && (
            <UnsubscribeView
              key="unsubscribe"
              token={unsubscribeToken}
              onGoHome={handleBackToWaitlist}
              onNavigate={navigate}
            />
          )}
        </AnimatePresence>
      </ScreenShell>
    </div>
  );
}
