'use client';

import { useState, useEffect } from 'react';
import { PolymarketEvent } from '@/lib/types/polymarket';
import { PolymarketAPI } from '@/lib/api/polymarket';
import MarketCard from './MarketCard';
import NegRiskMarketCard from './NegRiskMarketCard';

export default function MarketsList() {
  const [events, setEvents] = useState<PolymarketEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchMarkets();
  }, []);

  const fetchMarkets = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await PolymarketAPI.fetchActiveEvents(30);
      setEvents(data);
    } catch (err) {
      setError('Failed to load markets. Please try again later.');
      console.error('Error loading markets:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="space-y-3 text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-muted">Loading markets...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-3">
          <p className="text-danger">{error}</p>
          <button
            onClick={fetchMarkets}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:opacity-90 transition-opacity"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-muted">No active markets found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground">Active Markets</h2>
        <button
          onClick={fetchMarkets}
          className="p-2 rounded-md hover:bg-secondary transition-colors"
          title="Refresh markets"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>

      <div className="h-[calc(100vh-200px)] overflow-y-auto space-y-6 pr-2">
        {events.map((event) => {
          // Check if this is a NegRisk market or has multiple related markets
          const isNegRisk = event.negRisk || event.markets.some(m => m.negRisk);
          const hasMultipleMarkets = event.markets.length > 1;
          
          // Check if markets are related (e.g., different dates, amounts, or timeframes for same event)
          const areMarketsRelated = hasMultipleMarkets && (() => {
            // Get the base questions by removing variable parts
            const baseQuestions = event.markets.map(market => {
              return market.question
                // Remove years, dates, months
                .replace(/\b(20|19)\d{2}\b/g, 'YEAR')
                // Remove specific dates
                .replace(/\b\d{1,2}\/\d{1,2}\/?\d{0,4}\b/g, 'DATE')
                // Remove quarters
                .replace(/\bQ[1-4]\b/gi, 'QUARTER')
                // Remove months
                .replace(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\b/gi, 'MONTH')
                // Remove dollar amounts
                .replace(/\$[\d,]+(?:\.?\d+)?[BMK]?/gi, 'AMOUNT')
                // Remove percentages
                .replace(/\d+\.?\d*%/g, 'PERCENT')
                // Remove "by" followed by date patterns
                .replace(/\sby\s+(DATE|MONTH|QUARTER|YEAR|\d+)/gi, ' by TIME')
                // Remove numbers that might be years, amounts, etc.
                .replace(/\b\d{4}\b/g, 'NUMBER')
                .replace(/\b\d+\b/g, 'NUMBER')
                // Normalize whitespace
                .replace(/\s+/g, ' ')
                .trim();
            });
            
            // Check if all base questions are the same
            const firstBase = baseQuestions[0];
            return baseQuestions.every(base => base === firstBase);
          })();
          
          if (isNegRisk || (hasMultipleMarkets && areMarketsRelated)) {
            return (
              <NegRiskMarketCard key={event.id} event={event} />
            );
          }
          
          // Single market events or truly different markets
          return (
            <div key={event.id} className="space-y-3">
              {event.markets.length === 1 ? (
                <MarketCard
                  key={event.markets[0].id}
                  market={event.markets[0]}
                  eventTitle={event.title}
                />
              ) : (
                <>
                  <h3 className="text-lg font-semibold text-foreground sticky top-0 bg-background py-2">
                    {event.title}
                  </h3>
                  <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                    {event.markets.map((market) => (
                      <MarketCard
                        key={market.id}
                        market={market}
                        eventTitle={event.title}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}