'use client';

import { Market, Token, PolymarketEvent } from '@/lib/types/polymarket';
import { PolymarketAPI } from '@/lib/api/polymarket';

interface MarketListItemProps {
  market: Market;
  event: PolymarketEvent;
}

export default function MarketListItem({ market, event }: MarketListItemProps) {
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
  
  // Get display name for the market
  const getDisplayName = () => {
    if (event.negRisk) {
      // For NegRisk markets, show the specific option
      if (market.groupItemTitle) {
        return `${event.title} - ${market.groupItemTitle}`;
      }
      // Extract the varying part from the question
      const eventTitleClean = event.title.replace(/\?$/, '').trim();
      let questionPart = market.question;
      
      if (questionPart.toLowerCase().includes(eventTitleClean.toLowerCase())) {
        questionPart = questionPart.replace(new RegExp(eventTitleClean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '');
      }
      
      const cleanPart = questionPart
        .replace(/^[^a-zA-Z0-9]*/, '')
        .replace(/\?$/, '')
        .replace(/^(Will|Does|Is|Are|Can|Should)\s+/i, '')
        .replace(/\s+/g, ' ')
        .trim();
      
      return `${event.title} - ${cleanPart || market.question}`;
    }
    
    return market.question;
  };

  // For binary markets, show Yes/No odds
  const isBinaryMarket = tokens.length === 2 && 
    tokens.some(t => t.outcome.toLowerCase() === 'yes') && 
    tokens.some(t => t.outcome.toLowerCase() === 'no');

  const yesToken = tokens.find(t => t.outcome.toLowerCase() === 'yes');
  const leadingToken = tokens.reduce((prev, current) => 
    current.price > prev.price ? current : prev, tokens[0]);

  return (
    <div className="flex items-center justify-between py-3 px-4 hover:bg-secondary/50 transition-colors border-b border-border/50">
      <div className="flex-1 pr-4">
        <p className="text-sm font-medium text-foreground truncate">
          {getDisplayName()}
        </p>
      </div>
      
      <div className="flex items-center gap-3 flex-shrink-0">
        {isBinaryMarket && yesToken ? (
          <span className="text-sm font-bold text-foreground">
            {PolymarketAPI.formatPrice(yesToken.price)}
          </span>
        ) : (
          <div className="text-right">
            <span className="text-sm font-bold text-foreground">
              {leadingToken?.outcome}: {PolymarketAPI.formatPrice(leadingToken?.price || 0)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}