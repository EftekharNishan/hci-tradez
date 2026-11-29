import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowUpDown,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  ShieldCheck,
  Star,
  Wallet as WalletIcon,
  X,
} from 'lucide-react';
import { InfoTipButton } from './InfoTipButton';
import { useApp } from '../context/AppContext';
import { formatUsd } from '../data/markets';
import { P2P_OFFERS, SETTLEMENT_RAILS } from '../data/p2p';
import { useModalSheet } from '../hooks/useModalSheet';
import type { ActivityItem, FeatureTipId, P2POffer, P2PPaymentMethod, WalletAssetSymbol } from '../types';

const ASSETS: WalletAssetSymbol[] = ['USD', 'EUR', 'USDT', 'BTC', 'ETH', 'SOL'];

function formatAssetQty(qty: number, asset: WalletAssetSymbol): string {
  const dec = asset === 'BTC' ? 5 : asset === 'ETH' ? 4 : 2;
  return `${qty.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec })} ${asset}`;
}

/* ==================== DEPOSIT MODAL (REAL ACCOUNT FUNDING) ==================== */
export const DepositModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { executeDeposit, setAccountMode, accountMode } = useApp();
  const [method, setMethod] = useState<'bank' | 'card' | 'crypto'>('bank');
  const [amountText, setAmountText] = useState('1000');
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{ amount: number; fee: number; methodLabel: string; refId: string } | null>(
    null,
  );

  const methodMeta = {
    bank: { label: 'Instant Bank Transfer', feePct: 0, eta: 'Instant', icon: Building2 },
    card: { label: 'Debit / Credit Card', feePct: 0.015, eta: 'Instant', icon: CreditCard },
    crypto: { label: 'External Crypto Deposit', feePct: 0, eta: '~2 min', icon: WalletIcon },
  }[method];

  const amount = parseFloat(amountText) || 0;
  const fee = Number((amount * methodMeta.feePct).toFixed(2));
  const netCredit = Math.max(0, amount - fee);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = executeDeposit({
      amountUsd: amount,
      methodLabel: methodMeta.label,
      feeUsd: fee,
    });
    if (!res.ok) {
      setError(res.error ?? 'Deposit failed.');
      return;
    }
    if (accountMode !== 'real') {
      setAccountMode('real');
    }
    setReceipt({
      amount: netCredit,
      fee,
      methodLabel: methodMeta.label,
      refId: res.refId ?? 'TT-DEP001',
    });
  };

  return (
    <SheetFrame title="Deposit to Real Account" onClose={onClose} helpTopic="pay-rail">
      {receipt ? (
        <div className="space-y-4 text-center py-2">
          <div
            className="w-12 h-12 rounded-full mx-auto flex items-center justify-center"
            style={{ backgroundColor: 'var(--accent-buy-soft)', color: 'var(--accent-buy)' }}
          >
            <CheckCircle2 size={26} />
          </div>
          <div>
            <h3 className="font-display font-bold text-[17px] m-0" style={{ color: 'var(--ink-primary)' }}>
              Funds Deposited
            </h3>
            <p className="text-[12.5px] mt-1 m-0" style={{ color: 'var(--ink-secondary)' }}>
              Ref {receipt.refId} • Ready for live trading
            </p>
          </div>
          <div
            className="rounded-xl p-3.5 text-left text-[12.5px] space-y-1.5 tabular-nums"
            style={{ backgroundColor: 'var(--bg-subtle)', border: '1px solid var(--border-card)' }}
          >
            <div className="flex justify-between">
              <span style={{ color: 'var(--ink-secondary)' }}>Payment Method</span>
              <strong style={{ color: 'var(--ink-primary)' }}>{receipt.methodLabel}</strong>
            </div>
            <div className="flex justify-between">
              <span style={{ color: 'var(--ink-secondary)' }}>Processing Fee</span>
              <strong style={{ color: 'var(--ink-primary)' }}>{formatUsd(receipt.fee)}</strong>
            </div>
            <div className="flex justify-between">
              <span style={{ color: 'var(--ink-secondary)' }}>Credited to Real USD</span>
              <strong style={{ color: 'var(--accent-buy)' }}>+{formatUsd(receipt.amount)}</strong>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[46px] rounded-xl font-display font-bold text-[14px] cursor-pointer"
            style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-on-primary)' }}
          >
            Start Trading
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <div className="text-[11.5px] font-semibold mb-1.5" style={{ color: 'var(--ink-secondary)' }}>
              Funding Method
            </div>
            <div className="space-y-1.5">
              {(
                [
                  { id: 'bank' as const, label: 'Instant Bank Transfer', sub: '0% fee • Instant credit', Icon: Building2 },
                  { id: 'card' as const, label: 'Debit / Credit Card', sub: '1.5% fee • Visa / Mastercard', Icon: CreditCard },
                  { id: 'crypto' as const, label: 'External Crypto Deposit', sub: '0% platform fee • Auto USD credit', Icon: WalletIcon },
                ]
              ).map((m) => {
                const active = method === m.id;
                const Icon = m.Icon;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMethod(m.id)}
                    className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl flex items-center gap-3 text-left cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--brand-soft)' : 'var(--bg-subtle)',
                      border: `1.5px solid ${active ? 'var(--brand-primary)' : 'var(--border-card)'}`,
                    }}
                  >
                    <Icon size={18} style={{ color: active ? 'var(--brand-primary)' : 'var(--ink-secondary)' }} />
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-[13px]" style={{ color: 'var(--ink-primary)' }}>
                        {m.label}
                      </div>
                      <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                        {m.sub}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="deposit-amount" className="block text-[11.5px] font-semibold mb-1" style={{ color: 'var(--ink-secondary)' }}>
              Deposit Amount (USD)
            </label>
            <input
              id="deposit-amount"
              type="number"
              inputMode="decimal"
              step="any"
              placeholder="0.00"
              value={amountText}
              onChange={(e) => {
                setAmountText(e.target.value);
                setError(null);
              }}
              className="w-full min-h-[46px] px-3.5 rounded-xl font-display font-bold text-[16px] tabular-nums"
              style={{
                backgroundColor: 'var(--bg-input)',
                border: '1px solid var(--border-card)',
                color: 'var(--ink-primary)',
              }}
            />
            <div className="grid grid-cols-4 gap-2 mt-2">
              {['100', '500', '1000', '5000'].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setAmountText(preset);
                    setError(null);
                  }}
                  className="min-h-[38px] rounded-xl text-[12px] font-bold tabular-nums cursor-pointer"
                  style={{
                    backgroundColor: amountText === preset ? 'var(--brand-soft)' : 'var(--bg-subtle)',
                    color: amountText === preset ? 'var(--brand-primary)' : 'var(--ink-primary)',
                    border: `1px solid ${amountText === preset ? 'var(--brand-primary)' : 'var(--border-card)'}`,
                  }}
                >
                  ${Number(preset).toLocaleString()}
                </button>
              ))}
            </div>
          </div>

          <div
            className="rounded-xl p-3 space-y-1 text-[12px] tabular-nums"
            style={{ backgroundColor: 'var(--bg-subtle)' }}
          >
            <div className="flex justify-between">
              <span style={{ color: 'var(--ink-secondary)' }}>Processing Fee</span>
              <span style={{ color: 'var(--ink-primary)' }}>{formatUsd(fee)}</span>
            </div>
            <div className="flex justify-between pt-1" style={{ borderTop: '1px solid var(--border-card)' }}>
              <span className="font-semibold" style={{ color: 'var(--ink-primary)' }}>
                Net Real Balance Credit
              </span>
              <strong style={{ color: 'var(--accent-buy)' }}>{formatUsd(netCredit)}</strong>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl p-3 flex items-start gap-2 text-[12px]"
              style={{ backgroundColor: 'var(--accent-sell-soft)', border: '1px solid var(--accent-sell)', color: 'var(--ink-primary)' }}
            >
              <AlertCircle size={15} className="shrink-0 mt-0.5" style={{ color: 'var(--accent-sell)' }} />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-xl font-display font-bold text-[14.5px] cursor-pointer"
            style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-on-primary)' }}
          >
            Confirm Deposit ({formatUsd(amount)})
          </button>
        </form>
      )}
    </SheetFrame>
  );
};

/* ==================== TRANSACTION RECEIPT MODAL (IMP-07) ==================== */
export const ReceiptModal: React.FC<{ item: ActivityItem; onClose: () => void }> = ({ item, onClose }) => {
  const { showToast } = useApp();
  const [copied, setCopied] = useState(false);

  const handleCopyRef = async () => {
    try {
      await navigator.clipboard.writeText(item.refId);
    } catch {
      // Clipboard fallback
    }
    setCopied(true);
    showToast({ tone: 'success', title: 'Reference ID Copied', detail: item.refId });
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <SheetFrame title="Transaction Receipt" onClose={onClose}>
      <div className="space-y-4">
        <div className="text-center py-1">
          <div
            className="font-display font-extrabold text-[24px] tabular-nums"
            style={{ color: item.positive ? 'var(--accent-buy)' : 'var(--ink-primary)' }}
          >
            {item.amountLabel}
          </div>
          <div className="text-[13px] font-semibold mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
            {item.title}
          </div>
          <span
            className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full mt-2"
            style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand-primary)' }}
          >
            {item.status}
          </span>
        </div>

        <div
          className="rounded-xl p-3.5 space-y-2 text-[12.5px] tabular-nums"
          style={{ backgroundColor: 'var(--bg-subtle)', border: '1px solid var(--border-card)' }}
        >
          <div className="flex justify-between gap-2">
            <span style={{ color: 'var(--ink-secondary)' }}>Reference ID</span>
            <button
              type="button"
              onClick={handleCopyRef}
              className="inline-flex items-center gap-1 font-mono font-bold cursor-pointer"
              style={{ color: 'var(--brand-primary)' }}
            >
              {item.refId} {copied ? <Check size={13} /> : <Copy size={13} />}
            </button>
          </div>
          <div className="flex justify-between gap-2">
            <span style={{ color: 'var(--ink-secondary)' }}>Account</span>
            <strong className="capitalize" style={{ color: 'var(--ink-primary)' }}>
              {item.accountMode} Account
            </strong>
          </div>
          <div className="flex justify-between gap-2">
            <span style={{ color: 'var(--ink-secondary)' }}>Details</span>
            <strong className="text-right max-w-[200px]" style={{ color: 'var(--ink-primary)' }}>
              {item.subtitle}
            </strong>
          </div>
          {item.feeLabel && (
            <div className="flex justify-between gap-2">
              <span style={{ color: 'var(--ink-secondary)' }}>Fee</span>
              <strong style={{ color: 'var(--ink-primary)' }}>{item.feeLabel}</strong>
            </div>
          )}
          <div className="flex justify-between gap-2">
            <span style={{ color: 'var(--ink-secondary)' }}>Timestamp</span>
            <strong style={{ color: 'var(--ink-primary)' }}>{item.timestamp}</strong>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[46px] rounded-xl font-display font-bold text-[14px] cursor-pointer"
          style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-on-primary)' }}
        >
          Done
        </button>
      </div>
    </SheetFrame>
  );
};

/* ==================== PAY MODAL ==================== */
export const PayModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { balances, executePay } = useApp();
  const [asset, setAsset] = useState<WalletAssetSymbol>('USD');
  const rails = SETTLEMENT_RAILS[asset];
  const [railIdx, setRailIdx] = useState(0);
  const [recipient, setRecipient] = useState('');
  const [amountText, setAmountText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{
    asset: WalletAssetSymbol;
    recipient: string;
    amount: number;
    fee: number;
    railLabel: string;
    refId: string;
  } | null>(null);

  const selectedRail = rails[railIdx] ?? rails[0];
  const amount = parseFloat(amountText) || 0;
  const totalDebit = amount + selectedRail.fee;
  const avail = balances[asset];

  const handleAssetChange = (next: WalletAssetSymbol) => {
    setAsset(next);
    setRailIdx(0);
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = executePay({
      asset,
      recipient,
      railLabel: selectedRail.label,
      amount,
      fee: selectedRail.fee,
    });
    if (!res.ok) {
      setError(res.error ?? 'Transfer failed.');
      return;
    }
    setReceipt({
      asset,
      recipient: recipient.trim(),
      amount,
      fee: selectedRail.fee,
      railLabel: selectedRail.label,
      refId: res.refId ?? 'TT-PAY001',
    });
  };

  return (
    <SheetFrame title="Pay & Send Funds" onClose={onClose} helpTopic="pay-rail">
      {receipt ? (
        <div className="space-y-4 text-center py-2">
          <div
            className="w-12 h-12 rounded-full mx-auto flex items-center justify-center"
            style={{ backgroundColor: 'var(--accent-buy-soft)', color: 'var(--accent-buy)' }}
          >
            <CheckCircle2 size={26} />
          </div>
          <div>
            <h3 className="font-display font-bold text-[17px] m-0" style={{ color: 'var(--ink-primary)' }}>
              Transfer Submitted
            </h3>
            <p className="text-[12.5px] mt-1 m-0" style={{ color: 'var(--ink-secondary)' }}>
              Reference {receipt.refId} • Added to Activity Ledger
            </p>
          </div>
          <div
            className="rounded-xl p-3.5 text-left text-[12.5px] space-y-1.5 tabular-nums"
            style={{ backgroundColor: 'var(--bg-subtle)', border: '1px solid var(--border-card)' }}
          >
            <div className="flex justify-between">
              <span style={{ color: 'var(--ink-secondary)' }}>Recipient</span>
              <strong className="truncate max-w-[180px]" style={{ color: 'var(--ink-primary)' }}>
                {receipt.recipient}
              </strong>
            </div>
            <div className="flex justify-between">
              <span style={{ color: 'var(--ink-secondary)' }}>Settlement Rail</span>
              <strong style={{ color: 'var(--ink-primary)' }}>{receipt.railLabel}</strong>
            </div>
            <div className="flex justify-between">
              <span style={{ color: 'var(--ink-secondary)' }}>Recipient Receives</span>
              <strong style={{ color: 'var(--accent-buy)' }}>{formatAssetQty(receipt.amount, receipt.asset)}</strong>
            </div>
            <div className="flex justify-between">
              <span style={{ color: 'var(--ink-secondary)' }}>Network Fee</span>
              <strong style={{ color: 'var(--ink-primary)' }}>{formatAssetQty(receipt.fee, receipt.asset)}</strong>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[46px] rounded-xl font-display font-bold text-[14px] cursor-pointer"
            style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-on-primary)' }}
          >
            Done
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-[11.5px] font-semibold mb-1.5" style={{ color: 'var(--ink-secondary)' }}>
              Select Asset
            </label>
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {(['USD', 'EUR', 'BTC', 'ETH', 'SOL'] as WalletAssetSymbol[]).map((a) => {
                const active = asset === a;
                return (
                  <button
                    key={a}
                    type="button"
                    onClick={() => handleAssetChange(a)}
                    className="min-h-[38px] px-3.5 rounded-xl text-[12px] font-bold shrink-0 cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--brand-primary)' : 'var(--bg-subtle)',
                      color: active ? 'var(--brand-on-primary)' : 'var(--ink-secondary)',
                    }}
                  >
                    {a}
                  </button>
                );
              })}
            </div>
            <div className="text-[11.5px] mt-1.5 tabular-nums" style={{ color: 'var(--ink-muted)' }}>
              Available: <strong style={{ color: 'var(--ink-primary)' }}>{formatAssetQty(avail, asset)}</strong>
            </div>
          </div>

          <div>
            <label htmlFor="pay-recipient" className="block text-[11.5px] font-semibold mb-1" style={{ color: 'var(--ink-secondary)' }}>
              Recipient Handle, Email, or Address
            </label>
            <input
              id="pay-recipient"
              type="text"
              value={recipient}
              onChange={(e) => {
                setRecipient(e.target.value);
                setError(null);
              }}
              placeholder={asset === 'USD' || asset === 'EUR' ? '@alex.chen or IBAN / email' : selectedRail.sampleAddress}
              className="w-full min-h-[44px] px-3.5 rounded-xl text-[13.5px]"
              style={{
                backgroundColor: 'var(--bg-input)',
                border: '1px solid var(--border-card)',
                color: 'var(--ink-primary)',
              }}
            />
          </div>

          <div>
            <label className="block text-[11.5px] font-semibold mb-1" style={{ color: 'var(--ink-secondary)' }}>
              Network / Settlement Rail
            </label>
            <div className="space-y-1.5">
              {rails.map((r, idx) => {
                const active = idx === railIdx;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRailIdx(idx)}
                    className="w-full min-h-[46px] px-3.5 py-2 rounded-xl flex items-center justify-between text-left cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--brand-soft)' : 'var(--bg-subtle)',
                      border: `1.5px solid ${active ? 'var(--brand-primary)' : 'var(--border-card)'}`,
                    }}
                  >
                    <div>
                      <div className="font-semibold text-[12.5px]" style={{ color: 'var(--ink-primary)' }}>
                        {r.label}
                      </div>
                      <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                        Est. arrival {r.eta}
                      </div>
                    </div>
                    <div className="text-right text-[11.5px] font-bold tabular-nums" style={{ color: 'var(--brand-primary)' }}>
                      Fee: {formatAssetQty(r.fee, r.feeAsset)}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="pay-amount" className="text-[11.5px] font-semibold" style={{ color: 'var(--ink-secondary)' }}>
                Amount ({asset})
              </label>
              <button
                type="button"
                onClick={() => {
                  const maxSend = Math.max(0, avail - selectedRail.fee);
                  const dec = asset === 'BTC' ? 5 : asset === 'ETH' ? 4 : 2;
                  setAmountText(maxSend.toFixed(dec));
                  setError(null);
                }}
                className="text-[11.5px] font-bold cursor-pointer"
                style={{ color: 'var(--brand-primary)' }}
              >
                Use Max
              </button>
            </div>
            <input
              id="pay-amount"
              type="number"
              inputMode="decimal"
              step="any"
              placeholder="0.00"
              value={amountText}
              onChange={(e) => {
                setAmountText(e.target.value);
                setError(null);
              }}
              className="w-full min-h-[46px] px-3.5 rounded-xl font-display font-bold text-[15px] tabular-nums"
              style={{
                backgroundColor: 'var(--bg-input)',
                border: '1px solid var(--border-card)',
                color: 'var(--ink-primary)',
              }}
            />
          </div>

          <div
            className="rounded-xl p-3 space-y-1 text-[12px] tabular-nums"
            style={{ backgroundColor: 'var(--bg-subtle)' }}
          >
            <div className="flex justify-between">
              <span style={{ color: 'var(--ink-secondary)' }}>Network Fee</span>
              <span style={{ color: 'var(--ink-primary)' }}>{formatAssetQty(selectedRail.fee, asset)}</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: 'var(--ink-secondary)' }}>Net Received</span>
              <strong style={{ color: 'var(--accent-buy)' }}>{formatAssetQty(Math.max(0, amount), asset)}</strong>
            </div>
            <div className="flex justify-between pt-1" style={{ borderTop: '1px solid var(--border-card)' }}>
              <span className="font-semibold" style={{ color: 'var(--ink-primary)' }}>
                Total Deducted
              </span>
              <strong style={{ color: totalDebit > avail ? 'var(--accent-sell)' : 'var(--ink-primary)' }}>
                {formatAssetQty(amount > 0 ? totalDebit : 0, asset)}
              </strong>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl p-3 flex items-start gap-2 text-[12px]"
              style={{ backgroundColor: 'var(--accent-sell-soft)', border: '1px solid var(--accent-sell)', color: 'var(--ink-primary)' }}
            >
              <AlertCircle size={15} className="shrink-0 mt-0.5" style={{ color: 'var(--accent-sell)' }} />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-xl font-display font-bold text-[14.5px] cursor-pointer"
            style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-on-primary)' }}
          >
            Send {asset} Now
          </button>
        </form>
      )}
    </SheetFrame>
  );
};

/* ==================== RECEIVE MODAL ==================== */
export const ReceiveModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { showToast } = useApp();
  const [asset, setAsset] = useState<WalletAssetSymbol>('BTC');
  const rails = SETTLEMENT_RAILS[asset];
  const [railIdx, setRailIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const rail = rails[railIdx] ?? rails[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(rail.sampleAddress);
    } catch {
      // Clipboard fallback
    }
    setCopied(true);
    showToast({ tone: 'success', title: 'Receive Address Copied', detail: `${asset} (${rail.label})` });
    window.setTimeout(() => setCopied(false), 2400);
  };

  const qrCells = useMemo(() => {
    const size = 9;
    const cells: boolean[] = [];
    const str = rail.sampleAddress;
    for (let i = 0; i < size * size; i++) {
      const r = Math.floor(i / size);
      const c = i % size;
      const isCorner = (r < 3 && c < 3) || (r < 3 && c >= size - 3) || (r >= size - 3 && c < 3);
      if (isCorner) {
        cells.push(true);
      } else {
        const ch = str.charCodeAt(i % str.length);
        cells.push((ch + i * 7) % 3 !== 0);
      }
    }
    return cells;
  }, [rail.sampleAddress]);

  return (
    <SheetFrame title="Receive Funds & Crypto" onClose={onClose} helpTopic="pay-rail">
      <div className="space-y-4">
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {ASSETS.map((a) => {
            const active = asset === a;
            return (
              <button
                key={a}
                type="button"
                onClick={() => {
                  setAsset(a);
                  setRailIdx(0);
                  setCopied(false);
                }}
                className="min-h-[38px] px-3.5 rounded-xl text-[12px] font-bold shrink-0 cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--brand-primary)' : 'var(--bg-subtle)',
                  color: active ? 'var(--brand-on-primary)' : 'var(--ink-secondary)',
                }}
              >
                {a}
              </button>
            );
          })}
        </div>

        <div className="flex gap-1.5 flex-wrap">
          {rails.map((r, idx) => {
            const active = idx === railIdx;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setRailIdx(idx);
                  setCopied(false);
                }}
                className="min-h-[36px] px-3 rounded-xl text-[11.5px] font-semibold cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--brand-soft)' : 'var(--bg-subtle)',
                  color: active ? 'var(--brand-primary)' : 'var(--ink-secondary)',
                  border: `1px solid ${active ? 'var(--brand-primary)' : 'var(--border-card)'}`,
                }}
              >
                {r.label}
              </button>
            );
          })}
        </div>

        <div
          className="rounded-2xl p-4 flex flex-col items-center text-center"
          style={{ backgroundColor: 'var(--bg-subtle)', border: '1px solid var(--border-card)' }}
        >
          <div className="p-3 rounded-xl bg-white mb-3" style={{ border: '1px solid #dce6e0' }}>
            <svg width="118" height="118" viewBox="0 0 90 90" aria-label={`QR code for ${asset} receive address`}>
              {qrCells.map((filled, idx) => {
                if (!filled) return null;
                const r = Math.floor(idx / 9);
                const c = idx % 9;
                return <rect key={idx} x={c * 10 + 1} y={r * 10 + 1} width="8" height="8" rx="1.5" fill="#0F3D2E" />;
              })}
            </svg>
          </div>
          <div className="text-[11px] font-semibold uppercase tracking-wide mb-1" style={{ color: 'var(--ink-muted)' }}>
            {asset} • {rail.label}
          </div>
          <div
            className="text-[12.5px] font-mono break-all px-2 py-1.5 rounded-lg w-full"
            style={{ backgroundColor: 'var(--bg-card)', color: 'var(--ink-primary)', border: '1px solid var(--border-card)' }}
          >
            {rail.sampleAddress}
          </div>
          <div className="text-[11px] mt-2" style={{ color: 'var(--ink-muted)' }}>
            Estimated credit time: {rail.eta}
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="w-full min-h-[48px] rounded-xl font-display font-bold text-[14px] inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
          style={{
            backgroundColor: copied ? 'var(--accent-buy)' : 'var(--brand-primary)',
            color: copied ? '#ffffff' : 'var(--brand-on-primary)',
          }}
        >
          {copied ? <Check size={17} /> : <Copy size={17} />}
          {copied ? 'Copied to Clipboard' : 'Copy Payment Address'}
        </button>
      </div>
    </SheetFrame>
  );
};

/* ==================== P2P MODAL ==================== */
export const P2PModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { balances, lockP2PEscrow, releaseP2PEscrow, cancelP2PEscrow } = useApp();
  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const [assetFilter, setAssetFilter] = useState<'USDT' | 'BTC' | 'USD'>('USDT');
  const [methodFilter, setMethodFilter] = useState<'All' | P2PPaymentMethod>('All');

  const [activeOffer, setActiveOffer] = useState<P2POffer | null>(null);
  const [orderUsdText, setOrderUsdText] = useState('250');
  const [chosenMethod, setChosenMethod] = useState<P2PPaymentMethod>('Bank Transfer');
  const [orderError, setOrderError] = useState<string | null>(null);
  const [escrowStep, setEscrowStep] = useState<'setup' | 'locked' | 'paid' | 'released'>('setup');

  const filteredOffers = useMemo(() => {
    return P2P_OFFERS.filter((o) => {
      const sOk = o.side === side;
      const aOk = o.asset === assetFilter;
      const mOk = methodFilter === 'All' || o.paymentMethods.includes(methodFilter);
      return sOk && aOk && mOk;
    });
  }, [side, assetFilter, methodFilter]);

  const parsedUsd = parseFloat(orderUsdText) || 0;

  const startOffer = (offer: P2POffer) => {
    setActiveOffer(offer);
    setChosenMethod(offer.paymentMethods[0]);
    setOrderUsdText(String(Math.max(offer.minUsd, 250)));
    setOrderError(null);
    setEscrowStep('setup');
  };

  const handleLockEscrow = () => {
    if (!activeOffer) return;
    if (parsedUsd < activeOffer.minUsd || parsedUsd > activeOffer.maxUsd) {
      setOrderError(
        `Amount must be between ${formatUsd(activeOffer.minUsd)} and ${formatUsd(activeOffer.maxUsd)}.`,
      );
      return;
    }
    if (activeOffer.side === 'buy' && parsedUsd > balances.USD) {
      setOrderError(`Insufficient USD balance (${formatUsd(balances.USD)} available).`);
      return;
    }
    if (activeOffer.side === 'sell') {
      const neededAsset = parsedUsd / activeOffer.priceUsd;
      if (neededAsset > balances[activeOffer.asset]) {
        setOrderError(
          `Insufficient ${activeOffer.asset} balance (${formatAssetQty(balances[activeOffer.asset], activeOffer.asset)} available).`,
        );
        return;
      }
    }
    setOrderError(null);
    lockP2PEscrow(parsedUsd);
    setEscrowStep('locked');
  };

  const handleRelease = () => {
    if (!activeOffer) return;
    releaseP2PEscrow(activeOffer, parsedUsd, chosenMethod);
    setEscrowStep('released');
  };

  const handleBackToOffers = () => {
    if (escrowStep === 'locked' || escrowStep === 'paid') {
      cancelP2PEscrow(parsedUsd);
    }
    setActiveOffer(null);
    setEscrowStep('setup');
  };

  return (
    <SheetFrame
      title={activeOffer ? `P2P Escrow • ${activeOffer.merchant}` : 'Peer-to-Peer (P2P) Desk'}
      onClose={() => {
        if (escrowStep === 'locked' || escrowStep === 'paid') cancelP2PEscrow(parsedUsd);
        onClose();
      }}
      helpTopic="p2p-escrow"
    >
      {!activeOffer ? (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl" style={{ backgroundColor: 'var(--bg-subtle)' }}>
            {(['buy', 'sell'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSide(s)}
                className="min-h-[42px] rounded-lg font-display font-bold text-[13px] capitalize cursor-pointer"
                style={{
                  backgroundColor: side === s ? (s === 'buy' ? 'var(--accent-buy)' : '#dc2626') : 'transparent',
                  color: side === s ? '#ffffff' : 'var(--ink-secondary)',
                }}
              >
                {s} Crypto / Fiat
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {(['USDT', 'BTC', 'USD'] as const).map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setAssetFilter(a)}
                className="min-h-[36px] px-3.5 rounded-xl text-[12px] font-bold cursor-pointer"
                style={{
                  backgroundColor: assetFilter === a ? 'var(--brand-primary)' : 'var(--bg-subtle)',
                  color: assetFilter === a ? 'var(--brand-on-primary)' : 'var(--ink-secondary)',
                }}
              >
                {a}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {(['All', 'Bank Transfer', 'Mobile Wallet', 'Card'] as const).map((pm) => (
              <button
                key={pm}
                type="button"
                onClick={() => setMethodFilter(pm)}
                className="min-h-[34px] px-3 rounded-full text-[11.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                style={{
                  backgroundColor: methodFilter === pm ? 'var(--brand-soft)' : 'var(--bg-card)',
                  color: methodFilter === pm ? 'var(--brand-primary)' : 'var(--ink-secondary)',
                  border: `1px solid ${methodFilter === pm ? 'var(--brand-primary)' : 'var(--border-card)'}`,
                }}
              >
                {pm}
              </button>
            ))}
          </div>

          <div className="space-y-2.5">
            {filteredOffers.length === 0 ? (
              <div className="rounded-xl p-5 text-center text-[12.5px]" style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-secondary)' }}>
                No P2P offers match this payment method. Try &ldquo;All&rdquo;.
              </div>
            ) : (
              filteredOffers.map((offer) => (
                <div
                  key={offer.id}
                  className="rounded-xl p-3.5 space-y-2.5"
                  style={{ backgroundColor: 'var(--bg-subtle)', border: '1px solid var(--border-card)' }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-display font-bold text-[13.5px]" style={{ color: 'var(--ink-primary)' }}>
                          {offer.merchant}
                        </span>
                        <span
                          className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded"
                          style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand-primary)' }}
                        >
                          <ShieldCheck size={11} /> Escrow
                        </span>
                      </div>
                      <div className="text-[11px] flex items-center gap-1.5 mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                        <span className="inline-flex items-center gap-0.5 font-semibold" style={{ color: 'var(--ink-secondary)' }}>
                          <Star size={11} fill="currentColor" /> {offer.rating}
                        </span>
                        <span>• {offer.tradesCount} trades</span>
                        <span>• {offer.completionRate}%</span>
                      </div>
                    </div>
                    <div className="text-right tabular-nums">
                      <div className="font-display font-extrabold text-[14px]" style={{ color: 'var(--ink-primary)' }}>
                        {formatUsd(offer.priceUsd, offer.asset === 'BTC' ? 2 : 3)}
                      </div>
                      <div className="text-[10.5px]" style={{ color: 'var(--ink-muted)' }}>
                        per {offer.asset}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <div className="flex flex-wrap gap-1">
                      {offer.paymentMethods.map((pm) => (
                        <span
                          key={pm}
                          className="px-2 py-0.5 rounded-md font-medium"
                          style={{ backgroundColor: 'var(--bg-card)', color: 'var(--ink-secondary)', border: '1px solid var(--border-card)' }}
                        >
                          {pm}
                        </span>
                      ))}
                    </div>
                    <span className="tabular-nums shrink-0" style={{ color: 'var(--ink-muted)' }}>
                      {formatUsd(offer.minUsd, 0)} - {formatUsd(offer.maxUsd, 0)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => startOffer(offer)}
                    className="w-full min-h-[42px] rounded-xl font-display font-bold text-[13px] cursor-pointer"
                    style={{
                      backgroundColor: offer.side === 'buy' ? 'var(--accent-buy)' : '#dc2626',
                      color: '#ffffff',
                    }}
                  >
                    {offer.side === 'buy' ? `Buy ${offer.asset}` : `Sell ${offer.asset}`} • ~{offer.avgReleaseMin}m release
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3.5">
          <div className="grid grid-cols-3 gap-1.5 text-center text-[11px] font-bold">
            {[
              { id: 'locked', label: '1. Escrow Locked' },
              { id: 'paid', label: '2. Payment Sent' },
              { id: 'released', label: '3. Released' },
            ].map((st, idx) => {
              const stepNum =
                escrowStep === 'setup' ? 0 : escrowStep === 'locked' ? 1 : escrowStep === 'paid' ? 2 : 3;
              const done = stepNum >= idx + 1;
              return (
                <div
                  key={st.id}
                  className="py-2 px-1.5 rounded-lg"
                  style={{
                    backgroundColor: done ? 'var(--brand-soft)' : 'var(--bg-subtle)',
                    color: done ? 'var(--brand-primary)' : 'var(--ink-muted)',
                    border: `1px solid ${done ? 'var(--brand-primary)' : 'var(--border-card)'}`,
                  }}
                >
                  {st.label}
                </div>
              );
            })}
          </div>

          {escrowStep === 'setup' && (
            <>
              <div
                className="rounded-xl p-3 text-[12px] flex items-center justify-between tabular-nums"
                style={{ backgroundColor: 'var(--bg-subtle)', border: '1px solid var(--border-card)' }}
              >
                <div>
                  <div className="font-bold" style={{ color: 'var(--ink-primary)' }}>
                    Escrow Protected Rate
                  </div>
                  <div style={{ color: 'var(--ink-muted)' }}>
                    Limits: {formatUsd(activeOffer.minUsd, 0)} to {formatUsd(activeOffer.maxUsd, 0)}
                  </div>
                </div>
                <div className="font-display font-extrabold text-[14px]" style={{ color: 'var(--brand-primary)' }}>
                  {formatUsd(activeOffer.priceUsd, activeOffer.asset === 'BTC' ? 2 : 3)}
                </div>
              </div>

              <div>
                <label htmlFor="p2p-usd-input" className="block text-[11.5px] font-semibold mb-1" style={{ color: 'var(--ink-secondary)' }}>
                  Order Amount (USD)
                </label>
                <input
                  id="p2p-usd-input"
                  type="number"
                  inputMode="decimal"
                  value={orderUsdText}
                  onChange={(e) => {
                    setOrderUsdText(e.target.value);
                    setOrderError(null);
                  }}
                  className="w-full min-h-[46px] px-3.5 rounded-xl font-display font-bold text-[15px] tabular-nums"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-card)',
                    color: 'var(--ink-primary)',
                  }}
                />
                <div className="text-[11.5px] mt-1 tabular-nums" style={{ color: 'var(--ink-secondary)' }}>
                  You {activeOffer.side === 'buy' ? 'receive' : 'sell'}:{' '}
                  <strong style={{ color: 'var(--ink-primary)' }}>
                    {formatAssetQty(parsedUsd > 0 ? parsedUsd / activeOffer.priceUsd : 0, activeOffer.asset)}
                  </strong>
                </div>
              </div>

              <div>
                <div className="text-[11.5px] font-semibold mb-1" style={{ color: 'var(--ink-secondary)' }}>
                  Payment Method
                </div>
                <div className="flex gap-2">
                  {activeOffer.paymentMethods.map((pm) => (
                    <button
                      key={pm}
                      type="button"
                      onClick={() => setChosenMethod(pm)}
                      className="min-h-[38px] px-3 rounded-xl text-[12px] font-semibold cursor-pointer"
                      style={{
                        backgroundColor: chosenMethod === pm ? 'var(--brand-soft)' : 'var(--bg-subtle)',
                        color: chosenMethod === pm ? 'var(--brand-primary)' : 'var(--ink-secondary)',
                        border: `1px solid ${chosenMethod === pm ? 'var(--brand-primary)' : 'var(--border-card)'}`,
                      }}
                    >
                      {pm}
                    </button>
                  ))}
                </div>
              </div>

              {orderError && (
                <div
                  role="alert"
                  className="rounded-xl p-3 flex items-start gap-2 text-[12px]"
                  style={{ backgroundColor: 'var(--accent-sell-soft)', border: '1px solid var(--accent-sell)', color: 'var(--ink-primary)' }}
                >
                  <AlertCircle size={15} className="shrink-0 mt-0.5" style={{ color: 'var(--accent-sell)' }} />
                  <span>{orderError}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleBackToOffers}
                  className="min-h-[46px] rounded-xl font-semibold text-[13.5px] cursor-pointer"
                  style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-primary)', border: '1px solid var(--border-card)' }}
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleLockEscrow}
                  className="min-h-[46px] rounded-xl font-display font-bold text-[13.5px] cursor-pointer"
                  style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-on-primary)' }}
                >
                  Create Escrow Order
                </button>
              </div>
            </>
          )}

          {escrowStep === 'locked' && (
            <div className="space-y-3">
              <div
                className="rounded-xl p-3.5 text-[12.5px] space-y-1.5"
                style={{ backgroundColor: 'var(--brand-soft)', border: '1px solid var(--border-strong)' }}
              >
                <div className="font-display font-bold" style={{ color: 'var(--brand-primary)' }}>
                  Escrow Locked • {formatUsd(parsedUsd)} Protected
                </div>
                <p className="m-0 leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                  {activeOffer.merchant}&rsquo;s counterparty funds are secured in Trace &amp; Trade Escrow. Complete your{' '}
                  <strong>{chosenMethod}</strong> transfer and confirm below.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleBackToOffers}
                  className="min-h-[46px] rounded-xl font-semibold text-[13px] cursor-pointer"
                  style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-primary)', border: '1px solid var(--border-card)' }}
                >
                  Cancel Trade
                </button>
                <button
                  type="button"
                  onClick={() => setEscrowStep('paid')}
                  className="min-h-[46px] rounded-xl font-display font-bold text-[13px] cursor-pointer"
                  style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-on-primary)' }}
                >
                  Mark Payment Sent
                </button>
              </div>
            </div>
          )}

          {escrowStep === 'paid' && (
            <div className="space-y-3">
              <div
                className="rounded-xl p-3.5 text-[12.5px] space-y-1.5"
                style={{ backgroundColor: 'var(--bg-subtle)', border: '1px solid var(--border-card)' }}
              >
                <div className="font-display font-bold" style={{ color: 'var(--ink-primary)' }}>
                  Awaiting Merchant Verification (~{activeOffer.avgReleaseMin} min)
                </div>
                <p className="m-0 leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                  Payment confirmation sent via {chosenMethod}. Tap below to simulate instant counterparty verification and escrow release.
                </p>
              </div>
              <button
                type="button"
                onClick={handleRelease}
                className="w-full min-h-[48px] rounded-xl font-display font-bold text-[14px] cursor-pointer"
                style={{ backgroundColor: 'var(--accent-buy)', color: '#ffffff' }}
              >
                Simulate Merchant Release Funds
              </button>
            </div>
          )}

          {escrowStep === 'released' && (
            <div className="space-y-3 text-center py-2">
              <div
                className="w-12 h-12 rounded-full mx-auto flex items-center justify-center"
                style={{ backgroundColor: 'var(--accent-buy-soft)', color: 'var(--accent-buy)' }}
              >
                <CheckCircle2 size={26} />
              </div>
              <h3 className="font-display font-bold text-[16px] m-0" style={{ color: 'var(--ink-primary)' }}>
                Escrow Released &amp; Settled
              </h3>
              <p className="text-[12.5px] m-0" style={{ color: 'var(--ink-secondary)' }}>
                Wallet balances and Activity Ledger updated automatically.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="w-full min-h-[46px] rounded-xl font-display font-bold text-[14px] cursor-pointer"
                style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-on-primary)' }}
              >
                Return to Wallet
              </button>
            </div>
          )}
        </div>
      )}
    </SheetFrame>
  );
};

/* ==================== INSTANT CONVERT MODAL ==================== */
export const ConvertModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { balances, getAssetUsdRate, executeConvert } = useApp();
  const [fromAsset, setFromAsset] = useState<WalletAssetSymbol>('USD');
  const [toAsset, setToAsset] = useState<WalletAssetSymbol>('BTC');
  const [amountText, setAmountText] = useState('500');
  const [error, setError] = useState<string | null>(null);

  const fromRate = getAssetUsdRate(fromAsset);
  const toRate = getAssetUsdRate(toAsset);
  const rate = fromRate / toRate;
  const parsedFrom = parseFloat(amountText) || 0;
  const estTo = parsedFrom > 0 ? parsedFrom * rate : 0;

  const handleSwap = () => {
    setFromAsset(toAsset);
    setToAsset(fromAsset);
    setAmountText('');
    setError(null);
  };

  const handleConvert = () => {
    const res = executeConvert({
      fromAsset,
      toAsset,
      fromAmount: parsedFrom,
      toAmount: estTo,
      rate,
    });
    if (!res.ok) {
      setError(res.error ?? 'Conversion failed.');
      return;
    }
    onClose();
  };

  return (
    <SheetFrame title="Instant Convert" onClose={onClose} helpTopic="convert-rate">
      <div className="space-y-3">
        <div
          className="rounded-2xl p-3.5"
          style={{ backgroundColor: 'var(--bg-subtle)', border: '1px solid var(--border-card)' }}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11.5px] font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              From
            </span>
            <button
              type="button"
              onClick={() => {
                setAmountText(String(balances[fromAsset]));
                setError(null);
              }}
              className="text-[11.5px] font-bold tabular-nums cursor-pointer"
              style={{ color: 'var(--brand-primary)' }}
            >
              Max: {formatAssetQty(balances[fromAsset], fromAsset)}
            </button>
          </div>
          <div className="flex items-center gap-2">
            <select
              aria-label="Convert from asset"
              value={fromAsset}
              onChange={(e) => {
                const next = e.target.value as WalletAssetSymbol;
                if (next === toAsset) setToAsset(fromAsset);
                setFromAsset(next);
                setError(null);
              }}
              className="min-h-[44px] px-3 rounded-xl font-display font-bold text-[14px]"
              style={{
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-card)',
                color: 'var(--ink-primary)',
              }}
            >
              {ASSETS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
            <input
              type="number"
              inputMode="decimal"
              step="any"
              placeholder="0.00"
              aria-label="Amount to convert"
              value={amountText}
              onChange={(e) => {
                setAmountText(e.target.value);
                setError(null);
              }}
              className="flex-1 min-w-0 min-h-[44px] px-3 rounded-xl text-right font-display font-bold text-[16px] tabular-nums"
              style={{
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-card)',
                color: 'var(--ink-primary)',
              }}
            />
          </div>
        </div>

        <div className="flex justify-center -my-1.5 relative z-10">
          <button
            type="button"
            onClick={handleSwap}
            aria-label="Swap conversion direction"
            className="w-11 h-11 rounded-full inline-flex items-center justify-center cursor-pointer shadow-sm transition-transform active:rotate-180"
            style={{
              backgroundColor: 'var(--brand-primary)',
              color: 'var(--brand-on-primary)',
              border: '3px solid var(--bg-elevated)',
            }}
          >
            <ArrowUpDown size={17} />
          </button>
        </div>

        <div
          className="rounded-2xl p-3.5"
          style={{ backgroundColor: 'var(--bg-subtle)', border: '1px solid var(--border-card)' }}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11.5px] font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              To (Estimated)
            </span>
            <span className="text-[11.5px] tabular-nums" style={{ color: 'var(--ink-muted)' }}>
              Bal: {formatAssetQty(balances[toAsset], toAsset)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <select
              aria-label="Convert to asset"
              value={toAsset}
              onChange={(e) => {
                const next = e.target.value as WalletAssetSymbol;
                if (next === fromAsset) setFromAsset(toAsset);
                setToAsset(next);
                setError(null);
              }}
              className="min-h-[44px] px-3 rounded-xl font-display font-bold text-[14px]"
              style={{
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-card)',
                color: 'var(--ink-primary)',
              }}
            >
              {ASSETS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
            <div
              className="flex-1 min-w-0 min-h-[44px] px-3 rounded-xl flex items-center justify-end font-display font-bold text-[16px] tabular-nums"
              style={{
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-card)',
                color: 'var(--accent-buy)',
              }}
            >
              {estTo.toLocaleString('en-US', {
                minimumFractionDigits: toAsset === 'BTC' ? 5 : toAsset === 'ETH' ? 4 : 2,
                maximumFractionDigits: toAsset === 'BTC' ? 5 : toAsset === 'ETH' ? 4 : 2,
              })}
            </div>
          </div>
        </div>

        <div
          className="rounded-xl p-3 space-y-1 text-[12px] tabular-nums"
          style={{ backgroundColor: 'var(--brand-soft)', border: '1px solid var(--border-strong)' }}
        >
          <div className="flex justify-between">
            <span style={{ color: 'var(--ink-secondary)' }}>Locked Live Rate</span>
            <strong style={{ color: 'var(--ink-primary)' }}>
              1 {fromAsset} = {rate.toFixed(rate < 0.01 ? 6 : 4)} {toAsset}
            </strong>
          </div>
          <div className="flex justify-between">
            <span style={{ color: 'var(--ink-secondary)' }}>Conversion Fee &amp; Slippage</span>
            <strong style={{ color: 'var(--brand-primary)' }}>0.00% • Zero Slippage</strong>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl p-3 flex items-start gap-2 text-[12px]"
            style={{ backgroundColor: 'var(--accent-sell-soft)', border: '1px solid var(--accent-sell)', color: 'var(--ink-primary)' }}
          >
            <AlertCircle size={15} className="shrink-0 mt-0.5" style={{ color: 'var(--accent-sell)' }} />
            <span>{error}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleConvert}
          className="w-full min-h-[48px] rounded-xl font-display font-bold text-[14.5px] cursor-pointer"
          style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-on-primary)' }}
        >
          Convert {fromAsset} to {toAsset}
        </button>
      </div>
    </SheetFrame>
  );
};

/* ==================== SHARED SHEET FRAME ==================== */
const SheetFrame: React.FC<{
  title: string;
  onClose: () => void;
  helpTopic?: FeatureTipId;
  children: React.ReactNode;
}> = ({ title, onClose, helpTopic, children }) => {
  useModalSheet(true, onClose);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="w-full max-w-[430px] rounded-t-2xl p-4 pb-6 max-h-[88vh] overflow-y-auto"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderTop: '1px solid var(--border-card)',
          boxShadow: 'var(--shadow-sheet)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 rounded-full mx-auto mb-3" style={{ backgroundColor: 'var(--border-strong)' }} />
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <div className="flex items-center gap-1.5 min-w-0">
            <h2 className="font-display font-bold text-[16px] truncate m-0" style={{ color: 'var(--ink-primary)' }}>
              {title}
            </h2>
            {helpTopic && <InfoTipButton tipId={helpTopic} />}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="w-11 h-11 rounded-full inline-flex items-center justify-center shrink-0 cursor-pointer"
            style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-secondary)' }}
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};
