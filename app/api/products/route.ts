import { NextResponse, type NextRequest } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export async function GET(request: NextRequest) {
  const supabase = createRouteHandlerClient({ cookies });
  const searchParams = request.nextUrl.searchParams;
  // const category = searchParams.get('category');
  const isPopular = searchParams.get('is_popular');

  let query = supabase
    .from('products')
    .select(`
      *,
      categories ( name, slug )
    `);

  // if (category) {
  //   query = query.eq('slug', category);
  // }

  if (isPopular === 'true') {
    query = query.eq('is_popular', true);
  }
  
  const { data: products, error } = await query;

  if (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const formattedProducts = products.map(p => ({
    ...p,
    category_slug: p.categories?.slug,
    categories: undefined, 
  }));

  return NextResponse.json(formattedProducts);
}

export async function POST(request: Request) {
  const supabase = createRouteHandlerClient({ cookies });

  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: isSuperAdmin, error: rpcError } = await supabase.rpc('is_current_user_superadmin');

  if (rpcError || !isSuperAdmin) {
    return NextResponse.json({ error: 'Forbidden: requires superuser privileges' }, { status: 403 });
  }

  const { name, description, price, stock, category_id, image_url } = await request.json();

  const { data, error } = await supabase
    .from('products')
    .insert([{ name, description, price, stock, category_id, image_url }])
    .select();

  if (error) {
    console.error('Error creating product:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
