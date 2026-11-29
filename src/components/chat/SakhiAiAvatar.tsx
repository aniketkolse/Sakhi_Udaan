interface SakhiAiAvatarProps {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<SakhiAiAvatarProps['size']>, string> = {
  xs: 'w-6 h-6',
  sm: 'w-8 h-8',
  md: 'w-11 h-11',
  lg: 'w-14 h-14',
};

const ICON_SIZES: Record<NonNullable<SakhiAiAvatarProps['size']>, string> = {
  xs: 'w-3.5 h-3.5',
  sm: 'w-4 h-4',
  md: 'w-6 h-6',
  lg: 'w-7 h-7',
};

/**
 * Circular light-green Sakhi AI brand logo mark.
 */
export function SakhiAiAvatar({ size = 'md', className = '' }: SakhiAiAvatarProps) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-full bg-[#86efac] text-[#013126] border border-[#013126]/15 shrink-0 ${SIZE_CLASSES[size]} ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={ICON_SIZES[size]}
      >
        {/* Clean circular bot/voice soundwave emblem */}
        <circle cx="14" cy="14" r="11.25" stroke="currentColor" strokeWidth="1.5" opacity="0.3" />
        <rect x="6.5" y="11.5" width="2.4" height="5" rx="1.2" fill="currentColor" />
        <rect x="10.7" y="8" width="2.4" height="12" rx="1.2" fill="currentColor" />
        <rect x="14.9" y="6" width="2.4" height="16" rx="1.2" fill="currentColor" />
        <rect x="19.1" y="10" width="2.4" height="8" rx="1.2" fill="currentColor" />
      </svg>
    </span>
  );
}
