import type { SpecialtyId } from './data';

/* Bộ icon minh họa theo bản thiết kế: khối có sáng tối, nền tròn màu
 * nhạt riêng từng chuyên khoa. Mọi gradient đặt id theo chuyên khoa nên
 * nhiều bản cùng loại trên trang dùng chung định nghĩa, không xung đột. */

type Tone = { bg: [string, string]; hi: string; lo: string; line: string };

const TONES: Record<SpecialtyId, Tone> = {
  eeg:    { bg: ['oklch(0.97 0.012 250)', 'oklch(0.9 0.035 252)'], hi: 'oklch(0.8 0.13 238)', lo: 'oklch(0.46 0.21 262)', line: 'oklch(0.36 0.17 264)' },
  brain:  { bg: ['oklch(0.97 0.02 225)', 'oklch(0.89 0.06 228)'], hi: 'oklch(0.82 0.12 225)', lo: 'oklch(0.5 0.19 252)', line: 'oklch(0.97 0.02 230)' },
  lung:   { bg: ['oklch(0.97 0.014 245)', 'oklch(0.9 0.04 248)'], hi: 'oklch(0.78 0.14 240)', lo: 'oklch(0.48 0.21 260)', line: 'oklch(0.38 0.17 262)' },
  blood:  { bg: ['oklch(0.97 0.014 15)', 'oklch(0.9 0.045 15)'], hi: 'oklch(0.7 0.22 25)', lo: 'oklch(0.48 0.2 22)', line: 'oklch(0.4 0.17 22)' },
  breast: { bg: ['oklch(0.97 0.014 300)', 'oklch(0.9 0.05 300)'], hi: 'oklch(0.86 0.08 305)', lo: 'oklch(0.6 0.17 298)', line: 'oklch(0.5 0.16 298)' },
  spine:  { bg: ['oklch(0.97 0.018 215)', 'oklch(0.9 0.05 218)'], hi: 'oklch(0.84 0.1 220)', lo: 'oklch(0.55 0.15 240)', line: 'oklch(0.42 0.13 245)' },
};

function Defs({ id, t }: { id: SpecialtyId; t: Tone }) {
  return (
    <defs>
      <radialGradient id={`bd-bg-${id}`} cx="38%" cy="30%" r="75%">
        <stop offset="0" stopColor={t.bg[0]} />
        <stop offset="1" stopColor={t.bg[1]} />
      </radialGradient>
      <radialGradient id={`bd-body-${id}`} cx="34%" cy="28%" r="80%">
        <stop offset="0" stopColor={t.hi} />
        <stop offset="1" stopColor={t.lo} />
      </radialGradient>
      <filter id={`bd-soft-${id}`} x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="1.4" />
      </filter>
      <filter id={`bd-drop-${id}`} x="-30%" y="-30%" width="160%" height="170%">
        <feDropShadow dx="0" dy="2.2" stdDeviation="1.8" floodColor={t.lo} floodOpacity="0.35" />
      </filter>
    </defs>
  );
}

/** Vệt sáng mềm trên bề mặt, tạo cảm giác có khối. */
function Gloss({ id, cx, cy, rx, ry, rot = -25 }: { id: SpecialtyId; cx: number; cy: number; rx: number; ry: number; rot?: number }) {
  return (
    <ellipse
      cx={cx} cy={cy} rx={rx} ry={ry}
      transform={`rotate(${rot} ${cx} ${cy})`}
      fill="oklch(0.99 0.01 250)" opacity="0.6"
      filter={`url(#bd-soft-${id})`}
    />
  );
}

function Art({ id, t }: { id: SpecialtyId; t: Tone }) {
  const body = `url(#bd-body-${id})`;
  const drop = `url(#bd-drop-${id})`;
  switch (id) {
    case 'eeg':
      return (
        <g filter={drop}>
          {/* tiểu não và thân não */}
          <ellipse cx="41" cy="42" rx="7.5" ry="5" fill={body} />
          <path d="M33 40c1.6 4 1.4 8-.6 12h-3.6c1.6-3.8 1.4-7.6-.6-11Z" fill={body} />
          {/* đại não nhìn nghiêng */}
          <path
            d="M14.5 30c-1.8-8 4-15 11-15.4 3.6-4.2 11.4-4.4 15-1 6.4-.6 11.8 4 11.2 10.6 3.4 3.6 2.6 10-1.8 12.4-1 4.6-6.6 6.4-10.6 4.4-3.2 2.6-8.4 2.8-11.8.2-6 1-11.4-3.6-12-11.2Z"
            fill={body}
          />
          <g fill="none" stroke={t.line} strokeWidth="1.5" strokeLinecap="round" opacity="0.55">
            <path d="M19 24c3-3 7-2.6 8.4.4" /><path d="M29 16.6c3 2 3.4 5.6.6 8" />
            <path d="M37.6 17.4c4 0 6.2 3 5.2 6.8" /><path d="M20.6 33c3.6-2.4 8-1 9.2 2" />
            <path d="M33.4 29.8c4.2-2 8.6.2 9.6 4" /><path d="M46.4 26c2 2.2 2 5.2-.2 7.2" />
            <path d="M25.6 28c2.2-2 5.4-1.8 6.4.6" />
          </g>
          <g fill="none" stroke="oklch(0.97 0.02 240)" strokeWidth="1" strokeLinecap="round" opacity="0.45" transform="translate(-0.7 -0.8)">
            <path d="M19 24c3-3 7-2.6 8.4.4" /><path d="M37.6 17.4c4 0 6.2 3 5.2 6.8" /><path d="M33.4 29.8c4.2-2 8.6.2 9.6 4" />
          </g>
          <Gloss id={id} cx={25} cy={19} rx={8} ry={3.6} />
        </g>
      );
    case 'brain':
      return (
        <g filter={drop}>
          {/* đĩa quét MRI */}
          <circle cx="32" cy="32" r="21" fill="none" stroke={body} strokeWidth="4.2" />
          <circle cx="32" cy="32" r="21" fill="none" stroke="oklch(0.97 0.02 225)" strokeWidth="1" opacity="0.6" strokeDasharray="10 4 2 4" />
          {/* não nhìn từ trên xuống */}
          <path d="M31 15.5c-7.6.4-13 7-13 16.5s5.4 16.2 13 16.6Z" fill={body} />
          <path d="M33 15.5c7.6.4 13 7 13 16.5s-5.4 16.2-13 16.6Z" fill={body} />
          <g fill="none" stroke={t.line} strokeWidth="1.4" strokeLinecap="round" opacity="0.85">
            <path d="M22 24c3 0 4 2 3.4 4.4" /><path d="M21 33c3-1 5.4.6 5.6 3.6" /><path d="M24.6 41.4c1.4-2.4 4-2.6 5-1" />
            <path d="M27 20c1.4 1.4 1.4 3.4.2 5" /><path d="M42 24c-3 0-4 2-3.4 4.4" /><path d="M43 33c-3-1-5.4.6-5.6 3.6" />
            <path d="M39.4 41.4c-1.4-2.4-4-2.6-5-1" /><path d="M37 20c-1.4 1.4-1.4 3.4-.2 5" />
          </g>
          <Gloss id={id} cx={24} cy={21} rx={6} ry={3} />
        </g>
      );
    case 'lung':
      return (
        <g filter={drop}>
          <path d="M28.6 22.6c-5.6-1.6-12.6 6.2-14 16-1.2 8.4.6 13.6 6.6 13.6 5.2 0 8-4 8-10Z" fill={body} />
          <path d="M35.4 22.6c5.6-1.6 12.6 6.2 14 16 1.2 8.4-.6 13.6-6.6 13.6-5.2 0-8-4-8-10Z" fill={body} />
          {/* khí quản và phế quản */}
          <path d="M32 10v14m0 0-5.4 6.4M32 24l5.4 6.4" fill="none" stroke={body} strokeWidth="3.6" strokeLinecap="round" />
          <g fill="none" stroke={t.line} strokeWidth="1.2" strokeLinecap="round" opacity="0.45">
            <path d="M24 34c-2 3-2.4 7-1.6 10" /><path d="M40 34c2 3 2.4 7 1.6 10" />
          </g>
          <Gloss id={id} cx={20} cy={32} rx={3} ry={7} rot={15} />
          <Gloss id={id} cx={40} cy={30} rx={2.4} ry={5} rot={-15} />
        </g>
      );
    case 'blood':
      return (
        <g filter={drop}>
          <path d="M32 11c6 9.4 14 17.4 14 27a14 14 0 0 1-28 0c0-9.6 8-17.6 14-27Z" fill={body} />
          <path d="M23.6 39.4c0 4.4 2.8 7.6 6.4 8.6" fill="none" stroke="oklch(0.95 0.04 20)" strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />
          <Gloss id={id} cx={27} cy={30} rx={2.6} ry={6} rot={20} />
        </g>
      );
    case 'breast':
      return (
        <g filter={drop}>
          <path
            d="M23 14.6c6.4-1.6 10 3 9 9-.8 4.8 2.6 9.2 8.4 8.4 4-.6 7.2 1.4 6.8 5.4-.8 7.6-10 13.4-19.6 11.2-8.4-2-13.4-9-13-17.4.4-7.6 3.4-14.8 8.4-16.6Z"
            fill={body}
          />
          <path d="M26 11.4c2.6.6 4.6 2.6 5.4 5.4" fill="none" stroke={body} strokeWidth="3.4" strokeLinecap="round" />
          <path d="M20 36c1.4 4.4 5 7.6 9.4 8.6" fill="none" stroke={t.line} strokeWidth="1.3" strokeLinecap="round" opacity="0.4" />
          <Gloss id={id} cx={22} cy={26} rx={3} ry={7} rot={10} />
        </g>
      );
    case 'spine':
      return (
        <g filter={drop}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => {
            const y = +(11 + i * 6.4).toFixed(2);
            const x = +(32 + Math.sin(i * 0.8) * 2.6).toFixed(2);
            const w = +(11 + i * 0.7).toFixed(2);
            return (
              <g key={i}>
                <rect x={x - w / 2} y={y} width={w} height="4.6" rx="2.2" fill={body} />
                <path d={`M${(x - w / 2 - 3).toFixed(2)} ${(y + 2.4).toFixed(2)}h3m${w} 0h3`} stroke={body} strokeWidth="2" strokeLinecap="round" />
                <rect x={x - w / 2 + 1.6} y={y + 0.8} width={w * 0.45} height="1.2" rx="0.6" fill="oklch(0.98 0.02 220)" opacity="0.55" />
              </g>
            );
          })}
          <circle cx="20" cy="26" r="1.3" fill={t.lo} opacity="0.5" />
          <circle cx="44" cy="38" r="1.3" fill={t.lo} opacity="0.5" />
        </g>
      );
  }
}

/** Icon chuyên khoa dạng khối, có nền tròn. */
export function SpecialtyBadge({ id, size = 64 }: { id: SpecialtyId; size?: number }) {
  const t = TONES[id];
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="med-badge3d">
      <Defs id={id} t={t} />
      <circle cx="32" cy="32" r="31" fill={`url(#bd-bg-${id})`} />
      <circle cx="32" cy="32" r="30.4" fill="none" stroke="oklch(0.99 0.008 250)" strokeWidth="1.2" opacity="0.9" />
      <g transform="translate(4.8 4.8) scale(0.85)">
        <Art id={id} t={t} />
      </g>
    </svg>
  );
}

/** Logo MediAI: dấu cộng bo tròn, tim viền trắng ở giữa. */
export function MediLogo({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" aria-hidden="true">
      <defs>
        <linearGradient id="ml-cross" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="oklch(0.68 0.17 245)" />
          <stop offset="1" stopColor="oklch(0.48 0.21 262)" />
        </linearGradient>
      </defs>
      <path
        d="M16.5 3h11a3 3 0 0 1 3 3v10.5H41a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H30.5V41a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3V30.5H3a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3h10.5V6a3 3 0 0 1 3-3Z"
        fill="url(#ml-cross)"
        transform="translate(0 -1.5)"
      />
      <path
        d="M22 31c-7.4-4.8-9.8-8.6-8.6-11.8 1.2-3 5.4-3.6 8.6-.4 3.2-3.2 7.4-2.6 8.6.4 1.2 3.2-1.2 7-8.6 11.8Z"
        fill="oklch(0.56 0.2 258)" stroke="oklch(0.985 0.006 250)" strokeWidth="2.2" strokeLinejoin="round"
      />
    </svg>
  );
}

/** Ảnh đại diện minh họa (không dùng ảnh người thật). */
export function DoctorAvatar({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" className="med-avatar-art">
      <defs>
        <clipPath id="av-clip"><circle cx="20" cy="20" r="18" /></clipPath>
        <linearGradient id="av-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="oklch(0.96 0.015 250)" />
          <stop offset="1" stopColor="oklch(0.88 0.04 250)" />
        </linearGradient>
      </defs>
      <circle cx="20" cy="20" r="20" fill="oklch(0.99 0.005 250)" />
      <g clipPath="url(#av-clip)">
        <rect width="40" height="40" fill="url(#av-bg)" />
        {/* áo blouse và áo trong */}
        <path d="M5 40c0-8 6-12 15-12s15 4 15 12Z" fill="oklch(0.97 0.008 250)" />
        <path d="M16 28.6 20 36l4-7.4c-1.2-.4-2.6-.6-4-.6s-2.8.2-4 .6Z" fill="oklch(0.62 0.15 250)" />
        <path d="M17.6 27.6h4.8v3.2a2.4 2.4 0 0 1-4.8 0Z" fill="oklch(0.74 0.07 55)" />
        {/* mặt */}
        <ellipse cx="20" cy="19.4" rx="6.4" ry="7.6" fill="oklch(0.8 0.07 60)" />
        <ellipse cx="13.8" cy="20" rx="1.2" ry="1.8" fill="oklch(0.76 0.07 55)" />
        <ellipse cx="26.2" cy="20" rx="1.2" ry="1.8" fill="oklch(0.76 0.07 55)" />
        {/* tóc ngắn */}
        <path d="M13.4 18c-.6-5.6 2.6-8.8 7.2-8.8 4.2 0 7 2.6 6.4 8.4-1-2.6-2.6-3.8-5-4-2.2 1.6-5.6 2-8.6 4.4Z" fill="oklch(0.24 0.02 260)" />
        <circle cx="17.6" cy="20" r="0.7" fill="oklch(0.25 0.02 260)" />
        <circle cx="22.4" cy="20" r="0.7" fill="oklch(0.25 0.02 260)" />
        <path d="M18.4 23.6c1 .6 2.2.6 3.2 0" fill="none" stroke="oklch(0.55 0.08 35)" strokeWidth="0.7" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** Chuông thông báo dạng khối. */
export function BellArt() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id="bell-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="oklch(0.68 0.17 245)" />
          <stop offset="1" stopColor="oklch(0.47 0.21 262)" />
        </linearGradient>
      </defs>
      <path d="M12 2.6a1.4 1.4 0 0 1 1.4 1.4v.7A6.4 6.4 0 0 1 18.4 11v4.2l1.8 2.2a.8.8 0 0 1-.6 1.3H4.4a.8.8 0 0 1-.6-1.3l1.8-2.2V11a6.4 6.4 0 0 1 5-6.3V4A1.4 1.4 0 0 1 12 2.6Z" fill="url(#bell-g)" />
      <path d="M9.6 20.2a2.4 2.4 0 0 0 4.8 0Z" fill="url(#bell-g)" />
      <path d="M8.4 8.6a4 4 0 0 1 2.4-2" fill="none" stroke="oklch(0.95 0.03 240)" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}
