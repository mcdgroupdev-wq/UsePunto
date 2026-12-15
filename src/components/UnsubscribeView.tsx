import { Check } from 'lucide-react';
import { motion } from 'motion/react';
import type { MouseEvent } from 'react';
import { PUNTO_BRAND } from '../config/punto';
import { useI18n } from '../i18n';
import { LanguageToggle } from './LanguageToggle';
import { PuntoBrandMark } from './PuntoLogo';

interface UnsubscribeViewProps {
  token: string;
  onGoHome: () => void;
  onNavigate?: (path: string) => void;
}

export function UnsubscribeView({ onGoHome, onNavigate }: UnsubscribeViewProps) {
  const { t } = useI18n();

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-1 flex-col justify-between"
    >
      <header className="flex w-full items-center justify-between gap-3 rounded-full border border-white/[0.12] bg-[#0B0B0E]/90 px-4 py-2 backdrop-blur-md">
        <PuntoBrandMark symbolSize={26} tone="light" />
        <LanguageToggle variant="dark" />
      </header>

      <main className="my-auto w-full py-6 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-white/[0.15] bg-white text-[#050507] shadow-[0_10px_28px_rgba(255,255,255,0.12)]">
          <Check className="h-7 w-7" strokeWidth={2.5} aria-hidden="true" />
        </div>

        <h1 className="font-display mt-6 text-[26px] font-bold tracking-[-0.03em] text-white">
          {t.unsubscribe.title}
        </h1>

        <p className="mx-auto mt-3 max-w-[34ch] text-[14.5px] leading-[1.55] text-[#A1A1AA]">
          {t.unsubscribe.subtitle}
        </p>

        <div className="mt-7">
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex h-[52px] w-full cursor-pointer items-center justify-center rounded-full bg-white px-8 text-[15px] font-semibold text-[#050507] transition-all hover:bg-[#E4E4E7] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/25 whitespace-nowrap"
          >
            {t.unsubscribe.backButton}
          </button>
        </div>
      </main>

      <footer className="flex w-full flex-wrap items-center justify-center gap-x-2.5 gap-y-1 pt-2">
        <p className="text-[11.5px] font-medium text-[#71717A]">
          {PUNTO_BRAND.name} <span aria-hidden="true">·</span> {PUNTO_BRAND.developer}
        </p>
        <span aria-hidden="true" className="text-[11.5px] text-[#71717A]">
          ·
        </span>
        <nav aria-label={t.footer.legalAria} className="flex flex-wrap items-center justify-center gap-2 text-[11.5px] font-medium text-[#A1A1AA]">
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
