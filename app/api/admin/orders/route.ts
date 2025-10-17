import { NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export async function GET() {
  const supabase = createRouteHandlerClient({ cookies });

  // 1. Check for active session
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // 2. Check if the user is a super admin
  const { data: isSuperAdmin, error: rpcError } = await supabase.rpc('is_current_user_superadmin');
  if (rpcError || !isSuperAdmin) {
    return NextResponse.json({ error: 'Forbidden: requires superuser privileges' }, { status: 403 });
  }

  // 3. Fetch all orders with their items and related product and customer details
  const { data: orders, error } = await supabase
    .from('orders')
    .select(`
      id,
      created_at,
      total_amount,
      status,
      customer_id,
      customers (
        phone,
        address,
        email
      ),
      order_items (
        quantity,
        unit_price,
        products (
          name,
          image_url,
          slug
        )
      )
    `)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching orders for admin:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(orders);
}
