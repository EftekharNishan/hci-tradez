import React, { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowRight,
  Check,
  RefreshCw,
  Send,
  ShieldCheck,
  Star,
  TrendingUp,
  Users,
} from 'lucide-react';
import { BrandMark } from './BrandMark';
import { useApp } from '../context/AppContext';
import { useModalSheet } from '../hooks/useModalSheet';
import type { AccountMode } from '../types';

interface StepDef {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
}

const STEPS: StepDef[] = [
  {
    id: 'markets',
    eyebrow: 'Step 1 of 4',
    title: 'Track Global Markets Live',
    body: 'Follow Crypto, Stocks, Forex, Indices, and Commodities with live pricing. Tap any instrument to open its chart, or star favorites for instant access.',
  },
  {
    id: 'trade',
    eyebrow: 'Step 2 of 4',
    title: 'Trade With Clear Risk Controls',
    body: 'Scrub interactive candlestick or line charts, choose Market or Limit execution, and set optional Take Profit and Stop Loss levels before confirming.',
  },
  {
    id: 'wallet',
    eyebrow: 'Step 3 of 4',
    title: 'Send, Convert, and P2P Escrow',
    body: 'Manage multi-currency balances in one place. Transfer over fast rails, convert with zero spread slippage, or trade peer-to-peer with escrow protection.',
  },
  {
    id: 'account',
    eyebrow: 'Step 4 of 4',
    title: 'Choose How You Want to Start',
    body: 'Practice with an adjustable virtual Demo balance or switch to your Real Account and deposit funds whenever you are ready. You can switch anytime in Profile.',
  },
];

export const OnboardingTour: React.FC = () => {
  const { hasCompletedOnboarding, completeOnboarding, accountMode, setAccountMode } = useApp();
  const [stepIdx, setStepIdx] = useState(0);
  const [chosenMode, setChosenMode] = useState<AccountMode>(accountMode);

  useModalSheet(!hasCompletedOnboarding, completeOnboarding);

  if (hasCompletedOnboarding) return null;

  const step = STEPS[stepIdx];
  const isFirst = stepIdx === 0;
  const isLast = stepIdx === STEPS.length - 1;

  const handleFinish = () => {
    if (chosenMode !== accountMode) {
      setAccountMode(chosenMode);
    }
    completeOnboarding();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-center"
      style={{ backgroundColor: 'rgba(7, 19, 14, 0.56)', backdropFilter: 'blur(2px)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      <div
        className="w-full max-w-[430px] h-full flex flex-col justify-between overflow-y-auto px-5 py-4"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderLeft: '1px solid var(--border-card)',
          borderRight: '1px solid var(--border-card)',
        }}
      >
        {/* Top Bar: Brand + Always-Accessible Skip */}
        <div className="flex items-center justify-between gap-2 shrink-0">
          <BrandMark />
          <button
            type="button"
            onClick={completeOnboarding}
            className="min-h-[44px] px-3.5 rounded-xl text-[13px] font-semibold cursor-pointer transition-colors"
            style={{
              color: 'var(--ink-secondary)',
              backgroundColor: 'var(--bg-subtle)',
              border: '1px solid var(--border-card)',
            }}
          >
            Skip
          </button>
        </div>

        {/* Center Visual Preview + Copy */}
        <div className="my-auto py-5 space-y-5">
          {/* Bespoke UI Preview Stage */}
          <div
            className="rounded-2xl p-4"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              border: '1px solid var(--border-card)',
            }}
          >
            {stepIdx === 0 && <MarketsPreview />}
            {stepIdx === 1 && <TradePreview />}
            {stepIdx === 2 && <WalletPreview />}
            {stepIdx === 3 && (
              <AccountChoicePreview chosenMode={chosenMode} onSelect={setChosenMode} />
            )}
          </div>

          {/* Copy Block */}
          <div className="space-y-2 text-left">
            <span
              className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full"
              style={{
                backgroundColor: 'var(--brand-soft)',
                color: 'var(--brand-primary)',
              }}
            >
              {step.eyebrow}
            </span>
            <h1
              id="onboarding-title"
              className="font-display font-extrabold text-[22px] leading-tight m-0"
              style={{ color: 'var(--ink-primary)' }}
            >
              {step.title}
            </h1>
            <p
              className="text-[13.5px] leading-relaxed m-0"
              style={{ color: 'var(--ink-secondary)' }}
            >
              {step.body}
            </p>
          </div>
        </div>

        {/* Bottom Thumb-Zone Navigation */}
        <div className="shrink-0 space-y-3.5 pt-2 pb-2">
          {/* Progress Indicator Dots */}
          <div className="flex items-center justify-center gap-2" role="tablist" aria-label="Tour steps">
            {STEPS.map((s, idx) => {
              const active = idx === stepIdx;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Go to ${s.eyebrow}`}
                  onClick={() => setStepIdx(idx)}
                  className="h-2.5 rounded-full transition-all cursor-pointer"
                  style={{
                    width: active ? '28px' : '8px',
                    backgroundColor: active ? 'var(--brand-primary)' : 'var(--border-strong)',
                  }}
                />
              );
            })}
          </div>

          {/* Back / Next / Get Started */}
          <div className="flex items-center gap-2.5">
            {!isFirst && (
              <button
                type="button"
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                aria-label="Previous step"
                className="min-h-[48px] px-4 rounded-xl font-display font-semibold text-[14px] inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--ink-primary)',
                  border: '1px solid var(--border-card)',
                }}
              >
                <ArrowLeft size={16} /> Back
              </button>
            )}

            <button
              type="button"
              onClick={() => (isLast ? handleFinish() : setStepIdx((i) => i + 1))}
              className="flex-1 min-h-[48px] rounded-xl font-display font-bold text-[14.5px] inline-flex items-center justify-center gap-2 cursor-pointer transition-opacity active:opacity-90"
              style={{
                backgroundColor: 'var(--brand-primary)',
                color: 'var(--brand-on-primary)',
              }}
            >
              <span>{isLast ? 'Get Started' : 'Continue'}</span>
              {!isLast && <ArrowRight size={16} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ==================== BESPOKE MINI PREVIEW VISUALS ==================== */

const MarketsPreview: React.FC = () => {
  const rows = [
    { symbol: 'BTC/USD', sub: 'Bitcoin • Crypto', price: '$61,850.00', delta: '+1.42%', up: true },
    { symbol: 'NVDA', sub: 'NVIDIA • Stocks', price: '$125.50', delta: '-1.18%', up: false },
    { symbol: 'XAU/USD', sub: 'Gold Spot • Commodities', price: '$3,560.00', delta: '+0.64%', up: true },
  ];

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between px-1">
        <span className="inline-flex items-center gap-1 text-[11px] font-bold" style={{ color: 'var(--ink-secondary)' }}>
          <Star size={12} fill="#d97706" color="#d97706" /> Starred Watchlist
        </span>
        <span
          className="text-[10.5px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1"
          style={{ backgroundColor: 'var(--accent-buy-soft)', color: 'var(--accent-buy)' }}
        >
          <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: 'var(--accent-buy)' }} />
          Live
        </span>
      </div>

      <div
        className="rounded-xl overflow-hidden divide-y"
        style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)', borderColor: 'var(--border-card)' }}
      >
        {rows.map((r) => (
          <div key={r.symbol} className="px-3 py-2.5 flex items-center justify-between gap-2" style={{ borderColor: 'var(--border-card)' }}>
            <div>
              <div className="font-display font-bold text-[13px]" style={{ color: 'var(--ink-primary)' }}>
                {r.symbol}
              </div>
              <div className="text-[10.5px]" style={{ color: 'var(--ink-muted)' }}>
                {r.sub}
              </div>
            </div>
            <div className="text-right tabular-nums">
              <div className="font-display font-bold text-[12.5px]" style={{ color: 'var(--ink-primary)' }}>
                {r.price}
              </div>
              <span
                className="inline-block text-[10px] font-bold px-1.5 py-0.5 rounded mt-0.5"
                style={{
                  backgroundColor: r.up ? 'var(--accent-buy-soft)' : 'var(--accent-sell-soft)',
                  color: r.up ? 'var(--accent-buy)' : 'var(--accent-sell)',
                }}
              >
                {r.delta}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const TradePreview: React.FC = () => {
  const bars = [
    { x: 16, hi: 22, lo: 70, top: 38, h: 24, up: true },
    { x: 44, hi: 28, lo: 74, top: 34, h: 22, up: false },
    { x: 72, hi: 24, lo: 64, top: 30, h: 24, up: true },
    { x: 100, hi: 18, lo: 58, top: 26, h: 22, up: true },
    { x: 128, hi: 26, lo: 64, top: 32, h: 18, up: false },
    { x: 156, hi: 14, lo: 50, top: 20, h: 22, up: true },
    { x: 184, hi: 10, lo: 44, top: 16, h: 18, up: true },
    { x: 212, hi: 12, lo: 46, top: 20, h: 16, up: true },
  ];

  return (
    <div className="space-y-2.5">
      <div
        className="rounded-xl p-3"
        style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}
      >
        <div className="flex items-center justify-between mb-2">
          <span className="font-display font-bold text-[12.5px]" style={{ color: 'var(--ink-primary)' }}>
            ETH/USD • 1H
          </span>
          <span
            className="text-[11px] font-bold inline-flex items-center gap-0.5 tabular-nums"
            style={{ color: 'var(--accent-buy)' }}
          >
            <TrendingUp size={12} /> +1.42%
          </span>
        </div>
        <svg viewBox="0 0 240 84" className="w-full h-[84px] block" aria-hidden="true">
          <line x1="0" y1="26" x2="240" y2="26" stroke="var(--chart-grid)" strokeWidth="1" />
          <line x1="0" y1="54" x2="240" y2="54" stroke="var(--chart-grid)" strokeWidth="1" />
          <line x1="0" y1="20" x2="240" y2="20" stroke="var(--brand-primary)" strokeWidth="1" strokeDasharray="3 3" opacity="0.65" />
          {bars.map((b) => {
            const color = b.up ? 'var(--accent-buy)' : 'var(--accent-sell)';
            return (
              <g key={b.x}>
                <line x1={b.x} y1={b.hi} x2={b.x} y2={b.lo} stroke={color} strokeWidth="1.5" />
                <rect x={b.x - 6} y={b.top} width="12" height={b.h} rx="2" fill={color} />
              </g>
            );
          })}
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div
          className="rounded-xl py-2 px-3 text-center font-display font-bold text-[12px] text-white"
          style={{ backgroundColor: 'var(--accent-buy)' }}
        >
          Buy / Long
        </div>
        <div
          className="rounded-xl py-2 px-3 text-center font-display font-bold text-[12px]"
          style={{ backgroundColor: 'var(--bg-card)', color: 'var(--ink-primary)', border: '1px solid var(--border-card)' }}
        >
          TP / SL Protected
        </div>
      </div>
    </div>
  );
};

const WalletPreview: React.FC = () => {
  const actions = [
    { label: 'Pay', Icon: Send },
    { label: 'Receive', Icon: ArrowDownLeft },
    { label: 'P2P', Icon: Users },
    { label: 'Convert', Icon: RefreshCw },
  ];

  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-4 gap-2">
        {actions.map(({ label, Icon }) => (
          <div
            key={label}
            className="rounded-xl py-3 px-1 flex flex-col items-center gap-1.5"
            style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}
          >
            <span
              className="w-8 h-8 rounded-lg inline-flex items-center justify-center"
              style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand-primary)' }}
            >
              <Icon size={15} />
            </span>
            <span className="font-display font-bold text-[11px]" style={{ color: 'var(--ink-primary)' }}>
              {label}
            </span>
          </div>
        ))}
      </div>

      <div
        className="rounded-xl p-3 flex items-center justify-between gap-2"
        style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}
      >
        <div className="flex items-center gap-2">
          <ShieldCheck size={17} style={{ color: 'var(--brand-primary)' }} />
          <div>
            <div className="font-display font-bold text-[12.5px]" style={{ color: 'var(--ink-primary)' }}>
              Escrow &amp; Zero-Slippage Convert
            </div>
            <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
              Instant receipts saved to Activity Ledger
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const AccountChoicePreview: React.FC<{
  chosenMode: AccountMode;
  onSelect: (mode: AccountMode) => void;
}> = ({ chosenMode, onSelect }) => {
  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => onSelect('demo')}
        aria-pressed={chosenMode === 'demo'}
        className="w-full rounded-xl p-3.5 flex items-center justify-between gap-3 text-left cursor-pointer transition-colors"
        style={{
          backgroundColor: chosenMode === 'demo' ? 'var(--brand-soft)' : 'var(--bg-card)',
          border: `1.5px solid ${chosenMode === 'demo' ? 'var(--brand-primary)' : 'var(--border-card)'}`,
        }}
      >
        <div>
          <div className="font-display font-bold text-[13.5px]" style={{ color: 'var(--ink-primary)' }}>
            Demo Account
          </div>
          <div className="text-[11.5px] mt-0.5 tabular-nums" style={{ color: 'var(--ink-secondary)' }}>
            Starts with $10,000.00 virtual USD • Editable anytime
          </div>
        </div>
        <span
          className="w-6 h-6 rounded-full inline-flex items-center justify-center shrink-0"
          style={{
            backgroundColor: chosenMode === 'demo' ? 'var(--brand-primary)' : 'transparent',
            color: chosenMode === 'demo' ? 'var(--brand-on-primary)' : 'transparent',
            border: `1.5px solid ${chosenMode === 'demo' ? 'var(--brand-primary)' : 'var(--border-strong)'}`,
          }}
        >
          <Check size={13} />
        </span>
      </button>

      <button
        type="button"
        onClick={() => onSelect('real')}
        aria-pressed={chosenMode === 'real'}
        className="w-full rounded-xl p-3.5 flex items-center justify-between gap-3 text-left cursor-pointer transition-colors"
        style={{
          backgroundColor: chosenMode === 'real' ? 'var(--brand-soft)' : 'var(--bg-card)',
          border: `1.5px solid ${chosenMode === 'real' ? 'var(--brand-primary)' : 'var(--border-card)'}`,
        }}
      >
        <div>
          <div className="font-display font-bold text-[13.5px]" style={{ color: 'var(--ink-primary)' }}>
            Real Account
          </div>
          <div className="text-[11.5px] mt-0.5 tabular-nums" style={{ color: 'var(--ink-secondary)' }}>
            Starts at $0.00 • Deposit funds to trade live
          </div>
        </div>
        <span
          className="w-6 h-6 rounded-full inline-flex items-center justify-center shrink-0"
          style={{
            backgroundColor: chosenMode === 'real' ? 'var(--brand-primary)' : 'transparent',
            color: chosenMode === 'real' ? 'var(--brand-on-primary)' : 'transparent',
            border: `1.5px solid ${chosenMode === 'real' ? 'var(--brand-primary)' : 'var(--border-strong)'}`,
          }}
        >
          <Check size={13} />
        </span>
      </button>
    </div>
  );
};
