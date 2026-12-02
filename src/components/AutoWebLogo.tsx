import React from 'react';

interface AutoWebLogoProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
}

export const AutoWebLogo: React.FC<AutoWebLogoProps> = ({
  variant = 'dark',
  size = 'md',
}) => {
  const iconSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const textColor = variant === 'light' ? 'text-[#F8FAFC]' : 'text-[#0B1120]';
  const subColor = variant === 'light' ? 'text-[#38BDF8]' : 'text-[#0284C7]';

  return (
    <div className="inline-flex items-center gap-2.5">
      <svg
        viewBox="0 0 64 64"
        className={`${iconSize} shrink-0`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          width="64"
          height="64"
          rx="14"
          fill={variant === 'light' ? '#111827' : '#0B1120'}
          stroke="#38BDF8"
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />
        <path
          d="M18 46L30 18H34L46 46"
          stroke="#F8FAFC"
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M23 36H41" stroke="#38BDF8" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="32" cy="18" r="4" fill="#38BDF8" />
        <circle cx="18" cy="46" r="3.5" fill="#F8FAFC" />
        <circle cx="46" cy="46" r="3.5" fill="#F8FAFC" />
      </svg>

      <div className="leading-none">
        <span className={`text-lg sm:text-xl font-bold tracking-tight ${textColor}`}>
          Auto<span className={subColor}>Web</span>
        </span>
      </div>
    </div>
  );
};
