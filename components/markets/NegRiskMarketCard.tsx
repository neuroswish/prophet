'use client';

import { PolymarketEvent, Market, Token } from '@/lib/types/polymarket';
import { PolymarketAPI } from '@/lib/api/polymarket';

interface NegRiskMarketCardProps {
  event: PolymarketEvent;
}

export default function NegRiskMarketCard({ event }: NegRiskMarketCardProps) {
  // Parse tokens for each market
  const parseTokens = (market: Market): Token[] => {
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

  // Get all options from all markets in the event
  const getAllOptions = () => {
    const options: { market: Market; token: Token; displayName: string }[] = [];
    
    event.markets.forEach(market => {
      const tokens = parseTokens(market);
      
      if (tokens.length > 0) {
        let displayName: string;
        
        // If it's a NegRisk market with groupItemTitle, use that
        if (market.groupItemTitle) {
          displayName = market.groupItemTitle;
        } else {
          // Extract the varying part from the question
          const eventTitleClean = event.title.replace(/\?$/, '').trim();
          let questionPart = market.question;
          
          // Remove the event title from the question if it's there
          if (questionPart.toLowerCase().includes(eventTitleClean.toLowerCase())) {
            questionPart = questionPart.replace(new RegExp(eventTitleClean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '');
          }
          
          // Clean up the remaining part
          displayName = questionPart
            .replace(/^[^a-zA-Z0-9]*/, '') // Remove leading symbols/spaces
            .replace(/\?$/, '') // Remove trailing question mark
            .replace(/^(Will|Does|Is|Are|Can|Should)\s+/i, '') // Remove question words
            .replace(/\s+/g, ' ') // Normalize spaces
            .trim();
          
          // If we couldn't extract a good name, fall back to the full question
          if (!displayName || displayName.length < 3) {
            displayName = market.question;
          }
        }
        
        options.push({
          market,
          token: tokens[0], // Get the "Yes" token
          displayName
        });
      }
    });

    // Sort by price descending
    return options.sort((a, b) => b.token.price - a.token.price);
  };

  const options = getAllOptions();
  const totalVolume = event.markets.reduce((sum, market) => sum + parseFloat(market.volume || '0'), 0);

  return (
    <div className="bg-white dark:bg-secondary border rounded-lg p-6 hover:shadow-lg transition-shadow">
      <div className="mb-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-lg font-semibold text-foreground">
            {event.title}
          </h3>
          <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
            Multi-outcome
          </span>
        </div>
        {event.description && (
          <p className="text-sm text-muted">
            {event.description.substring(0, 150)}...
          </p>
        )}
      </div>

      <div className="space-y-3">
        {options.map(({ market, token, displayName }, index) => {
          const isLeading = index === 0;
          
          return (
            <div
              key={market.id}
              className="flex items-center justify-between py-3 px-3 rounded-md hover:bg-secondary/50 transition-colors"
            >
              <div className="flex-1">
                <span className="text-sm font-medium text-foreground">
                  {displayName}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`text-sm font-bold ${
                    isLeading ? 'text-success' : 'text-foreground'
                  }`}
                >
                  {PolymarketAPI.formatPrice(token.price)}
                </span>
                {isLeading && (
                  <span className="text-xs bg-success/10 text-success px-2 py-1 rounded">
                    Leading
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 pt-4 border-t flex items-center justify-between text-xs text-muted">
        <span className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${event.active ? 'bg-success' : 'bg-muted'}`}></div>
          {event.active ? 'Active' : 'Closed'}
        </span>
        <span>Volume: {PolymarketAPI.formatVolume(totalVolume)}</span>
      </div>
    </div>
  );
}