import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { INITIAL_MARKETS, formatInstrumentPrice, formatUsd, stepMarketTick } from '../data/markets';
import {
  DEMO_INITIAL_ACTIVITY,
  DEMO_INITIAL_BALANCES,
  DEMO_INITIAL_POSITIONS,
  REAL_INITIAL_BALANCES,
} from '../data/p2p';
import type {
  AccountLedgerState,
  AccountMode,
  ActivityItem,
  DisplayCurrency,
  FeatureTipId,
  MarketInstrument,
  NavTab,
  NewsArticle,
  P2POffer,
  Position,
  SecuritySettings,
  ThemeMode,
  ToastNotice,
  UserProfile,
  WalletAssetSymbol,
  WalletBalances,
} from '../types';

const STORAGE_KEY = 'trace_and_trade_state_v2';

interface PlaceOrderInput {
  symbol: string;
  side: 'buy' | 'sell';
  orderType: 'market' | 'limit';
  units: number;
  limitPrice?: number;
  takeProfit?: number;
  stopLoss?: number;
}

interface PayTransferInput {
  asset: WalletAssetSymbol;
  recipient: string;
  railLabel: string;
  amount: number;
  fee: number;
}

interface ConvertInput {
  fromAsset: WalletAssetSymbol;
  toAsset: WalletAssetSymbol;
  fromAmount: number;
  toAmount: number;
  rate: number;
}

interface DepositInput {
  amountUsd: number;
  methodLabel: string;
  feeUsd: number;
}

interface PersistedState {
  theme: ThemeMode;
  accountMode: AccountMode;
  displayCurrency: DisplayCurrency;
  hideBalances: boolean;
  hasCompletedOnboarding: boolean;
  starredSymbols: string[];
  profile: UserProfile;
  security: SecuritySettings;
  accounts: Record<AccountMode, AccountLedgerState>;
}

const DEFAULT_PROFILE: UserProfile = {
  name: 'Jordan Lim',
  email: 'jordan.lim@traceandtrade.app',
  accountId: 'TT-482190',
  verified: true,
  avatarId: 'forest',
};

const DEFAULT_SECURITY: SecuritySettings = {
  twoFactorEnabled: true,
  biometricEnabled: true,
  priceAlertsEnabled: true,
  orderAlertsEnabled: true,
};

const DEFAULT_STARRED = ['BTC/USD', 'NVDA', 'XAU/USD'];

function createInitialAccounts(): Record<AccountMode, AccountLedgerState> {
  return {
    demo: {
      balances: { ...DEMO_INITIAL_BALANCES },
      positions: [...DEMO_INITIAL_POSITIONS],
      activity: [...DEMO_INITIAL_ACTIVITY],
      escrowLockedUsd: 0,
    },
    real: {
      balances: { ...REAL_INITIAL_BALANCES },
      positions: [],
      activity: [],
      escrowLockedUsd: 0,
    },
  };
}

function loadPersisted(): Partial<PersistedState> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<PersistedState>;
  } catch {
    return {};
  }
}

function nowStamp(): string {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `Today, ${hh}:${mm}`;
}

function makeRefId(): string {
  return `TT-${Math.floor(100000 + Math.random() * 900000)}`;
}

interface AppContextValue {
  markets: MarketInstrument[];
  getMarket: (symbol: string) => MarketInstrument;
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  accountMode: AccountMode;
  setAccountMode: (mode: AccountMode) => void;
  displayCurrency: DisplayCurrency;
  setDisplayCurrency: (curr: DisplayCurrency) => void;
  hideBalances: boolean;
  toggleHideBalances: () => void;
  hasCompletedOnboarding: boolean;
  completeOnboarding: () => void;
  replayOnboarding: () => void;
  starredSymbols: string[];
  toggleStarred: (symbol: string) => void;
  profile: UserProfile;
  updateProfile: (patch: Partial<UserProfile>) => void;
  security: SecuritySettings;
  updateSecurity: (patch: Partial<SecuritySettings>) => void;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  showNewsHub: boolean;
  setShowNewsHub: (show: boolean) => void;
  selectedSymbol: string;
  selectPairAndTrade: (symbol: string) => void;
  setSelectedSymbol: (symbol: string) => void;
  depositModalOpen: boolean;
  openDepositModal: () => void;
  closeDepositModal: () => void;
  balances: WalletBalances;
  positions: Position[];
  activity: ActivityItem[];
  escrowLockedUsd: number;
  lockedMarginUsd: number;
  totalFloatingPnl: number;
  getAssetUsdRate: (asset: WalletAssetSymbol) => number;
  totalPortfolioUsd: number;
  availablePortfolioUsd: number;
  demoTotalUsd: number;
  realTotalUsd: number;
  updateDemoUsdBalance: (nextUsd: number) => void;
  executeDeposit: (input: DepositInput) => { ok: boolean; error?: string; refId?: string };
  placeOrder: (input: PlaceOrderInput) => { ok: boolean; error?: string };
  closePosition: (positionId: string) => void;
  fillPendingOrder: (positionId: string) => void;
  executePay: (input: PayTransferInput) => { ok: boolean; error?: string; refId?: string };
  executeConvert: (input: ConvertInput) => { ok: boolean; error?: string };
  lockP2PEscrow: (usdAmount: number) => void;
  releaseP2PEscrow: (offer: P2POffer, usdAmount: number, paymentMethod: string) => void;
  cancelP2PEscrow: (usdAmount: number) => void;
  resetAllData: () => void;
  activeTip: FeatureTipId | null;
  openTip: (tip: FeatureTipId) => void;
  closeTip: () => void;
  activeNewsArticle: NewsArticle | null;
  openNewsArticle: (article: NewsArticle) => void;
  closeNewsArticle: () => void;
  toast: ToastNotice | null;
  showToast: (notice: Omit<ToastNotice, 'id'>) => void;
  dismissToast: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const saved = useMemo(() => loadPersisted(), []);

  const [markets, setMarkets] = useState<MarketInstrument[]>(INITIAL_MARKETS);
  const [theme, setTheme] = useState<ThemeMode>(saved.theme ?? 'light');
  const [accountMode, setAccountModeState] = useState<AccountMode>(saved.accountMode ?? 'demo');
  const [displayCurrency, setDisplayCurrency] = useState<DisplayCurrency>(saved.displayCurrency ?? 'USD');
  const [hideBalances, setHideBalances] = useState<boolean>(saved.hideBalances ?? false);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState<boolean>(
    saved.hasCompletedOnboarding ?? false,
  );
  const [starredSymbols, setStarredSymbols] = useState<string[]>(
    Array.isArray(saved.starredSymbols) ? saved.starredSymbols : DEFAULT_STARRED,
  );
  const [profile, setProfile] = useState<UserProfile>({
    ...DEFAULT_PROFILE,
    ...(saved.profile ?? {}),
  });
  const [security, setSecurity] = useState<SecuritySettings>({
    ...DEFAULT_SECURITY,
    ...(saved.security ?? {}),
  });
  const [accounts, setAccounts] = useState<Record<AccountMode, AccountLedgerState>>(
    saved.accounts?.demo && saved.accounts?.real ? saved.accounts : createInitialAccounts(),
  );

  const [activeTab, setActiveTabState] = useState<NavTab>('home');
  const [showNewsHub, setShowNewsHub] = useState<boolean>(false);
  const [selectedSymbol, setSelectedSymbol] = useState<string>('BTC/USD');
  const [depositModalOpen, setDepositModalOpen] = useState<boolean>(false);

  const [activeTip, setActiveTip] = useState<FeatureTipId | null>(null);
  const [activeNewsArticle, setActiveNewsArticle] = useState<NewsArticle | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Persist user state across reloads
  useEffect(() => {
    try {
      const payload: PersistedState = {
        theme,
        accountMode,
        displayCurrency,
        hideBalances,
        hasCompletedOnboarding,
        starredSymbols,
        profile,
        security,
        accounts,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors in private previews
    }
  }, [theme, accountMode, displayCurrency, hideBalances, hasCompletedOnboarding, starredSymbols, profile, security, accounts]);

  // Continuous simulated live market feed (1.8s interval)
  useEffect(() => {
    const timer = window.setInterval(() => {
      setMarkets((prev) => prev.map((m) => stepMarketTick(m)));
    }, 1800);
    return () => window.clearInterval(timer);
  }, []);

  const showToast = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    setToast({ ...notice, id: `${Date.now()}-${Math.random()}` });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(id);
  }, [toast]);

  const getMarket = useCallback(
    (symbol: string): MarketInstrument => {
      return markets.find((m) => m.symbol === symbol) ?? markets[0];
    },
    [markets],
  );

  const getAssetUsdRate = useCallback(
    (asset: WalletAssetSymbol): number => {
      if (asset === 'USD' || asset === 'USDT') return 1;
      if (asset === 'EUR') return getMarket('EUR/USD').price;
      if (asset === 'BTC') return getMarket('BTC/USD').price;
      if (asset === 'ETH') return getMarket('ETH/USD').price;
      if (asset === 'SOL') return getMarket('SOL/USD').price;
      return 1;
    },
    [getMarket],
  );

  const computeAccountMetrics = useCallback(
    (acct: AccountLedgerState) => {
      const avail =
        acct.balances.USD +
        acct.balances.USDT +
        acct.balances.EUR * getAssetUsdRate('EUR') +
        acct.balances.BTC * getAssetUsdRate('BTC') +
        acct.balances.ETH * getAssetUsdRate('ETH') +
        acct.balances.SOL * getAssetUsdRate('SOL');

      const margin = acct.positions.reduce((s, p) => s + p.marginLocked, 0);
      const pnl = acct.positions.reduce((s, pos) => {
        if (pos.status !== 'open') return s;
        const mark = getMarket(pos.symbol).price;
        const delta = pos.side === 'buy' ? mark - pos.entryPrice : pos.entryPrice - mark;
        return s + delta * pos.units;
      }, 0);

      return {
        availableUsd: avail,
        lockedMarginUsd: margin,
        floatingPnl: pnl,
        totalUsd: avail + margin + acct.escrowLockedUsd + pnl,
      };
    },
    [getAssetUsdRate, getMarket],
  );

  const currentAccount = accounts[accountMode];
  const currentMetrics = useMemo(
    () => computeAccountMetrics(currentAccount),
    [computeAccountMetrics, currentAccount],
  );
  const demoMetrics = useMemo(() => computeAccountMetrics(accounts.demo), [computeAccountMetrics, accounts.demo]);
  const realMetrics = useMemo(() => computeAccountMetrics(accounts.real), [computeAccountMetrics, accounts.real]);

  const updateCurrentAccount = useCallback(
    (updater: (prev: AccountLedgerState) => AccountLedgerState) => {
      setAccounts((prev) => ({
        ...prev,
        [accountMode]: updater(prev[accountMode]),
      }));
    },
    [accountMode],
  );

  const setAccountMode = useCallback(
    (mode: AccountMode) => {
      if (mode === accountMode) return;
      setAccountModeState(mode);
      showToast({
        tone: 'info',
        title: mode === 'demo' ? 'Switched to Demo Account' : 'Switched to Real Account',
        detail:
          mode === 'demo'
            ? 'Virtual practice funds active. Tap your balance in Profile to adjust.'
            : 'Live account active. Deposit funds anytime to begin trading.',
      });
    },
    [accountMode, showToast],
  );

  const setActiveTab = useCallback((tab: NavTab) => {
    setActiveTabState(tab);
    if (tab !== 'home') setShowNewsHub(false);
  }, []);

  const selectPairAndTrade = useCallback((symbol: string) => {
    setSelectedSymbol(symbol);
    setShowNewsHub(false);
    setActiveNewsArticle(null);
    setActiveTabState('trade');
  }, []);

  const toggleStarred = useCallback((symbol: string) => {
    setStarredSymbols((prev) =>
      prev.includes(symbol) ? prev.filter((s) => s !== symbol) : [...prev, symbol],
    );
  }, []);

  const updateProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      setProfile((prev) => ({ ...prev, ...patch }));
      showToast({ tone: 'success', title: 'Profile Updated', detail: 'Your account details were saved.' });
    },
    [showToast],
  );

  const updateSecurity = useCallback((patch: Partial<SecuritySettings>) => {
    setSecurity((prev) => ({ ...prev, ...patch }));
  }, []);

  const updateDemoUsdBalance = useCallback(
    (nextUsd: number) => {
      if (!Number.isFinite(nextUsd) || nextUsd < 0) return;
      const clean = Number(nextUsd.toFixed(2));
      setAccounts((prev) => ({
        ...prev,
        demo: {
          ...prev.demo,
          balances: { ...prev.demo.balances, USD: clean },
          activity: [
            {
              id: `act-demo-adj-${Date.now()}`,
              refId: makeRefId(),
              type: 'deposit',
              title: 'Demo USD Balance Adjusted',
              subtitle: `Virtual balance updated to ${formatUsd(clean)}`,
              amountLabel: formatUsd(clean),
              positive: true,
              status: 'Completed',
              timestamp: nowStamp(),
              accountMode: 'demo',
              feeLabel: '$0.00',
            },
            ...prev.demo.activity,
          ],
        },
      }));
      showToast({
        tone: 'success',
        title: 'Demo Balance Updated',
        detail: `Available Demo USD set to ${formatUsd(clean)}.`,
      });
    },
    [showToast],
  );

  const executeDeposit = useCallback(
    (input: DepositInput): { ok: boolean; error?: string; refId?: string } => {
      if (!Number.isFinite(input.amountUsd) || input.amountUsd <= 0) {
        return { ok: false, error: 'Enter a deposit amount greater than $0.00.' };
      }
      if (input.amountUsd > 250000) {
        return { ok: false, error: 'Single deposit limit is $250,000.00.' };
      }

      const netCredit = Number(Math.max(0, input.amountUsd - input.feeUsd).toFixed(2));
      const refId = makeRefId();

      setAccounts((prev) => ({
        ...prev,
        real: {
          ...prev.real,
          balances: {
            ...prev.real.balances,
            USD: Number((prev.real.balances.USD + netCredit).toFixed(2)),
          },
          activity: [
            {
              id: `act-dep-${Date.now()}`,
              refId,
              type: 'deposit',
              title: 'Deposited USD',
              subtitle: `${input.methodLabel} • Credited to Real Account`,
              amountLabel: `+${formatUsd(netCredit)}`,
              positive: true,
              status: 'Completed',
              timestamp: nowStamp(),
              accountMode: 'real',
              feeLabel: formatUsd(input.feeUsd),
            },
            ...prev.real.activity,
          ],
        },
      }));

      showToast({
        tone: 'success',
        title: 'Deposit Credited',
        detail: `${formatUsd(netCredit)} added to your Real Account via ${input.methodLabel}.`,
      });
      return { ok: true, refId };
    },
    [showToast],
  );

  const placeOrder = useCallback(
    (input: PlaceOrderInput): { ok: boolean; error?: string } => {
      const market = getMarket(input.symbol);
      const execPrice = input.orderType === 'limit' && input.limitPrice ? input.limitPrice : market.price;

      if (!Number.isFinite(input.units) || input.units <= 0) {
        return { ok: false, error: 'Enter a valid position size greater than 0.' };
      }
      if (input.orderType === 'limit' && (!input.limitPrice || input.limitPrice <= 0)) {
        return { ok: false, error: 'Enter a valid limit price greater than 0.' };
      }

      if (input.takeProfit !== undefined) {
        if (input.side === 'buy' && input.takeProfit <= execPrice) {
          return { ok: false, error: 'Take Profit for a Buy order must be above entry price.' };
        }
        if (input.side === 'sell' && input.takeProfit >= execPrice) {
          return { ok: false, error: 'Take Profit for a Sell order must be below entry price.' };
        }
      }
      if (input.stopLoss !== undefined) {
        if (input.side === 'buy' && input.stopLoss >= execPrice) {
          return { ok: false, error: 'Stop Loss for a Buy order must be below entry price.' };
        }
        if (input.side === 'sell' && input.stopLoss <= execPrice) {
          return { ok: false, error: 'Stop Loss for a Sell order must be above entry price.' };
        }
      }

      const notional = input.units * execPrice;
      const fee = Number((notional * 0.0008).toFixed(2));
      const totalRequired = notional + fee;
      const availUsd = currentAccount.balances.USD;

      if (availUsd <= 0 && accountMode === 'real') {
        return {
          ok: false,
          error: 'Your Real Account balance is $0.00. Deposit funds to start trading.',
        };
      }

      if (totalRequired > availUsd) {
        return {
          ok: false,
          error: `Insufficient USD balance (${formatUsd(availUsd)} available). Lower your size or add funds.`,
        };
      }

      const newPos: Position = {
        id: `pos-${Date.now()}`,
        symbol: input.symbol,
        side: input.side,
        orderType: input.orderType,
        units: input.units,
        entryPrice: execPrice,
        marginLocked: notional,
        feePaid: fee,
        takeProfit: input.takeProfit,
        stopLoss: input.stopLoss,
        openedAt: nowStamp(),
        status: input.orderType === 'market' ? 'open' : 'pending',
      };

      const verb = input.side === 'buy' ? 'Bought' : 'Sold Short';
      const newAct: ActivityItem = {
        id: `act-${Date.now()}`,
        refId: makeRefId(),
        type: 'trade',
        title: `${verb} ${input.symbol}`,
        subtitle: `${input.orderType === 'market' ? 'Market' : 'Limit'} • ${input.units} units @ ${formatInstrumentPrice(execPrice, market)}`,
        amountLabel: `-${formatUsd(totalRequired)}`,
        positive: false,
        status: input.orderType === 'market' ? 'Open' : 'Pending',
        timestamp: nowStamp(),
        accountMode,
        feeLabel: formatUsd(fee),
      };

      updateCurrentAccount((prev) => ({
        ...prev,
        balances: {
          ...prev.balances,
          USD: Number((prev.balances.USD - totalRequired).toFixed(2)),
        },
        positions: [newPos, ...prev.positions],
        activity: [newAct, ...prev.activity],
      }));

      showToast({
        tone: 'success',
        title:
          input.orderType === 'market'
            ? `Order Executed: ${input.side.toUpperCase()} ${input.symbol}`
            : `Limit Order Placed: ${input.symbol}`,
        detail: `${input.units} units @ ${formatInstrumentPrice(execPrice, market)} (Fee ${formatUsd(fee)})`,
      });
      return { ok: true };
    },
    [accountMode, currentAccount.balances.USD, getMarket, showToast, updateCurrentAccount],
  );

  const fillPendingOrder = useCallback(
    (positionId: string) => {
      updateCurrentAccount((prev) => ({
        ...prev,
        positions: prev.positions.map((p) => (p.id === positionId ? { ...p, status: 'open' } : p)),
      }));
      showToast({
        tone: 'info',
        title: 'Limit Order Filled',
        detail: 'Position is now active with live P&L tracking.',
      });
    },
    [showToast, updateCurrentAccount],
  );

  const closePosition = useCallback(
    (positionId: string) => {
      const target = currentAccount.positions.find((p) => p.id === positionId);
      if (!target) return;
      const market = getMarket(target.symbol);
      const pnl =
        target.status === 'open'
          ? (target.side === 'buy' ? market.price - target.entryPrice : target.entryPrice - market.price) *
            target.units
          : 0;
      const returnedUsd = Math.max(0, target.marginLocked + pnl);
      const pnlPrefix = pnl >= 0 ? '+' : '';

      const newAct: ActivityItem = {
        id: `act-close-${Date.now()}`,
        refId: makeRefId(),
        type: 'close',
        title: target.status === 'pending' ? `Cancelled ${target.symbol}` : `Closed ${target.symbol}`,
        subtitle:
          target.status === 'pending'
            ? 'Pending limit order cancelled • Margin refunded'
            : `${target.units} units @ ${formatInstrumentPrice(market.price, market)} • P&L ${pnlPrefix}${formatUsd(pnl)}`,
        amountLabel: `+${formatUsd(returnedUsd)}`,
        positive: true,
        status: 'Completed',
        timestamp: nowStamp(),
        accountMode,
        feeLabel: '$0.00',
      };

      updateCurrentAccount((prev) => ({
        ...prev,
        positions: prev.positions.filter((p) => p.id !== positionId),
        balances: {
          ...prev.balances,
          USD: Number((prev.balances.USD + returnedUsd).toFixed(2)),
        },
        activity: [newAct, ...prev.activity],
      }));

      showToast({
        tone: 'success',
        title: target.status === 'pending' ? 'Order Cancelled' : `Closed ${target.symbol}`,
        detail:
          target.status === 'pending'
            ? `${formatUsd(returnedUsd)} returned to available USD.`
            : `Realized P&L: ${pnlPrefix}${formatUsd(pnl)} settled to USD.`,
      });
    },
    [accountMode, currentAccount.positions, getMarket, showToast, updateCurrentAccount],
  );

  const executePay = useCallback(
    (input: PayTransferInput): { ok: boolean; error?: string; refId?: string } => {
      if (!input.recipient.trim() || input.recipient.trim().length < 4) {
        return { ok: false, error: 'Enter a valid recipient handle, email, or wallet address (min 4 characters).' };
      }
      if (!Number.isFinite(input.amount) || input.amount <= 0) {
        return { ok: false, error: 'Enter a transfer amount greater than 0.' };
      }
      const totalDebit = input.amount + input.fee;
      const currentBal = currentAccount.balances[input.asset];
      if (totalDebit > currentBal) {
        return {
          ok: false,
          error: `Insufficient ${input.asset} balance (${currentBal.toFixed(input.asset === 'BTC' ? 5 : 2)} ${input.asset} available).`,
        };
      }

      const refId = makeRefId();
      const decimals = input.asset === 'BTC' || input.asset === 'ETH' ? 4 : 2;
      const newAct: ActivityItem = {
        id: `act-pay-${Date.now()}`,
        refId,
        type: 'pay',
        title: `Sent ${input.asset}`,
        subtitle: `To ${input.recipient.trim()} • ${input.railLabel}`,
        amountLabel: `-${totalDebit.toFixed(decimals)} ${input.asset}`,
        positive: false,
        status: 'Completed',
        timestamp: nowStamp(),
        accountMode,
        feeLabel: `${input.fee.toFixed(decimals)} ${input.asset}`,
      };

      updateCurrentAccount((prev) => ({
        ...prev,
        balances: {
          ...prev.balances,
          [input.asset]: Number((prev.balances[input.asset] - totalDebit).toFixed(6)),
        },
        activity: [newAct, ...prev.activity],
      }));

      showToast({
        tone: 'success',
        title: `Payment Sent (${input.asset})`,
        detail: `${input.amount.toFixed(decimals)} ${input.asset} sent via ${input.railLabel}.`,
      });
      return { ok: true, refId };
    },
    [accountMode, currentAccount.balances, showToast, updateCurrentAccount],
  );

  const executeConvert = useCallback(
    (input: ConvertInput): { ok: boolean; error?: string } => {
      if (input.fromAsset === input.toAsset) {
        return { ok: false, error: 'Choose two different assets to convert.' };
      }
      if (!Number.isFinite(input.fromAmount) || input.fromAmount <= 0) {
        return { ok: false, error: 'Enter an amount greater than 0 to convert.' };
      }
      if (input.fromAmount > currentAccount.balances[input.fromAsset]) {
        return {
          ok: false,
          error: `Insufficient ${input.fromAsset} balance (${currentAccount.balances[input.fromAsset].toFixed(4)} ${input.fromAsset} available).`,
        };
      }

      const toDec = input.toAsset === 'BTC' || input.toAsset === 'ETH' ? 5 : 2;
      const newAct: ActivityItem = {
        id: `act-conv-${Date.now()}`,
        refId: makeRefId(),
        type: 'convert',
        title: `Converted ${input.fromAsset} to ${input.toAsset}`,
        subtitle: `Rate Lock • 1 ${input.fromAsset} = ${input.rate.toFixed(4)} ${input.toAsset}`,
        amountLabel: `+${input.toAmount.toFixed(toDec)} ${input.toAsset}`,
        positive: true,
        status: 'Completed',
        timestamp: nowStamp(),
        accountMode,
        feeLabel: '$0.00',
      };

      updateCurrentAccount((prev) => ({
        ...prev,
        balances: {
          ...prev.balances,
          [input.fromAsset]: Number((prev.balances[input.fromAsset] - input.fromAmount).toFixed(6)),
          [input.toAsset]: Number((prev.balances[input.toAsset] + input.toAmount).toFixed(6)),
        },
        activity: [newAct, ...prev.activity],
      }));

      showToast({
        tone: 'success',
        title: `Converted ${input.fromAsset} to ${input.toAsset}`,
        detail: `Received ${input.toAmount.toFixed(toDec)} ${input.toAsset} instantly.`,
      });
      return { ok: true };
    },
    [accountMode, currentAccount.balances, showToast, updateCurrentAccount],
  );

  const lockP2PEscrow = useCallback(
    (usdAmount: number) => {
      updateCurrentAccount((prev) => ({
        ...prev,
        escrowLockedUsd: Number((prev.escrowLockedUsd + usdAmount).toFixed(2)),
      }));
    },
    [updateCurrentAccount],
  );

  const cancelP2PEscrow = useCallback(
    (usdAmount: number) => {
      updateCurrentAccount((prev) => ({
        ...prev,
        escrowLockedUsd: Math.max(0, Number((prev.escrowLockedUsd - usdAmount).toFixed(2))),
      }));
    },
    [updateCurrentAccount],
  );

  const releaseP2PEscrow = useCallback(
    (offer: P2POffer, usdAmount: number, paymentMethod: string) => {
      const assetUnits = usdAmount / offer.priceUsd;
      const dec = offer.asset === 'BTC' ? 5 : 2;
      const newAct: ActivityItem = {
        id: `act-p2p-${Date.now()}`,
        refId: makeRefId(),
        type: 'p2p',
        title: `P2P ${offer.side === 'buy' ? 'Buy' : 'Sell'} ${offer.asset}`,
        subtitle: `${offer.merchant} • ${paymentMethod}`,
        amountLabel:
          offer.side === 'buy'
            ? `+${assetUnits.toFixed(dec)} ${offer.asset}`
            : `+${formatUsd(usdAmount)}`,
        positive: true,
        status: 'Escrow Released',
        timestamp: nowStamp(),
        accountMode,
        feeLabel: '$0.00',
      };

      updateCurrentAccount((prev) => {
        const nextBalances =
          offer.side === 'buy'
            ? {
                ...prev.balances,
                USD: Math.max(0, Number((prev.balances.USD - usdAmount).toFixed(2))),
                [offer.asset]: Number((prev.balances[offer.asset] + assetUnits).toFixed(6)),
              }
            : {
                ...prev.balances,
                [offer.asset]: Math.max(0, Number((prev.balances[offer.asset] - assetUnits).toFixed(6))),
                USD: Number((prev.balances.USD + usdAmount).toFixed(2)),
              };

        return {
          ...prev,
          escrowLockedUsd: Math.max(0, Number((prev.escrowLockedUsd - usdAmount).toFixed(2))),
          balances: nextBalances,
          activity: [newAct, ...prev.activity],
        };
      });

      showToast({
        tone: 'success',
        title: 'P2P Escrow Released',
        detail:
          offer.side === 'buy'
            ? `${assetUnits.toFixed(dec)} ${offer.asset} credited from ${offer.merchant}.`
            : `${formatUsd(usdAmount)} credited to your USD balance.`,
      });
    },
    [accountMode, showToast, updateCurrentAccount],
  );

  const resetAllData = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage clear errors
    }
    setTheme('light');
    setAccountModeState('demo');
    setDisplayCurrency('USD');
    setHideBalances(false);
    setHasCompletedOnboarding(false);
    setStarredSymbols(DEFAULT_STARRED);
    setProfile(DEFAULT_PROFILE);
    setSecurity(DEFAULT_SECURITY);
    setAccounts(createInitialAccounts());
    showToast({
      tone: 'info',
      title: 'App Data Reset',
      detail: 'Demo and Real accounts restored to initial defaults.',
    });
  }, [showToast]);

  const value: AppContextValue = {
    markets,
    getMarket,
    theme,
    setTheme,
    accountMode,
    setAccountMode,
    displayCurrency,
    setDisplayCurrency,
    hideBalances,
    toggleHideBalances: () => setHideBalances((v) => !v),
    hasCompletedOnboarding,
    completeOnboarding: () => setHasCompletedOnboarding(true),
    replayOnboarding: () => {
      setActiveTabState('home');
      setShowNewsHub(false);
      setHasCompletedOnboarding(false);
    },
    starredSymbols,
    toggleStarred,
    profile,
    updateProfile,
    security,
    updateSecurity,
    activeTab,
    setActiveTab,
    showNewsHub,
    setShowNewsHub,
    selectedSymbol,
    selectPairAndTrade,
    setSelectedSymbol,
    depositModalOpen,
    openDepositModal: () => setDepositModalOpen(true),
    closeDepositModal: () => setDepositModalOpen(false),
    balances: currentAccount.balances,
    positions: currentAccount.positions,
    activity: currentAccount.activity,
    escrowLockedUsd: currentAccount.escrowLockedUsd,
    lockedMarginUsd: currentMetrics.lockedMarginUsd,
    totalFloatingPnl: currentMetrics.floatingPnl,
    getAssetUsdRate,
    totalPortfolioUsd: currentMetrics.totalUsd,
    availablePortfolioUsd: currentMetrics.availableUsd,
    demoTotalUsd: demoMetrics.totalUsd,
    realTotalUsd: realMetrics.totalUsd,
    updateDemoUsdBalance,
    executeDeposit,
    placeOrder,
    closePosition,
    fillPendingOrder,
    executePay,
    executeConvert,
    lockP2PEscrow,
    releaseP2PEscrow,
    cancelP2PEscrow,
    resetAllData,
    activeTip,
    openTip: (tip) => setActiveTip(tip),
    closeTip: () => setActiveTip(null),
    activeNewsArticle,
    openNewsArticle: (article) => setActiveNewsArticle(article),
    closeNewsArticle: () => setActiveNewsArticle(null),
    toast,
    showToast,
    dismissToast: () => setToast(null),
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
