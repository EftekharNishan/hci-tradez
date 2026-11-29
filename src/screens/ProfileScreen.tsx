import React, { useState } from 'react';
import {
  Bell,
  Check,
  ChevronRight,
  Compass,
  Copy,
  FileText,
  Fingerprint,
  Headphones,
  KeyRound,
  LogOut,
  Moon,
  Pencil,
  PlusCircle,
  RotateCcw,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import {
  ConfirmActionModal,
  CustomerServiceModal,
  DemoBalanceModal,
  EditProfileModal,
  LoginSecurityModal,
  PolicyModal,
  getInitials,
  type PolicyDocKey,
} from '../components/ProfileModals';
import { useApp } from '../context/AppContext';
import { formatUsd } from '../data/markets';
import { AVATAR_PRESETS } from '../data/p2p';

export const ProfileScreen: React.FC = () => {
  const {
    profile,
    security,
    updateSecurity,
    accountMode,
    setAccountMode,
    theme,
    setTheme,
    displayCurrency,
    setDisplayCurrency,
    hideBalances,
    demoTotalUsd,
    realTotalUsd,
    openDepositModal,
    replayOnboarding,
    resetAllData,
    showToast,
  } = useApp();

  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [demoBalanceOpen, setDemoBalanceOpen] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [policyDoc, setPolicyDoc] = useState<PolicyDocKey | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [confirmSignOutOpen, setConfirmSignOutOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  const avatar = AVATAR_PRESETS.find((a) => a.id === profile.avatarId) ?? AVATAR_PRESETS[0];

  const handleCopyAccountId = async () => {
    try {
      await navigator.clipboard.writeText(profile.accountId);
    } catch {
      // Clipboard fallback
    }
    setCopiedId(true);
    showToast({ tone: 'success', title: 'Account ID Copied', detail: profile.accountId });
    window.setTimeout(() => setCopiedId(false), 2000);
  };

  const activeBalanceDisplay =
    accountMode === 'demo'
      ? hideBalances
        ? '$••••••'
        : formatUsd(demoTotalUsd)
      : hideBalances
        ? '$••••••'
        : formatUsd(realTotalUsd);

  return (
    <div className="pb-24">
      <header
        className="sticky top-0 z-20 px-4 py-3 flex items-center justify-between"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderBottom: '1px solid var(--border-card)',
        }}
      >
        <h1 className="font-display font-bold text-[17px] m-0" style={{ color: 'var(--ink-primary)' }}>
          Profile &amp; Settings
        </h1>
        <button
          type="button"
          onClick={() => setEditProfileOpen(true)}
          className="min-h-[36px] px-3 rounded-xl text-[12px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
          style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--brand-primary)', border: '1px solid var(--border-card)' }}
        >
          <Pencil size={13} /> Edit
        </button>
      </header>

      <div className="px-4 pt-3 space-y-4">
        {/* Identity & Account Status Card */}
        <section
          aria-label="Account profile"
          className="rounded-2xl p-4 space-y-3"
          style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-card)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-start gap-3.5">
            <button
              type="button"
              onClick={() => setEditProfileOpen(true)}
              aria-label="Change profile avatar or name"
              className="relative w-14 h-14 rounded-2xl flex items-center justify-center font-display font-extrabold text-[18px] shrink-0 cursor-pointer"
              style={{ backgroundColor: avatar.bg, color: avatar.fg }}
            >
              {getInitials(profile.name)}
              <span
                className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center"
                style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-strong)', color: 'var(--ink-primary)' }}
              >
                <Pencil size={10} />
              </span>
            </button>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-display font-bold text-[16px] truncate" style={{ color: 'var(--ink-primary)' }}>
                  {profile.name}
                </span>
                {profile.verified && (
                  <span
                    className="inline-flex items-center gap-0.5 text-[10.5px] font-bold px-2 py-0.5 rounded-full"
                    style={{ backgroundColor: 'var(--accent-buy-soft)', color: 'var(--accent-buy)' }}
                  >
                    <ShieldCheck size={11} /> Verified
                  </span>
                )}
              </div>

              {/* Directly underneath Name + Verified: Account Type Status & Account ID */}
              <div className="flex items-center gap-2 flex-wrap mt-1.5">
                <span
                  className="text-[11px] font-bold px-2.5 py-0.5 rounded-md"
                  style={{
                    backgroundColor: accountMode === 'real' ? 'var(--brand-primary)' : 'var(--brand-soft)',
                    color: accountMode === 'real' ? 'var(--brand-on-primary)' : 'var(--brand-primary)',
                  }}
                >
                  {accountMode === 'real' ? 'Real Account' : 'Demo Account'}
                </span>

                <button
                  type="button"
                  onClick={handleCopyAccountId}
                  className="inline-flex items-center gap-1 text-[11.5px] font-mono font-medium cursor-pointer"
                  style={{ color: 'var(--ink-secondary)' }}
                  aria-label="Copy Account ID"
                >
                  ID: {profile.accountId}
                  {copiedId ? <Check size={12} style={{ color: 'var(--accent-buy)' }} /> : <Copy size={12} />}
                </button>
              </div>

              <div className="text-[11.5px] truncate mt-1" style={{ color: 'var(--ink-muted)' }}>
                {profile.email}
              </div>
            </div>
          </div>
        </section>

        {/* Account Mode Switcher & Interactive Balance Card */}
        <section
          aria-label="Account mode and balance"
          className="rounded-2xl p-4 space-y-3"
          style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-card)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-[15px] m-0" style={{ color: 'var(--ink-primary)' }}>
              Trading Account
            </h2>
            <span className="text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }}>
              Separate balances
            </span>
          </div>

          <div
            className="grid grid-cols-2 gap-1.5 p-1 rounded-xl"
            style={{ backgroundColor: 'var(--bg-subtle)' }}
            role="tablist"
            aria-label="Switch between Demo and Real account"
          >
            <button
              type="button"
              role="tab"
              aria-selected={accountMode === 'demo'}
              onClick={() => setAccountMode('demo')}
              className="min-h-[44px] rounded-lg font-display font-bold text-[13px] cursor-pointer transition-colors"
              style={{
                backgroundColor: accountMode === 'demo' ? 'var(--brand-primary)' : 'transparent',
                color: accountMode === 'demo' ? 'var(--brand-on-primary)' : 'var(--ink-secondary)',
              }}
            >
              Demo Account
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={accountMode === 'real'}
              onClick={() => setAccountMode('real')}
              className="min-h-[44px] rounded-lg font-display font-bold text-[13px] cursor-pointer transition-colors"
              style={{
                backgroundColor: accountMode === 'real' ? 'var(--brand-primary)' : 'transparent',
                color: accountMode === 'real' ? 'var(--brand-on-primary)' : 'var(--ink-secondary)',
              }}
            >
              Real Account
            </button>
          </div>

          {accountMode === 'demo' ? (
            <button
              type="button"
              onClick={() => setDemoBalanceOpen(true)}
              className="w-full rounded-xl p-3.5 flex items-center justify-between gap-2 text-left cursor-pointer transition-colors"
              style={{ backgroundColor: 'var(--bg-subtle)', border: '1px solid var(--border-card)' }}
            >
              <div>
                <div className="text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }}>
                  Demo Equity (Tap balance to adjust)
                </div>
                <div className="font-display font-extrabold text-[20px] mt-0.5 tabular-nums" style={{ color: 'var(--ink-primary)' }}>
                  {activeBalanceDisplay}
                </div>
              </div>
              <span
                className="min-h-[36px] px-3 rounded-lg text-[12px] font-bold inline-flex items-center gap-1 shrink-0"
                style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand-primary)' }}
              >
                <Pencil size={12} /> Edit Balance
              </span>
            </button>
          ) : (
            <div
              className="rounded-xl p-3.5 flex items-center justify-between gap-3"
              style={{ backgroundColor: 'var(--bg-subtle)', border: '1px solid var(--border-card)' }}
            >
              <div>
                <div className="text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }}>
                  Real Account Equity
                </div>
                <div className="font-display font-extrabold text-[20px] mt-0.5 tabular-nums" style={{ color: 'var(--ink-primary)' }}>
                  {activeBalanceDisplay}
                </div>
                {realTotalUsd <= 0 && (
                  <div className="text-[11px] mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                    Deposit funds to start trading live.
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={openDepositModal}
                className="min-h-[44px] px-3.5 rounded-xl font-display font-bold text-[12.5px] inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-on-primary)' }}
              >
                <PlusCircle size={15} /> Deposit
              </button>
            </div>
          )}
        </section>

        {/* Login & Security Settings */}
        <section
          aria-label="Login and security"
          className="rounded-2xl overflow-hidden"
          style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-card)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="px-4 pt-3.5 pb-2">
            <h2 className="font-display font-bold text-[14.5px] m-0" style={{ color: 'var(--ink-primary)' }}>
              Login &amp; Security
            </h2>
          </div>

          <div className="divide-y" style={{ borderColor: 'var(--border-card)' }}>
            <button
              type="button"
              onClick={() => setLoginModalOpen(true)}
              className="w-full min-h-[54px] px-4 py-3 flex items-center justify-between gap-2 text-left cursor-pointer"
              style={{ borderColor: 'var(--border-card)' }}
            >
              <div className="flex items-center gap-3">
                <KeyRound size={17} style={{ color: 'var(--brand-primary)' }} />
                <div>
                  <div className="text-[13.5px] font-semibold" style={{ color: 'var(--ink-primary)' }}>
                    Login Credentials &amp; Password
                  </div>
                  <div className="text-[11.5px]" style={{ color: 'var(--ink-muted)' }}>
                    Manage password and active sessions
                  </div>
                </div>
              </div>
              <ChevronRight size={16} style={{ color: 'var(--ink-muted)' }} />
            </button>

            <ToggleRow
              icon={<ShieldCheck size={17} style={{ color: 'var(--brand-primary)' }} />}
              title="Two-Factor Authentication (2FA)"
              subtitle="Require authenticator code for withdrawals"
              checked={security.twoFactorEnabled}
              onChange={(val) => updateSecurity({ twoFactorEnabled: val })}
            />

            <ToggleRow
              icon={<Fingerprint size={17} style={{ color: 'var(--brand-primary)' }} />}
              title="Biometric / Passkey Sign-In"
              subtitle="Use Face ID or Touch ID on this device"
              checked={security.biometricEnabled}
              onChange={(val) => updateSecurity({ biometricEnabled: val })}
            />
          </div>
        </section>

        {/* App Settings (Theme, Currency, Alerts, Reset) */}
        <section
          aria-label="App settings"
          className="rounded-2xl p-4 space-y-3.5"
          style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-card)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <h2 className="font-display font-bold text-[14.5px] m-0" style={{ color: 'var(--ink-primary)' }}>
            App Settings
          </h2>

          {/* Theme Switcher (Moved cleanly here from Home header) */}
          <div className="space-y-1.5">
            <div className="text-[12.5px] font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              Appearance
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTheme('light')}
                aria-pressed={theme === 'light'}
                className="min-h-[46px] px-3 rounded-xl flex items-center justify-center gap-2 font-display font-bold text-[13px] cursor-pointer"
                style={{
                  backgroundColor: theme === 'light' ? 'var(--brand-primary)' : 'var(--bg-subtle)',
                  color: theme === 'light' ? 'var(--brand-on-primary)' : 'var(--ink-primary)',
                  border: `1.5px solid ${theme === 'light' ? 'var(--brand-primary)' : 'var(--border-card)'}`,
                }}
              >
                <Sun size={16} /> Light Mode
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                aria-pressed={theme === 'dark'}
                className="min-h-[46px] px-3 rounded-xl flex items-center justify-center gap-2 font-display font-bold text-[13px] cursor-pointer"
                style={{
                  backgroundColor: theme === 'dark' ? 'var(--brand-primary)' : 'var(--bg-subtle)',
                  color: theme === 'dark' ? 'var(--brand-on-primary)' : 'var(--ink-primary)',
                  border: `1.5px solid ${theme === 'dark' ? 'var(--brand-primary)' : 'var(--border-card)'}`,
                }}
              >
                <Moon size={16} /> Dark Mode
              </button>
            </div>
          </div>

          {/* Default Currency */}
          <div
            className="flex items-center justify-between pt-3"
            style={{ borderTop: '1px solid var(--border-card)' }}
          >
            <div>
              <div className="text-[13px] font-semibold" style={{ color: 'var(--ink-primary)' }}>
                Display Currency
              </div>
              <div className="text-[11.5px]" style={{ color: 'var(--ink-muted)' }}>
                Portfolio valuation currency
              </div>
            </div>
            <div className="inline-flex rounded-xl p-0.5" style={{ backgroundColor: 'var(--bg-subtle)', border: '1px solid var(--border-card)' }}>
              {(['USD', 'EUR'] as const).map((curr) => (
                <button
                  key={curr}
                  type="button"
                  onClick={() => setDisplayCurrency(curr)}
                  className="min-h-[34px] px-3 rounded-lg text-[11.5px] font-bold cursor-pointer"
                  style={{
                    backgroundColor: displayCurrency === curr ? 'var(--brand-primary)' : 'transparent',
                    color: displayCurrency === curr ? 'var(--brand-on-primary)' : 'var(--ink-secondary)',
                  }}
                >
                  {curr}
                </button>
              ))}
            </div>
          </div>

          {/* Price & Order Alerts */}
          <div className="pt-2.5" style={{ borderTop: '1px solid var(--border-card)' }}>
            <ToggleRow
              compact
              icon={<Bell size={17} style={{ color: 'var(--brand-primary)' }} />}
              title="Price & Order Notifications"
              subtitle="Instant alerts for fills and high-impact news"
              checked={security.priceAlertsEnabled}
              onChange={(val) => updateSecurity({ priceAlertsEnabled: val, orderAlertsEnabled: val })}
            />
          </div>

          {/* Reset Local Data (IMP-08) */}
          <div className="pt-2.5" style={{ borderTop: '1px solid var(--border-card)' }}>
            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="w-full min-h-[42px] px-3 rounded-xl flex items-center justify-between text-[12.5px] font-semibold cursor-pointer"
              style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-secondary)' }}
            >
              <span className="inline-flex items-center gap-2">
                <RotateCcw size={14} /> Reset Demo &amp; Saved App Data
              </span>
              <ChevronRight size={15} />
            </button>
          </div>
        </section>

        {/* Customer Service & Policies */}
        <section
          aria-label="Support and legal policies"
          className="rounded-2xl overflow-hidden"
          style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-card)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="px-4 pt-3.5 pb-2">
            <h2 className="font-display font-bold text-[14.5px] m-0" style={{ color: 'var(--ink-primary)' }}>
              Customer Service &amp; Legal
            </h2>
          </div>

          <div className="divide-y" style={{ borderColor: 'var(--border-card)' }}>
            <button
              type="button"
              onClick={() => setSupportOpen(true)}
              className="w-full min-h-[54px] px-4 py-3 flex items-center justify-between gap-2 text-left cursor-pointer"
              style={{ borderColor: 'var(--border-card)' }}
            >
              <div className="flex items-center gap-3">
                <Headphones size={17} style={{ color: 'var(--brand-primary)' }} />
                <div>
                  <div className="text-[13.5px] font-semibold" style={{ color: 'var(--ink-primary)' }}>
                    Customer Service &amp; Help Center
                  </div>
                  <div className="text-[11.5px]" style={{ color: 'var(--ink-muted)' }}>
                    24/7 support ticket desk and FAQs
                  </div>
                </div>
              </div>
              <ChevronRight size={16} style={{ color: 'var(--ink-muted)' }} />
            </button>

            <button
              type="button"
              onClick={replayOnboarding}
              className="w-full min-h-[52px] px-4 py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer"
              style={{ borderColor: 'var(--border-card)' }}
            >
              <div className="flex items-center gap-3">
                <Compass size={17} style={{ color: 'var(--brand-primary)' }} />
                <div>
                  <div className="text-[13.5px] font-semibold" style={{ color: 'var(--ink-primary)' }}>
                    App Quick Tour
                  </div>
                  <div className="text-[11.5px]" style={{ color: 'var(--ink-muted)' }}>
                    Replay the 4-step welcome walkthrough
                  </div>
                </div>
              </div>
              <ChevronRight size={16} style={{ color: 'var(--ink-muted)' }} />
            </button>

            {(
              [
                { key: 'terms' as const, label: 'Terms of Service' },
                { key: 'privacy' as const, label: 'Privacy Policy' },
                { key: 'risk' as const, label: 'Risk Disclosure' },
                { key: 'fees' as const, label: 'Fee Schedule' },
              ]
            ).map((doc) => (
              <button
                key={doc.key}
                type="button"
                onClick={() => setPolicyDoc(doc.key)}
                className="w-full min-h-[48px] px-4 py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer"
                style={{ borderColor: 'var(--border-card)' }}
              >
                <div className="flex items-center gap-3">
                  <FileText size={16} style={{ color: 'var(--ink-secondary)' }} />
                  <span className="text-[13px] font-medium" style={{ color: 'var(--ink-primary)' }}>
                    {doc.label}
                  </span>
                </div>
                <ChevronRight size={15} style={{ color: 'var(--ink-muted)' }} />
              </button>
            ))}
          </div>
        </section>

        {/* Sign Out */}
        <button
          type="button"
          onClick={() => setConfirmSignOutOpen(true)}
          className="w-full min-h-[48px] rounded-2xl font-display font-bold text-[13.5px] inline-flex items-center justify-center gap-2 cursor-pointer"
          style={{
            backgroundColor: 'var(--bg-card)',
            color: 'var(--accent-sell)',
            border: '1px solid var(--border-card)',
          }}
        >
          <LogOut size={16} /> Sign Out
        </button>

        <div className="text-center text-[11px] pb-2" style={{ color: 'var(--ink-muted)' }}>
          Trace &amp; Trade Brokerage v2.4 • Encrypted Session
        </div>
      </div>

      {/* Profile Modals */}
      {editProfileOpen && <EditProfileModal onClose={() => setEditProfileOpen(false)} />}
      {demoBalanceOpen && <DemoBalanceModal onClose={() => setDemoBalanceOpen(false)} />}
      {loginModalOpen && <LoginSecurityModal onClose={() => setLoginModalOpen(false)} />}
      {supportOpen && <CustomerServiceModal onClose={() => setSupportOpen(false)} />}
      {policyDoc && <PolicyModal docKey={policyDoc} onClose={() => setPolicyDoc(null)} />}
      {confirmResetOpen && (
        <ConfirmActionModal
          title="Reset App Data?"
          body="This restores your Demo Account balance to $10,000.00, resets your Real Account to $0.00, and clears local session changes."
          confirmLabel="Reset Data"
          destructive
          onConfirm={resetAllData}
          onClose={() => setConfirmResetOpen(false)}
        />
      )}
      {confirmSignOutOpen && (
        <ConfirmActionModal
          title="Sign Out of Trace & Trade?"
          body="You can sign back in anytime using your verified email and passkey."
          confirmLabel="Sign Out"
          destructive
          onConfirm={() => {
            showToast({ tone: 'info', title: 'Signed Out', detail: 'Session locked safely for this device.' });
          }}
          onClose={() => setConfirmSignOutOpen(false)}
        />
      )}
    </div>
  );
};

const ToggleRow: React.FC<{
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  compact?: boolean;
}> = ({ icon, title, subtitle, checked, onChange, compact = false }) => {
  return (
    <div
      className={`flex items-center justify-between gap-3 ${compact ? '' : 'px-4 py-3'}`}
      style={{ borderColor: 'var(--border-card)' }}
    >
      <div className="flex items-start gap-3 min-w-0">
        <span className="shrink-0 mt-0.5">{icon}</span>
        <div className="min-w-0">
          <div className="text-[13px] font-semibold" style={{ color: 'var(--ink-primary)' }}>
            {title}
          </div>
          <div className="text-[11.5px]" style={{ color: 'var(--ink-muted)' }}>
            {subtitle}
          </div>
        </div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={() => onChange(!checked)}
        className="w-12 h-7 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer flex items-center"
        style={{
          backgroundColor: checked ? 'var(--brand-primary)' : 'var(--border-strong)',
          justifyContent: checked ? 'flex-end' : 'flex-start',
        }}
      >
        <span className="w-6 h-6 rounded-full bg-white shadow-sm block" />
      </button>
    </div>
  );
};
