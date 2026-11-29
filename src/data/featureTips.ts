import type { FeatureTip, FeatureTipId } from '../types';

export const FEATURE_TIPS: Record<FeatureTipId, FeatureTip> = {
  'news-impact': {
    id: 'news-impact',
    title: 'Market Impact Ratings',
    description:
      'High, Medium, and Low tags estimate expected short-term price movement on the linked pairs. Tap any article to review the catalyst and jump directly to a tagged instrument.',
  },
  'pair-spread': {
    id: 'pair-spread',
    title: 'Bid, Ask, and Spread',
    description:
      'Bid is the current sell quote and Ask is the current buy quote. The spread is the difference between both quotes and reflects live market liquidity.',
  },
  'order-ticket': {
    id: 'order-ticket',
    title: 'Order Types & Sizing',
    description:
      'Market orders execute immediately at the live quote, while Limit orders wait until the market reaches your target price. Allocation presets calculate units from your available USD balance, and optional TP/SL levels help manage risk.',
  },
  'wallet-balances': {
    id: 'wallet-balances',
    title: 'Available vs. In-Order Balance',
    description:
      'Available balance is ready for new trades, conversions, or transfers. In-Order and Escrow funds are temporarily reserved for open positions, pending limit orders, or active P2P trades.',
  },
  'pay-rail': {
    id: 'pay-rail',
    title: 'Settlement Rails & Fees',
    description:
      'Each transfer rail balances speed and network cost. Confirm that the recipient address matches the chosen rail before sending, as completed blockchain transfers cannot be reversed.',
  },
  'p2p-escrow': {
    id: 'p2p-escrow',
    title: 'Escrow Protection',
    description:
      'Trace & Trade locks the seller asset in escrow as soon as a P2P order is created. Funds are released only after payment receipt is confirmed by both sides.',
  },
  'convert-rate': {
    id: 'convert-rate',
    title: 'Instant Rate Lock',
    description:
      'Instant Convert swaps between supported currencies and crypto at the live institutional rate with zero spread slippage and immediate wallet settlement.',
  },
};
