import React from 'react';
import { FEATURE_TIPS } from '../data/featureTips';
import { useApp } from '../context/AppContext';
import type { FeatureTipId } from '../types';

interface InfoTipButtonProps {
  tipId: FeatureTipId;
  className?: string;
}

export const InfoTipButton: React.FC<InfoTipButtonProps> = ({ tipId, className = '' }) => {
  const { openTip } = useApp();
  const tip = FEATURE_TIPS[tipId];

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        openTip(tipId);
      }}
      aria-label={`About ${tip.title}`}
      title={tip.title}
      className={`w-11 h-11 -m-2 inline-flex items-center justify-center rounded-full shrink-0 cursor-pointer transition-transform active:scale-95 ${className}`}
    >
      <span
        className="w-[21px] h-[21px] rounded-full inline-flex items-center justify-center font-display text-[11.5px] font-bold leading-none transition-colors"
        style={{
          border: '1.5px solid var(--border-strong)',
          color: 'var(--ink-secondary)',
          backgroundColor: 'var(--bg-subtle)',
        }}
      >
        ?
      </span>
    </button>
  );
};
