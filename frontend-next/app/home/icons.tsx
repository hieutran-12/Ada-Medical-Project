import type { SpecialtyId } from './data';

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

function Glyph({ children, size = 18 }: { children: React.ReactNode; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" {...stroke}>
      {children}
    </svg>
  );
}

export const IconArrow = () => <Glyph size={16}><path d="M5 12h14M13 6l6 6-6 6" /></Glyph>;
export const IconSearch = () => <Glyph><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></Glyph>;
export const IconBell = () => <Glyph size={22}><path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 8H4c0-1 2-2 2-8Z" /><path d="M10 21h4" /></Glyph>;
export const IconChevron = () => <Glyph size={14}><path d="m6 9 6 6 6-6" /></Glyph>;
export const IconMenu = () => <Glyph size={22}><path d="M4 7h16M4 12h16M4 17h16" /></Glyph>;
export const IconCheck = () => <Glyph size={13}><path d="m5 12.5 4.5 4.5L19 7.500" /></Glyph>;
export const IconAlert = () => <Glyph size={20}><path d="M12 4 2.5 20h19Z" /><path d="M12 10v4M12 17v.01" /></Glyph>;
export const IconInfo = () => <Glyph><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8v.01" /></Glyph>;
export const IconRotate = () => <Glyph><path d="M20 12a8 8 0 1 1-2.5-5.800" /><path d="M20 4v5h-5" /></Glyph>;
export const IconReset = () => <Glyph><circle cx="12" cy="12" r="6" /><path d="M12 2v4M12 18v4M2 12h4M18 12h4" /></Glyph>;
export const IconTarget = () => <Glyph><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="3" /></Glyph>;
export const IconZoom = () => <Glyph><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5M8 11h6M11 8v6" /></Glyph>;
export const IconCube = () => <Glyph size={16}><path d="M12 3 4 7.5v9L12 21l8-4.5v-9Z" /><path d="M4 7.5 12 12l8-4.5M12 12v9" /></Glyph>;
export const IconPin = () => <Glyph><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" /><circle cx="12" cy="10" r="2.4" /></Glyph>;
export const IconExpand = () => <Glyph><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></Glyph>;
export const IconContrast = () => <Glyph><circle cx="12" cy="12" r="9" /><path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor" /></Glyph>;

/* Hình trang trí mép trang như bản thiết kế: dấu cộng y tế mờ bên trái,
 * cụm lục giác bên phải. Thuần trang trí nên ẩn với trình đọc màn hình. */
export function DecorCross({ className }: { className?: string }) {
  const cross =
    'M84 40h32a9 9 0 0 1 9 9v26h26a9 9 0 0 1 9 9v32a9 9 0 0 1-9 9h-26v26a9 9 0 0 1-9 9H84a9 9 0 0 1-9-9v-26H49a9 9 0 0 1-9-9V84a9 9 0 0 1 9-9h26V49a9 9 0 0 1 9-9Z';
  const spark = (x: number, y: number, r: number) => `M${x} ${y - r}v${2 * r}M${x - r} ${y}h${2 * r}`;
  return (
    <svg className={className} viewBox="0 0 200 200" aria-hidden="true">
      <defs>
        <radialGradient id="dc-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="oklch(0.86 0.08 245 / 0.55)" />
          <stop offset="1" stopColor="oklch(0.86 0.08 245 / 0)" />
        </radialGradient>
        <linearGradient id="dc-body" x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0" stopColor="oklch(0.985 0.01 250 / 0.92)" />
          <stop offset="0.55" stopColor="oklch(0.9 0.045 250 / 0.7)" />
          <stop offset="1" stopColor="oklch(0.8 0.08 252 / 0.6)" />
        </linearGradient>
        <linearGradient id="dc-sheen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0.3" stopColor="oklch(0.99 0.005 250 / 0)" />
          <stop offset="0.5" stopColor="oklch(0.99 0.005 250 / 0.75)" />
          <stop offset="0.7" stopColor="oklch(0.99 0.005 250 / 0)" />
        </linearGradient>
        <clipPath id="dc-clip"><path d={cross} /></clipPath>
      </defs>

      {/* quầng sáng và vòng sóng lan ra */}
      <circle cx="100" cy="100" r="96" fill="url(#dc-halo)" className="dc-halo" />
      <circle cx="100" cy="100" r="70" fill="none" stroke="oklch(0.85 0.06 248 / 0.5)" strokeWidth="1.2" className="dc-ring" />
      <circle cx="100" cy="100" r="70" fill="none" stroke="oklch(0.85 0.06 248 / 0.4)" strokeWidth="1" className="dc-ring dc-ring-2" />

      <g className="dc-float">
        {/* bóng đổ mềm, thân kính, viền sáng */}
        <path d={cross} fill="oklch(0.6 0.12 255 / 0.16)" transform="translate(4 8)" style={{ filter: 'blur(6px)' }} />
        <path d={cross} fill="url(#dc-body)" stroke="oklch(0.99 0.005 250 / 0.95)" strokeWidth="2" />
        <path d="M84 44h32M44 79h31M129 79h26" stroke="oklch(0.995 0.004 250)" strokeWidth="3" strokeLinecap="round" opacity="0.85" />
        <g clipPath="url(#dc-clip)">
          <rect x="-60" y="0" width="70" height="200" fill="url(#dc-sheen)" className="dc-sheen" transform="rotate(25 100 100)" />
        </g>
        <path d={cross} fill="none" stroke="oklch(0.78 0.08 252 / 0.55)" strokeWidth="1" transform="translate(1.5 1.5)" />
      </g>

      {/* đốm sáng lấp lánh quanh dấu cộng */}
      <g stroke="oklch(0.72 0.12 248)" strokeWidth="2.4" strokeLinecap="round">
        <path d={spark(170, 36, 7)} className="dc-twinkle" />
        <path d={spark(28, 160, 5)} className="dc-twinkle dc-t2" />
        <path d={spark(178, 150, 4)} className="dc-twinkle dc-t3" />
      </g>
      <g fill="oklch(0.78 0.1 248)">
        <circle cx="36" cy="44" r="3" className="dc-twinkle dc-t3" />
        <circle cx="150" cy="186" r="2.4" className="dc-twinkle" />
        <circle cx="190" cy="96" r="2" className="dc-twinkle dc-t2" />
      </g>
    </svg>
  );
}

const hexPoints = (cx: number, cy: number, r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i;
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join(' ');

export function DecorHexagons({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 90" aria-hidden="true">
      <g fill="oklch(0.97 0.015 250 / 0.55)" stroke="oklch(0.85 0.045 252 / 0.75)" strokeWidth="1.4">
        <polygon points={hexPoints(42, 34, 26)} />
        <polygon points={hexPoints(80, 56, 26)} />
      </g>
    </svg>
  );
}

export function SpecialtyIcon({ id, size = 34 }: { id: SpecialtyId; size?: number }) {
  const solid = { fill: 'currentColor', stroke: 'none' } as const;
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      {id === 'eeg' && (
        <>
          <path {...solid} d="M15 6c-3-3-8-1-8 3-4 1-4 7-1 9-1 5 4 8 9 6Zm2 0c3-3 8-1 8 3 4 1 4 7 1 9 1 5-4 8-9 6Z" />
          <path fill="none" stroke="var(--icon-bg)" strokeWidth="1.5" strokeLinecap="round" d="M11 11c2 0 3 1 3 3m7-3c-2 0-3 1-3 3m-8 4c2-1 4 0 4 2m10-2c-2-1-4 0-4 2" />
        </>
      )}
      {id === 'brain' && (
        <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="16" cy="16" r="13" />
          <path d="M16 8v16M16 12c-3-4-8 0-6 3-3 2-1 8 6 6m0-9c3-4 8 0 6 3 3 2 1 8-6 6" />
        </g>
      )}
      {id === 'lung' && (
        <>
          <path {...solid} d="M12 9c-5 1-8 10-8 16 0 4 5 3 8 1 3-2 2-8 2-14 0-2-1-3-2-3Zm8 0c5 1 8 10 8 16 0 4-5 3-8 1-3-2-2-8-2-14 0-2 1-3 2-3Z" />
          <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" d="M16 3v12l-4 4m4-4 4 4" />
        </>
      )}
      {id === 'blood' && (
        <>
          <path {...solid} d="M16 3c5 7 10 12 10 17a10 10 0 0 1-20 0C6 15 11 10 16 3Z" />
          <path fill="none" stroke="var(--icon-bg)" strokeWidth="2" strokeLinecap="round" d="M11 20a5 5 0 0 0 4 5" />
        </>
      )}
      {id === 'breast' && (
        <>
          <path {...solid} d="M7 5c0 6-4 9-4 14 0 6 6 9 13 9 8 0 13-4 13-10 0-7-7-4-10-8-2-2-3-4-3-6Z" />
          <circle cx="13" cy="20" r="3" fill="var(--icon-bg)" />
        </>
      )}
      {id === 'spine' && (
        <g {...solid}>
          {[3, 9, 15, 21].map((y, i) => (
            <rect key={y} x={[13, 11, 12, 14][i]} y={y} width="9" height="4.5" rx="2" />
          ))}
          <path d="M14 27h8l-4 4Z" />
          <circle cx="9" cy="12" r="1.5" /><circle cx="10" cy="18" r="1.5" />
        </g>
      )}
    </svg>
  );
}
