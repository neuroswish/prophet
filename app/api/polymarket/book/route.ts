import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const tokenId = searchParams.get('token_id');

  if (!tokenId) {
    return NextResponse.json(
      { error: 'token_id parameter is required' },
      { status: 400 }
    );
  }

  try {
    const response = await fetch(
      `https://clob.polymarket.com/book?token_id=${tokenId}`,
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
    
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching order book:', error);
    return NextResponse.json(
      { error: 'Failed to fetch order book', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}