import { useState } from 'react';

interface PhoneMockupProps {
  src: string;
  alt: string;
  label?: string;
  caption?: string;
  priority?: boolean;
  darkFrame?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function PhoneMockup({
  src,
  alt,
  label,
  caption,
  priority = false,
  darkFrame = false,
  size = 'md',
  className = '',
}: PhoneMockupProps) {
  const [hasError, setHasError] = useState(false);

  const widthClass =
    size === 'lg' ? 'max-w-[300px]' : size === 'sm' ? 'max-w-[184px]' : 'max-w-[268px]';

  return (
    <figure className={`flex flex-col items-center ${className}`}>
      <div
        className={`relative w-full ${widthClass} rounded-[38px] p-[3px] ${
          darkFrame
            ? 'border-[6px] border-[#1D1D22] bg-[#121216] ring-1 ring-white/18 shadow-[0_28px_80px_rgba(0,0,0,0.85)]'
            : 'border-[7px] border-[#0B0B0D] bg-[#0B0B0D] shadow-[0_24px_60px_rgba(11,11,13,0.13),0_4px_14px_rgba(11,11,13,0.06)]'
        }`}
      >
        {/* Botones laterales sutiles en marco oscuro */}
        {darkFrame && (
          <>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-24 -left-[8px] h-9 w-[3px] rounded-l-sm bg-white/20"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-36 -left-[8px] h-9 w-[3px] rounded-l-sm bg-white/20"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-28 -right-[8px] h-12 w-[3px] rounded-r-sm bg-white/20"
            />
          </>
        )}

        {/* Contenedor de pantalla limpio y nítido sin rotación ni gradientes encima */}
        <div className="relative aspect-[1080/2245] w-full overflow-hidden rounded-[29px] bg-white">
          {!hasError ? (
            <img
              src={src}
              alt={alt}
              loading={priority ? 'eager' : 'lazy'}
              decoding="sync"
              referrerPolicy="no-referrer"
              onError={() => setHasError(true)}
              className="block h-[106.8%] w-full -mt-[4.1%] object-cover object-top select-none"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-[#18181D] p-6 text-center">
              <span className="font-display text-[15px] font-bold text-white">Punto</span>
              {label && <span className="mt-1 text-[12px] text-[#A1A1AA]">{label}</span>}
            </div>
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
