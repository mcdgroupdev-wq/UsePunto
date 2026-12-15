import { Bell } from 'lucide-react';
import { motion } from 'motion/react';
import type { MouseEvent } from 'react';
import { PUNTO_BRAND } from '../config/punto';
import { useI18n } from '../i18n';
import { LanguageToggle } from './LanguageToggle';
import { PuntoBrandMark } from './PuntoLogo';

interface ConfirmationViewProps {
  onBack: () => void;
  onNavigate?: (path: string) => void;
}

function SocialIcon({ id }: { id: 'tiktok' | 'instagram' | 'youtube' }) {
  if (id === 'tiktok') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3 15.28a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.76a8.26 8.26 0 0 0 4.79 1.52V6.83a4.84 4.84 0 0 1-.88-.14Z" />
      </svg>
    );
  }
  if (id === 'instagram') {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    );
  }
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.81 3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.81ZM9.6 15.62V8.38L15.88 12 9.6 15.62Z" />
    </svg>
  );
}

export function ConfirmationView({
  onBack,
  onNavigate,
}: ConfirmationViewProps) {
  const { t } = useI18n();

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-1 flex-col justify-between"
    >
      <header className="flex w-full items-center justify-between gap-3 rounded-full border border-white/[0.12] bg-[#0B0B0E]/90 px-4 py-2 backdrop-blur-md">
        <PuntoBrandMark symbolSize={26} tone="light" />
        <LanguageToggle variant="dark" />
      </header>

      <main className="my-auto w-full py-6 text-center">
        <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            className="flex h-[70px] w-[70px] items-center justify-center rounded-full bg-white text-[#050507] shadow-[0_14px_36px_rgba(255,255,255,0.18)]"
          >
            <svg
              width="32"
              height="32"
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <motion.path
                d="M 8 16.5 L 13.5 22 L 24 10.5"
                stroke="#050507"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{
                  pathLength: { delay: 0.15, duration: 0.4, ease: [0.22, 1, 0.36, 1] },
                  opacity: { delay: 0.15, duration: 0.1 },
                }}
              />
            </svg>
          </motion.div>
        </div>

        <h1
          className="font-display mt-4 text-[28px] leading-[1.1] font-bold tracking-[-0.03em] text-white"
          style={{ textWrap: 'balance' }}
        >
          {t.confirmation.title}
        </h1>

        <p className="mx-auto mt-3 max-w-[34ch] text-[14.5px] leading-[1.55] text-[#A1A1AA]">
          {t.confirmation.subtitle}
        </p>

        <div className="mt-6 flex items-center gap-3 rounded-[22px] border border-white/[0.1] bg-[#0B0B0E] px-4 py-3.5 text-left">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/[0.08] text-white">
            <Bell className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
          </div>
          <div>
            <p className="text-[13.5px] font-semibold text-white">{t.confirmation.reminderTitle}</p>
            <p className="text-[12.5px] text-[#A1A1AA]">
              {t.confirmation.reminderBody}
            </p>
          </div>
        </div>

        <div className="mt-5">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-[52px] w-full cursor-pointer items-center justify-center rounded-full bg-white px-7 text-[14.5px] font-semibold text-[#050507] shadow-[0_12px_28px_rgba(255,255,255,0.12)] transition-colors duration-150 hover:bg-[#E4E4E7] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/25 whitespace-nowrap"
          >
            {t.confirmation.backButton}
          </button>
        </div>

        <section className="mt-7" aria-label={t.confirmation.socialsLabel}>
          <h2 className="font-display text-[13.5px] font-semibold text-[#D4D4D8]">
            {t.confirmation.socialsHeading}
          </h2>
          <div className="mt-3 flex items-center justify-center gap-3">
            {PUNTO_BRAND.socials.map((social) => (
              <a
                key={social.id}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.04] text-[#D4D4D8] transition-all duration-150 hover:-translate-y-0.5 hover:border-white/30 hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/20"
              >
                <SocialIcon id={social.id} />
              </a>
            ))}
          </div>
        </section>
      </main>

      <footer className="flex w-full flex-col items-center gap-1 pt-2 text-center">
        <p className="text-[11.5px] font-medium text-[#71717A]">
          {PUNTO_BRAND.name} <span aria-hidden="true">·</span> {PUNTO_BRAND.developer}
        </p>
        <nav aria-label={t.footer.legalAria} className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] font-medium text-[#A1A1AA]">
          <a
            href="/privacidad"
            onClick={(e: MouseEvent<HTMLAnchorElement>) => {
              if (onNavigate && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                e.preventDefault();
                onNavigate('/privacidad');
              }
            }}
            className="transition-colors hover:text-white"
          >
            {t.footer.privacy}
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="/eliminar-cuenta"
            onClick={(e: MouseEvent<HTMLAnchorElement>) => {
              if (onNavigate && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                e.preventDefault();
                onNavigate('/eliminar-cuenta');
              }
            }}
            className="transition-colors hover:text-white"
          >
            {t.footer.deleteAccount}
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="/terminos"
            onClick={(e: MouseEvent<HTMLAnchorElement>) => {
              if (onNavigate && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                e.preventDefault();
                onNavigate('/terminos');
              }
            }}
            className="transition-colors hover:text-white"
          >
            {t.footer.terms}
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="/seguridad-infantil"
            onClick={(e: MouseEvent<HTMLAnchorElement>) => {
              if (onNavigate && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                e.preventDefault();
                onNavigate('/seguridad-infantil');
              }
            }}
            className="transition-colors hover:text-white"
          >
            {t.footer.childSafety}
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="/aviso-legal"
            onClick={(e: MouseEvent<HTMLAnchorElement>) => {
              if (onNavigate && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                e.preventDefault();
                onNavigate('/aviso-legal');
              }
            }}
            className="transition-colors hover:text-white"
          >
            {t.footer.legalNotice}
          </a>
        </nav>
      </footer>
    </motion.div>
  );
}
