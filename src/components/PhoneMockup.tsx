import { useState } from 'react';

interface PhoneMockupProps {
  src: string;
  alt: string;
  label?: string;
  caption?: string;
  priority?: boolean;
  darkFrame?: boolean;
  tilted?: boolean;
  fadeBottom?: boolean;
  className?: string;
}

export function PhoneMockup({
  src,
  alt,
  label,
  caption,
  priority = false,
  darkFrame = false,
  tilted = false,
  fadeBottom = false,
  className = '',
}: PhoneMockupProps) {
  const [hasError, setHasError] = useState(false);

  return (
    <figure className={`flex flex-col items-center ${className}`}>
      <div
        className={`relative w-full max-w-[268px] rounded-[36px] p-[3px] transition-transform duration-500 ease-out ${
          darkFrame
            ? 'border-[6px] border-[#1B1B20] bg-gradient-to-b from-[#2A2A32] via-[#121216] to-[#08080A] ring-1 ring-white/15 shadow-[0_32px_90px_rgba(0,0,0,0.85),0_0_0_1px_rgba(255,255,255,0.06)]'
            : 'border-[7px] border-[#0B0B0D] bg-[#0B0B0D] shadow-[0_24px_60px_rgba(11,11,13,0.13),0_4px_14px_rgba(11,11,13,0.06)]'
        } ${tilted ? '-rotate-[6deg] hover:-rotate-[3deg]' : ''}`}
      >
        {/* Botones laterales sutiles en modo marco oscuro */}
        {darkFrame && (
          <>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-24 -left-[8px] h-10 w-[3px] rounded-l-sm bg-white/15"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-38 -left-[8px] h-10 w-[3px] rounded-l-sm bg-white/15"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-28 -right-[8px] h-14 w-[3px] rounded-r-sm bg-white/15"
            />
          </>
        )}

        {/* Isla superior discreta */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[11px] left-1/2 z-20 h-[5px] w-14 -translate-x-1/2 rounded-full bg-black/35"
        />

        <div className="relative aspect-[1080/2245] w-full overflow-hidden rounded-[28px] bg-[#0E0E11]">
          {!hasError ? (
            <img
              src={src}
              alt={alt}
              loading={priority ? 'eager' : 'lazy'}
              decoding={priority ? 'sync' : 'async'}
              referrerPolicy="no-referrer"
              onError={() => setHasError(true)}
              className="h-[106.8%] w-full -translate-y-[4.1%] object-cover object-top select-none"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-[#18181D] p-6 text-center">
              <span className="font-display text-[15px] font-bold text-white">Punto</span>
              {label && <span className="mt-1 text-[12px] text-[#A1A1AA]">{label}</span>}
            </div>
          )}

          {fadeBottom && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#030306] via-[#030306]/75 to-transparent"
            />
          )}
        </div>
      </div>

      {(label || caption) && (
        <figcaption className="mt-5 max-w-[30ch] text-center">
          {label && (
            <p
              className={`font-display text-[16px] font-semibold tracking-[-0.02em] ${
                darkFrame ? 'text-white' : 'text-[#0B0B0D]'
              }`}
            >
              {label}
            </p>
          )}
          {caption && (
            <p
              className={`mt-1.5 text-[13.5px] leading-[1.5] ${
                darkFrame ? 'text-[#A1A1AA]' : 'text-[#71717A]'
              }`}
            >
              {caption}
            </p>
          )}
        </figcaption>
      )}
    </figure>
  );
}
