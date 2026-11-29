# Trace & Trade

Mobile-first multi-asset brokerage UI/UX prototype built with React 19, TypeScript, Vite 6, and Tailwind CSS v4.

## Features

- 4-step skippable first-launch onboarding tour with Demo ($10,000 virtual USD) and Real ($0.00 until deposit) account modes
- Live simulated market engine covering 13 instruments across Crypto, Stocks, Forex, Indices, and Commodities
- Interactive SVG Candlestick and Line charts (15m to 1W) with crosshair OHLC scrubbing, Bid/Ask spread, and 24h stats
- Buy/Sell Market and Limit order ticket with allocation chips (25% to Max), optional Take Profit / Stop Loss, inline error prevention, and pre-execution confirmation
- Wallet hub with Deposits, multi-rail Pay transfers, QR Receive, 3-step P2P Escrow, zero-slippage Instant Convert, and filterable Activity Ledger receipts
- Profile with editable identity, Account ID, Demo/Real switcher, Light/Dark themes, 2FA/Login settings, 24/7 Support modal, and Legal Policies
- Zero external API keys required; all market ticks and portfolio state run locally in the browser

## Run Locally (After Cloning or Extracting ZIP)

Requires **Node.js 18+** (tested on Node 20+ / 26).

```bash
npm install
npm run dev
```

Open the local URL printed in the terminal (default `http://localhost:5173/`) in a browser or mobile device preview (`375px` to `430px` width).

## Production Build

```bash
npm run build
npm run preview
```
