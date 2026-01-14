'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { PolymarketEvent } from '@/lib/types/polymarket';
import { PolymarketAPI } from '@/lib/api/polymarket';
import MarketListItem from './MarketListItem';
import GroupedMarketItem from './GroupedMarketItem';

const ITEMS_PER_PAGE = 50;

export default function MarketsList() {
  const [events, setEvents] = useState<PolymarketEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [offset, setOffset] = useState(0);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadingRef = useRef<HTMLDivElement | null>(null);

  const fetchMarkets = async (isInitial: boolean = true) => {
    try {
      if (isInitial) {
        setLoading(true);
        setError(null);
      } else {
        setLoadingMore(true);
      }

      const response = await PolymarketAPI.fetchActiveEvents(ITEMS_PER_PAGE, isInitial ? 0 : offset);
      const newEvents = response.data || [];

      if (isInitial) {
        setEvents(newEvents);
        setOffset(ITEMS_PER_PAGE);
      } else {
        setEvents(prev => [...prev, ...newEvents]);
        setOffset(prev => prev + ITEMS_PER_PAGE);
      }

      // Check if we have more data
      setHasMore(newEvents.length === ITEMS_PER_PAGE);
    } catch (err) {
      setError('Failed to load markets. Please try again later.');
      console.error('Error loading markets:', err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  // Set up intersection observer for infinite scroll
  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) => {
        const target = entries[0];
        if (target.isIntersecting && hasMore && !loadingMore && !loading) {
          fetchMarkets(false);
        }
      },
      { threshold: 0.1 }
    );

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [hasMore, loadingMore, loading, offset]);

  useEffect(() => {
    if (loadingRef.current && observerRef.current) {
      observerRef.current.observe(loadingRef.current);
    }

    return () => {
      if (loadingRef.current && observerRef.current) {
        observerRef.current.unobserve(loadingRef.current);
      }
    };
  }, [loadingRef.current]);

  useEffect(() => {
    fetchMarkets();
  }, []);

  const handleRefresh = () => {
    setOffset(0);
    setHasMore(true);
    fetchMarkets(true);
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
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Active Markets</h2>
          {events.length > 0 && (
            <p className="text-sm text-muted mt-1">
              {(() => {
                const totalMarkets = events.reduce((sum, event) => sum + event.markets.length, 0);
                const displayItems = events.reduce((sum, event) => 
                  sum + (event.markets.length > 1 ? 1 : event.markets.length), 0
                );
                
                return displayItems === totalMarkets 
                  ? `${totalMarkets} markets` 
                  : `${displayItems} items (${totalMarkets} total markets)`;
              })()}
            </p>
          )}
        </div>
        <button
          onClick={handleRefresh}
          className="p-2 rounded-md hover:bg-secondary transition-colors"
          title="Refresh markets"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>

      <div className="h-[calc(100vh-200px)] overflow-y-auto">
        <div className="bg-white dark:bg-secondary border rounded-lg overflow-hidden">
          {events.map((event) => {
            // Check if this event has multiple markets - if so, they're already grouped by the API
            const hasMultipleMarkets = event.markets.length > 1;
            
            // Group all events with multiple markets
            if (hasMultipleMarkets) {
              return <GroupedMarketItem key={event.id} event={event} />;
            }
            
            // Single markets or unrelated markets
            return event.markets.map((market) => (
              <MarketListItem
                key={market.id}
                market={market}
                event={event}
              />
            ));
          })}
        
        </div>
        
        {/* Loading indicator for infinite scroll */}
        {hasMore && (
          <div ref={loadingRef} className="py-8">
            {loadingMore ? (
              <div className="flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                <span className="ml-3 text-muted">Loading more markets...</span>
              </div>
            ) : (
              <div className="h-8"></div>
            )}
          </div>
        )}
        
        {!hasMore && events.length > 0 && (
          <div className="py-8 text-center text-muted">
            <p>You've reached the end! {events.length} markets loaded.</p>
          </div>
        )}
      </div>
    </div>
  );
}