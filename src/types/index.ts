export type AssetClass = 'Crypto' | 'Stocks' | 'Forex' | 'Indices' | 'Commodities';

export type Timeframe = '15m' | '1H' | '4H' | '1D' | '1W';

export type NavTab = 'home' | 'trade' | 'wallet' | 'profile';

export type ThemeMode = 'light' | 'dark';

export type AccountMode = 'demo' | 'real';

export type DisplayCurrency = 'USD' | 'EUR';

export interface UserProfile {
  name: string;
  email: string;
  accountId: string;
  verified: boolean;
  avatarId: string;
}

export interface SecuritySettings {
  twoFactorEnabled: boolean;
  biometricEnabled: boolean;
  priceAlertsEnabled: boolean;
  orderAlertsEnabled: boolean;
}

export interface Candle {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface MarketInstrument {
  symbol: string;
  name: string;
  assetClass: AssetClass;
  price: number;
  basePrice: number;
  change24h: number;
  decimals: number;
  prefix: string;
  spreadBps: number;
  volatility: number;
  sparkline: number[];
  tickDirection: 'up' | 'down' | 'flat';
  volume24h: string;
  high24h: number;
  low24h: number;
}

export interface Position {
  id: string;
  symbol: string;
  side: 'buy' | 'sell';
  orderType: 'market' | 'limit';
  units: number;
  entryPrice: number;
  marginLocked: number;
  feePaid: number;
  takeProfit?: number;
  stopLoss?: number;
  openedAt: string;
  status: 'open' | 'pending';
}

export type WalletAssetSymbol = 'USD' | 'EUR' | 'USDT' | 'BTC' | 'ETH' | 'SOL';

export interface WalletBalances {
  USD: number;
  EUR: number;
  USDT: number;
  BTC: number;
  ETH: number;
  SOL: number;
}

export type ActivityType = 'trade' | 'close' | 'deposit' | 'pay' | 'receive' | 'p2p' | 'convert';

export interface ActivityItem {
  id: string;
  refId: string;
  type: ActivityType;
  title: string;
  subtitle: string;
  amountLabel: string;
  positive: boolean;
  status: 'Completed' | 'Escrow Released' | 'Pending' | 'Open';
  timestamp: string;
  accountMode: AccountMode;
  feeLabel?: string;
}

export interface AccountLedgerState {
  balances: WalletBalances;
  positions: Position[];
  activity: ActivityItem[];
  escrowLockedUsd: number;
}

export type NewsCategory = 'Crypto' | 'Macro & Forex' | 'Tech & Indices' | 'Commodities';

export type ImpactLevel = 'High' | 'Medium' | 'Low';

export interface NewsArticle {
  id: string;
  headline: string;
  summary: string;
  impactRationale: string;
  source: string;
  timestamp: string;
  category: NewsCategory;
  impact: ImpactLevel;
  sentiment: 'Bullish' | 'Bearish' | 'Mixed';
  impactedPairs: string[];
  imageUrl: string;
}

export type P2PPaymentMethod = 'Bank Transfer' | 'Mobile Wallet' | 'Card';

export interface P2POffer {
  id: string;
  side: 'buy' | 'sell';
  asset: 'USDT' | 'BTC' | 'USD';
  merchant: string;
  verified: boolean;
  rating: number;
  tradesCount: number;
  completionRate: number;
  priceUsd: number;
  minUsd: number;
  maxUsd: number;
  paymentMethods: P2PPaymentMethod[];
  avgReleaseMin: number;
}

export type FeatureTipId =
  | 'news-impact'
  | 'pair-spread'
  | 'order-ticket'
  | 'wallet-balances'
  | 'pay-rail'
  | 'p2p-escrow'
  | 'convert-rate';

export interface FeatureTip {
  id: FeatureTipId;
  title: string;
  description: string;
}

export interface ToastNotice {
  id: string;
  tone: 'success' | 'info' | 'error';
  title: string;
  detail?: string;
}
