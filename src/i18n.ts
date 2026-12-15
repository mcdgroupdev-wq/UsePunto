import {
  createContext,
  createElement,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

export type Locale = 'es' | 'en';

const STORAGE_KEY = 'punto_locale';

export const TRANSLATIONS = {
  es: {
    languageSwitcherLabel: 'Selector de idioma',
    nav: {
      ariaLabel: 'Navegación principal',
      howItWorks: 'Cómo funciona',
      appShowcase: 'Pantallas',
      waitlist: 'Lista de espera',
      primaryCta: 'Unirme a la lista',
    },
    hero: {
      headline: 'Tienes una idea. Encuentra a las personas que pueden hacerla realidad.',
      subtitle:
        'Conecta con personas con talento, encuentra colaboradores y construye proyectos juntos.',
      primaryCta: 'Unirme a la lista de espera',
      screenDiscoverAlt: 'Captura real de la pantalla Descubrir en la app Punto',
      screenMatchesAlt: 'Captura real de la pantalla Matches en la app Punto',
    },
    carousel: {
      ariaLabel: 'Aspectos clave de Punto',
      dotsAria: 'Cambiar tarjeta informativa',
      items: [
        {
          id: 'punto',
          title: 'Punto',
          body: 'Conecta con emprendedores, desarrolladores y diseñadores para construir proyectos reales juntos.',
        },
        {
          id: 'discover',
          title: 'Descubrir',
          body: 'Explora perfiles con habilidades claras, intereses en común y lo que están construyendo.',
        },
        {
          id: 'matches',
          title: 'Matches',
          body: 'Cuando hay interés mutuo, el match abre el chat directamente sin ruido.',
        },
        {
          id: 'projects',
          title: 'Proyectos',
          body: 'Publica tu iniciativa en fase de idea o MVP y suma talento al equipo.',
        },
      ],
    },
    story: {
      problem: {
        visualLabel: 'El reto',
        visualNodes: ['Tu idea', 'Sin equipo', 'Redes genéricas'],
        heading: 'El problema',
        lines: [
          'Tienes una idea y ganas de crear.',
          'Pero empezar solo frena el impulso.',
          'Encontrar a alguien compatible cuesta demasiado.',
        ],
      },
      solution: {
        visualLabel: 'Conexión real',
        visualNodes: ['Habilidades', 'Visión común', 'Proyecto'],
        heading: 'La solución',
        lines: [
          'Un espacio pensado solo para construir.',
          'Perfiles claros, intereses alineados y proyectos reales.',
        ],
      },
      buildTogether: {
        heading: 'Construimos juntos.',
        lines: [
          'Punto nace en MCD Group para que ninguna buena idea se quede sin equipo.',
          'Apúntate hoy y te avisaremos el primer día de lanzamiento.',
        ],
      },
    },
    howItWorks: {
      eyebrow: 'Cómo funciona',
      title: 'Tres pasos para formar equipo.',
      steps: [
        {
          number: '01',
          title: 'Descubre personas con habilidades e intereses diferentes.',
          description:
            'Explora perfiles complementarios en producto, diseño, desarrollo o negocio.',
        },
        {
          number: '02',
          title: 'Conecta con quienes comparten tu visión.',
          description:
            'Haz match cuando haya interés mutuo y empieza a conversar directamente.',
        },
        {
          number: '03',
          title: 'Crea proyectos y construye algo juntos.',
          description:
            'Publica iniciativas en marcha y suma colaboradores compatibles.',
        },
      ],
    },
    showcase: {
      eyebrow: 'La app por dentro',
      title: 'Pantallas reales de Punto',
      subtitle: 'Descubrir, Proyectos, Matches y Perfil.',
      tabsAria: 'Pantallas reales de Punto',
      screens: [
        {
          id: 'discover',
          label: 'Descubrir',
          title: 'Descubrir',
          caption: 'Explora perfiles según habilidades, intereses en común y lo que están construyendo.',
          image:
            '/assets/aistudio/Screenshot_2026-12-14-18-38-11-285_app.rork.g5qa71ndoqsgbq34lfd0p_7501dd1c.jpg',
          alt: 'Captura real de Descubrir en la app Punto mostrando perfil con habilidades y proyecto actual',
        },
        {
          id: 'projects',
          label: 'Proyectos',
          title: 'Proyectos',
          caption: 'Descubre proyectos reales desde fase idea hasta crecimiento y aplica para colaborar.',
          image:
            '/assets/aistudio/Screenshot_2026-12-14-21-28-37-523_app.rork.g5qa71ndoqsgbq34lfd0p_74782558.jpg',
          alt: 'Captura real de Proyectos en la app Punto listando proyectos activos con filtros y botón Aplicar',
        },
        {
          id: 'matches',
          label: 'Matches',
          title: 'Matches',
          caption: 'Cuando dos personas quieren construir juntas, el match abre el chat al instante.',
          image:
            '/assets/aistudio/Screenshot_2026-12-14-21-28-42-878_app.rork.g5qa71ndoqsgbq34lfd0p_fa5b43b6.jpg',
          alt: 'Captura real de Matches en la app Punto mostrando personas interesadas y chats activos',
        },
        {
          id: 'profiles',
          label: 'Perfiles',
          title: 'Perfiles',
          caption: 'Comparte quién eres, tus habilidades, qué buscas y tu progreso dentro de Punto.',
          image:
            '/assets/aistudio/Screenshot_2026-12-14-21-28-08-091_app.rork.g5qa71ndoqsgbq34lfd0p_7786d58c.jpg',
          alt: 'Captura real de Perfil en la app Punto mostrando biografía, estadísticas y habilidades',
        },
      ],
    },
    waitlist: {
      badge: 'Lista de espera',
      headline: 'Sé de los primeros en descubrir Punto.',
      subtitle:
        'Únete a la lista de espera y te avisaremos cuando Punto esté disponible.',
      emailLabel: 'Correo electrónico',
      emailPlaceholder: 'tucorreo@mail.com',
      submitButton: 'Unirme a la lista de espera',
      submittingButton: 'Procesando...',
      consentPrefix: 'Acepto la',
      consentLink: 'Política de privacidad',
      consentSuffix: 'y recibir un aviso por correo cuando Punto esté disponible.',
      note: 'Solo te escribiremos en el lanzamiento.',
      errors: {
        emptyEmail: 'Introduce tu correo electrónico para unirte a la lista de espera.',
        invalidEmail:
          'Revisa el formato de tu correo electrónico (ejemplo: nombre@correo.com).',
        missingConsent: 'Marca la casilla de privacidad para continuar.',
        duplicateEmail: 'Este correo ya está registrado en la lista de espera.',
        generic: 'No pudimos completar tu registro en este momento. Inténtalo de nuevo.',
      },
    },
    confirmation: {
      title: '¡Ya formas parte de la lista de espera!',
      subtitle:
        'Hemos guardado tu correo correctamente. Te avisaremos en cuanto Punto esté disponible.',
      reminderTitle: 'Aviso de lanzamiento',
      reminderBody: 'Solo te escribiremos cuando Punto esté listo.',
      backButton: 'Volver a la página principal',
      socialsLabel: 'Redes sociales de Punto',
      socialsHeading: 'Sigue el desarrollo de Punto',
    },
    unsubscribe: {
      title: 'Preferencias actualizadas',
      subtitle:
        'Tu solicitud de baja ha sido registrada. Si necesitas ayuda adicional, puedes escribirnos en cualquier momento.',
      backButton: 'Volver al inicio',
    },
    counter: {
      loadingAria: 'Cargando contador',
      idleAria: 'Contador',
    },
    footer: {
      tagline: 'Conecta con personas con talento y construye algo juntos.',
      legalAria: 'Enlaces legales y contacto',
      privacy: 'Política de privacidad',
      terms: 'Términos y condiciones',
      legalNotice: 'Aviso legal',
      deleteAccount: 'Eliminar cuenta',
      childSafety: 'Seguridad infantil',
      contact: 'Contacto',
    },
  },
  en: {
    languageSwitcherLabel: 'Language selector',
    nav: {
      ariaLabel: 'Primary navigation',
      howItWorks: 'How it works',
      appShowcase: 'Screens',
      waitlist: 'Waitlist',
      primaryCta: 'Join waitlist',
    },
    hero: {
      headline: 'You have an idea. Find the people who can make it happen.',
      subtitle:
        'Connect with talented people, find collaborators, and build projects together.',
      primaryCta: 'Join the waitlist',
      screenDiscoverAlt: 'Real screenshot of the Discover screen in the Punto app',
      screenMatchesAlt: 'Real screenshot of the Matches screen in the Punto app',
    },
    carousel: {
      ariaLabel: 'Key highlights of Punto',
      dotsAria: 'Switch highlight card',
      items: [
        {
          id: 'punto',
          title: 'Punto',
          body: 'Connect with founders, engineers, and designers to build real projects together.',
        },
        {
          id: 'discover',
          title: 'Discover',
          body: 'Browse profiles with clear skills, shared interests, and active projects.',
        },
        {
          id: 'matches',
          title: 'Matches',
          body: 'When interest is mutual, a match opens the conversation directly without noise.',
        },
        {
          id: 'projects',
          title: 'Projects',
          body: 'Share early-stage or MVP initiatives and bring the right collaborators onboard.',
        },
      ],
    },
    story: {
      problem: {
        visualLabel: 'The hurdle',
        visualNodes: ['Your idea', 'No team yet', 'Generic feeds'],
        heading: 'The problem',
        lines: [
          'You have an idea and the drive to build.',
          'Starting alone slows everything down.',
          'Finding the right co-builder takes too long.',
        ],
      },
      solution: {
        visualLabel: 'Intentional matching',
        visualNodes: ['Skills', 'Shared vision', 'Project'],
        heading: 'The solution',
        lines: [
          'A focused space built strictly for creating.',
          'Clear profiles, aligned vision, and real projects.',
        ],
      },
      buildTogether: {
        heading: 'Building together.',
        lines: [
          'Punto is built by MCD Group so great ideas never stall for lack of a team.',
          'Join the waitlist today and get notified on launch day.',
        ],
      },
    },
    howItWorks: {
      eyebrow: 'How it works',
      title: 'Three steps to form your team.',
      steps: [
        {
          number: '01',
          title: 'Discover people with different skills and interests.',
          description:
            'Browse complementary builders across product, design, engineering, and business.',
        },
        {
          number: '02',
          title: 'Connect with those who share your vision.',
          description:
            'Match on mutual interest and start chatting directly.',
        },
        {
          number: '03',
          title: 'Create projects and build something together.',
          description:
            'Share active initiatives and bring compatible collaborators into your team.',
        },
      ],
    },
    showcase: {
      eyebrow: 'Inside the app',
      title: 'Real screens of Punto',
      subtitle: 'Discover, Projects, Matches, and Profiles.',
      tabsAria: 'Real Punto app screens',
      screens: [
        {
          id: 'discover',
          label: 'Discover',
          title: 'Discover',
          caption: 'Explore builders by skills, shared interests, and what they are currently building.',
          image:
            '/assets/aistudio/Screenshot_2026-12-14-18-38-11-285_app.rork.g5qa71ndoqsgbq34lfd0p_7501dd1c.jpg',
          alt: 'Real Discover screen of the Punto app showing a profile with skills and current project',
        },
        {
          id: 'projects',
          label: 'Projects',
          title: 'Projects',
          caption: 'Browse real idea-stage or growing projects and apply to collaborate directly.',
          image:
            '/assets/aistudio/Screenshot_2026-12-14-21-28-37-523_app.rork.g5qa71ndoqsgbq34lfd0p_74782558.jpg',
          alt: 'Real Projects screen of the Punto app listing active projects with stage filters',
        },
        {
          id: 'matches',
          label: 'Matches',
          title: 'Matches',
          caption: 'When two builders want to team up, a match opens the chat right away.',
          image:
            '/assets/aistudio/Screenshot_2026-12-14-21-28-42-878_app.rork.g5qa71ndoqsgbq34lfd0p_fa5b43b6.jpg',
          alt: 'Real Matches screen of the Punto app showing incoming likes and active chats',
        },
        {
          id: 'profiles',
          label: 'Profiles',
          title: 'Profiles',
          caption: 'Share who you are, your skills, what you are looking for, and your activity.',
          image:
            '/assets/aistudio/Screenshot_2026-12-14-21-28-08-091_app.rork.g5qa71ndoqsgbq34lfd0p_7786d58c.jpg',
          alt: 'Real Profile screen of the Punto app showing bio, stats, and skills',
        },
      ],
    },
    waitlist: {
      badge: 'Waitlist',
      headline: 'Be among the first to discover Punto.',
      subtitle:
        'Join the waitlist and we will let you know as soon as Punto is available.',
      emailLabel: 'Email address',
      emailPlaceholder: 'you@mail.com',
      submitButton: 'Join the waitlist',
      submittingButton: 'Joining...',
      consentPrefix: 'I accept the',
      consentLink: 'Privacy Policy',
      consentSuffix: 'and agree to receive an email when Punto becomes available.',
      note: 'We will only email you when Punto launches.',
      errors: {
        emptyEmail: 'Enter your email address to join the waitlist.',
        invalidEmail: 'Check your email format (example: name@email.com).',
        missingConsent: 'Check the privacy box to continue.',
        duplicateEmail: 'This email is already registered on the waitlist.',
        generic: "We couldn't complete your registration right now. Please try again.",
      },
    },
    confirmation: {
      title: "You're on the waitlist!",
      subtitle:
        'Your email has been saved. We will notify you as soon as Punto is available.',
      reminderTitle: 'Launch alert',
      reminderBody: "We'll only email you when Punto is ready.",
      backButton: 'Back to home',
      socialsLabel: 'Punto social media',
      socialsHeading: 'Follow Punto updates',
    },
    unsubscribe: {
      title: 'Preferences updated',
      subtitle:
        'Your unsubscribe request has been recorded. If you need anything else, feel free to write to us anytime.',
      backButton: 'Back to home',
    },
    counter: {
      loadingAria: 'Loading counter',
      idleAria: 'Counter',
    },
    footer: {
      tagline: 'Connect with talented people and build something together.',
      legalAria: 'Legal links and contact',
      privacy: 'Privacy policy',
      terms: 'Terms and conditions',
      legalNotice: 'Legal notice',
      deleteAccount: 'Delete account',
      childSafety: 'Child safety',
      contact: 'Contact',
    },
  },
} as const;

function detectInitialLocale(): Locale {
  if (typeof window === 'undefined') {
    return 'es';
  }

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'es' || saved === 'en') {
      return saved;
    }
  } catch {
    // Ignorar si localStorage no está disponible
  }

  const browserLang = (window.navigator.language || '').toLowerCase();
  return browserLang.startsWith('es') ? 'es' : 'en';
}

interface I18nContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  t: (typeof TRANSLATIONS)[Locale];
}

const I18nContext = createContext<I18nContextValue>({
  locale: 'es',
  setLocale: () => {},
  t: TRANSLATIONS.es,
});

export function I18nProvider({
  children,
  forcedLocale,
}: {
  children: ReactNode;
  forcedLocale?: Locale;
}) {
  const [locale, setLocaleState] = useState<Locale>(() => forcedLocale ?? detectInitialLocale());

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignorar si localStorage no está disponible
      }
    }
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale;
    }
  }, [locale]);

  return createElement(
    I18nContext.Provider,
    { value: { locale, setLocale, t: TRANSLATIONS[locale] } },
    children,
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
