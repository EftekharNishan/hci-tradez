import React from 'react';

export const BrandMark: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  return (
    <div className="flex items-center gap-2 select-none">
      <div
        className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
        style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-on-primary)' }}
        aria-hidden="true"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path
            d="M4 16L9.5 10.5L13.5 14.5L20 7"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M15.5 7H20V11.5"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {!compact && (
        <div className="leading-none whitespace-nowrap">
          <span
            className="font-display font-bold text-[14.5px] tracking-tight block"
            style={{ color: 'var(--ink-primary)' }}
          >
            Trace &amp; Trade
          </span>
          <span className="text-[9.5px] font-medium tracking-wide uppercase block mt-0.5" style={{ color: 'var(--ink-muted)' }}>
            Multi-Asset
          </span>
        </div>
      )}
    </div>
  );
};
