import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export async function PUT(request: NextRequest, context: { params: Promise<{ id: string }> }) {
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
  const { name, description, image_url } = await request.json();

  if (!name) {
    return NextResponse.json({ error: 'Name is required' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('categories')
    .update({ name, description, image_url })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating category:', error);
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

  const { error } = await supabase.from('categories').delete().eq('id', id);

  if (error) {
    console.error('Error deleting category:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return new NextResponse(null, { status: 204 });
}
