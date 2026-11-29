import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Search,
  ShieldCheck,
  Star,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import { InfoTipButton } from '../components/InfoTipButton';
import { MarketChart } from '../components/MarketChart';
import { useApp } from '../context/AppContext';
import { formatInstrumentPrice, formatUsd } from '../data/markets';
import { useModalSheet } from '../hooks/useModalSheet';
import type { AssetClass } from '../types';

const CLASSES: ('All' | AssetClass)[] = ['All', 'Crypto', 'Stocks', 'Forex', 'Indices', 'Commodities'];

export const TradeScreen: React.FC = () => {
  const {
    markets,
    accountMode,
    selectedSymbol,
    setSelectedSymbol,
    getMarket,
    balances,
    positions,
    starredSymbols,
    toggleStarred,
    placeOrder,
    closePosition,
    fillPendingOrder,
    openDepositModal,
    setActiveTab,
  } = useApp();

  const instrument = getMarket(selectedSymbol);
  const isUp = instrument.change24h >= 0;
  const isStarred = starredSymbols.includes(instrument.symbol);

  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerClass, setPickerClass] = useState<'All' | AssetClass>('All');
  const [pickerQuery, setPickerQuery] = useState('');

  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const [orderType, setOrderType] = useState<'market' | 'limit'>('market');
  const [unitsText, setUnitsText] = useState<string>('');
  const [limitPriceText, setLimitPriceText] = useState<string>('');

  // Collapsible TP/SL controls (IMP-04)
  const [riskOpen, setRiskOpen] = useState(false);
  const [tpText, setTpText] = useState('');
  const [slText, setSlText] = useState('');

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [inlineError, setInlineError] = useState<string | null>(null);

  useModalSheet(pickerOpen, () => setPickerOpen(false));
  useModalSheet(confirmOpen, () => setConfirmOpen(false));

  useEffect(() => {
    setLimitPriceText(instrument.price.toFixed(instrument.decimals));
    setUnitsText('');
    setTpText('');
    setSlText('');
    setInlineError(null);
  }, [selectedSymbol]);

  const effectivePrice = useMemo(() => {
    if (orderType === 'limit') {
      const parsed = parseFloat(limitPriceText);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    }
    return instrument.price;
  }, [orderType, limitPriceText, instrument.price]);

  const parsedUnits = useMemo(() => {
    const n = parseFloat(unitsText);
    return Number.isFinite(n) ? n : 0;
  }, [unitsText]);

  const parsedTp = useMemo(() => {
    if (!riskOpen || !tpText.trim()) return undefined;
    const n = parseFloat(tpText);
    return Number.isFinite(n) && n > 0 ? n : undefined;
  }, [riskOpen, tpText]);

  const parsedSl = useMemo(() => {
    if (!riskOpen || !slText.trim()) return undefined;
    const n = parseFloat(slText);
    return Number.isFinite(n) && n > 0 ? n : undefined;
  }, [riskOpen, slText]);

  const estimatedNotional = parsedUnits > 0 && effectivePrice > 0 ? parsedUnits * effectivePrice : 0;
  const estimatedFee = Number((estimatedNotional * 0.0008).toFixed(2));
  const totalRequired = estimatedNotional + estimatedFee;
  const isOverBalance = totalRequired > balances.USD;
  const isZeroReal = accountMode === 'real' && balances.USD <= 0;

  const estTpPnl =
    parsedTp !== undefined && parsedUnits > 0 && effectivePrice > 0
      ? (side === 'buy' ? parsedTp - effectivePrice : effectivePrice - parsedTp) * parsedUnits
      : null;

  const estSlPnl =
    parsedSl !== undefined && parsedUnits > 0 && effectivePrice > 0
      ? (side === 'buy' ? parsedSl - effectivePrice : effectivePrice - parsedSl) * parsedUnits
      : null;

  const applyPct = (pct: number) => {
    if (effectivePrice <= 0) return;
    if (balances.USD <= 0) {
      setInlineError(
        accountMode === 'real'
          ? 'Your Real Account balance is $0.00. Deposit funds to start trading.'
          : 'Available USD balance is $0.00. Adjust your Demo balance in Profile or convert funds in Wallet.',
      );
      return;
    }
    const budget = (balances.USD * pct) / 1.0008;
    const rawUnits = budget / effectivePrice;
    const decimals = effectivePrice > 1000 ? 4 : effectivePrice > 10 ? 2 : 0;
    const rounded = Math.floor(rawUnits * Math.pow(10, decimals)) / Math.pow(10, decimals);
    setUnitsText(rounded > 0 ? String(rounded) : '0');
    setInlineError(null);
  };

  const handleReviewOrder = () => {
    if (isZeroReal) {
      setInlineError('Your Real Account balance is $0.00. Deposit funds to start trading.');
      return;
    }
    if (!Number.isFinite(parsedUnits) || parsedUnits <= 0) {
      setInlineError('Enter a position size greater than 0 units, or tap a quick allocation chip (25% to Max).');
      return;
    }
    if (orderType === 'limit' && effectivePrice <= 0) {
      setInlineError('Enter a valid Limit Price greater than 0.');
      return;
    }
    if (parsedTp !== undefined) {
      if (side === 'buy' && parsedTp <= effectivePrice) {
        setInlineError('Take Profit for a Buy order must be higher than the entry price.');
        return;
      }
      if (side === 'sell' && parsedTp >= effectivePrice) {
        setInlineError('Take Profit for a Sell order must be lower than the entry price.');
        return;
      }
    }
    if (parsedSl !== undefined) {
      if (side === 'buy' && parsedSl >= effectivePrice) {
        setInlineError('Stop Loss for a Buy order must be lower than the entry price.');
        return;
      }
      if (side === 'sell' && parsedSl <= effectivePrice) {
        setInlineError('Stop Loss for a Sell order must be higher than the entry price.');
        return;
      }
    }
    if (isOverBalance) {
      setInlineError(
        `Insufficient USD balance (${formatUsd(balances.USD)} available). Lower your size or add funds.`,
      );
      return;
    }
    setInlineError(null);
    setConfirmOpen(true);
  };

  const handleConfirmExecute = () => {
    const res = placeOrder({
      symbol: instrument.symbol,
      side,
      orderType,
      units: parsedUnits,
      limitPrice: orderType === 'limit' ? effectivePrice : undefined,
      takeProfit: parsedTp,
      stopLoss: parsedSl,
    });
    setConfirmOpen(false);
    if (!res.ok) {
      setInlineError(res.error ?? 'Order rejected.');
    } else {
      setUnitsText('');
      setTpText('');
      setSlText('');
      setInlineError(null);
    }
  };

  const pickerMarkets = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    return markets.filter((m) => {
      const cOk = pickerClass === 'All' || m.assetClass === pickerClass;
      const qOk = !q || m.symbol.toLowerCase().includes(q) || m.name.toLowerCase().includes(q);
      return cOk && qOk;
    });
  }, [markets, pickerClass, pickerQuery]);

  return (
    <div className="pb-24">
      {/* Pair Selector Header */}
      <header
        className="sticky top-0 z-20 px-4 py-2.5 flex items-center justify-between gap-2"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderBottom: '1px solid var(--border-card)',
        }}
      >
        <div className="flex items-center gap-1 min-w-0">
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="min-h-[44px] px-2.5 -ml-2 rounded-xl flex items-center gap-2 cursor-pointer transition-colors"
            style={{ backgroundColor: 'var(--bg-subtle)' }}
            aria-label={`Change trading pair, currently ${instrument.symbol}`}
          >
            <div className="text-left">
              <div className="flex items-center gap-1">
                <span className="font-display font-extrabold text-[15px]" style={{ color: 'var(--ink-primary)' }}>
                  {instrument.symbol}
                </span>
                <ChevronDown size={16} style={{ color: 'var(--ink-secondary)' }} />
              </div>
              <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                {instrument.name} • {instrument.assetClass}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => toggleStarred(instrument.symbol)}
            aria-label={isStarred ? `Remove ${instrument.symbol} from favorites` : `Star ${instrument.symbol}`}
            aria-pressed={isStarred}
            className="w-10 h-10 rounded-full inline-flex items-center justify-center shrink-0 cursor-pointer"
            style={{ color: isStarred ? '#d97706' : 'var(--ink-muted)' }}
          >
            <Star size={17} fill={isStarred ? 'currentColor' : 'none'} />
          </button>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div className="text-right tabular-nums">
            <div className="font-display font-extrabold text-[15px]" style={{ color: 'var(--ink-primary)' }}>
              {formatInstrumentPrice(instrument.price, instrument)}
            </div>
            <div
              className="text-[11px] font-bold inline-flex items-center gap-0.5"
              style={{ color: isUp ? 'var(--accent-buy)' : 'var(--accent-sell)' }}
            >
              {isUp ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
              {isUp ? '+' : ''}
              {instrument.change24h.toFixed(2)}%
            </div>
          </div>
          <InfoTipButton tipId="pair-spread" />
        </div>
      </header>

      <div className="px-4 pt-3 space-y-4">
        {/* Interactive Chart */}
        <MarketChart instrument={instrument} />

        {/* Order Ticket */}
        <section
          aria-label="Order ticket"
          className="rounded-2xl p-4 space-y-3.5"
          style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-card)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display font-bold text-[15px] m-0" style={{ color: 'var(--ink-primary)' }}>
              Order Ticket
            </h2>
            <InfoTipButton tipId="order-ticket" />
          </div>

          {/* Buy / Sell Toggle */}
          <div
            className="grid grid-cols-2 gap-1.5 p-1 rounded-xl"
            style={{ backgroundColor: 'var(--bg-subtle)' }}
          >
            <button
              type="button"
              onClick={() => setSide('buy')}
              className="min-h-[44px] rounded-lg font-display font-bold text-[13.5px] cursor-pointer transition-colors"
              style={{
                backgroundColor: side === 'buy' ? 'var(--accent-buy)' : 'transparent',
                color: side === 'buy' ? '#ffffff' : 'var(--ink-secondary)',
              }}
            >
              Buy / Long
            </button>
            <button
              type="button"
              onClick={() => setSide('sell')}
              className="min-h-[44px] rounded-lg font-display font-bold text-[13.5px] cursor-pointer transition-colors"
              style={{
                backgroundColor: side === 'sell' ? '#dc2626' : 'transparent',
                color: side === 'sell' ? '#ffffff' : 'var(--ink-secondary)',
              }}
            >
              Sell / Short
            </button>
          </div>

          {/* Order Type: Market vs Limit */}
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex rounded-xl p-1" style={{ backgroundColor: 'var(--bg-subtle)' }}>
              {(['market', 'limit'] as const).map((ot) => {
                const active = orderType === ot;
                return (
                  <button
                    key={ot}
                    type="button"
                    onClick={() => {
                      setOrderType(ot);
                      setInlineError(null);
                    }}
                    className="min-h-[36px] px-3.5 rounded-lg text-[12px] font-bold capitalize cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--bg-card)' : 'transparent',
                      color: active ? 'var(--brand-primary)' : 'var(--ink-muted)',
                      boxShadow: active ? 'var(--shadow-card)' : 'none',
                    }}
                  >
                    {ot}
                  </button>
                );
              })}
            </div>
            <div className="text-right text-[11.5px] tabular-nums" style={{ color: 'var(--ink-secondary)' }}>
              Avail:{' '}
              <strong style={{ color: 'var(--ink-primary)' }}>{formatUsd(balances.USD)}</strong>
            </div>
          </div>

          {/* Limit Price Input */}
          {orderType === 'limit' && (
            <div>
              <label
                htmlFor="limit-price-input"
                className="block text-[11.5px] font-semibold mb-1"
                style={{ color: 'var(--ink-secondary)' }}
              >
                Target Limit Price ({instrument.symbol})
              </label>
              <input
                id="limit-price-input"
                type="number"
                inputMode="decimal"
                step="any"
                value={limitPriceText}
                onChange={(e) => {
                  setLimitPriceText(e.target.value);
                  setInlineError(null);
                }}
                className="w-full min-h-[44px] px-3.5 rounded-xl font-display font-bold text-[14px] tabular-nums"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border-card)',
                  color: 'var(--ink-primary)',
                }}
              />
            </div>
          )}

          {/* Units Input */}
          <div>
            <label
              htmlFor="order-units-input"
              className="block text-[11.5px] font-semibold mb-1"
              style={{ color: 'var(--ink-secondary)' }}
            >
              Quantity / Units ({instrument.symbol.split('/')[0]})
            </label>
            <input
              id="order-units-input"
              type="number"
              inputMode="decimal"
              step="any"
              placeholder="0.00"
              value={unitsText}
              onChange={(e) => {
                setUnitsText(e.target.value);
                setInlineError(null);
              }}
              className="w-full min-h-[46px] px-3.5 rounded-xl font-display font-bold text-[15px] tabular-nums"
              style={{
                backgroundColor: 'var(--bg-input)',
                border: `1.5px solid ${inlineError || isOverBalance ? 'var(--accent-sell)' : 'var(--border-card)'}`,
                color: 'var(--ink-primary)',
              }}
            />
          </div>

          {/* Quick Percentage Chips */}
          <div className="grid grid-cols-4 gap-2">
            {[
              { label: '25%', pct: 0.25 },
              { label: '50%', pct: 0.5 },
              { label: '75%', pct: 0.75 },
              { label: 'Max', pct: 0.99 },
            ].map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => applyPct(chip.pct)}
                className="min-h-[38px] rounded-xl text-[12px] font-bold cursor-pointer transition-colors"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--ink-primary)',
                  border: '1px solid var(--border-card)',
                }}
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Collapsible Take-Profit / Stop-Loss Controls (IMP-04) */}
          <div
            className="rounded-xl overflow-hidden"
            style={{ backgroundColor: 'var(--bg-subtle)', border: '1px solid var(--border-card)' }}
          >
            <button
              type="button"
              onClick={() => setRiskOpen((v) => !v)}
              aria-expanded={riskOpen}
              className="w-full min-h-[42px] px-3 flex items-center justify-between text-[12px] font-semibold cursor-pointer"
              style={{ color: 'var(--ink-primary)' }}
            >
              <span>Take Profit / Stop Loss (Optional)</span>
              {riskOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>

            {riskOpen && (
              <div className="px-3 pb-3 pt-1 grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="tp-input" className="block text-[11px] font-semibold mb-1" style={{ color: 'var(--accent-buy)' }}>
                    Take Profit
                  </label>
                  <input
                    id="tp-input"
                    type="number"
                    inputMode="decimal"
                    step="any"
                    placeholder={
                      side === 'buy'
                        ? (effectivePrice * 1.03).toFixed(instrument.decimals)
                        : (effectivePrice * 0.97).toFixed(instrument.decimals)
                    }
                    value={tpText}
                    onChange={(e) => {
                      setTpText(e.target.value);
                      setInlineError(null);
                    }}
                    className="w-full min-h-[40px] px-2.5 rounded-lg text-[13px] font-semibold tabular-nums"
                    style={{
                      backgroundColor: 'var(--bg-card)',
                      border: '1px solid var(--border-card)',
                      color: 'var(--ink-primary)',
                    }}
                  />
                  {estTpPnl !== null && (
                    <div className="text-[10.5px] mt-1 font-semibold tabular-nums" style={{ color: 'var(--accent-buy)' }}>
                      Est. {estTpPnl >= 0 ? '+' : ''}
                      {formatUsd(estTpPnl)}
                    </div>
                  )}
                </div>

                <div>
                  <label htmlFor="sl-input" className="block text-[11px] font-semibold mb-1" style={{ color: 'var(--accent-sell)' }}>
                    Stop Loss
                  </label>
                  <input
                    id="sl-input"
                    type="number"
                    inputMode="decimal"
                    step="any"
                    placeholder={
                      side === 'buy'
                        ? (effectivePrice * 0.97).toFixed(instrument.decimals)
                        : (effectivePrice * 1.03).toFixed(instrument.decimals)
                    }
                    value={slText}
                    onChange={(e) => {
                      setSlText(e.target.value);
                      setInlineError(null);
                    }}
                    className="w-full min-h-[40px] px-2.5 rounded-lg text-[13px] font-semibold tabular-nums"
                    style={{
                      backgroundColor: 'var(--bg-card)',
                      border: '1px solid var(--border-card)',
                      color: 'var(--ink-primary)',
                    }}
                  />
                  {estSlPnl !== null && (
                    <div className="text-[10.5px] mt-1 font-semibold tabular-nums" style={{ color: 'var(--accent-sell)' }}>
                      Est. {estSlPnl >= 0 ? '+' : ''}
                      {formatUsd(estSlPnl)}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Estimated Cost Summary */}
          <div
            className="rounded-xl p-3 space-y-1.5 text-[12px] tabular-nums"
            style={{ backgroundColor: 'var(--bg-subtle)' }}
          >
            <div className="flex justify-between">
              <span style={{ color: 'var(--ink-secondary)' }}>Est. Order Value</span>
              <span className="font-semibold" style={{ color: 'var(--ink-primary)' }}>
                {formatUsd(estimatedNotional)}
              </span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: 'var(--ink-secondary)' }}>Commission (0.08%)</span>
              <span className="font-semibold" style={{ color: 'var(--ink-primary)' }}>
                {formatUsd(estimatedFee)}
              </span>
            </div>
            <div
              className="flex justify-between pt-1.5"
              style={{ borderTop: '1px solid var(--border-card)' }}
            >
              <span className="font-semibold" style={{ color: 'var(--ink-primary)' }}>
                Total Margin Required
              </span>
              <span
                className="font-display font-bold"
                style={{ color: isOverBalance ? 'var(--accent-sell)' : 'var(--ink-primary)' }}
              >
                {formatUsd(totalRequired)}
              </span>
            </div>
          </div>

          {/* Inline Error & Recovery */}
          {(inlineError || isOverBalance) && (
            <div
              role="alert"
              className="rounded-xl p-3 flex items-start gap-2"
              style={{
                backgroundColor: 'var(--accent-sell-soft)',
                border: '1px solid var(--accent-sell)',
              }}
            >
              <AlertCircle size={16} className="shrink-0 mt-0.5" style={{ color: 'var(--accent-sell)' }} />
              <div className="text-[12px] leading-snug flex-1" style={{ color: 'var(--ink-primary)' }}>
                <div>
                  {inlineError ??
                    `Insufficient USD balance (${formatUsd(balances.USD)} available). Lower your size or add funds.`}
                </div>
                <div className="flex items-center gap-3 mt-1.5">
                  {isZeroReal ? (
                    <button
                      type="button"
                      onClick={openDepositModal}
                      className="text-[11.5px] font-bold underline cursor-pointer"
                      style={{ color: 'var(--brand-primary)' }}
                    >
                      Deposit Funds
                    </button>
                  ) : (
                    <>
                      {balances.USD > 0 && (
                        <button
                          type="button"
                          onClick={() => applyPct(0.95)}
                          className="text-[11.5px] font-bold underline cursor-pointer"
                          style={{ color: 'var(--brand-primary)' }}
                        >
                          Set to Max Available
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setActiveTab('wallet')}
                        className="text-[11.5px] font-bold underline cursor-pointer"
                        style={{ color: 'var(--brand-primary)' }}
                      >
                        Go to Wallet
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Primary Submit CTA */}
          <button
            type="button"
            onClick={handleReviewOrder}
            className="w-full min-h-[48px] rounded-xl font-display font-bold text-[14.5px] cursor-pointer transition-opacity active:opacity-90"
            style={{
              backgroundColor: side === 'buy' ? 'var(--accent-buy)' : '#dc2626',
              color: '#ffffff',
            }}
          >
            Review {side === 'buy' ? 'Buy' : 'Sell'} {instrument.symbol}
          </button>
        </section>

        {/* Open Positions & Pending Orders */}
        <section aria-label="Open positions">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-display font-bold text-[15px] m-0" style={{ color: 'var(--ink-primary)' }}>
              Open Positions ({positions.length})
            </h2>
            <span className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
              Live floating P&amp;L
            </span>
          </div>

          {positions.length === 0 ? (
            <div
              className="rounded-2xl p-5 text-center text-[13px]"
              style={{
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-card)',
                color: 'var(--ink-muted)',
              }}
            >
              No open positions. Place a Market or Limit order above to track live P&amp;L.
            </div>
          ) : (
            <div className="space-y-2.5">
              {positions.map((pos) => {
                const m = getMarket(pos.symbol);
                const pnl =
                  pos.status === 'open'
                    ? (pos.side === 'buy' ? m.price - pos.entryPrice : pos.entryPrice - m.price) *
                      pos.units
                    : 0;
                const pnlPct = pos.marginLocked > 0 ? (pnl / pos.marginLocked) * 100 : 0;
                const posUp = pnl >= 0;

                return (
                  <div
                    key={pos.id}
                    className="rounded-2xl p-3.5"
                    style={{
                      backgroundColor: 'var(--bg-card)',
                      border: '1px solid var(--border-card)',
                      boxShadow: 'var(--shadow-card)',
                    }}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-display font-bold text-[14px]" style={{ color: 'var(--ink-primary)' }}>
                            {pos.symbol}
                          </span>
                          <span
                            className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded"
                            style={{
                              backgroundColor:
                                pos.side === 'buy' ? 'var(--accent-buy-soft)' : 'var(--accent-sell-soft)',
                              color: pos.side === 'buy' ? 'var(--accent-buy)' : 'var(--accent-sell)',
                            }}
                          >
                            {pos.side === 'buy' ? 'Long' : 'Short'}
                          </span>
                          {pos.status === 'pending' && (
                            <span
                              className="text-[10px] font-bold px-1.5 py-0.5 rounded"
                              style={{
                                backgroundColor: 'var(--accent-warn-soft)',
                                color: 'var(--accent-warn)',
                              }}
                            >
                              Pending Limit
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] mt-0.5 tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                          {pos.units} units • Entry {formatInstrumentPrice(pos.entryPrice, m)}
                        </div>
                        {(pos.takeProfit || pos.stopLoss) && (
                          <div className="text-[10.5px] mt-0.5 tabular-nums flex items-center gap-2">
                            {pos.takeProfit && (
                              <span style={{ color: 'var(--accent-buy)' }}>
                                TP {formatInstrumentPrice(pos.takeProfit, m)}
                              </span>
                            )}
                            {pos.stopLoss && (
                              <span style={{ color: 'var(--accent-sell)' }}>
                                SL {formatInstrumentPrice(pos.stopLoss, m)}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="text-right tabular-nums">
                        <div
                          className="font-display font-bold text-[14px] inline-flex items-center gap-1"
                          style={{
                            color:
                              pos.status === 'pending'
                                ? 'var(--ink-secondary)'
                                : posUp
                                  ? 'var(--accent-buy)'
                                  : 'var(--accent-sell)',
                          }}
                        >
                          {pos.status === 'open' && (posUp ? <TrendingUp size={13} /> : <TrendingDown size={13} />)}
                          {pos.status === 'pending'
                            ? formatUsd(pos.marginLocked)
                            : `${posUp ? '+' : ''}${formatUsd(pnl)}`}
                        </div>
                        <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                          {pos.status === 'pending'
                            ? 'Reserved Margin'
                            : `${posUp ? '+' : ''}${pnlPct.toFixed(2)}% • Mark ${formatInstrumentPrice(m.price, m)}`}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2" style={{ borderTop: '1px solid var(--border-card)' }}>
                      {pos.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => fillPendingOrder(pos.id)}
                          className="flex-1 min-h-[38px] rounded-xl text-[12px] font-bold cursor-pointer"
                          style={{
                            backgroundColor: 'var(--brand-soft)',
                            color: 'var(--brand-primary)',
                          }}
                        >
                          Simulate Fill Now
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => closePosition(pos.id)}
                        className="flex-1 min-h-[38px] rounded-xl text-[12px] font-bold cursor-pointer"
                        style={{
                          backgroundColor: 'var(--bg-subtle)',
                          color: 'var(--ink-primary)',
                          border: '1px solid var(--border-card)',
                        }}
                      >
                        {pos.status === 'pending' ? 'Cancel Order' : 'Close Position'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Pair Picker Modal */}
      {pickerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-[1px]"
          onClick={() => setPickerOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Select trading instrument"
        >
          <div
            className="w-full max-w-[430px] rounded-t-2xl p-4 pb-6 max-h-[82vh] flex flex-col"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderTop: '1px solid var(--border-card)',
              boxShadow: 'var(--shadow-sheet)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display font-bold text-[16px] m-0" style={{ color: 'var(--ink-primary)' }}>
                Select Market Pair
              </h2>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                aria-label="Close pair picker"
                className="w-11 h-11 rounded-full inline-flex items-center justify-center cursor-pointer"
                style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-secondary)' }}
              >
                <X size={18} />
              </button>
            </div>

            <div className="relative mb-2.5">
              <Search
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2"
                style={{ color: 'var(--ink-muted)' }}
              />
              <input
                type="text"
                value={pickerQuery}
                onChange={(e) => setPickerQuery(e.target.value)}
                placeholder="Search symbol or asset name..."
                className="w-full min-h-[44px] pl-10 pr-3 rounded-xl text-[13.5px]"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border-card)',
                  color: 'var(--ink-primary)',
                }}
              />
            </div>

            <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-2 mb-2 shrink-0">
              {CLASSES.map((c) => {
                const active = pickerClass === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setPickerClass(c)}
                    className="min-h-[34px] px-3 rounded-full text-[11.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--brand-primary)' : 'var(--bg-subtle)',
                      color: active ? 'var(--brand-on-primary)' : 'var(--ink-secondary)',
                    }}
                  >
                    {c}
                  </button>
                );
              })}
            </div>

            <div className="overflow-y-auto divide-y" style={{ borderColor: 'var(--border-card)' }}>
              {pickerMarkets.map((m) => {
                const active = m.symbol === selectedSymbol;
                const pos = m.change24h >= 0;
                const starred = starredSymbols.includes(m.symbol);
                return (
                  <div
                    key={m.symbol}
                    className="flex items-center justify-between gap-2 px-1"
                    style={{
                      backgroundColor: active ? 'var(--brand-soft)' : 'transparent',
                      borderColor: 'var(--border-card)',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => toggleStarred(m.symbol)}
                      aria-label={starred ? `Unstar ${m.symbol}` : `Star ${m.symbol}`}
                      className="w-10 h-10 inline-flex items-center justify-center shrink-0 cursor-pointer"
                      style={{ color: starred ? '#d97706' : 'var(--ink-muted)' }}
                    >
                      <Star size={15} fill={starred ? 'currentColor' : 'none'} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSymbol(m.symbol);
                        setPickerOpen(false);
                      }}
                      className="flex-1 min-h-[54px] py-2.5 pr-2 flex items-center justify-between cursor-pointer"
                    >
                      <div className="text-left">
                        <div className="font-display font-bold text-[14px]" style={{ color: 'var(--ink-primary)' }}>
                          {m.symbol}
                        </div>
                        <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                          {m.name} • {m.assetClass}
                        </div>
                      </div>
                      <div className="text-right tabular-nums">
                        <div className="font-display font-bold text-[13.5px]" style={{ color: 'var(--ink-primary)' }}>
                          {formatInstrumentPrice(m.price, m)}
                        </div>
                        <div
                          className="text-[11px] font-semibold"
                          style={{ color: pos ? 'var(--accent-buy)' : 'var(--accent-sell)' }}
                        >
                          {pos ? '+' : ''}
                          {m.change24h.toFixed(2)}%
                        </div>
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Pre-Execution Order Confirmation Modal */}
      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-[1px]"
          onClick={() => setConfirmOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-order-title"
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
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck size={20} style={{ color: 'var(--brand-primary)' }} />
                <h2 id="confirm-order-title" className="font-display font-bold text-[16px] m-0" style={{ color: 'var(--ink-primary)' }}>
                  Confirm Order Execution
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                aria-label="Cancel confirmation"
                className="w-11 h-11 rounded-full inline-flex items-center justify-center cursor-pointer"
                style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-secondary)' }}
              >
                <X size={18} />
              </button>
            </div>

            <div
              className="rounded-xl p-3.5 space-y-2 text-[13px] tabular-nums mb-4"
              style={{ backgroundColor: 'var(--bg-subtle)', border: '1px solid var(--border-card)' }}
            >
              <div className="flex justify-between">
                <span style={{ color: 'var(--ink-secondary)' }}>Instrument</span>
                <strong style={{ color: 'var(--ink-primary)' }}>{instrument.symbol}</strong>
              </div>
              <div className="flex justify-between">
                <span style={{ color: 'var(--ink-secondary)' }}>Direction &amp; Type</span>
                <strong style={{ color: side === 'buy' ? 'var(--accent-buy)' : 'var(--accent-sell)' }}>
                  {side === 'buy' ? 'Buy / Long' : 'Sell / Short'} ({orderType === 'market' ? 'Market' : 'Limit'})
                </strong>
              </div>
              <div className="flex justify-between">
                <span style={{ color: 'var(--ink-secondary)' }}>Execution Price</span>
                <strong style={{ color: 'var(--ink-primary)' }}>
                  {formatInstrumentPrice(effectivePrice, instrument)}
                </strong>
              </div>
              <div className="flex justify-between">
                <span style={{ color: 'var(--ink-secondary)' }}>Quantity</span>
                <strong style={{ color: 'var(--ink-primary)' }}>{parsedUnits} units</strong>
              </div>
              {parsedTp !== undefined && (
                <div className="flex justify-between">
                  <span style={{ color: 'var(--ink-secondary)' }}>Take Profit</span>
                  <strong style={{ color: 'var(--accent-buy)' }}>
                    {formatInstrumentPrice(parsedTp, instrument)}
                  </strong>
                </div>
              )}
              {parsedSl !== undefined && (
                <div className="flex justify-between">
                  <span style={{ color: 'var(--ink-secondary)' }}>Stop Loss</span>
                  <strong style={{ color: 'var(--accent-sell)' }}>
                    {formatInstrumentPrice(parsedSl, instrument)}
                  </strong>
                </div>
              )}
              <div className="flex justify-between">
                <span style={{ color: 'var(--ink-secondary)' }}>Estimated Fee</span>
                <strong style={{ color: 'var(--ink-primary)' }}>{formatUsd(estimatedFee)}</strong>
              </div>
              <div
                className="flex justify-between pt-2 text-[14px]"
                style={{ borderTop: '1px solid var(--border-card)' }}
              >
                <span className="font-bold" style={{ color: 'var(--ink-primary)' }}>
                  Total Debit
                </span>
                <strong className="font-display" style={{ color: 'var(--ink-primary)' }}>
                  {formatUsd(totalRequired)}
                </strong>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="min-h-[46px] rounded-xl font-display font-semibold text-[14px] cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--ink-primary)',
                  border: '1px solid var(--border-card)',
                }}
              >
                Edit Order
              </button>
              <button
                type="button"
                onClick={handleConfirmExecute}
                className="min-h-[46px] rounded-xl font-display font-bold text-[14px] cursor-pointer"
                style={{
                  backgroundColor: side === 'buy' ? 'var(--accent-buy)' : '#dc2626',
                  color: '#ffffff',
                }}
              >
                Place Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
