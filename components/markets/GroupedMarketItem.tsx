'use client';

import { useState } from 'react';
import { PolymarketEvent, Market, Token } from '@/lib/types/polymarket';
import { PolymarketAPI } from '@/lib/api/polymarket';

interface GroupedMarketItemProps {
  event: PolymarketEvent;
}

export default function GroupedMarketItem({ event }: GroupedMarketItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  // Parse tokens for a market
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

  // Get all options with their prices
  const getAllOptions = () => {
    const options: { market: Market; token: Token; displayName: string }[] = [];
    
    event.markets.forEach(market => {
      const tokens = parseTokens(market);
      
      if (tokens.length > 0) {
        let displayName: string;
        
        if (market.groupItemTitle) {
          displayName = market.groupItemTitle;
        } else {
          // Extract the varying part from the question
          const eventTitleClean = event.title.replace(/\?$/, '').trim();
          let questionPart = market.question;
          
          if (questionPart.toLowerCase().includes(eventTitleClean.toLowerCase())) {
            questionPart = questionPart.replace(new RegExp(eventTitleClean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '');
          }
          
          displayName = questionPart
            .replace(/^[^a-zA-Z0-9]*/, '')
            .replace(/\?$/, '')
            .replace(/^(Will|Does|Is|Are|Can|Should)\s+/i, '')
            .replace(/\s+/g, ' ')
            .trim() || market.question;
        }
        
        options.push({
          market,
          token: tokens[0], // Get the "Yes" token for binary markets
          displayName
        });
      }
    });

    return options.sort((a, b) => b.token.price - a.token.price);
  };

  const options = getAllOptions();
  const leadingOption = options[0];

  return (
    <div>
      <div 
        className="flex items-center justify-between py-3 px-4 hover:bg-secondary/50 transition-colors border-b border-border/50 cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex-1 pr-4 flex items-center gap-2">
          <svg 
            className={`w-4 h-4 text-muted transition-transform ${isExpanded ? 'rotate-90' : ''}`}
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          <p className="text-sm font-medium text-foreground">
            {event.title}
          </p>
        </div>
        
        <div className="flex items-center gap-3 flex-shrink-0">
          <span className="text-sm text-muted">
            {leadingOption?.displayName}:
          </span>
          <span className="text-sm font-bold text-foreground">
            {PolymarketAPI.formatPrice(leadingOption?.token.price || 0)}
          </span>
        </div>
      </div>

      {isExpanded && (
        <div className="bg-secondary/20 border-b border-border/50">
          {options.map(({ market, token, displayName }, index) => (
            <div
              key={market.id}
              className={`flex items-center justify-between py-2 px-8 ${
                index === 0 ? 'text-success' : ''
              }`}
            >
              <span className="text-sm text-foreground">
                {displayName}
              </span>
              <span className="text-sm font-bold">
                {PolymarketAPI.formatPrice(token.price)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}