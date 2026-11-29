import React from 'react';
import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ToastBanner: React.FC = () => {
  const { toast, dismissToast } = useApp();
  if (!toast) return null;

  const palette =
    toast.tone === 'error'
      ? { bg: 'var(--accent-sell-soft)', border: 'var(--accent-sell)', iconColor: 'var(--accent-sell)', Icon: AlertCircle }
      : toast.tone === 'info'
        ? { bg: 'var(--brand-soft)', border: 'var(--brand-primary)', iconColor: 'var(--brand-primary)', Icon: Info }
        : { bg: 'var(--accent-buy-soft)', border: 'var(--accent-buy)', iconColor: 'var(--accent-buy)', Icon: CheckCircle2 };

  const Icon = palette.Icon;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-3 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-24px)] max-w-[406px] rounded-xl px-3.5 py-2.5 flex items-start gap-2.5"
      style={{
        backgroundColor: 'var(--bg-elevated)',
        border: `1.5px solid ${palette.border}`,
        boxShadow: 'var(--shadow-sheet)',
      }}
    >
      <Icon size={18} className="shrink-0 mt-0.5" style={{ color: palette.iconColor }} />
      <div className="flex-1 min-w-0">
        <div className="font-display font-bold text-[13px] leading-snug" style={{ color: 'var(--ink-primary)' }}>
          {toast.title}
        </div>
        {toast.detail && (
          <div className="text-[12px] leading-snug mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
            {toast.detail}
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Dismiss notification"
        className="w-8 h-8 -mr-1 -mt-1 rounded-lg inline-flex items-center justify-center shrink-0 cursor-pointer"
        style={{ color: 'var(--ink-muted)' }}
      >
        <X size={16} />
      </button>
    </div>
  );
};
