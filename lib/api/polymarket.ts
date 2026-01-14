import { PolymarketEvent, EventsResponse, PriceData, OrderBook } from '@/lib/types/polymarket';

export class PolymarketAPI {
  static async fetchActiveEvents(limit: number = 50, offset: number = 0): Promise<EventsResponse> {
    try {
      const response = await fetch(
        `/api/polymarket/events?active=true&closed=false&limit=${limit}&offset=${offset}`
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: EventsResponse = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching events:', error);
      throw error;
    }
  }

  static async fetchEventBySlug(slug: string): Promise<PolymarketEvent | null> {
    try {
      const response = await fetch(`/api/polymarket/events?slug=${slug}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: EventsResponse = await response.json();
      return data.data[0] || null;
    } catch (error) {
      console.error('Error fetching event:', error);
      throw error;
    }
  }

  static async fetchPrice(tokenId: string, side: 'buy' | 'sell' = 'buy'): Promise<PriceData> {
    try {
      const response = await fetch(
        `/api/polymarket/price?token_id=${tokenId}&side=${side}`
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching price:', error);
      throw error;
    }
  }

  static async fetchOrderBook(tokenId: string): Promise<OrderBook> {
    try {
      const response = await fetch(`/api/polymarket/book?token_id=${tokenId}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching order book:', error);
      throw error;
    }
  }

  static async fetchSportsEvents(limit: number = 10): Promise<PolymarketEvent[]> {
    try {
      const response = await fetch(
        `/api/polymarket/events?active=true&closed=false&tag=sports&limit=${limit}`
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: EventsResponse = await response.json();
      return data.data || [];
    } catch (error) {
      console.error('Error fetching sports events:', error);
      throw error;
    }
  }

  static formatPrice(price: number): string {
    return `${(price * 100).toFixed(1)}%`;
  }

  static formatVolume(volume: number): string {
    if (volume >= 1000000) {
      return `$${(volume / 1000000).toFixed(2)}M`;
    } else if (volume >= 1000) {
      return `$${(volume / 1000).toFixed(1)}K`;
    }
    return `$${volume.toFixed(0)}`;
  }
}