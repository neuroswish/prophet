import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const active = searchParams.get('active') || 'true';
  const closed = searchParams.get('closed') || 'false';
  const limit = searchParams.get('limit') || '50';
  const offset = searchParams.get('offset') || '0';

  try {
    const response = await fetch(
      `https://gamma-api.polymarket.com/events?active=${active}&closed=${closed}&limit=${limit}&offset=${offset}`,
      {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Prophet-Markets/1.0'
        }
      }
    );

    if (!response.ok) {
      throw new Error(`API responded with status: ${response.status}`);
    }

    const data = await response.json();
    
    // Wrap the response in the expected format
    return NextResponse.json({
      data: Array.isArray(data) ? data : data.data || [],
      count: Array.isArray(data) ? data.length : data.count || 0,
      next: null
    });
  } catch (error) {
    console.error('Error fetching events:', error);
    return NextResponse.json(
      { error: 'Failed to fetch events', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}