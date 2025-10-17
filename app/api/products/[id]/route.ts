import { NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const supabase = createRouteHandlerClient({ cookies });
  const { id: slug } = await context.params;

  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      categories (
        name
      )
    `)
    .eq('slug', slug)
    .single(); // Use single() as we expect one result for a given ID

  if (error) {
    console.error('Error fetching product:', error);
    if (error.code === 'PGRST116') { // PostgREST error for "not found"
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!data) {
    return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  }

  // Flatten the category name into the main object for easier client-side access
  const product = {
    ...data,
    category: data.categories?.name || 'N/A',
  };
  // The original 'categories' object is redundant now, so we can remove it
  delete (product as any).categories;


  return NextResponse.json(product);
}

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  const supabase = createRouteHandlerClient({ cookies });

  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: isSuperAdmin, error: rpcError } = await supabase.rpc('is_current_user_superadmin');

  if (rpcError || !isSuperAdmin) {
    return NextResponse.json({ error: 'Forbidden: requires superuser privileges' }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await request.json();

  const { data, error } = await supabase
    .from('products')
    .update(body)
    .eq('id', id)
    .select();

  if (error) {
    console.error('Error updating product:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const supabase = createRouteHandlerClient({ cookies });

  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: isSuperAdmin, error: rpcError } = await supabase.rpc('is_current_user_superadmin');

  if (rpcError || !isSuperAdmin) {
    return NextResponse.json({ error: 'Forbidden: requires superuser privileges' }, { status: 403 });
  }

  const { id } = await context.params;

  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting product:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return new NextResponse(null, { status: 204 }); // No Content
}
