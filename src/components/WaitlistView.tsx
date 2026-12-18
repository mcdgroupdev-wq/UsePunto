import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Loader2,
  Mail,
} from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { type FormEvent, type MouseEvent, useId, useRef, useState } from 'react';
import { isValidEmail, normalizeEmail, PUNTO_BRAND } from '../config/punto';
import { useI18n } from '../i18n';
import { GalaxyBackdrop } from './GalaxyBackdrop';
import { LanguageToggle } from './LanguageToggle';
import { PhoneMockup } from './PhoneMockup';
import { PuntoBrandMark, PuntoSymbol } from './PuntoLogo';
import { FooterSocialLinks } from './SocialLinks';

interface WaitlistViewProps {
  onSuccess: () => Promise<void> | void;
  onNavigate?: (path: string) => void;
  onAdminDetected?: (email: string) => void;
}

type WaitlistErrorKey = 'emptyEmail' | 'invalidEmail' | 'missingConsent' | 'generic';

const HERO_DISCOVER_IMG =
  '/assets/aistudio/Screenshot_2026-12-14-18-38-11-285_app.rork.g5qa71ndoqsgbq34lfd0p_7501dd1c.jpg';
const HERO_MATCHES_IMG =
  '/assets/aistudio/Screenshot_2026-12-14-21-28-42-878_app.rork.g5qa71ndoqsgbq34lfd0p_fa5b43b6.jpg';

const SCROLL_REVEAL_TRANSITION = {
  duration: 0.58,
  ease: [0.16, 1, 0.3, 1] as const,
};

function ProblemSketchCard({ label, nodes }: { label: string; nodes: readonly string[] }) {
  return (
    <div className="w-full max-w-[250px] rounded-[26px] border border-white/15 bg-[#E6E6EA] p-4.5 text-[#0B0B0D] shadow-[0_18px_45px_rgba(0,0,0,0.45)]">
      <div className="flex items-center justify-between text-[11px] font-semibold tracking-[0.02em] text-[#52525B]">
        <span>{label}</span>
        <span>×</span>
      </div>
      <div className="mt-3.5 space-y-2">
        <div className="flex items-center justify-between rounded-xl border border-black/15 bg-white/85 px-3 py-2 text-[12px] font-medium">
          <span>{nodes[0]}</span>
          <span className="h-2 w-2 rounded-full bg-[#0B0B0D]" />
        </div>
        <div className="text-center text-[11px] text-[#71717A]">— ? —</div>
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-dashed border-black/25 bg-black/[0.03] px-2 py-2 text-center text-[11px] font-medium text-[#3F3F46]">
            {nodes[1]}
          </div>
          <div className="rounded-xl border border-dashed border-black/25 bg-black/[0.03] px-2 py-2 text-center text-[11px] font-medium text-[#3F3F46]">
            {nodes[2]}
          </div>
        </div>
      </div>
    </div>
  );
}

function SolutionSketchCard({ label, nodes }: { label: string; nodes: readonly string[] }) {
  return (
    <div className="w-full max-w-[250px] rounded-[26px] border border-white/15 bg-[#EFEFF3] p-4.5 text-[#0B0B0D] shadow-[0_18px_45px_rgba(0,0,0,0.45)]">
      <div className="flex items-center justify-between text-[11px] font-semibold tracking-[0.02em] text-[#52525B]">
        <span>{label}</span>
        <span>Punto</span>
      </div>
      <div className="mt-3.5 space-y-2">
        <div className="flex items-center gap-2">
          <div className="flex-1 rounded-xl border border-black/15 bg-white px-2.5 py-2 text-center text-[11px] font-semibold">
            {nodes[0]}
          </div>
          <span className="text-[12px] font-bold text-[#52525B]">+</span>
          <div className="flex-1 rounded-xl border border-black/15 bg-white px-2.5 py-2 text-center text-[11px] font-semibold">
            {nodes[1]}
          </div>
        </div>
        <div className="text-center text-[12px] text-[#52525B]">↓</div>
        <div className="flex items-center justify-between rounded-xl bg-[#0B0B0D] px-3.5 py-2 text-[12px] font-semibold text-white">
          <span>{nodes[2]}</span>
          <span className="text-[11px] text-white/75">Match</span>
        </div>
      </div>
    </div>
  );
}

function BrandBlueprintCard() {
  return (
    <div className="relative flex h-[200px] w-full max-w-[225px] items-center justify-center overflow-hidden rounded-[26px] border border-white/15 bg-[#E4E4E8] p-4 text-[#0B0B0D] shadow-[0_18px_45px_rgba(0,0,0,0.45)]">
      <svg
        viewBox="0 0 220 200"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
        aria-hidden="true"
      >
        <line x1="20" y1="28" x2="200" y2="28" stroke="#0B0B0D" strokeWidth="0.7" strokeDasharray="3 3" />
        <line x1="20" y1="172" x2="200" y2="172" stroke="#0B0B0D" strokeWidth="0.7" strokeDasharray="3 3" />
        <line x1="36" y1="16" x2="36" y2="184" stroke="#0B0B0D" strokeWidth="0.7" strokeDasharray="3 3" />
        <line x1="184" y1="16" x2="184" y2="184" stroke="#0B0B0D" strokeWidth="0.7" strokeDasharray="3 3" />
        <rect x="46" y="38" width="128" height="124" rx="28" fill="none" stroke="#0B0B0D" strokeWidth="1" />
        <circle cx="110" cy="100" r="46" fill="none" stroke="#0B0B0D" strokeWidth="0.8" />
      </svg>
      <div className="relative z-10 flex flex-col items-center">
        <PuntoSymbol size={66} tone="dark" />
        <span className="mt-1 font-display text-[11px] font-semibold tracking-[0.06em] uppercase text-[#52525B]">
          Punto · MCD
        </span>
      </div>
    </div>
  );
}

export function WaitlistView({ onSuccess, onNavigate, onAdminDetected }: WaitlistViewProps) {
  const { t } = useI18n();
  const emailInputId = useId();
  const feedbackMessageId = useId();
  const consentCheckboxId = useId();
  const emailInputRef = useRef<HTMLInputElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);

  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [activeScreenId, setActiveScreenId] = useState<string>(t.showcase.screens[0].id);
  const [email, setEmail] = useState('');
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorKey, setErrorKey] = useState<WaitlistErrorKey | null>(null);
  const [hasDuplicateNotice, setHasDuplicateNotice] = useState(false);

  // Animación continua vinculada al scroll en portada (aparece al subir / se desvanece al bajar)
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroPhonesOpacity = useTransform(heroScroll, [0, 0.78], [1, 0]);
  const heroPhonesY = useTransform(heroScroll, [0, 1], [0, -56]);
  const heroCopyOpacity = useTransform(heroScroll, [0.05, 0.85], [1, 0]);
  const heroCopyY = useTransform(heroScroll, [0, 1], [0, -36]);

  // Progreso animado fluido en la línea vertical narrativa
  const { scrollYProgress: timelineScroll } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 65%'],
  });
  const timelineScaleY = useSpring(timelineScroll, {
    stiffness: 160,
    damping: 26,
    restDelta: 0.001,
  });

  const errorMessage = errorKey ? t.waitlist.errors[errorKey] : null;
  const duplicateNotice = hasDuplicateNotice ? t.waitlist.errors.duplicateEmail : null;

  const activeSlide = t.carousel.items[activeSlideIndex] ?? t.carousel.items[0];
  const selectedScreen =
    t.showcase.screens.find((item) => item.id === activeScreenId) ?? t.showcase.screens[0];

  function handleInternalLink(event: MouseEvent<HTMLAnchorElement>, path: string) {
    if (
      onNavigate &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.shiftKey &&
      !event.altKey &&
      event.button === 0
    ) {
      event.preventDefault();
      onNavigate(path);
    }
  }

  function scrollToWaitlist(focusInput = true) {
    if (typeof document === 'undefined') {
      return;
    }
    const target = document.getElementById('lista-de-espera');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    if (focusInput) {
      window.setTimeout(() => {
        emailInputRef.current?.focus({ preventScroll: true });
      }, 360);
    }
  }

  function scrollToSection(id: string) {
    if (typeof document === 'undefined') {
      return;
    }
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) {
      return;
    }

    const normalized = normalizeEmail(email);
    if (!normalized) {
      setHasDuplicateNotice(false);
      setErrorKey('emptyEmail');
      return;
    }
    if (!isValidEmail(normalized)) {
      setHasDuplicateNotice(false);
      setErrorKey('invalidEmail');
      return;
    }

    // Server-side check: never exposes the admin email in client code.
    if (onAdminDetected) {
      try {
        const checkRes = await fetch('/api/admin/check-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: normalized }),
        });
        if (checkRes.ok) {
          const checkJson = (await checkRes.json()) as { isAdmin?: boolean };
          if (checkJson.isAdmin === true) {
            setEmail('');
            onAdminDetected(normalized);
            return;
          }
        }
      } catch {
        // Proceed with normal waitlist signup if admin check endpoint is unavailable
      }
    }

    if (!marketingConsent) {
      setHasDuplicateNotice(false);
      setErrorKey('missingConsent');
      return;
    }

    setErrorKey(null);
    setHasDuplicateNotice(false);
    setSubmitting(true);

    try {
      const response = await fetch('/api/waitlist/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: normalized,
          marketingConsent: true,
        }),
      });

      const payload = (await response.json().catch(() => null)) as
        | { ok?: boolean; duplicate?: boolean; message?: string }
        | null;

      if (response.status === 409 || payload?.duplicate === true) {
        setHasDuplicateNotice(true);
        return;
      }

      if (response.status === 400) {
        setErrorKey('invalidEmail');
        return;
      }

      if (!response.ok || payload?.ok === false) {
        setErrorKey('generic');
        return;
      }

      await onSuccess();
    } catch {
      setErrorKey('generic');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div id="top" className="relative min-h-dvh bg-[#030306] text-[#F5F5F7] selection:bg-white selection:text-[#030306]">
      {/* Fondo galaxia con capturas reales al ~28% de opacidad y parallax */}
      <GalaxyBackdrop />

      {/* Barra superior flotante limpia */}
      <div className="sticky top-3 z-40 mx-auto w-full max-w-[960px] px-4 sm:px-6">
        <header className="flex h-13 items-center justify-between gap-2 rounded-full border border-white/[0.12] bg-[#0B0B0E]/80 px-3.5 shadow-[0_12px_40px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:h-14 sm:px-5">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              if (typeof window !== 'undefined') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            className="inline-flex shrink-0 items-center rounded-full py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
            aria-label="Punto"
          >
            <PuntoBrandMark symbolSize={26} tone="light" />
          </a>

          <nav
            aria-label={t.nav.ariaLabel}
            className="hidden items-center gap-7 text-[13.5px] font-medium text-[#A1A1AA] md:flex"
          >
            <a
              href="#como-funciona"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('como-funciona');
              }}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-white"
            >
              {t.nav.howItWorks}
            </a>
            <a
              href="#app"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('app');
              }}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-white"
            >
              {t.nav.appShowcase}
            </a>
            <a
              href="#lista-de-espera"
              onClick={(e) => {
                e.preventDefault();
                scrollToWaitlist(true);
              }}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-white"
            >
              {t.nav.waitlist}
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <LanguageToggle variant="dark" />
            <button
              type="button"
              onClick={() => scrollToWaitlist(true)}
              className="inline-flex h-8.5 cursor-pointer items-center justify-center rounded-full bg-white px-3.5 text-[12px] font-semibold text-[#050507] transition-colors hover:bg-[#E4E4E7] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/25 whitespace-nowrap shrink-0 sm:h-9 sm:px-4.5 sm:text-[13px]"
            >
              {t.nav.primaryCta}
            </button>
          </div>
        </header>
      </div>

      <main className="relative z-10 overflow-x-clip">
        {/* 1. PORTADA PRINCIPAL: limpia, sin texto innecesario y con scroll parallax */}
        <section ref={heroRef} className="relative pt-8 pb-16 sm:pt-12 sm:pb-24">
          <div className="mx-auto max-w-[900px] px-5 text-center sm:px-8">
            <motion.div
              style={{
                opacity: heroPhonesOpacity,
                y: heroPhonesY,
              }}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="relative mx-auto flex max-w-[520px] flex-col items-center"
            >
              <div className="relative flex items-end justify-center gap-4 pt-2 sm:gap-6">
                <div className="relative z-10 w-[224px] sm:w-[252px]">
                  <PhoneMockup
                    src={HERO_DISCOVER_IMG}
                    alt={t.hero.screenDiscoverAlt}
                    priority
                    darkFrame
                  />
                </div>

                <div className="hidden w-[200px] sm:block">
                  <PhoneMockup
                    src={HERO_MATCHES_IMG}
                    alt={t.hero.screenMatchesAlt}
                    priority
                    darkFrame
                  />
                </div>
              </div>

              <div className="mt-6 select-none">
                <p className="font-display text-[46px] leading-none font-bold tracking-[-0.045em] text-white sm:text-[62px]">
                  {PUNTO_BRAND.name}
                </p>
              </div>
            </motion.div>

            <motion.div
              style={{
                opacity: heroCopyOpacity,
                y: heroCopyY,
              }}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="mt-7"
            >
              <h1
                className="font-display mx-auto max-w-[20ch] text-[34px] leading-[1.06] font-bold tracking-[-0.035em] text-white sm:text-[50px]"
                style={{ textWrap: 'balance' }}
              >
                {t.hero.headline}
              </h1>

              <p
                className="mx-auto mt-4 max-w-[42ch] text-[15.5px] leading-[1.58] text-[#A1A1AA] sm:text-[18px]"
                style={{ textWrap: 'balance' }}
              >
                {t.hero.subtitle}
              </p>

              <div className="mt-7 flex justify-center">
                <button
                  type="button"
                  onClick={() => scrollToWaitlist(true)}
                  className="group inline-flex h-[54px] w-full max-w-[320px] cursor-pointer items-center justify-center gap-2.5 rounded-full bg-white px-8 text-[15px] font-semibold text-[#050507] shadow-[0_14px_34px_rgba(255,255,255,0.16)] transition-transform duration-150 hover:scale-[1.02] hover:bg-[#E4E4E7] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/30 whitespace-nowrap sm:w-auto"
                >
                  <span>{t.hero.primaryCta}</span>
                  <ArrowRight
                    className="h-[18px] w-[18px] transition-transform duration-150 group-hover:translate-x-1"
                    strokeWidth={2.1}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 2. TARJETA INTERACTIVA CON PUNTOS (entra y sale fluidamente al hacer scroll) */}
        <motion.section
          aria-label={t.carousel.ariaLabel}
          initial={{ opacity: 0, y: 36, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.25 }}
          transition={SCROLL_REVEAL_TRANSITION}
          className="py-10 sm:py-16"
        >
          <div className="mx-auto max-w-[660px] px-5 sm:px-8">
            <div className="rounded-[28px] border border-white/[0.12] bg-[#0B0B0E]/85 p-7 text-left shadow-[0_24px_60px_rgba(0,0,0,0.6)] backdrop-blur-md sm:p-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSlide.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                >
                  <h2 className="font-display text-[22px] font-bold tracking-[-0.025em] text-white sm:text-[26px]">
                    {activeSlide.title}
                  </h2>
                  <p className="mt-3 text-[16px] leading-[1.6] text-[#D4D4D8] sm:text-[17.5px]">
                    {activeSlide.body}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div
              role="tablist"
              aria-label={t.carousel.dotsAria}
              className="mt-6 flex items-center justify-center gap-2.5"
            >
              {t.carousel.items.map((item, idx) => {
                const isActive = idx === activeSlideIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={item.title}
                    onClick={() => setActiveSlideIndex(idx)}
                    className={`h-2 cursor-pointer rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${
                      isActive ? 'w-8 bg-white' : 'w-2 bg-white/25 hover:bg-white/45'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </motion.section>

        {/* 3. NARRATIVA VERTICAL FLUIDA (aparece y desaparece al subir y bajar) */}
        <section className="py-16 sm:py-24">
          <div className="mx-auto max-w-[740px] px-5 sm:px-8">
            <div ref={timelineRef} className="relative pl-8 sm:pl-12">
              {/* Carril base + barra de progreso animada según scroll */}
              <div
                aria-hidden="true"
                className="absolute top-2 bottom-4 left-[9px] w-[1.5px] bg-white/[0.1] sm:left-[11px]"
              />
              <motion.div
                aria-hidden="true"
                style={{ scaleY: timelineScaleY }}
                className="absolute top-2 bottom-4 left-[9px] w-[1.5px] origin-top bg-gradient-to-b from-white/70 via-white to-white/75 shadow-[0_0_12px_rgba(255,255,255,0.45)] sm:left-[11px]"
              />

              {/* Capítulo 1: El problema */}
              <motion.article
                initial={{ opacity: 0, y: 40, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: false, amount: 0.2 }}
                transition={SCROLL_REVEAL_TRANSITION}
                className="relative pb-20 sm:pb-24"
              >
                <ProblemSketchCard
                  label={t.story.problem.visualLabel}
                  nodes={t.story.problem.visualNodes}
                />

                <div className="relative mt-8">
                  <span
                    aria-hidden="true"
                    className="absolute top-3 -left-[30px] h-3.5 w-3.5 rounded-full border-2 border-[#030306] bg-white shadow-[0_0_14px_rgba(255,255,255,0.55)] sm:-left-[44px]"
                  />
                  <h2 className="font-display text-[32px] leading-[1.1] font-bold tracking-[-0.03em] text-white sm:text-[42px]">
                    {t.story.problem.heading}
                  </h2>

                  <div className="mt-5 space-y-3 text-[17px] leading-[1.6] text-[#D4D4D8] sm:text-[19px]">
                    {t.story.problem.lines.map((line, i) => (
                      <p key={i} className={i === t.story.problem.lines.length - 1 ? 'text-[#A1A1AA]' : ''}>
                        {line}
                      </p>
                    ))}
                  </div>
                </div>
              </motion.article>

              {/* Capítulo 2: La solución */}
              <motion.article
                initial={{ opacity: 0, y: 40, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: false, amount: 0.2 }}
                transition={SCROLL_REVEAL_TRANSITION}
                className="relative pb-20 sm:pb-24"
              >
                <SolutionSketchCard
                  label={t.story.solution.visualLabel}
                  nodes={t.story.solution.visualNodes}
                />

                <div className="relative mt-8">
                  <span
                    aria-hidden="true"
                    className="absolute top-3 -left-[30px] h-3.5 w-3.5 rounded-full border-2 border-[#030306] bg-white shadow-[0_0_14px_rgba(255,255,255,0.55)] sm:-left-[44px]"
                  />
                  <h2 className="font-display text-[32px] leading-[1.1] font-bold tracking-[-0.03em] text-white sm:text-[42px]">
                    {t.story.solution.heading}
                  </h2>

                  <div className="mt-5 space-y-3 text-[17px] leading-[1.6] text-[#D4D4D8] sm:text-[19px]">
                    {t.story.solution.lines.map((line, i) => (
                      <p key={i} className={i === t.story.solution.lines.length - 1 ? 'text-[#A1A1AA]' : ''}>
                        {line}
                      </p>
                    ))}
                  </div>
                </div>
              </motion.article>

              {/* Capítulo 3: Cómo funciona (01, 02, 03) */}
              <article id="como-funciona" className="relative scroll-mt-24 pb-20 sm:pb-24">
                <motion.div
                  initial={{ opacity: 0, y: 32 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: 0.25 }}
                  transition={SCROLL_REVEAL_TRANSITION}
                  className="relative"
                >
                  <span
                    aria-hidden="true"
                    className="absolute top-3 -left-[30px] h-3.5 w-3.5 rounded-full border-2 border-[#030306] bg-white shadow-[0_0_14px_rgba(255,255,255,0.55)] sm:-left-[44px]"
                  />
                  <p className="text-[13px] font-semibold tracking-[0.04em] uppercase text-[#A1A1AA]">
                    {t.howItWorks.eyebrow}
                  </p>
                  <h2
                    className="font-display mt-2 text-[32px] leading-[1.1] font-bold tracking-[-0.03em] text-white sm:text-[40px]"
                    style={{ textWrap: 'balance' }}
                  >
                    {t.howItWorks.title}
                  </h2>
                </motion.div>

                <div className="mt-8 space-y-4">
                  {t.howItWorks.steps.map((step, index) => (
                    <motion.div
                      key={step.number}
                      initial={{ opacity: 0, x: -18, y: 24 }}
                      whileInView={{ opacity: 1, x: 0, y: 0 }}
                      viewport={{ once: false, amount: 0.25 }}
                      transition={{
                        duration: 0.5,
                        delay: index * 0.06,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="rounded-[24px] border border-white/[0.1] bg-[#0B0B0E]/85 p-6 backdrop-blur-md sm:p-7"
                    >
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:gap-5">
                        <span className="font-display text-[14px] font-bold tracking-[0.06em] text-white/75 tabular-nums shrink-0">
                          {step.number}
                        </span>
                        <div>
                          <h3 className="font-display text-[19px] leading-[1.3] font-semibold tracking-[-0.02em] text-white sm:text-[21px]">
                            {step.title}
                          </h3>
                          <p className="mt-1.5 text-[15px] leading-[1.58] text-[#A1A1AA]">
                            {step.description}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </article>

              {/* Capítulo 4: Construimos juntos */}
              <motion.article
                initial={{ opacity: 0, y: 40, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: false, amount: 0.2 }}
                transition={SCROLL_REVEAL_TRANSITION}
                className="relative"
              >
                <BrandBlueprintCard />

                <div className="relative mt-8">
                  <span
                    aria-hidden="true"
                    className="absolute top-3 -left-[30px] h-3.5 w-3.5 rounded-full border-2 border-[#030306] bg-white/85 sm:-left-[44px]"
                  />
                  <h2 className="font-display text-[32px] leading-[1.1] font-bold tracking-[-0.03em] text-white sm:text-[42px]">
                    {t.story.buildTogether.heading}
                  </h2>

                  <div className="mt-5 space-y-3 text-[17px] leading-[1.6] text-[#D4D4D8] sm:text-[18.5px]">
                    {t.story.buildTogether.lines.map((line, i) => (
                      <p key={i} className={i > 0 ? 'text-[#A1A1AA]' : ''}>
                        {line}
                      </p>
                    ))}
                  </div>
                </div>
              </motion.article>
            </div>
          </div>
        </section>

        {/* 4. MOSTRAR LA APP (Escenario oscuro con capturas reales nítidas) */}
        <motion.section
          id="app"
          initial={{ opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.14 }}
          transition={SCROLL_REVEAL_TRANSITION}
          className="scroll-mt-24 py-10 sm:py-16"
        >
          <div className="mx-auto max-w-[1040px] px-4 sm:px-8">
            <div className="rounded-[34px] border border-white/[0.11] bg-gradient-to-b from-[#0E0E13]/92 via-[#09090D]/92 to-[#050508]/95 px-5 py-14 text-center backdrop-blur-xl sm:px-10 sm:py-20">
              <p className="text-[13px] font-semibold tracking-[0.04em] uppercase text-[#A1A1AA]">
                {t.showcase.eyebrow}
              </p>
              <h2
                className="font-display mx-auto mt-3 max-w-[16ch] text-[34px] leading-[1.06] font-bold tracking-[-0.035em] text-white sm:text-[48px]"
                style={{ textWrap: 'balance' }}
              >
                {t.showcase.title}
              </h2>
              <p className="mx-auto mt-3 max-w-[46ch] text-[15.5px] leading-[1.6] text-[#A1A1AA] sm:text-[17px]">
                {t.showcase.subtitle}
              </p>

              {/* Selector interactivo de pantallas */}
              <div
                role="tablist"
                aria-label={t.showcase.tabsAria}
                className="mx-auto mt-8 inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.04] p-1.5"
              >
                {t.showcase.screens.map((screen) => {
                  const isActive = screen.id === selectedScreen.id;
                  return (
                    <button
                      key={screen.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveScreenId(screen.id)}
                      className={`cursor-pointer rounded-full px-4 py-2 text-[13px] font-semibold transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/35 ${
                        isActive
                          ? 'bg-white text-[#050507]'
                          : 'text-[#A1A1AA] hover:text-white'
                      }`}
                    >
                      {screen.label}
                    </button>
                  );
                })}
              </div>

              {/* Teléfono protagonista recto y nítido con transición suave */}
              <div className="mt-10 flex min-h-[580px] items-start justify-center">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedScreen.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <PhoneMockup
                      src={selectedScreen.image}
                      alt={selectedScreen.alt}
                      label={selectedScreen.title}
                      caption={selectedScreen.caption}
                      size="lg"
                      darkFrame
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Tira rápida de las 4 capturas reales nítidas en desktop */}
              <div className="mt-12 hidden grid-cols-4 gap-5 border-t border-white/[0.08] pt-10 lg:grid">
                {t.showcase.screens.map((screen) => {
                  const isActive = screen.id === selectedScreen.id;
                  return (
                    <button
                      key={screen.id}
                      type="button"
                      onClick={() => setActiveScreenId(screen.id)}
                      className={`group flex cursor-pointer flex-col items-center rounded-2xl border p-4 text-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/35 ${
                        isActive
                          ? 'border-white/30 bg-white/[0.06]'
                          : 'border-white/[0.06] bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]'
                      }`}
                    >
                      <PhoneMockup
                        src={screen.image}
                        alt={screen.alt}
                        size="sm"
                        darkFrame
                      />
                      <span className="mt-4 font-display text-[14px] font-semibold text-white">
                        {screen.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.section>

        {/* 5. LISTA DE ESPERA PRIORITARIA (aparece y desaparece fluidamente al hacer scroll) */}
        <motion.section
          id="lista-de-espera"
          initial={{ opacity: 0, y: 40, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={SCROLL_REVEAL_TRANSITION}
          className="scroll-mt-20 py-20 sm:py-28"
        >
          <div className="mx-auto max-w-[540px] px-5 text-center sm:px-8">
            <div className="rounded-[32px] border border-white/[0.11] bg-[#0B0B0E]/88 p-6 shadow-[0_28px_80px_rgba(0,0,0,0.7)] backdrop-blur-xl sm:p-10">
              <div className="inline-flex items-center justify-center rounded-full border border-white/[0.15] bg-white/[0.04] px-4 py-1.5 text-[12px] font-medium text-[#D4D4D8]">
                {t.waitlist.badge}
              </div>

              <h2
                className="font-display mx-auto mt-5 max-w-[18ch] text-[32px] leading-[1.08] font-bold tracking-[-0.035em] text-white sm:text-[42px]"
                style={{ textWrap: 'balance' }}
              >
                {t.waitlist.headline}
              </h2>

              <p
                className="mx-auto mt-3.5 max-w-[38ch] text-[15.5px] leading-[1.6] text-[#A1A1AA] sm:text-[16.5px]"
                style={{ textWrap: 'balance' }}
              >
                {t.waitlist.subtitle}
              </p>

              <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-3.5 text-left">
                <div>
                  <label htmlFor={emailInputId} className="sr-only">
                    {t.waitlist.emailLabel}
                  </label>
                  <div
                    className={`group flex h-[56px] items-center gap-3 rounded-2xl border bg-[#121216] px-5 transition-all duration-150 ${
                      errorMessage
                        ? 'border-[#F87171]/70 ring-4 ring-[#F87171]/15'
                        : duplicateNotice
                          ? 'border-[#FBBF24]/70 ring-4 ring-[#FBBF24]/15'
                          : 'border-white/[0.14] focus-within:border-white/45 focus-within:ring-4 focus-within:ring-white/[0.08]'
                    }`}
                  >
                    <Mail
                      className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                        errorMessage
                          ? 'text-[#F87171]'
                          : duplicateNotice
                            ? 'text-[#FBBF24]'
                            : 'text-[#71717A] group-focus-within:text-white'
                      }`}
                      strokeWidth={1.85}
                      aria-hidden="true"
                    />
                    <input
                      ref={emailInputRef}
                      id={emailInputId}
                      type="email"
                      name="email"
                      autoComplete="email"
                      inputMode="email"
                      value={email}
                      disabled={submitting}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errorKey) {
                          setErrorKey(null);
                        }
                        if (hasDuplicateNotice) {
                          setHasDuplicateNotice(false);
                        }
                      }}
                      placeholder={t.waitlist.emailPlaceholder}
                      aria-invalid={Boolean(errorMessage || duplicateNotice)}
                      aria-describedby={
                        errorMessage || duplicateNotice ? feedbackMessageId : undefined
                      }
                      className="dark-autofill h-full w-full bg-transparent text-[15.5px] text-white placeholder:text-[#71717A] focus:outline-none disabled:opacity-60"
                    />
                  </div>

                  {duplicateNotice && !errorMessage && (
                    <div
                      id={feedbackMessageId}
                      role="status"
                      aria-live="polite"
                      className="mt-2.5 flex items-start gap-2 rounded-2xl border border-[#FBBF24]/30 bg-[#FBBF24]/10 px-4 py-2.5 text-[13px] leading-snug font-medium text-[#FDE68A]"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#FBBF24]"
                        aria-hidden="true"
                      />
                      <span>{duplicateNotice}</span>
                    </div>
                  )}

                  {errorMessage && (
                    <div
                      id={feedbackMessageId}
                      role="alert"
                      className="mt-2.5 flex items-start gap-2 rounded-2xl border border-[#F87171]/30 bg-[#F87171]/10 px-4 py-2.5 text-[13px] leading-snug font-medium text-[#FCA5A5]"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{errorMessage}</span>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="group flex h-[56px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl bg-white px-6 text-[15.5px] font-semibold text-[#050507] shadow-[0_14px_34px_rgba(255,255,255,0.14)] transition-transform duration-150 hover:scale-[1.01] hover:bg-[#E4E4E7] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/30 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-[18px] w-[18px] animate-spin" aria-hidden="true" />
                      <span>{t.waitlist.submittingButton}</span>
                    </>
                  ) : (
                    <>
                      <span>{t.waitlist.submitButton}</span>
                      <ArrowRight
                        className="h-[18px] w-[18px] transition-transform duration-150 group-hover:translate-x-1"
                        strokeWidth={2.1}
                        aria-hidden="true"
                      />
                    </>
                  )}
                </button>

                <label
                  htmlFor={consentCheckboxId}
                  className="flex cursor-pointer items-start gap-2.5 px-1 pt-1.5 text-left select-none"
                >
                  <span className="relative mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center">
                    <input
                      id={consentCheckboxId}
                      type="checkbox"
                      checked={marketingConsent}
                      disabled={submitting}
                      onChange={(e) => {
                        setMarketingConsent(e.target.checked);
                        if (errorKey === 'missingConsent') {
                          setErrorKey(null);
                        }
                      }}
                      className="peer sr-only"
                    />
                    <span
                      className="flex h-[18px] w-[18px] items-center justify-center rounded-[5px] border border-white/30 bg-[#121216] transition-all peer-checked:border-white peer-checked:bg-white peer-focus-visible:ring-4 peer-focus-visible:ring-white/15 peer-disabled:opacity-60"
                      aria-hidden="true"
                    >
                      <Check
                        className={`h-3 w-3 text-[#050507] transition-opacity ${
                          marketingConsent ? 'opacity-100' : 'opacity-0'
                        }`}
                        strokeWidth={3}
                      />
                    </span>
                  </span>
                  <span className="text-[12.5px] leading-[1.45] text-[#A1A1AA]">
                    {t.waitlist.consentPrefix}{' '}
                    <a
                      href="/privacidad"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleInternalLink(e, '/privacidad');
                      }}
                      className="font-semibold text-white underline decoration-white/30 underline-offset-2 transition-colors hover:decoration-white"
                    >
                      {t.waitlist.consentLink}
                    </a>{' '}
                    {t.waitlist.consentSuffix}
                  </span>
                </label>

                <p className="pt-2 text-center text-[12.5px] text-[#71717A]">
                  {t.waitlist.note}
                </p>
              </form>
            </div>
          </div>
        </motion.section>
      </main>

      {/* 6. PIE DE PÁGINA OSCURO */}
      <footer className="relative z-10 border-t border-white/[0.08] bg-[#030306]/85 py-12 backdrop-blur-md">
        <div className="mx-auto max-w-[1040px] px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
            <div className="space-y-3">
              <PuntoBrandMark symbolSize={26} tone="light" />
              <p className="max-w-[34ch] text-[13.5px] leading-[1.5] text-[#A1A1AA]">
                {t.footer.tagline}
              </p>
              <FooterSocialLinks tone="dark" className="justify-start pt-1" />
            </div>

            <nav
              aria-label={t.footer.legalAria}
              className="grid grid-cols-2 gap-x-8 gap-y-2.5 text-[13px] font-medium text-[#A1A1AA] sm:grid-cols-3"
            >
              <a
                href="/privacidad"
                onClick={(e) => handleInternalLink(e, '/privacidad')}
                className="whitespace-nowrap transition-colors hover:text-white"
              >
                {t.footer.privacy}
              </a>
              <a
                href="/terminos"
                onClick={(e) => handleInternalLink(e, '/terminos')}
                className="whitespace-nowrap transition-colors hover:text-white"
              >
                {t.footer.terms}
              </a>
              <a
                href="/aviso-legal"
                onClick={(e) => handleInternalLink(e, '/aviso-legal')}
                className="whitespace-nowrap transition-colors hover:text-white"
              >
                {t.footer.legalNotice}
              </a>
              <a
                href="/eliminar-cuenta"
                onClick={(e) => handleInternalLink(e, '/eliminar-cuenta')}
                className="whitespace-nowrap transition-colors hover:text-white"
              >
                {t.footer.deleteAccount}
              </a>
              <a
                href="/seguridad-infantil"
                onClick={(e) => handleInternalLink(e, '/seguridad-infantil')}
                className="whitespace-nowrap transition-colors hover:text-white"
              >
                {t.footer.childSafety}
              </a>
              <a
                href={`mailto:${PUNTO_BRAND.contactEmail}`}
                className="whitespace-nowrap transition-colors hover:text-white"
              >
                {t.footer.contact}
              </a>
            </nav>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/[0.08] pt-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3 text-[12px] text-[#71717A]">
              <p>
                {PUNTO_BRAND.name} <span aria-hidden="true">·</span> {PUNTO_BRAND.developer}
              </p>
              <span aria-hidden="true" className="text-white/15">·</span>
              <a
                href="/admin"
                onClick={(e) => handleInternalLink(e, '/admin')}
                className="transition-colors hover:text-[#D4D4D8]"
              >
                Admin
              </a>
            </div>
            <LanguageToggle variant="dark" />
          </div>
        </div>
      </footer>
    </div>
  );
}
