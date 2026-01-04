'use client';

import { Market, Token } from '@/lib/types/polymarket';
import { PolymarketAPI } from '@/lib/api/polymarket';

interface MarketCardProps {
  market: Market;
  eventTitle: string;
}

export default function MarketCard({ market, eventTitle }: MarketCardProps) {
  // Parse tokens from the API response
  const parseTokens = (): Token[] => {
    if (!market.outcomes || !market.outcomePrices) return [];
    
    try {
      const outcomes = JSON.parse(market.outcomes);
      const prices = JSON.parse(market.outcomePrices);
      
      return outcomes.map((outcome: string, index: number) => ({
        token_id: market.clobTokenIds ? JSON.parse(market.clobTokenIds)[index] : `${index}`,
        outcome,
        price: parseFloat(prices[index] || '0'),
        winner: false,
        winning: false
      }));
    } catch (e) {
      console.error('Error parsing tokens:', e);
      return [];
    }
  };

  const tokens = market.tokens || parseTokens();

  const getTokenWithHighestPrice = (tokens: Token[]): Token | null => {
    if (!tokens || tokens.length === 0) return null;
    return tokens.reduce((prev, current) => 
      current.price > prev.price ? current : prev
    );
  };

  const leadingToken = getTokenWithHighestPrice(tokens);

  return (
    <div className="bg-white dark:bg-secondary border rounded-lg p-4 hover:shadow-lg transition-shadow cursor-pointer">
      <div className="mb-2">
        <p className="text-sm text-muted mb-1">{eventTitle}</p>
        <h3 className="text-base font-semibold text-foreground">
          {market.question}
        </h3>
      </div>

      <div className="space-y-2">
        {tokens.map((token) => (
          <div
            key={token.token_id}
            className="flex items-center justify-between py-2 border-t first:border-t-0"
          >
            <span className="text-sm font-medium text-foreground">
              {token.outcome}
            </span>
            <div className="flex items-center gap-2">
              <span
                className={`text-sm font-bold ${
                  token === leadingToken ? 'text-success' : 'text-foreground'
                }`}
              >
                {PolymarketAPI.formatPrice(token.price)}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 pt-3 border-t flex items-center justify-between text-xs text-muted">
        <span>
          {market.active ? (
            <span className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-success"></div>
              Active
            </span>
          ) : (
            <span className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-muted"></div>
              Closed
            </span>
          )}
        </span>
        <span>{market.enableOrderBook || market.enable_order_book ? 'Order Book' : 'AMM'}</span>
      </div>
    </div>
  );
}