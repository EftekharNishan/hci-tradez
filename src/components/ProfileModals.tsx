import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Headphones,
  Lock,
  MonitorSmartphone,
  Shield,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatUsd } from '../data/markets';
import { AVATAR_PRESETS } from '../data/p2p';
import { useModalSheet } from '../hooks/useModalSheet';

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'TT';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const ProfileSheet: React.FC<{ title: string; onClose: () => void; children: React.ReactNode }> = ({
  title,
  onClose,
  children,
}) => {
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
        className="w-full max-w-[430px] rounded-t-2xl p-4 pb-6 max-h-[86vh] overflow-y-auto"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderTop: '1px solid var(--border-card)',
          boxShadow: 'var(--shadow-sheet)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 rounded-full mx-auto mb-3" style={{ backgroundColor: 'var(--border-strong)' }} />
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <h2 className="font-display font-bold text-[16px] m-0" style={{ color: 'var(--ink-primary)' }}>
            {title}
          </h2>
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

/* ==================== EDIT PROFILE (NAME & AVATAR) ==================== */
export const EditProfileModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { profile, updateProfile } = useApp();
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [avatarId, setAvatarId] = useState(profile.avatarId);
  const [error, setError] = useState<string | null>(null);

  const selectedAvatar = AVATAR_PRESETS.find((a) => a.id === avatarId) ?? AVATAR_PRESETS[0];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError('Display name must be at least 2 characters.');
      return;
    }
    if (!email.includes('@')) {
      setError('Enter a valid login email address.');
      return;
    }
    updateProfile({ name: name.trim(), email: email.trim(), avatarId });
    onClose();
  };

  return (
    <ProfileSheet title="Edit Profile" onClose={onClose}>
      <form onSubmit={handleSave} className="space-y-4">
        <div className="flex flex-col items-center gap-2">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center font-display font-extrabold text-[22px]"
            style={{ backgroundColor: selectedAvatar.bg, color: selectedAvatar.fg }}
          >
            {getInitials(name)}
          </div>
          <div className="text-[11.5px] font-medium" style={{ color: 'var(--ink-muted)' }}>
            Choose Profile Style
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-center">
            {AVATAR_PRESETS.map((preset) => {
              const active = preset.id === avatarId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setAvatarId(preset.id)}
                  aria-label={`Select ${preset.label} avatar`}
                  className="w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer transition-transform active:scale-95"
                  style={{
                    backgroundColor: preset.bg,
                    color: preset.fg,
                    outline: active ? '2.5px solid var(--brand-primary)' : 'none',
                    outlineOffset: '2px',
                  }}
                >
                  {active ? <Check size={16} /> : <span className="text-[11px] font-bold">{getInitials(name)}</span>}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="profile-name-input" className="block text-[11.5px] font-semibold mb-1" style={{ color: 'var(--ink-secondary)' }}>
            Full Name
          </label>
          <input
            id="profile-name-input"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError(null);
            }}
            className="w-full min-h-[44px] px-3.5 rounded-xl text-[14px] font-medium"
            style={{
              backgroundColor: 'var(--bg-input)',
              border: '1px solid var(--border-card)',
              color: 'var(--ink-primary)',
            }}
          />
        </div>

        <div>
          <label htmlFor="profile-email-input" className="block text-[11.5px] font-semibold mb-1" style={{ color: 'var(--ink-secondary)' }}>
            Login Email
          </label>
          <input
            id="profile-email-input"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError(null);
            }}
            className="w-full min-h-[44px] px-3.5 rounded-xl text-[14px]"
            style={{
              backgroundColor: 'var(--bg-input)',
              border: '1px solid var(--border-card)',
              color: 'var(--ink-primary)',
            }}
          />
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
          className="w-full min-h-[46px] rounded-xl font-display font-bold text-[14px] cursor-pointer"
          style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-on-primary)' }}
        >
          Save Profile Changes
        </button>
      </form>
    </ProfileSheet>
  );
};

/* ==================== CUSTOMIZE DEMO BALANCE ==================== */
export const DemoBalanceModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { balances, updateDemoUsdBalance } = useApp();
  const [amountText, setAmountText] = useState(String(balances.USD));
  const [error, setError] = useState<string | null>(null);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(amountText);
    if (!Number.isFinite(val) || val < 0 || val > 10000000) {
      setError('Enter a virtual USD balance between $0 and $10,000,000.');
      return;
    }
    updateDemoUsdBalance(val);
    onClose();
  };

  return (
    <ProfileSheet title="Adjust Demo Balance" onClose={onClose}>
      <form onSubmit={handleApply} className="space-y-4">
        <p className="text-[12.5px] m-0 leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
          Set your available virtual USD balance for Demo Account trading. Changes apply immediately without affecting your Real Account.
        </p>

        <div>
          <label htmlFor="demo-usd-input" className="block text-[11.5px] font-semibold mb-1" style={{ color: 'var(--ink-secondary)' }}>
            Virtual USD Balance
          </label>
          <input
            id="demo-usd-input"
            type="number"
            inputMode="decimal"
            step="any"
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
            {[1000, 10000, 25000, 100000].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setAmountText(String(preset));
                  setError(null);
                }}
                className="min-h-[38px] rounded-xl text-[11.5px] font-bold tabular-nums cursor-pointer"
                style={{
                  backgroundColor: Number(amountText) === preset ? 'var(--brand-soft)' : 'var(--bg-subtle)',
                  color: Number(amountText) === preset ? 'var(--brand-primary)' : 'var(--ink-primary)',
                  border: `1px solid ${Number(amountText) === preset ? 'var(--brand-primary)' : 'var(--border-card)'}`,
                }}
              >
                ${preset >= 1000 ? `${preset / 1000}k` : preset}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl p-3 flex justify-between text-[12px] tabular-nums" style={{ backgroundColor: 'var(--bg-subtle)' }}>
          <span style={{ color: 'var(--ink-secondary)' }}>Current Demo USD</span>
          <strong style={{ color: 'var(--ink-primary)' }}>{formatUsd(balances.USD)}</strong>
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
          className="w-full min-h-[46px] rounded-xl font-display font-bold text-[14px] cursor-pointer"
          style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-on-primary)' }}
        >
          Update Demo Balance
        </button>
      </form>
    </ProfileSheet>
  );
};

/* ==================== LOGIN & PASSWORD SETTINGS ==================== */
export const LoginSecurityModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { profile, showToast } = useApp();
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPw || newPw.length < 8) {
      setError('Enter your current password and a new password of at least 8 characters.');
      return;
    }
    if (newPw !== confirmPw) {
      setError('New password and confirmation do not match.');
      return;
    }
    showToast({ tone: 'success', title: 'Password Updated', detail: 'Your login credentials are now secured.' });
    onClose();
  };

  return (
    <ProfileSheet title="Login & Password Settings" onClose={onClose}>
      <div className="space-y-4">
        <div
          className="rounded-xl p-3 flex items-center justify-between gap-2 text-[12.5px]"
          style={{ backgroundColor: 'var(--bg-subtle)', border: '1px solid var(--border-card)' }}
        >
          <div>
            <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
              Primary Sign-In Email
            </div>
            <div className="font-semibold" style={{ color: 'var(--ink-primary)' }}>
              {profile.email}
            </div>
          </div>
          <Lock size={16} style={{ color: 'var(--brand-primary)' }} />
        </div>

        <form onSubmit={handleUpdatePassword} className="space-y-3">
          <div>
            <label htmlFor="cur-pw" className="block text-[11.5px] font-semibold mb-1" style={{ color: 'var(--ink-secondary)' }}>
              Current Password
            </label>
            <input
              id="cur-pw"
              type="password"
              value={currentPw}
              onChange={(e) => {
                setCurrentPw(e.target.value);
                setError(null);
              }}
              placeholder="Enter current password"
              className="w-full min-h-[44px] px-3.5 rounded-xl text-[13.5px]"
              style={{ backgroundColor: 'var(--bg-input)', border: '1px solid var(--border-card)', color: 'var(--ink-primary)' }}
            />
          </div>
          <div>
            <label htmlFor="new-pw" className="block text-[11.5px] font-semibold mb-1" style={{ color: 'var(--ink-secondary)' }}>
              New Password (min 8 chars)
            </label>
            <input
              id="new-pw"
              type="password"
              value={newPw}
              onChange={(e) => {
                setNewPw(e.target.value);
                setError(null);
              }}
              placeholder="Enter new password"
              className="w-full min-h-[44px] px-3.5 rounded-xl text-[13.5px]"
              style={{ backgroundColor: 'var(--bg-input)', border: '1px solid var(--border-card)', color: 'var(--ink-primary)' }}
            />
          </div>
          <div>
            <label htmlFor="confirm-pw" className="block text-[11.5px] font-semibold mb-1" style={{ color: 'var(--ink-secondary)' }}>
              Confirm New Password
            </label>
            <input
              id="confirm-pw"
              type="password"
              value={confirmPw}
              onChange={(e) => {
                setConfirmPw(e.target.value);
                setError(null);
              }}
              placeholder="Re-enter new password"
              className="w-full min-h-[44px] px-3.5 rounded-xl text-[13.5px]"
              style={{ backgroundColor: 'var(--bg-input)', border: '1px solid var(--border-card)', color: 'var(--ink-primary)' }}
            />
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
            className="w-full min-h-[46px] rounded-xl font-display font-bold text-[14px] cursor-pointer"
            style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-on-primary)' }}
          >
            Update Password
          </button>
        </form>

        {/* Active Sessions */}
        <div className="pt-2" style={{ borderTop: '1px solid var(--border-card)' }}>
          <div className="flex items-center gap-1.5 text-[12px] font-bold mb-2" style={{ color: 'var(--ink-primary)' }}>
            <MonitorSmartphone size={15} style={{ color: 'var(--brand-primary)' }} /> Active Sessions
          </div>
          <div className="rounded-xl p-3 space-y-2 text-[12px]" style={{ backgroundColor: 'var(--bg-subtle)' }}>
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold" style={{ color: 'var(--ink-primary)' }}>
                  Mobile Web (This Device)
                </div>
                <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                  Signed in now • Encrypted TLS 1.3
                </div>
              </div>
              <span
                className="text-[10.5px] font-bold px-2 py-0.5 rounded-full"
                style={{ backgroundColor: 'var(--accent-buy-soft)', color: 'var(--accent-buy)' }}
              >
                Active
              </span>
            </div>
          </div>
        </div>
      </div>
    </ProfileSheet>
  );
};

/* ==================== CUSTOMER SERVICE & SUPPORT ==================== */
const SUPPORT_FAQS = [
  {
    q: 'How do Demo and Real accounts differ?',
    a: 'Demo Account uses virtual funds you can adjust anytime in Profile to test strategies. Real Account starts at $0.00 until you deposit funds via Bank Transfer, Card, or Crypto.',
  },
  {
    q: 'How long do deposits and withdrawals take?',
    a: 'Instant Bank Transfers (FedNow / SEPA Instant) and Debit Card deposits credit within seconds. Crypto transfers depend on the chosen network rail.',
  },
  {
    q: 'How does P2P Escrow protect my trade?',
    a: 'Once a P2P order is created, the counterparty assets are locked in platform escrow until both payment and receipt are confirmed.',
  },
  {
    q: 'What commission applies to market and limit trades?',
    a: 'Standard brokerage commission is 0.08% per executed order. Instant Convert trades carry 0.00% fee with locked rates.',
  },
];

export const CustomerServiceModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { showToast } = useApp();
  const [topic, setTopic] = useState('Deposits & Withdrawals');
  const [message, setMessage] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim().length < 6) return;
    const ticketId = `SUP-${Math.floor(10000 + Math.random() * 90000)}`;
    setSubmittedRef(ticketId);
    showToast({ tone: 'success', title: 'Support Ticket Created', detail: `Ticket ${ticketId} assigned to 24/7 desk.` });
  };

  return (
    <ProfileSheet title="Customer Service & Help Center" onClose={onClose}>
      <div className="space-y-4">
        <div
          className="rounded-xl p-3 flex items-center justify-between gap-2"
          style={{ backgroundColor: 'var(--brand-soft)', border: '1px solid var(--border-strong)' }}
        >
          <div className="flex items-center gap-2.5">
            <Headphones size={18} style={{ color: 'var(--brand-primary)' }} />
            <div>
              <div className="font-display font-bold text-[13px]" style={{ color: 'var(--ink-primary)' }}>
                24/7 Brokerage Support Desk
              </div>
              <div className="text-[11px]" style={{ color: 'var(--ink-secondary)' }}>
                Typical reply time: under 3 minutes
              </div>
            </div>
          </div>
          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: 'var(--accent-buy)' }} />
        </div>

        {submittedRef ? (
          <div className="rounded-xl p-4 text-center space-y-2" style={{ backgroundColor: 'var(--bg-subtle)', border: '1px solid var(--border-card)' }}>
            <CheckCircle2 size={24} className="mx-auto" style={{ color: 'var(--accent-buy)' }} />
            <div className="font-display font-bold text-[14.5px]" style={{ color: 'var(--ink-primary)' }}>
              Request Sent ({submittedRef})
            </div>
            <p className="text-[12px] m-0" style={{ color: 'var(--ink-secondary)' }}>
              A support specialist has received your message regarding {topic} and will respond shortly.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmittedRef(null);
                setMessage('');
              }}
              className="min-h-[38px] px-4 rounded-xl text-[12px] font-bold cursor-pointer mt-1"
              style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand-primary)' }}
            >
              Send Another Message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-2.5">
            <div>
              <label htmlFor="support-topic" className="block text-[11.5px] font-semibold mb-1" style={{ color: 'var(--ink-secondary)' }}>
                Topic
              </label>
              <select
                id="support-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-xl text-[13px] font-semibold"
                style={{ backgroundColor: 'var(--bg-input)', border: '1px solid var(--border-card)', color: 'var(--ink-primary)' }}
              >
                <option>Deposits &amp; Withdrawals</option>
                <option>Order Execution &amp; Spreads</option>
                <option>P2P Escrow Dispute</option>
                <option>Account Verification &amp; Login</option>
              </select>
            </div>
            <div>
              <label htmlFor="support-msg" className="block text-[11.5px] font-semibold mb-1" style={{ color: 'var(--ink-secondary)' }}>
                How can we help?
              </label>
              <textarea
                id="support-msg"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe your issue or include a reference ID..."
                className="w-full p-3 rounded-xl text-[13px] resize-none"
                style={{ backgroundColor: 'var(--bg-input)', border: '1px solid var(--border-card)', color: 'var(--ink-primary)' }}
              />
            </div>
            <button
              type="submit"
              disabled={message.trim().length < 6}
              className="w-full min-h-[44px] rounded-xl font-display font-bold text-[13.5px] cursor-pointer disabled:opacity-50"
              style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-on-primary)' }}
            >
              Submit Support Request
            </button>
          </form>
        )}

        {/* FAQs */}
        <div className="space-y-1.5 pt-2" style={{ borderTop: '1px solid var(--border-card)' }}>
          <div className="font-display font-bold text-[13.5px] mb-1" style={{ color: 'var(--ink-primary)' }}>
            Frequently Asked Questions
          </div>
          {SUPPORT_FAQS.map((f, idx) => {
            const open = openFaq === idx;
            return (
              <div
                key={f.q}
                className="rounded-xl overflow-hidden"
                style={{ backgroundColor: 'var(--bg-subtle)', border: '1px solid var(--border-card)' }}
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? null : idx)}
                  className="w-full min-h-[44px] px-3 py-2 flex items-center justify-between gap-2 text-left cursor-pointer"
                >
                  <span className="text-[12.5px] font-semibold" style={{ color: 'var(--ink-primary)' }}>
                    {f.q}
                  </span>
                  {open ? <ChevronUp size={15} style={{ color: 'var(--ink-muted)' }} /> : <ChevronDown size={15} style={{ color: 'var(--ink-muted)' }} />}
                </button>
                {open && (
                  <p className="px-3 pb-3 pt-0 m-0 text-[12px] leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                    {f.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </ProfileSheet>
  );
};

/* ==================== LEGAL & POLICY READER ==================== */
export type PolicyDocKey = 'terms' | 'privacy' | 'risk' | 'fees';

const POLICY_DOCS: Record<PolicyDocKey, { title: string; updated: string; sections: { heading: string; body: string }[] }> = {
  terms: {
    title: 'Terms of Service',
    updated: 'Updated November 2026',
    sections: [
      {
        heading: 'Account Eligibility & Custody',
        body: 'Trace & Trade provides multi-asset brokerage access to verified users. Demo accounts operate exclusively with virtual balances that carry no monetary value. Real accounts require funded balances prior to order placement.',
      },
      {
        heading: 'Order Execution',
        body: 'Market orders fill at the best available live quote. Limit orders execute only if market pricing reaches your specified target price. All executed transactions are recorded with a unique Reference ID in your Activity Ledger.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    updated: 'Updated November 2026',
    sections: [
      {
        heading: 'Data Protection & Encryption',
        body: 'Personal identity records, authentication credentials, and financial ledgers are encrypted in transit and at rest. You may update display details or enable Two-Factor Authentication directly from Profile.',
      },
      {
        heading: 'Local Preferences',
        body: 'Interface preferences including appearance theme, starred instruments, and balance masking are stored securely on your device and can be cleared anytime in App Settings.',
      },
    ],
  },
  risk: {
    title: 'Risk Disclosure',
    updated: 'Updated November 2026',
    sections: [
      {
        heading: 'Market Volatility Risk',
        body: 'Trading cryptocurrencies, equities, foreign exchange, indices, and commodities involves substantial risk of capital loss. Prices can move rapidly around high-impact macroeconomic and earnings events.',
      },
      {
        heading: 'Risk Controls',
        body: 'Traders should size positions responsibly, review spreads and fees before confirming execution, and consider setting optional Take Profit and Stop Loss orders.',
      },
    ],
  },
  fees: {
    title: 'Fee Schedule',
    updated: 'Updated November 2026',
    sections: [
      {
        heading: 'Trading & Conversion Fees',
        body: 'Market and Limit orders carry a flat 0.08% execution commission previewed before order confirmation. Instant Convert swaps execute at 0.00% platform fee with zero spread slippage.',
      },
      {
        heading: 'Deposits & Withdrawals',
        body: 'Instant Bank Transfers (FedNow) and external crypto deposits carry 0.00% platform deposit fee. Debit/Credit Card funding carries a 1.50% processing fee. Outgoing transfer network fees are shown transparently before sending.',
      },
    ],
  },
};

export const PolicyModal: React.FC<{ docKey: PolicyDocKey; onClose: () => void }> = ({ docKey, onClose }) => {
  const doc = POLICY_DOCS[docKey];
  return (
    <ProfileSheet title={doc.title} onClose={onClose}>
      <div className="space-y-3.5">
        <div className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold px-2.5 py-1 rounded-full" style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-secondary)' }}>
          <Shield size={13} style={{ color: 'var(--brand-primary)' }} /> {doc.updated}
        </div>
        {doc.sections.map((s) => (
          <div key={s.heading} className="rounded-xl p-3.5 space-y-1" style={{ backgroundColor: 'var(--bg-subtle)', border: '1px solid var(--border-card)' }}>
            <h3 className="font-display font-bold text-[13.5px] m-0" style={{ color: 'var(--ink-primary)' }}>
              {s.heading}
            </h3>
            <p className="text-[12.5px] leading-relaxed m-0" style={{ color: 'var(--ink-secondary)' }}>
              {s.body}
            </p>
          </div>
        ))}
        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[46px] rounded-xl font-display font-bold text-[14px] cursor-pointer"
          style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-on-primary)' }}
        >
          Close
        </button>
      </div>
    </ProfileSheet>
  );
};

/* ==================== CONFIRM ACTION MODAL (SIGN OUT / RESET) ==================== */
export const ConfirmActionModal: React.FC<{
  title: string;
  body: string;
  confirmLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}> = ({ title, body, confirmLabel, destructive = false, onConfirm, onClose }) => {
  return (
    <ProfileSheet title={title} onClose={onClose}>
      <div className="space-y-4">
        <p className="text-[13px] leading-relaxed m-0" style={{ color: 'var(--ink-secondary)' }}>
          {body}
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[46px] rounded-xl font-semibold text-[13.5px] cursor-pointer"
            style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-primary)', border: '1px solid var(--border-card)' }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="min-h-[46px] rounded-xl font-display font-bold text-[13.5px] cursor-pointer"
            style={{
              backgroundColor: destructive ? '#dc2626' : 'var(--brand-primary)',
              color: '#ffffff',
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </ProfileSheet>
  );
};
