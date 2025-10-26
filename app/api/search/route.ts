import { NextRequest, NextResponse } from 'next/server';

async function fetchWithRetry(url: string, options: RequestInit, retries = 3, delay = 1000) {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(url, options);
      return response;
    } catch (error: any) {
      const isLastRetry = i === retries - 1;
      const isNetworkError = error.code === 'EAI_AGAIN' || error.code === 'ENOTFOUND' || error.cause?.code === 'EAI_AGAIN';
      
      if (isLastRetry || !isNetworkError) {
        throw error;
      }
      
      console.log(`Retry ${i + 1}/${retries} after network error, waiting ${delay}ms...`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  throw new Error('Max retries reached');
}

export async function POST(req: NextRequest) {
  try {
    const { query } = await req.json();
    
    if (!query) {
      return NextResponse.json({ error: 'Query is required' }, { status: 400 });
    }

    // Check if API key is configured
    if (!process.env.FIRECRAWL_API_KEY) {
      console.error('FIRECRAWL_API_KEY is not configured');
      return NextResponse.json(
        { error: 'Search service not configured. Please add FIRECRAWL_API_KEY to your .env.local file.' },
        { status: 503 }
      );
    }

    // Use Firecrawl search to get top 10 results with screenshots
    const searchResponse = await fetchWithRetry('https://api.firecrawl.dev/v1/search', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.FIRECRAWL_API_KEY}`,
      },
      body: JSON.stringify({
        query,
        limit: 10,
        scrapeOptions: {
          formats: ['markdown', 'screenshot'],
          onlyMainContent: true,
        },
      }),
    });

    if (!searchResponse.ok) {
      const errorText = await searchResponse.text();
      console.error('Firecrawl API error:', searchResponse.status, errorText);
      throw new Error(`Search failed: ${searchResponse.status}`);
    }

    const searchData = await searchResponse.json();
    
    // Format results with screenshots and markdown
    const results = searchData.data?.map((result: any) => ({
      url: result.url,
      title: result.title || result.url,
      description: result.description || '',
      screenshot: result.screenshot || null,
      markdown: result.markdown || '',
    })) || [];

    return NextResponse.json({ results });
  } catch (error: any) {
    console.error('Search error:', error);
    
    // Provide more specific error messages
    if (error.code === 'EAI_AGAIN' || error.cause?.code === 'EAI_AGAIN') {
      return NextResponse.json(
        { error: 'Network connectivity issue. Please check your internet connection and try again.' },
        { status: 503 }
      );
    }
    
    if (error.code === 'ENOTFOUND' || error.cause?.code === 'ENOTFOUND') {
      return NextResponse.json(
        { error: 'Cannot reach Firecrawl API. Please check your network/DNS settings.' },
        { status: 503 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to perform search. Please try again later.' },
      { status: 500 }
    );
  }
}