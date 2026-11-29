import type { Candle, MarketInstrument, Timeframe } from '../types';

function seededNoise(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function generateInitialSparkline(base: number, change24h: number, volatility: number, seedOffset: number): number[] {
  const points = 16;
  const start = base / (1 + change24h / 100);
  const series: number[] = [];
  for (let i = 0; i < points; i++) {
    const progress = i / (points - 1);
    const linear = start + (base - start) * progress;
    const wave = (seededNoise(seedOffset * 31 + i * 7) - 0.5) * 2 * volatility * base * (1 - Math.abs(progress - 0.5));
    series.push(i === points - 1 ? base : linear + wave);
  }
  return series;
}

export const INITIAL_MARKETS: MarketInstrument[] = [
  // Crypto
  {
    symbol: 'BTC/USD',
    name: 'Bitcoin',
    assetClass: 'Crypto',
    price: 61850.0,
    basePrice: 61850.0,
    change24h: -1.84,
    decimals: 2,
    prefix: '$',
    spreadBps: 3.5,
    volatility: 0.0022,
    sparkline: generateInitialSparkline(61850.0, -1.84, 0.012, 1),
    tickDirection: 'flat',
    volume24h: '$28.4B',
    high24h: 63410.0,
    low24h: 61120.0,
  },
  {
    symbol: 'ETH/USD',
    name: 'Ethereum',
    assetClass: 'Crypto',
    price: 2140.5,
    basePrice: 2140.5,
    change24h: 1.42,
    decimals: 2,
    prefix: '$',
    spreadBps: 4.0,
    volatility: 0.0026,
    sparkline: generateInitialSparkline(2140.5, 1.42, 0.014, 2),
    tickDirection: 'flat',
    volume24h: '$14.2B',
    high24h: 2178.0,
    low24h: 2088.4,
  },
  {
    symbol: 'SOL/USD',
    name: 'Solana',
    assetClass: 'Crypto',
    price: 148.2,
    basePrice: 148.2,
    change24h: 3.15,
    decimals: 2,
    prefix: '$',
    spreadBps: 6.0,
    volatility: 0.0034,
    sparkline: generateInitialSparkline(148.2, 3.15, 0.018, 3),
    tickDirection: 'flat',
    volume24h: '$4.6B',
    high24h: 151.4,
    low24h: 142.1,
  },
  // Stocks
  {
    symbol: 'NVDA',
    name: 'NVIDIA Corp.',
    assetClass: 'Stocks',
    price: 125.5,
    basePrice: 125.5,
    change24h: -2.6,
    decimals: 2,
    prefix: '$',
    spreadBps: 2.0,
    volatility: 0.0018,
    sparkline: generateInitialSparkline(125.5, -2.6, 0.011, 4),
    tickDirection: 'flat',
    volume24h: '$31.8B',
    high24h: 129.8,
    low24h: 124.2,
  },
  {
    symbol: 'AAPL',
    name: 'Apple Inc.',
    assetClass: 'Stocks',
    price: 342.5,
    basePrice: 342.5,
    change24h: -0.85,
    decimals: 2,
    prefix: '$',
    spreadBps: 1.5,
    volatility: 0.0011,
    sparkline: generateInitialSparkline(342.5, -0.85, 0.007, 5),
    tickDirection: 'flat',
    volume24h: '$18.1B',
    high24h: 346.2,
    low24h: 340.9,
  },
  {
    symbol: 'MSFT',
    name: 'Microsoft Corp.',
    assetClass: 'Stocks',
    price: 484.5,
    basePrice: 484.5,
    change24h: -1.12,
    decimals: 2,
    prefix: '$',
    spreadBps: 1.5,
    volatility: 0.0012,
    sparkline: generateInitialSparkline(484.5, -1.12, 0.008, 6),
    tickDirection: 'flat',
    volume24h: '$15.9B',
    high24h: 491.0,
    low24h: 482.3,
  },
  // Forex
  {
    symbol: 'EUR/USD',
    name: 'Euro / US Dollar',
    assetClass: 'Forex',
    price: 1.0965,
    basePrice: 1.0965,
    change24h: 0.24,
    decimals: 5,
    prefix: '',
    spreadBps: 0.8,
    volatility: 0.00045,
    sparkline: generateInitialSparkline(1.0965, 0.24, 0.0025, 7),
    tickDirection: 'flat',
    volume24h: '$92.0B',
    high24h: 1.0982,
    low24h: 1.0931,
  },
  {
    symbol: 'GBP/USD',
    name: 'British Pound / USD',
    assetClass: 'Forex',
    price: 1.274,
    basePrice: 1.274,
    change24h: 0.18,
    decimals: 5,
    prefix: '',
    spreadBps: 1.0,
    volatility: 0.0005,
    sparkline: generateInitialSparkline(1.274, 0.18, 0.003, 8),
    tickDirection: 'flat',
    volume24h: '$54.3B',
    high24h: 1.2768,
    low24h: 1.2704,
  },
  {
    symbol: 'USD/JPY',
    name: 'US Dollar / Yen',
    assetClass: 'Forex',
    price: 154.85,
    basePrice: 154.85,
    change24h: -0.31,
    decimals: 2,
    prefix: '',
    spreadBps: 1.1,
    volatility: 0.0006,
    sparkline: generateInitialSparkline(154.85, -0.31, 0.0035, 9),
    tickDirection: 'flat',
    volume24h: '$68.5B',
    high24h: 155.48,
    low24h: 154.32,
  },
  // Indices
  {
    symbol: 'SPX500',
    name: 'S&P 500 Index',
    assetClass: 'Indices',
    price: 6910.4,
    basePrice: 6910.4,
    change24h: -1.45,
    decimals: 2,
    prefix: '',
    spreadBps: 1.2,
    volatility: 0.001,
    sparkline: generateInitialSparkline(6910.4, -1.45, 0.006, 10),
    tickDirection: 'flat',
    volume24h: '$112.4B',
    high24h: 7024.5,
    low24h: 6892.0,
  },
  {
    symbol: 'NAS100',
    name: 'Nasdaq 100 Index',
    assetClass: 'Indices',
    price: 22618.0,
    basePrice: 22618.0,
    change24h: -2.1,
    decimals: 2,
    prefix: '',
    spreadBps: 1.5,
    volatility: 0.0014,
    sparkline: generateInitialSparkline(22618.0, -2.1, 0.0085, 11),
    tickDirection: 'flat',
    volume24h: '$96.7B',
    high24h: 23145.0,
    low24h: 22510.0,
  },
  // Commodities
  {
    symbol: 'XAU/USD',
    name: 'Gold Spot',
    assetClass: 'Commodities',
    price: 3560.0,
    basePrice: 3560.0,
    change24h: -0.68,
    decimals: 2,
    prefix: '$',
    spreadBps: 1.8,
    volatility: 0.0011,
    sparkline: generateInitialSparkline(3560.0, -0.68, 0.0065, 12),
    tickDirection: 'flat',
    volume24h: '$41.2B',
    high24h: 3594.8,
    low24h: 3542.5,
  },
  {
    symbol: 'WTI/USD',
    name: 'Crude Oil WTI',
    assetClass: 'Commodities',
    price: 81.4,
    basePrice: 81.4,
    change24h: 1.25,
    decimals: 2,
    prefix: '$',
    spreadBps: 3.0,
    volatility: 0.0019,
    sparkline: generateInitialSparkline(81.4, 1.25, 0.011, 13),
    tickDirection: 'flat',
    volume24h: '$19.6B',
    high24h: 82.15,
    low24h: 79.95,
  },
];

export function formatInstrumentPrice(price: number, instrument: Pick<MarketInstrument, 'decimals' | 'prefix'>): string {
  const formatted = price.toLocaleString('en-US', {
    minimumFractionDigits: instrument.decimals,
    maximumFractionDigits: instrument.decimals,
  });
  return `${instrument.prefix}${formatted}`;
}

export function formatUsd(amount: number, decimals = 2): string {
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(amount).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${sign}$${abs}`;
}

export function getBidAsk(instrument: MarketInstrument): { bid: number; ask: number; spread: number } {
  const halfSpread = (instrument.price * (instrument.spreadBps / 10000)) / 2;
  const bid = instrument.price - halfSpread;
  const ask = instrument.price + halfSpread;
  return { bid, ask, spread: ask - bid };
}

export function stepMarketTick(instrument: MarketInstrument): MarketInstrument {
  const pullToBase = (instrument.basePrice - instrument.price) * 0.035;
  const randomShock = (Math.random() - 0.5) * 2 * instrument.volatility * instrument.price;
  const rawNext = Math.max(instrument.basePrice * 0.85, instrument.price + pullToBase + randomShock);
  const factor = Math.pow(10, instrument.decimals);
  const nextPrice = Math.round(rawNext * factor) / factor;

  const tickDirection: 'up' | 'down' | 'flat' =
    nextPrice > instrument.price ? 'up' : nextPrice < instrument.price ? 'down' : 'flat';

  const openRef = instrument.basePrice / (1 + instrument.change24h / 100);
  const nextChange = Number((((nextPrice - openRef) / openRef) * 100).toFixed(2));
  const nextSparkline = [...instrument.sparkline.slice(1), nextPrice];

  return {
    ...instrument,
    price: nextPrice,
    change24h: nextChange,
    tickDirection,
    sparkline: nextSparkline,
    high24h: Math.max(instrument.high24h, nextPrice),
    low24h: Math.min(instrument.low24h, nextPrice),
  };
}

const TIMEFRAME_META: Record<Timeframe, { count: number; volScale: number; stepLabel: (idx: number, total: number) => string }> = {
  '15m': {
    count: 28,
    volScale: 0.7,
    stepLabel: (idx, total) => {
      const minsAgo = (total - 1 - idx) * 15;
      if (minsAgo === 0) return 'Now';
      const hrs = Math.floor(minsAgo / 60);
      const rem = minsAgo % 60;
      return hrs > 0 ? `-${hrs}h ${rem}m` : `-${rem}m`;
    },
  },
  '1H': {
    count: 28,
    volScale: 1.25,
    stepLabel: (idx, total) => {
      const hrsAgo = total - 1 - idx;
      return hrsAgo === 0 ? 'Now' : `-${hrsAgo}h`;
    },
  },
  '4H': {
    count: 28,
    volScale: 2.0,
    stepLabel: (idx, total) => {
      const hrsAgo = (total - 1 - idx) * 4;
      if (hrsAgo === 0) return 'Now';
      const days = Math.floor(hrsAgo / 24);
      const remH = hrsAgo % 24;
      return days > 0 ? `-${days}d ${remH}h` : `-${remH}h`;
    },
  },
  '1D': {
    count: 28,
    volScale: 3.1,
    stepLabel: (idx, total) => {
      const daysAgo = total - 1 - idx;
      return daysAgo === 0 ? 'Today' : `-${daysAgo}d`;
    },
  },
  '1W': {
    count: 28,
    volScale: 5.0,
    stepLabel: (idx, total) => {
      const wksAgo = total - 1 - idx;
      return wksAgo === 0 ? 'This Wk' : `-${wksAgo}w`;
    },
  },
};

export function generateCandles(instrument: MarketInstrument, timeframe: Timeframe): Candle[] {
  const meta = TIMEFRAME_META[timeframe];
  const seedBase =
    instrument.symbol.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) +
    timeframe.charCodeAt(0) * 17;

  const stepVol = instrument.volatility * meta.volScale * 1.45;
  const rawCloses: number[] = new Array(meta.count);
  rawCloses[meta.count - 1] = instrument.price;

  // Walk backwards from live price so the last candle aligns seamlessly with current price
  for (let i = meta.count - 2; i >= 0; i--) {
    const n = seededNoise(seedBase + i * 13.7) - 0.5;
    const drift = (instrument.change24h >= 0 ? -0.04 : 0.04) * stepVol;
    const pctStep = n * 2 * stepVol + drift;
    rawCloses[i] = rawCloses[i + 1] / (1 + pctStep);
  }

  const factor = Math.pow(10, instrument.decimals);
  const round = (v: number) => Math.round(v * factor) / factor;

  const candles: Candle[] = [];
  for (let i = 0; i < meta.count; i++) {
    const open = i === 0 ? rawCloses[0] * (1 + (seededNoise(seedBase + 99) - 0.5) * stepVol) : rawCloses[i - 1];
    const close = rawCloses[i];
    const wickUp = seededNoise(seedBase + i * 29 + 3) * stepVol * close * 0.75;
    const wickDown = seededNoise(seedBase + i * 37 + 5) * stepVol * close * 0.75;
    const high = Math.max(open, close) + wickUp;
    const low = Math.min(open, close) - wickDown;

    candles.push({
      time: meta.stepLabel(i, meta.count),
      open: round(open),
      high: round(high),
      low: round(low),
      close: round(close),
    });
  }
  return candles;
}
