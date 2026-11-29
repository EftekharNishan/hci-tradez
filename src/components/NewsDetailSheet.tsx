import React from 'react';
import { ArrowUpRight, Clock, TrendingDown, TrendingUp, X, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatInstrumentPrice } from '../data/markets';
import { useModalSheet } from '../hooks/useModalSheet';

export const NewsDetailSheet: React.FC = () => {
  const { activeNewsArticle, closeNewsArticle, selectPairAndTrade, getMarket } = useApp();
  useModalSheet(Boolean(activeNewsArticle), closeNewsArticle);

  if (!activeNewsArticle) return null;

  const impactColors =
    activeNewsArticle.impact === 'High'
      ? { bg: 'var(--accent-sell-soft)', text: 'var(--accent-sell)' }
      : activeNewsArticle.impact === 'Medium'
        ? { bg: 'var(--accent-warn-soft)', text: 'var(--accent-warn)' }
        : { bg: 'var(--brand-soft)', text: 'var(--brand-primary)' };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-[1px]"
      onClick={closeNewsArticle}
      role="dialog"
      aria-modal="true"
      aria-labelledby="news-detail-title"
    >
      <div
        className="w-full max-w-[430px] rounded-t-2xl overflow-hidden max-h-[88vh] flex flex-col"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderTop: '1px solid var(--border-card)',
          boxShadow: 'var(--shadow-sheet)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Editorial Cover Photo */}
        <div className="relative h-[168px] w-full shrink-0" style={{ backgroundColor: 'var(--bg-subtle)' }}>
          <img
            src={activeNewsArticle.imageUrl}
            alt={activeNewsArticle.headline}
            className="w-full h-full object-cover block"
          />
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(to top, rgba(7,19,14,0.65) 0%, rgba(7,19,14,0.12) 60%, transparent 100%)' }}
          />
          <button
            type="button"
            onClick={closeNewsArticle}
            aria-label="Close news detail"
            className="absolute top-3 right-3 w-10 h-10 rounded-full inline-flex items-center justify-center cursor-pointer"
            style={{ backgroundColor: 'rgba(11,31,23,0.72)', color: '#ffffff' }}
          >
            <X size={18} />
          </button>
          <div className="absolute bottom-3 left-4 flex items-center gap-1.5">
            <span
              className="text-[11px] font-bold px-2.5 py-0.5 rounded-full"
              style={{ backgroundColor: impactColors.bg, color: impactColors.text }}
            >
              {activeNewsArticle.impact} Impact
            </span>
            <span
              className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
              style={{ backgroundColor: 'rgba(11,31,23,0.72)', color: '#ffffff' }}
            >
              {activeNewsArticle.category}
            </span>
          </div>
        </div>

        <div className="p-5 pb-7 overflow-y-auto">
          <div className="flex items-center gap-2 text-[11.5px] mb-2" style={{ color: 'var(--ink-muted)' }}>
            <span className="font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              {activeNewsArticle.source}
            </span>
            <span>•</span>
            <span className="inline-flex items-center gap-1">
              <Clock size={12} /> {activeNewsArticle.timestamp}
            </span>
            <span>•</span>
            <span>{activeNewsArticle.sentiment}</span>
          </div>

          <h2
            id="news-detail-title"
            className="font-display text-[17px] font-bold leading-snug mb-2.5 m-0"
            style={{ color: 'var(--ink-primary)' }}
          >
            {activeNewsArticle.headline}
          </h2>

          <p className="text-[13.5px] leading-relaxed mb-4 m-0" style={{ color: 'var(--ink-secondary)' }}>
            {activeNewsArticle.summary}
          </p>

          <div
            className="rounded-xl p-3.5 mb-4"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              border: '1px solid var(--border-card)',
            }}
          >
            <div className="flex items-center gap-1.5 mb-1.5">
              <Zap size={14} style={{ color: 'var(--brand-primary)' }} />
              <span className="font-display text-[12px] font-bold uppercase tracking-wide" style={{ color: 'var(--brand-primary)' }}>
                Market Impact Summary
              </span>
            </div>
            <p className="text-[13px] leading-relaxed m-0" style={{ color: 'var(--ink-secondary)' }}>
              {activeNewsArticle.impactRationale}
            </p>
          </div>

          <div className="mb-4">
            <div className="text-[12px] font-semibold mb-2" style={{ color: 'var(--ink-muted)' }}>
              Impacted Instruments (Tap to Trade)
            </div>
            <div className="space-y-2">
              {activeNewsArticle.impactedPairs.map((sym) => {
                const m = getMarket(sym);
                const pos = m.change24h >= 0;
                return (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => selectPairAndTrade(sym)}
                    className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl flex items-center justify-between cursor-pointer transition-colors"
                    style={{
                      backgroundColor: 'var(--bg-card)',
                      border: '1px solid var(--border-card)',
                    }}
                  >
                    <div className="text-left">
                      <div className="font-display font-bold text-[14px]" style={{ color: 'var(--ink-primary)' }}>
                        {m.symbol}
                      </div>
                      <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                        {m.name} • {m.assetClass}
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <div className="text-right tabular-nums">
                        <div className="font-display font-bold text-[13.5px]" style={{ color: 'var(--ink-primary)' }}>
                          {formatInstrumentPrice(m.price, m)}
                        </div>
                        <div
                          className="text-[11px] font-semibold inline-flex items-center gap-0.5"
                          style={{ color: pos ? 'var(--accent-buy)' : 'var(--accent-sell)' }}
                        >
                          {pos ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                          {pos ? '+' : ''}
                          {m.change24h.toFixed(2)}%
                        </div>
                      </div>
                      <span
                        className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-0.5"
                        style={{
                          backgroundColor: 'var(--brand-primary)',
                          color: 'var(--brand-on-primary)',
                        }}
                      >
                        Trade <ArrowUpRight size={12} />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => selectPairAndTrade(activeNewsArticle.impactedPairs[0])}
            className="w-full min-h-[46px] rounded-xl font-display font-semibold text-[14px] cursor-pointer"
            style={{
              backgroundColor: 'var(--brand-primary)',
              color: 'var(--brand-on-primary)',
            }}
          >
            Trade {activeNewsArticle.impactedPairs[0]} Now
          </button>
        </div>
      </div>
    </div>
  );
};
