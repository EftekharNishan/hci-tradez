import React, { useMemo, useState } from 'react';
import {
  ChevronRight,
  Eye,
  EyeOff,
  Search,
  Star,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { InfoTipButton } from '../components/InfoTipButton';
import { Sparkline } from '../components/Sparkline';
import { useApp } from '../context/AppContext';
import { formatInstrumentPrice, formatUsd } from '../data/markets';
import { MARKET_NEWS } from '../data/news';
import type { AssetClass } from '../types';

type WatchlistFilter = 'All' | 'Starred' | AssetClass;

const CATEGORIES: WatchlistFilter[] = [
  'All',
  'Starred',
  'Crypto',
  'Stocks',
  'Forex',
  'Indices',
  'Commodities',
];

export const HomeScreen: React.FC = () => {
  const {
    markets,
    accountMode,
    totalPortfolioUsd,
    totalFloatingPnl,
    hideBalances,
    toggleHideBalances,
    starredSymbols,
    selectPairAndTrade,
    openNewsArticle,
    openDepositModal,
    setShowNewsHub,
    setActiveTab,
  } = useApp();

  const [category, setCategory] = useState<WatchlistFilter>('All');
  const [query, setQuery] = useState('');

  const filteredMarkets = useMemo(() => {
    const q = query.trim().toLowerCase();
    return markets.filter((m) => {
      const catMatch =
        category === 'All'
          ? true
          : category === 'Starred'
            ? starredSymbols.includes(m.symbol)
            : m.assetClass === category;
      const queryMatch =
        !q ||
        m.symbol.toLowerCase().includes(q) ||
        m.name.toLowerCase().includes(q) ||
        m.assetClass.toLowerCase().includes(q);
      return catMatch && queryMatch;
    });
  }, [markets, category, query, starredSymbols]);

  const pnlPositive = totalFloatingPnl >= 0;
  const needsRealDeposit = accountMode === 'real' && totalPortfolioUsd <= 0;

  return (
    <div className="pb-24">
      {/* Clean Institutional Header: BrandMark + Animated Non-Clickable Live Pill Only */}
      <header
        className="sticky top-0 z-20 px-4 py-3 flex items-center justify-between gap-2"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderBottom: '1px solid var(--border-card)',
        }}
      >
        <BrandMark />

        <div
          aria-label="Live market pricing active"
          className="h-[32px] px-3 rounded-full inline-flex items-center gap-1.5 text-[11.5px] font-semibold whitespace-nowrap shrink-0 select-none"
          style={{
            backgroundColor: 'var(--accent-buy-soft)',
            color: 'var(--accent-buy)',
            border: '1px solid var(--border-card)',
          }}
        >
          <span className="relative flex h-2 w-2">
            <span
              className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
              style={{ backgroundColor: 'var(--accent-buy)' }}
            />
            <span
              className="relative inline-flex rounded-full h-2 w-2"
              style={{ backgroundColor: 'var(--accent-buy)' }}
            />
          </span>
          <span>Live</span>
        </div>
      </header>

      <div className="px-4 pt-3 space-y-4">
        {/* Equity Summary Banner */}
        <section
          className="rounded-2xl p-4 flex items-center justify-between gap-3"
          style={{
            backgroundColor: 'var(--brand-primary)',
            color: 'var(--brand-on-primary)',
          }}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-medium opacity-85 uppercase tracking-wide">
                Total Portfolio Value
              </span>
              <button
                type="button"
                onClick={toggleHideBalances}
                aria-label={hideBalances ? 'Show balances' : 'Hide balances'}
                className="w-8 h-8 -my-2 rounded-full inline-flex items-center justify-center opacity-85 hover:opacity-100 cursor-pointer"
                style={{ color: 'var(--brand-on-primary)' }}
              >
                {hideBalances ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
            <div className="font-display font-extrabold text-[23px] leading-tight mt-0.5 tabular-nums">
              {hideBalances ? '$••••••' : formatUsd(totalPortfolioUsd)}
            </div>
            <div className="text-[11.5px] mt-1 font-medium opacity-90 tabular-nums">
              {needsRealDeposit ? (
                <span>Deposit funds to begin live trading</span>
              ) : (
                <>
                  Open P&amp;L:{' '}
                  <span className="font-bold">
                    {hideBalances
                      ? '••••'
                      : `${pnlPositive ? '+' : ''}${formatUsd(totalFloatingPnl)}`}
                  </span>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => (needsRealDeposit ? openDepositModal() : setActiveTab('wallet'))}
            className="min-h-[44px] px-3.5 rounded-xl font-display font-bold text-[12.5px] shrink-0 cursor-pointer"
            style={{
              backgroundColor: 'rgba(255,255,255,0.16)',
              color: 'var(--brand-on-primary)',
              border: '1px solid rgba(255,255,255,0.24)',
            }}
          >
            {needsRealDeposit ? 'Deposit' : 'Wallet'}
          </button>
        </section>

        {/* Live Market Watchlist */}
        <section aria-label="Live market watchlist">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h1 className="font-display font-bold text-[16px] m-0" style={{ color: 'var(--ink-primary)' }}>
                Markets
              </h1>
              <p className="text-[11.5px] m-0" style={{ color: 'var(--ink-muted)' }}>
                Tap any instrument to chart and trade
              </p>
            </div>
            <span className="text-[11px] font-semibold tabular-nums" style={{ color: 'var(--ink-muted)' }}>
              {filteredMarkets.length} pairs
            </span>
          </div>

          {/* Search Bar */}
          <div className="relative mb-2.5">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--ink-muted)' }}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search BTC, NVDA, EUR/USD, Gold..."
              aria-label="Filter markets"
              className="w-full min-h-[44px] pl-10 pr-10 rounded-xl text-[13.5px]"
              style={{
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-card)',
                color: 'var(--ink-primary)',
              }}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 inline-flex items-center justify-center cursor-pointer"
                style={{ color: 'var(--ink-muted)' }}
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Category Filter Pills (with Starred) */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 mb-2.5">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className="min-h-[38px] px-3 rounded-full text-[12px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1 cursor-pointer transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--brand-primary)' : 'var(--bg-card)',
                    color: active ? 'var(--brand-on-primary)' : 'var(--ink-secondary)',
                    border: `1px solid ${active ? 'var(--brand-primary)' : 'var(--border-card)'}`,
                  }}
                >
                  {cat === 'Starred' && <Star size={12} fill={active ? 'currentColor' : 'none'} />}
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Market Rows */}
          <div
            className="rounded-2xl overflow-hidden divide-y"
            style={{
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border-card)',
              borderColor: 'var(--border-card)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            {filteredMarkets.length === 0 ? (
              <div className="p-6 text-center">
                <p className="text-[13px] font-medium mb-2" style={{ color: 'var(--ink-secondary)' }}>
                  {category === 'Starred'
                    ? 'No starred pairs yet. Tap the star on any pair in Trade to pin it here.'
                    : `No instruments match "${query}"`}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setCategory('All');
                  }}
                  className="min-h-[40px] px-4 rounded-xl text-[12.5px] font-semibold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--brand-soft)',
                    color: 'var(--brand-primary)',
                  }}
                >
                  Show All Markets
                </button>
              </div>
            ) : (
              filteredMarkets.map((m) => {
                const pos = m.change24h >= 0;
                const flashClass =
                  m.tickDirection === 'up'
                    ? 'tick-flash-up'
                    : m.tickDirection === 'down'
                      ? 'tick-flash-down'
                      : '';
                return (
                  <button
                    key={m.symbol}
                    type="button"
                    onClick={() => selectPairAndTrade(m.symbol)}
                    className={`w-full px-3.5 py-3 flex items-center justify-between gap-2 text-left cursor-pointer transition-colors ${flashClass}`}
                    style={{ borderColor: 'var(--border-card)' }}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-display font-bold text-[14px] whitespace-nowrap shrink-0" style={{ color: 'var(--ink-primary)' }}>
                          {m.symbol}
                        </span>
                      </div>
                      <div className="text-[11.5px] truncate mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                        {m.name} • {m.assetClass}
                      </div>
                    </div>

                    <Sparkline data={m.sparkline} positive={pos} width={52} />

                    <div className="text-right tabular-nums shrink-0 min-w-[88px]">
                      <div className="font-display font-bold text-[13.5px]" style={{ color: 'var(--ink-primary)' }}>
                        {formatInstrumentPrice(m.price, m)}
                      </div>
                      <div
                        className="inline-flex items-center justify-end gap-0.5 text-[11px] font-bold px-1.5 py-0.5 rounded-md mt-0.5"
                        style={{
                          backgroundColor: pos ? 'var(--accent-buy-soft)' : 'var(--accent-sell-soft)',
                          color: pos ? 'var(--accent-buy)' : 'var(--accent-sell)',
                        }}
                      >
                        {pos ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                        {pos ? '+' : ''}
                        {m.change24h.toFixed(2)}%
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* High-Fidelity Picture Market Impact News Carousel */}
        <section aria-label="Market impact news">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <h2 className="font-display font-bold text-[16px] m-0" style={{ color: 'var(--ink-primary)' }}>
                Market Impact News
              </h2>
              <InfoTipButton tipId="news-impact" />
            </div>
            <button
              type="button"
              onClick={() => setShowNewsHub(true)}
              className="min-h-[44px] px-2 inline-flex items-center gap-0.5 text-[12.5px] font-bold cursor-pointer"
              style={{ color: 'var(--brand-primary)' }}
            >
              View More <ChevronRight size={15} />
            </button>
          </div>

          <div className="flex gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-1 -mx-4 px-4">
            {MARKET_NEWS.map((article) => {
              const badgeStyle =
                article.impact === 'High'
                  ? { bg: 'var(--accent-sell-soft)', text: 'var(--accent-sell)' }
                  : article.impact === 'Medium'
                    ? { bg: 'var(--accent-warn-soft)', text: 'var(--accent-warn)' }
                    : { bg: 'var(--brand-soft)', text: 'var(--brand-primary)' };

              return (
                <article
                  key={article.id}
                  onClick={() => openNewsArticle(article)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openNewsArticle(article);
                    }
                  }}
                  className="snap-start shrink-0 w-[276px] rounded-2xl overflow-hidden flex flex-col justify-between cursor-pointer transition-transform active:scale-[0.99]"
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    border: '1px solid var(--border-card)',
                    boxShadow: 'var(--shadow-card)',
                  }}
                >
                  <div>
                    <div className="relative h-[132px] w-full overflow-hidden" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                      <img
                        src={article.imageUrl}
                        alt={article.headline}
                        className="w-full h-full object-cover block"
                      />
                      <div
                        className="absolute inset-0"
                        style={{ background: 'linear-gradient(to top, rgba(7,19,14,0.52) 0%, transparent 65%)' }}
                      />
                      <span
                        className="absolute top-2.5 left-2.5 text-[10.5px] font-bold px-2.5 py-0.5 rounded-full"
                        style={{ backgroundColor: badgeStyle.bg, color: badgeStyle.text }}
                      >
                        {article.impact} Impact
                      </span>
                      <span
                        className="absolute bottom-2 left-2.5 text-[10.5px] font-medium text-white/95"
                      >
                        {article.source} • {article.timestamp}
                      </span>
                    </div>

                    <div className="p-3.5 pb-2.5">
                      <h3
                        className="font-display font-bold text-[13.5px] leading-snug m-0 line-clamp-2"
                        style={{ color: 'var(--ink-primary)' }}
                      >
                        {article.headline}
                      </h3>
                    </div>
                  </div>

                  <div
                    className="px-3.5 py-2.5 flex flex-wrap items-center gap-1.5"
                    style={{ borderTop: '1px solid var(--border-card)' }}
                  >
                    {article.impactedPairs.slice(0, 3).map((pair) => (
                      <span
                        key={pair}
                        className="text-[10.5px] font-bold px-2 py-0.5 rounded-md tabular-nums"
                        style={{
                          backgroundColor: 'var(--brand-soft)',
                          color: 'var(--brand-primary)',
                        }}
                      >
                        {pair}
                      </span>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
