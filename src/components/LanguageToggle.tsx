import { useI18n } from '../i18n';

export function LanguageToggle({
  variant = 'pill',
}: {
  variant?: 'pill' | 'inline' | 'dark';
}) {
  const { locale, setLocale, t } = useI18n();
  const isDark = variant === 'dark';

  return (
    <div
      role="group"
      aria-label={t.languageSwitcherLabel}
      className={
        isDark
          ? 'inline-flex shrink-0 items-center gap-0.5 rounded-full border border-white/[0.12] bg-white/[0.06] p-0.5 text-[11.5px] font-medium text-[#A1A1AA] select-none'
          : variant === 'inline'
            ? 'inline-flex shrink-0 items-center gap-0.5 rounded-lg bg-[#F4F4F6] p-1 text-[12px] font-medium text-[#71717A] select-none'
            : 'inline-flex shrink-0 items-center gap-0.5 rounded-lg border border-black/[0.08] bg-white p-1 text-[12px] font-medium text-[#71717A] select-none'
      }
    >
      <button
        type="button"
        onClick={() => setLocale('es')}
        aria-pressed={locale === 'es'}
        className={`cursor-pointer px-2.5 py-1 leading-none transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none ${
          isDark
            ? `rounded-full focus-visible:ring-2 focus-visible:ring-white/30 ${
                locale === 'es'
                  ? 'bg-white font-semibold text-[#0B0B0D]'
                  : 'text-[#A1A1AA] hover:text-white'
              }`
            : `rounded-md focus-visible:ring-2 focus-visible:ring-[#0B0B0D]/25 ${
                locale === 'es'
                  ? 'bg-white font-semibold text-[#0B0B0D] shadow-[0_1px_3px_rgba(15,23,42,0.08)]'
                  : 'hover:text-[#0B0B0D]'
              }`
        }`}
      >
        ES
      </button>
      <button
        type="button"
        onClick={() => setLocale('en')}
        aria-pressed={locale === 'en'}
        className={`cursor-pointer px-2.5 py-1 leading-none transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none ${
          isDark
            ? `rounded-full focus-visible:ring-2 focus-visible:ring-white/30 ${
                locale === 'en'
                  ? 'bg-white font-semibold text-[#0B0B0D]'
                  : 'text-[#A1A1AA] hover:text-white'
              }`
            : `rounded-md focus-visible:ring-2 focus-visible:ring-[#0B0B0D]/25 ${
                locale === 'en'
                  ? 'bg-white font-semibold text-[#0B0B0D] shadow-[0_1px_3px_rgba(15,23,42,0.08)]'
                  : 'hover:text-[#0B0B0D]'
              }`
        }`}
      >
        EN
      </button>
    </div>
  );
}
