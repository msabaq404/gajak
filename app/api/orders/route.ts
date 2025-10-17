import { NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';

// A simple (and insecure) function to "verify" our simulated signature.
// In a real app, this would use a library like `crypto` and your payment
// gateway's secret key to perform a proper HMAC verification.
function verifySimulatedSignature(payload: any): boolean {
  console.log('Verifying simulated signature for payload:', payload);
  // For simulation, we just check if the signature exists and is not empty.
  // This is NOT secure for production.
  const isVerified = payload.razorpay_signature && payload.razorpay_signature.length > 0;
  console.log('Signature verification result:', isVerified);
  return isVerified;
}

export async function POST(request: Request) {
  const supabase = createRouteHandlerClient({ cookies });
  const supabaseService = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const {
    cart,
    totalAmount,
    paymentMethod,
    paymentDetails, // This comes from our /api/payment/simulate route
  } = await request.json();

  // Basic validation
  if (!cart || !totalAmount || !paymentMethod) {
    return NextResponse.json({ error: 'Missing required order information' }, { status: 400 });
  }

  // --- Signature Verification ---
  // For COD, we don't have a signature to verify.
  // For other methods, we must verify the payment was successful.
  let isPaymentVerified = false;
  if (paymentMethod === 'cod') {
    isPaymentVerified = true; // Trust COD orders for now
  } else {
    isPaymentVerified = verifySimulatedSignature(paymentDetails);
  }

  if (!isPaymentVerified) {
    return NextResponse.json({ error: 'Payment verification failed' }, { status: 400 });
  }

  // Prepare data for the RPC function
  const cartItemsForRPC = cart.map((item: any) => ({
    product_id: item.id,
    quantity: item.quantity,
    unit_price: item.price,
  }));

  const paymentStatus = paymentMethod === 'cod' ? 'pending' : 'successful';
  const transactionId = paymentMethod === 'cod' ? null : paymentDetails.razorpay_payment_id;

  try {
    const { data: orderId, error } = await supabaseService.rpc('create_new_order', {
      p_user_id: session.user.id,
      p_cart_items: cartItemsForRPC,
      p_total_amount: totalAmount,
      p_payment_method: paymentMethod,
      p_payment_status: paymentStatus,
      p_transaction_id: transactionId,
    });

    if (error) {
      // The RPC function will raise an exception on failure (e.g., out of stock)
      console.error('RPC error:', error);
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true, orderId }, { status: 201 });

  } catch (error: any) {
    console.error('Order creation failed:', error);
    return NextResponse.json({ error: 'An unexpected error occurred during order creation.' }, { status: 500 });
  }
}

export async function GET(request: Request) {
  const supabase = createRouteHandlerClient({ cookies });
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  const { data: orders, error } = await supabase
    .from('orders')
    .select(`
      id,
      created_at,
      total_amount,
      status,
      order_items (
        quantity,
        unit_price,
        products (
          name,
          image_url
        )
      )
    `)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching orders:', error);
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
  }

  return NextResponse.json(orders);
}
