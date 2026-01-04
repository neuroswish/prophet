export interface PolymarketEvent {
  id: string;
  title: string;
  slug: string;
  active: boolean;
  closed: boolean;
  archived: boolean;
  created_at: string;
  start_date?: string;
  end_date?: string;
  description: string;
  markets: Market[];
  tags?: Tag[];
  series_id?: string;
  category?: string;
  negRisk?: boolean;
  volume?: number;
  liquidity?: number;
}

export interface Market {
  id: string;
  question: string;
  slug: string;
  active: boolean;
  closed: boolean;
  archived: boolean;
  market_slug?: string;
  tokens?: Token[];
  minimum_tick_size?: number;
  minimum_order_size?: number;
  reward_rate?: number;
  created_at?: string;
  updated_at?: string;
  event_id?: string;
  enable_order_book?: boolean;
  enableOrderBook?: boolean;
  outcomes?: string;
  outcomePrices?: string;
  clobTokenIds?: string;
  negRisk?: boolean;
  groupItemTitle?: string;
  volume?: string;
}

export interface Token {
  token_id: string;
  outcome: string;
  price: number;
  winner: boolean;
  winning: boolean;
}

export interface Tag {
  id: string;
  slug: string;
  label: string;
}

export interface PriceData {
  price: number;
  timestamp: string;
}

export interface OrderBookLevel {
  price: string;
  size: string;
}

export interface OrderBook {
  market: string;
  asset: string;
  timestamp: string;
  bids: OrderBookLevel[];
  asks: OrderBookLevel[];
}

export interface EventsResponse {
  data: PolymarketEvent[];
  count: number;
  next: string | null;
}