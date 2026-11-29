import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Clock } from 'lucide-react';
import { InfoTipButton } from '../components/InfoTipButton';
import { useApp } from '../context/AppContext';
import { MARKET_NEWS } from '../data/news';
import type { ImpactLevel, NewsCategory } from '../types';

const NEWS_CATEGORIES: ('All' | NewsCategory)[] = [
  'All',
  'Crypto',
  'Macro & Forex',
  'Tech & Indices',
  'Commodities',
];

const IMPACT_FILTERS: ('All' | ImpactLevel)[] = ['All', 'High', 'Medium'];

export const NewsHubScreen: React.FC = () => {
  const { setShowNewsHub, openNewsArticle, selectPairAndTrade } = useApp();
  const [catFilter, setCatFilter] = useState<'All' | NewsCategory>('All');
  const [impactFilter, setImpactFilter] = useState<'All' | ImpactLevel>('All');

  const filtered = useMemo(() => {
    return MARKET_NEWS.filter((n) => {
      const cOk = catFilter === 'All' || n.category === catFilter;
      const iOk = impactFilter === 'All' || n.impact === impactFilter;
      return cOk && iOk;
    });
  }, [catFilter, impactFilter]);

  return (
    <div className="pb-24">
      <header
        className="sticky top-0 z-20 px-4 py-2.5 flex items-center justify-between gap-2"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderBottom: '1px solid var(--border-card)',
        }}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={() => setShowNewsHub(false)}
            aria-label="Back to Home"
            className="w-11 h-11 -ml-2 rounded-full inline-flex items-center justify-center cursor-pointer"
            style={{ color: 'var(--ink-primary)' }}
          >
            <ArrowLeft size={20} />
          </button>
          <div className="min-w-0">
            <h1 className="font-display font-bold text-[16px] truncate m-0" style={{ color: 'var(--ink-primary)' }}>
              Market News &amp; Pair Impact
            </h1>
            <p className="text-[11px] m-0" style={{ color: 'var(--ink-muted)' }}>
              Tap any headline for market rationale
            </p>
          </div>
        </div>
        <InfoTipButton tipId="news-impact" />
      </header>

      <div className="px-4 pt-3 space-y-3">
        {/* Category pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {NEWS_CATEGORIES.map((c) => {
            const active = catFilter === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setCatFilter(c)}
                className="min-h-[38px] px-3 rounded-full text-[12px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--brand-primary)' : 'var(--bg-card)',
                  color: active ? 'var(--brand-on-primary)' : 'var(--ink-secondary)',
                  border: `1px solid ${active ? 'var(--brand-primary)' : 'var(--border-card)'}`,
                }}
              >
                {c}
              </button>
            );
          })}
        </div>

        {/* Impact level pills */}
        <div className="flex items-center gap-2">
          {IMPACT_FILTERS.map((imp) => {
            const active = impactFilter === imp;
            const label = imp === 'All' ? 'All Impact' : `${imp} Impact`;
            return (
              <button
                key={imp}
                type="button"
                onClick={() => setImpactFilter(imp)}
                className="min-h-[36px] px-3 rounded-xl text-[11.5px] font-semibold cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--brand-soft)' : 'var(--bg-card)',
                  color: active ? 'var(--brand-primary)' : 'var(--ink-secondary)',
                  border: `1px solid ${active ? 'var(--brand-primary)' : 'var(--border-card)'}`,
                }}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Picture News Feed */}
        <div className="space-y-3.5">
          {filtered.length === 0 ? (
            <div
              className="rounded-2xl p-6 text-center"
              style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}
            >
              <p className="text-[13px] mb-2" style={{ color: 'var(--ink-secondary)' }}>
                No articles match this filter combination.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCatFilter('All');
                  setImpactFilter('All');
                }}
                className="min-h-[40px] px-4 rounded-xl text-[12px] font-semibold cursor-pointer"
                style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand-primary)' }}
              >
                Show All News
              </button>
            </div>
          ) : (
            filtered.map((article) => {
              const badgeStyle =
                article.impact === 'High'
                  ? { bg: 'var(--accent-sell-soft)', text: 'var(--accent-sell)' }
                  : article.impact === 'Medium'
                    ? { bg: 'var(--accent-warn-soft)', text: 'var(--accent-warn)' }
                    : { bg: 'var(--brand-soft)', text: 'var(--brand-primary)' };

              return (
                <article
                  key={article.id}
                  className="rounded-2xl overflow-hidden"
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    border: '1px solid var(--border-card)',
                    boxShadow: 'var(--shadow-card)',
                  }}
                >
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => openNewsArticle(article)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openNewsArticle(article);
                      }
                    }}
                    className="cursor-pointer"
                  >
                    <div className="relative h-[148px] w-full overflow-hidden" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                      <img
                        src={article.imageUrl}
                        alt={article.headline}
                        className="w-full h-full object-cover block"
                      />
                      <div
                        className="absolute inset-0"
                        style={{ background: 'linear-gradient(to top, rgba(7,19,14,0.5) 0%, transparent 60%)' }}
                      />
                      <div className="absolute top-2.5 left-3 flex items-center gap-1.5">
                        <span
                          className="text-[10.5px] font-bold px-2.5 py-0.5 rounded-full"
                          style={{ backgroundColor: badgeStyle.bg, color: badgeStyle.text }}
                        >
                          {article.impact} Impact
                        </span>
                        <span
                          className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full"
                          style={{ backgroundColor: 'rgba(11,31,23,0.7)', color: '#ffffff' }}
                        >
                          {article.category}
                        </span>
                      </div>
                      <span className="absolute bottom-2 left-3 inline-flex items-center gap-1 text-[11px] text-white/95 font-medium">
                        {article.source} • <Clock size={11} /> {article.timestamp}
                      </span>
                    </div>

                    <div className="p-4 pb-3">
                      <h2 className="font-display font-bold text-[15px] leading-snug mb-1.5 m-0" style={{ color: 'var(--ink-primary)' }}>
                        {article.headline}
                      </h2>
                      <p className="text-[12.5px] leading-relaxed m-0" style={{ color: 'var(--ink-secondary)' }}>
                        {article.summary}
                      </p>
                    </div>
                  </div>

                  <div
                    className="px-4 py-2.5 flex flex-wrap items-center gap-1.5"
                    style={{ borderTop: '1px solid var(--border-card)' }}
                  >
                    {article.impactedPairs.map((pair) => (
                      <button
                        key={pair}
                        type="button"
                        onClick={() => selectPairAndTrade(pair)}
                        className="min-h-[34px] px-2.5 rounded-lg text-[11.5px] font-bold inline-flex items-center gap-1 cursor-pointer"
                        style={{
                          backgroundColor: 'var(--brand-soft)',
                          color: 'var(--brand-primary)',
                        }}
                      >
                        {pair} <ArrowUpRight size={12} />
                      </button>
                    ))}
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
