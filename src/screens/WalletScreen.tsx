import React, { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
  Eye,
  EyeOff,
  PlusCircle,
  RefreshCw,
  Send,
  Users,
} from 'lucide-react';
import { InfoTipButton } from '../components/InfoTipButton';
import { ConvertModal, P2PModal, PayModal, ReceiptModal, ReceiveModal } from '../components/WalletModals';
import { useApp } from '../context/AppContext';
import { formatUsd } from '../data/markets';
import type { ActivityItem, WalletAssetSymbol } from '../types';

type ActiveModal = 'pay' | 'receive' | 'p2p' | 'convert' | null;
type LedgerFilter = 'all' | 'trades' | 'deposits' | 'transfers' | 'p2p' | 'convert';

const ASSET_META: { symbol: WalletAssetSymbol; name: string; color: string }[] = [
  { symbol: 'USD', name: 'US Dollar', color: '#0F3D2E' },
  { symbol: 'BTC', name: 'Bitcoin', color: '#15803D' },
  { symbol: 'ETH', name: 'Ethereum', color: '#22C55E' },
  { symbol: 'USDT', name: 'Tether USD', color: '#047857' },
  { symbol: 'EUR', name: 'Euro', color: '#3B82F6' },
  { symbol: 'SOL', name: 'Solana', color: '#0D9488' },
];

export const WalletScreen: React.FC = () => {
  const {
    accountMode,
    setAccountMode,
    displayCurrency,
    setDisplayCurrency,
    hideBalances,
    toggleHideBalances,
    openDepositModal,
    balances,
    totalPortfolioUsd,
    availablePortfolioUsd,
    lockedMarginUsd,
    escrowLockedUsd,
    getAssetUsdRate,
    activity,
  } = useApp();

  const [modal, setModal] = useState<ActiveModal>(null);
  const [ledgerFilter, setLedgerFilter] = useState<LedgerFilter>('all');
  const [selectedReceipt, setSelectedReceipt] = useState<ActivityItem | null>(null);

  const eurRate = getAssetUsdRate('EUR');
  const formatDisplay = (usdVal: number) => {
    if (hideBalances) return displayCurrency === 'USD' ? '$••••••' : '€••••••';
    if (displayCurrency === 'USD') return formatUsd(usdVal);
    const eurVal = usdVal / eurRate;
    return `€${eurVal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const allocation = useMemo(() => {
    const items = ASSET_META.map((a) => {
      const usdValue = balances[a.symbol] * getAssetUsdRate(a.symbol);
      return { ...a, qty: balances[a.symbol], usdValue };
    }).sort((a, b) => b.usdValue - a.usdValue);

    const sum = items.reduce((s, i) => s + i.usdValue, 0);
    return items.map((i) => ({ ...i, pct: sum > 0 ? (i.usdValue / sum) * 100 : 0 }));
  }, [balances, getAssetUsdRate]);

  const filteredActivity = useMemo(() => {
    if (ledgerFilter === 'all') return activity;
    return activity.filter((item) => {
      if (ledgerFilter === 'trades') return item.type === 'trade' || item.type === 'close';
      if (ledgerFilter === 'deposits') return item.type === 'deposit';
      if (ledgerFilter === 'transfers') return item.type === 'pay' || item.type === 'receive';
      if (ledgerFilter === 'p2p') return item.type === 'p2p';
      if (ledgerFilter === 'convert') return item.type === 'convert';
      return true;
    });
  }, [activity, ledgerFilter]);

  const inOrderTotal = lockedMarginUsd + escrowLockedUsd;
  const isEmptyReal = accountMode === 'real' && totalPortfolioUsd <= 0;

  return (
    <div className="pb-24">
      <header
        className="sticky top-0 z-20 px-4 py-3 flex items-center justify-between gap-2"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderBottom: '1px solid var(--border-card)',
        }}
      >
        <div className="flex items-center gap-1.5">
          <h1 className="font-display font-bold text-[17px] m-0" style={{ color: 'var(--ink-primary)' }}>
            Wallet &amp; Transfers
          </h1>
          <InfoTipButton tipId="wallet-balances" />
        </div>

        <div
          className="inline-flex rounded-xl p-0.5"
          style={{ backgroundColor: 'var(--bg-subtle)', border: '1px solid var(--border-card)' }}
          role="group"
          aria-label="Portfolio display currency"
        >
          {(['USD', 'EUR'] as const).map((curr) => (
            <button
              key={curr}
              type="button"
              onClick={() => setDisplayCurrency(curr)}
              className="min-h-[34px] px-2.5 rounded-lg text-[11.5px] font-bold cursor-pointer"
              style={{
                backgroundColor: displayCurrency === curr ? 'var(--brand-primary)' : 'transparent',
                color: displayCurrency === curr ? 'var(--brand-on-primary)' : 'var(--ink-secondary)',
              }}
            >
              {curr}
            </button>
          ))}
        </div>
      </header>

      <div className="px-4 pt-3 space-y-4">
        {/* Portfolio Overview Card */}
        <section
          aria-label="Portfolio overview"
          className="rounded-2xl p-4 space-y-3.5"
          style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-card)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[11.5px] font-medium" style={{ color: 'var(--ink-muted)' }}>
                  Total Estimated Equity ({displayCurrency})
                </span>
                <button
                  type="button"
                  onClick={toggleHideBalances}
                  aria-label={hideBalances ? 'Show balances' : 'Hide balances'}
                  className="w-8 h-8 -my-2 rounded-full inline-flex items-center justify-center cursor-pointer"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  {hideBalances ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
              <div
                className="font-display font-extrabold text-[26px] leading-tight mt-0.5 tabular-nums"
                style={{ color: 'var(--ink-primary)' }}
              >
                {formatDisplay(totalPortfolioUsd)}
              </div>
            </div>

            {accountMode === 'real' && !isEmptyReal && (
              <button
                type="button"
                onClick={openDepositModal}
                className="min-h-[38px] px-3 rounded-xl font-display font-bold text-[12px] inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-on-primary)' }}
              >
                <PlusCircle size={14} /> Deposit
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl p-2.5" style={{ backgroundColor: 'var(--bg-subtle)' }}>
              <div className="text-[10.5px] font-medium" style={{ color: 'var(--ink-muted)' }}>
                Available Balance
              </div>
              <div className="font-display font-bold text-[14px] mt-0.5 tabular-nums" style={{ color: 'var(--accent-buy)' }}>
                {formatDisplay(availablePortfolioUsd)}
              </div>
            </div>
            <div className="rounded-xl p-2.5" style={{ backgroundColor: 'var(--bg-subtle)' }}>
              <div className="text-[10.5px] font-medium" style={{ color: 'var(--ink-muted)' }}>
                In-Order / Escrow
              </div>
              <div className="font-display font-bold text-[14px] mt-0.5 tabular-nums" style={{ color: 'var(--ink-primary)' }}>
                {formatDisplay(inOrderTotal)}
              </div>
            </div>
          </div>

          {/* Guided Empty State for $0.00 Real Account (IMP-03) OR Allocation Bar */}
          {isEmptyReal ? (
            <div
              className="rounded-xl p-3.5 space-y-2.5"
              style={{
                backgroundColor: 'var(--brand-soft)',
                border: '1px solid var(--border-strong)',
              }}
            >
              <div>
                <div className="font-display font-bold text-[14px]" style={{ color: 'var(--ink-primary)' }}>
                  Fund Your Real Account
                </div>
                <p className="text-[12px] m-0 mt-0.5 leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                  Your Real Account starts at $0.00. Deposit funds instantly to unlock live trading, conversions, and P2P settlement.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={openDepositModal}
                  className="flex-1 min-h-[42px] rounded-xl font-display font-bold text-[13px] cursor-pointer"
                  style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-on-primary)' }}
                >
                  Deposit Funds
                </button>
                <button
                  type="button"
                  onClick={() => setAccountMode('demo')}
                  className="min-h-[42px] px-3 rounded-xl font-semibold text-[12px] cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    color: 'var(--ink-primary)',
                    border: '1px solid var(--border-card)',
                  }}
                >
                  Practice in Demo
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between text-[11px] mb-1.5">
                <span className="font-semibold" style={{ color: 'var(--ink-secondary)' }}>
                  Asset Allocation
                </span>
                <span style={{ color: 'var(--ink-muted)' }}>Top holdings</span>
              </div>
              <div className="w-full h-2.5 rounded-full overflow-hidden flex gap-0.5" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                {allocation
                  .filter((i) => i.pct > 0)
                  .map((item) => (
                    <div
                      key={item.symbol}
                      style={{ width: `${Math.max(item.pct, 2)}%`, backgroundColor: item.color }}
                      title={`${item.symbol}: ${item.pct.toFixed(1)}%`}
                    />
                  ))}
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2">
                {allocation
                  .filter((i) => i.pct > 0)
                  .slice(0, 4)
                  .map((item) => (
                    <div key={item.symbol} className="inline-flex items-center gap-1 text-[11px] tabular-nums">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="font-semibold" style={{ color: 'var(--ink-primary)' }}>
                        {item.symbol}
                      </span>
                      <span style={{ color: 'var(--ink-muted)' }}>{item.pct.toFixed(0)}%</span>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </section>

        {/* Action Hub */}
        <section aria-label="Wallet actions" className="grid grid-cols-4 gap-2">
          {[
            { id: 'pay' as const, label: 'Pay', icon: Send },
            { id: 'receive' as const, label: 'Receive', icon: ArrowDownLeft },
            { id: 'p2p' as const, label: 'P2P', icon: Users },
            { id: 'convert' as const, label: 'Convert', icon: RefreshCw },
          ].map((btn) => {
            const Icon = btn.icon;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => setModal(btn.id)}
                className="min-h-[68px] rounded-2xl p-2 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-transform active:scale-[0.97]"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid var(--border-card)',
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <span
                  className="w-9 h-9 rounded-xl inline-flex items-center justify-center"
                  style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand-primary)' }}
                >
                  <Icon size={17} />
                </span>
                <span className="font-display font-bold text-[12px]" style={{ color: 'var(--ink-primary)' }}>
                  {btn.label}
                </span>
              </button>
            );
          })}
        </section>

        {/* Multi-Currency Balances */}
        <section aria-label="Multi-currency balances">
          <h2 className="font-display font-bold text-[15px] mb-2 m-0" style={{ color: 'var(--ink-primary)' }}>
            Balances
          </h2>
          <div
            className="rounded-2xl overflow-hidden divide-y"
            style={{
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border-card)',
              borderColor: 'var(--border-card)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            {allocation.map((item) => {
              const dec = item.symbol === 'BTC' ? 5 : item.symbol === 'ETH' ? 4 : 2;
              return (
                <div
                  key={item.symbol}
                  className="px-3.5 py-3 flex items-center justify-between gap-2"
                  style={{ borderColor: 'var(--border-card)' }}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-9 h-9 rounded-xl flex items-center justify-center font-display font-bold text-[12px] shrink-0 text-white"
                      style={{ backgroundColor: item.color }}
                    >
                      {item.symbol.slice(0, 3)}
                    </span>
                    <div className="min-w-0">
                      <div className="font-display font-bold text-[13.5px]" style={{ color: 'var(--ink-primary)' }}>
                        {item.symbol}
                      </div>
                      <div className="text-[11px] truncate" style={{ color: 'var(--ink-muted)' }}>
                        {item.name}
                      </div>
                    </div>
                  </div>
                  <div className="text-right tabular-nums">
                    <div className="font-display font-bold text-[13.5px]" style={{ color: 'var(--ink-primary)' }}>
                      {hideBalances
                        ? '••••'
                        : item.qty.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec })}
                    </div>
                    <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                      {formatDisplay(item.usdValue)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Filterable Activity Ledger with Tap-to-View Receipt (IMP-07) */}
        <section aria-label="Recent activity ledger">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-display font-bold text-[15px] m-0" style={{ color: 'var(--ink-primary)' }}>
              Activity Ledger
            </h2>
            <span className="text-[11px] font-semibold" style={{ color: 'var(--ink-muted)' }}>
              {filteredActivity.length} entries
            </span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'trades', label: 'Trades' },
                { id: 'deposits', label: 'Deposits' },
                { id: 'transfers', label: 'Transfers' },
                { id: 'p2p', label: 'P2P' },
                { id: 'convert', label: 'Convert' },
              ] as const
            ).map((f) => {
              const active = ledgerFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setLedgerFilter(f.id)}
                  className="min-h-[34px] px-3 rounded-full text-[11.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--brand-primary)' : 'var(--bg-card)',
                    color: active ? 'var(--brand-on-primary)' : 'var(--ink-secondary)',
                    border: `1px solid ${active ? 'var(--brand-primary)' : 'var(--border-card)'}`,
                  }}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          <div
            className="rounded-2xl overflow-hidden divide-y"
            style={{
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border-card)',
              borderColor: 'var(--border-card)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            {filteredActivity.length === 0 ? (
              <div className="p-5 text-center text-[12.5px]" style={{ color: 'var(--ink-muted)' }}>
                No activity recorded in this view yet.
              </div>
            ) : (
              filteredActivity.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedReceipt(item)}
                  className="w-full px-3.5 py-3 flex items-start justify-between gap-2 text-left cursor-pointer transition-colors"
                  style={{ borderColor: 'var(--border-card)' }}
                >
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    <span
                      className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                      style={{
                        backgroundColor: item.positive ? 'var(--accent-buy-soft)' : 'var(--bg-subtle)',
                        color: item.positive ? 'var(--accent-buy)' : 'var(--ink-secondary)',
                      }}
                    >
                      {item.positive ? <ArrowDownLeft size={15} /> : <ArrowUpRight size={15} />}
                    </span>
                    <div className="min-w-0">
                      <div className="font-display font-bold text-[13px] truncate" style={{ color: 'var(--ink-primary)' }}>
                        {item.title}
                      </div>
                      <div className="text-[11px] leading-snug mt-0.5 truncate" style={{ color: 'var(--ink-muted)' }}>
                        {item.subtitle}
                      </div>
                      <div className="text-[10.5px] mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                        {item.timestamp}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <div className="text-right tabular-nums">
                      <div
                        className="font-display font-bold text-[12.5px]"
                        style={{ color: item.positive ? 'var(--accent-buy)' : 'var(--ink-primary)' }}
                      >
                        {hideBalances ? '••••' : item.amountLabel}
                      </div>
                      <span
                        className="inline-block text-[10px] font-semibold px-1.5 py-0.5 rounded mt-1"
                        style={{
                          backgroundColor: 'var(--brand-soft)',
                          color: 'var(--brand-primary)',
                        }}
                      >
                        {item.status}
                      </span>
                    </div>
                    <ChevronRight size={14} style={{ color: 'var(--ink-muted)' }} />
                  </div>
                </button>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Wallet Modals */}
      {modal === 'pay' && <PayModal onClose={() => setModal(null)} />}
      {modal === 'receive' && <ReceiveModal onClose={() => setModal(null)} />}
      {modal === 'p2p' && <P2PModal onClose={() => setModal(null)} />}
      {modal === 'convert' && <ConvertModal onClose={() => setModal(null)} />}
      {selectedReceipt && <ReceiptModal item={selectedReceipt} onClose={() => setSelectedReceipt(null)} />}
    </div>
  );
};
