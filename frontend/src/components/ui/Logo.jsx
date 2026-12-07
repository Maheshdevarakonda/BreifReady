import React from 'react';

/**
 * Original minimalist BriefReady brand mark:
 * Overlapping crisp document planes with an alignment prism dot in #7357FF & #A6E7D5.
 */
export function Logo({ size = 'md', showTagline = false }) {
  const dims = size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-10 h-10' : 'w-8 h-8';
  const textSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={dims}
        aria-hidden="true"
      >
        <rect
          x="3"
          y="5"
          width="22"
          height="26"
          rx="5"
          fill="#F6F6F4"
          stroke="#111111"
          strokeWidth="1.75"
        />
        <rect
          x="11"
          y="3"
          width="22"
          height="26"
          rx="5"
          fill="#FFFFFF"
          stroke="#111111"
          strokeWidth="1.75"
        />
        <path
          d="M16 11.5H27M16 16.5H24"
          stroke="#111111"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <circle cx="25.5" cy="22.5" r="4.5" fill="#7357FF" />
        <path
          d="M23.7 22.6L24.9 23.8L27.4 21.3"
          stroke="#FFFFFF"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div className="flex flex-col">
        <span className={`font-display font-extrabold tracking-tight text-[#111111] leading-none ${textSize}`}>
          BriefReady
        </span>
        {showTagline && (
          <span className="text-[11px] text-[#737373] tracking-wide mt-0.5">
            Clarity before build
          </span>
        )}
      </div>
    </div>
  );
}
