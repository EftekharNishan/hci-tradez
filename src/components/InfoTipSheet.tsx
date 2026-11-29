import React from 'react';
import { X } from 'lucide-react';
import { FEATURE_TIPS } from '../data/featureTips';
import { useApp } from '../context/AppContext';
import { useModalSheet } from '../hooks/useModalSheet';

export const InfoTipSheet: React.FC = () => {
  const { activeTip, closeTip } = useApp();
  useModalSheet(Boolean(activeTip), closeTip);

  if (!activeTip) return null;
  const tip = FEATURE_TIPS[activeTip];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[1px]"
      onClick={closeTip}
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-tip-title"
    >
      <div
        className="w-full max-w-[430px] rounded-t-2xl p-5 pb-7"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderTop: '1px solid var(--border-card)',
          boxShadow: 'var(--shadow-sheet)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 rounded-full mx-auto mb-4" style={{ backgroundColor: 'var(--border-strong)' }} />

        <div className="flex items-start justify-between gap-3 mb-2.5">
          <h2
            id="info-tip-title"
            className="font-display text-[16px] font-bold leading-snug m-0"
            style={{ color: 'var(--ink-primary)' }}
          >
            {tip.title}
          </h2>
          <button
            type="button"
            onClick={closeTip}
            aria-label="Close help note"
            className="w-11 h-11 -mr-2 -mt-2 rounded-full inline-flex items-center justify-center shrink-0 cursor-pointer"
            style={{ color: 'var(--ink-secondary)' }}
          >
            <X size={18} />
          </button>
        </div>

        <p className="text-[13.5px] leading-relaxed m-0 mb-5" style={{ color: 'var(--ink-secondary)' }}>
          {tip.description}
        </p>

        <button
          type="button"
          onClick={closeTip}
          className="w-full min-h-[46px] rounded-xl font-display font-semibold text-[14px] cursor-pointer transition-opacity active:opacity-90"
          style={{
            backgroundColor: 'var(--brand-primary)',
            color: 'var(--brand-on-primary)',
          }}
        >
          Close
        </button>
      </div>
    </div>
  );
};
