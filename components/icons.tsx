import type { CSSProperties } from 'react';

interface IconProps {
  size?: number;
  className?: string;
  strokeWidth?: number;
  style?: CSSProperties;
}

/** Stroked 24×24 icon from a path string. */
export function Icon({ d, size = 14, strokeWidth = 2, className, style }: IconProps & { d: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth={strokeWidth}
      strokeLinecap='round'
      strokeLinejoin='round'
      aria-hidden='true'
      className={className}
      style={style}>
      <path d={d} />
    </svg>
  );
}

/** Filled 24×24 brand glyph. */
export function BrandIcon({ d, size = 14, color, className }: { d: string; size?: number; color?: string; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox='0 0 24 24'
      aria-hidden='true'
      className={className}>
      <path
        d={d}
        fill={color ?? 'currentColor'}
      />
    </svg>
  );
}

export const ArrowUpRight = (p: IconProps) => (
  <Icon
    d='M7 17 17 7M8 7h9v9'
    size={10}
    {...p}
  />
);
export const ArrowRight = (p: IconProps) => (
  <Icon
    d='M5 12h14M13 6l6 6-6 6'
    size={13}
    {...p}
  />
);
export const ArrowLeft = (p: IconProps) => (
  <Icon
    d='M19 12H5M11 6l-6 6 6 6'
    size={14}
    strokeWidth={1.9}
    {...p}
  />
);
export const ChevronLeft = (p: IconProps) => (
  <Icon
    d='M15 6l-6 6 6 6'
    size={14}
    {...p}
  />
);
export const ChevronRight = (p: IconProps) => (
  <Icon
    d='M9 6l6 6-6 6'
    size={14}
    {...p}
  />
);

export function SunIcon({ size = 15 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth='1.6'
      strokeLinecap='round'
      aria-hidden='true'>
      <circle
        cx='12'
        cy='12'
        r='4'
      />
      <path d='M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4' />
    </svg>
  );
}

export function MoonIcon({ size = 15 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth='1.6'
      strokeLinejoin='round'
      aria-hidden='true'>
      <path d='M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z' />
    </svg>
  );
}
