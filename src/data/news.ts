import type { NewsArticle } from '../types';

export const MARKET_NEWS: NewsArticle[] = [
  {
    id: 'news-1',
    headline: 'Fed Minutes Signal Patient Rate Path as Core Inflation Stabilizes',
    summary:
      'Central bank officials emphasized data-dependent pacing into Q1 2027, prompting active repositioning across US equities, gold, and major dollar pairs.',
    impactRationale:
      'Higher-for-longer real yields pressure non-yielding Gold (XAU/USD) and rate-sensitive growth names in NAS100, while supporting dollar liquidity against EUR/USD.',
    source: 'MacroWire',
    timestamp: '12m ago',
    category: 'Macro & Forex',
    impact: 'High',
    sentiment: 'Mixed',
    impactedPairs: ['EUR/USD', 'XAU/USD', 'NAS100'],
    imageUrl: '/news/fed-macro.jpg',
  },
  {
    id: 'news-2',
    headline: 'Spot Bitcoin Outflows Cool While Solana Network Fees Hit Monthly High',
    summary:
      'Institutional BTC desks logged lighter redemptions near $61.8k support, while decentralized exchange throughput pushed SOL and ETH activity higher.',
    impactRationale:
      'Stabilizing BTC spot flows curb downside volatility in BTC/USD, while rising on-chain fee demand provides near-term support for SOL/USD and ETH/USD.',
    source: 'ChainPulse',
    timestamp: '28m ago',
    category: 'Crypto',
    impact: 'High',
    sentiment: 'Bullish',
    impactedPairs: ['BTC/USD', 'SOL/USD', 'ETH/USD'],
    imageUrl: '/news/crypto-btc-sol.jpg',
  },
  {
    id: 'news-3',
    headline: 'AI Data-Center Capex Guidance Sparks Rotation Across Mega-Cap Tech',
    summary:
      'Cloud hyperscalers reaffirmed 2027 server budgets, though margin commentary weighed modestly on semiconductor multiples during afternoon trading.',
    impactRationale:
      'Valuation sensitivity affects NVDA and NAS100 intraday, while enterprise software cash flows cushion pullbacks in AAPL and MSFT.',
    source: 'EquityDesk',
    timestamp: '49m ago',
    category: 'Tech & Indices',
    impact: 'High',
    sentiment: 'Bearish',
    impactedPairs: ['NVDA', 'MSFT', 'NAS100', 'SPX500'],
    imageUrl: '/news/ai-tech-chips.jpg',
  },
  {
    id: 'news-4',
    headline: 'WTI Crude Rises Above $81 After Weekly Inventory Draw Exceeds Forecast',
    summary:
      'US refinery runs climbed 1.8% week-over-week alongside tighter Cushing hub storage, lifting front-month crude futures.',
    impactRationale:
      'Unexpected crude draws tighten near-term supply balances for WTI/USD and keep inflation hedges active across XAU/USD.',
    source: 'EnergyBrief',
    timestamp: '1h ago',
    category: 'Commodities',
    impact: 'Medium',
    sentiment: 'Bullish',
    impactedPairs: ['WTI/USD', 'XAU/USD'],
    imageUrl: '/news/crude-oil-energy.jpg',
  },
  {
    id: 'news-5',
    headline: 'Bank of Japan Liquidity Remarks Keep USD/JPY Anchored Near 154.85',
    summary:
      'Tokyo policymakers highlighted balanced wage momentum, curbing aggressive yen carry unwinds during the London-New York overlap.',
    impactRationale:
      'Measured central bank guidance compresses intraday spreads in USD/JPY while steadying cross-currency flows in GBP/USD and EUR/USD.',
    source: 'FX Terminal',
    timestamp: '2h ago',
    category: 'Macro & Forex',
    impact: 'Medium',
    sentiment: 'Mixed',
    impactedPairs: ['USD/JPY', 'GBP/USD', 'EUR/USD'],
    imageUrl: '/news/boj-forex-tokyo.jpg',
  },
  {
    id: 'news-6',
    headline: 'Apple Services Margin Expansion Buffers Hardware Cycle Softness',
    summary:
      'Analysts noted recurring subscription growth helped keep AAPL resilient compared with broader index drawdowns.',
    impactRationale:
      'Recurring services revenue narrows volatility in AAPL and provides steady index weight support for SPX500.',
    source: 'StreetNote',
    timestamp: '3h ago',
    category: 'Tech & Indices',
    impact: 'Low',
    sentiment: 'Bullish',
    impactedPairs: ['AAPL', 'SPX500'],
    imageUrl: '/news/apple-equities.jpg',
  },
];
