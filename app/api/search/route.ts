import { NextResponse, type NextRequest } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export async function GET(request: NextRequest) {
  const supabase = createRouteHandlerClient({ cookies });
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get('q');

  if (!query) {
    return NextResponse.json({ error: 'Query parameter "q" is required' }, { status: 400 });
  }


  const processedQuery = query
    .trim()
    .split(/\s+/) // Split by one or more space
    .map(term => `${term}:*`)
    .join(' & ');

  const { data, error } = await supabase
    .from('products')
    .select('name, slug, image_url')
    .filter('name', 'fts', processedQuery)
    .limit(10);

  if (error) {
    console.error('Error searching products:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
