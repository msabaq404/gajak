import { NextResponse } from 'next/server';
import { randomBytes } from 'crypto';

export async function POST(request: Request) {
  const { amount } = await request.json();

  if (!amount || typeof amount !== 'number' || amount <= 0) {
    return NextResponse.json({ error: 'A valid amount is required' }, { status: 400 });
  }

  // Simulate the behavior of a real payment gateway
  console.log(`Simulating payment for amount: ${amount}`);

  // Fake a short delay to mimic network latency
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Generate fake IDs and a signature, similar to what a real gateway would provide
  const simulatedResponse = {
    success: true,
    razorpay_payment_id: `sim_pay_${randomBytes(12).toString('hex')}`,
    razorpay_order_id: `sim_order_${randomBytes(12).toString('hex')}`,
    razorpay_signature: randomBytes(32).toString('hex'),
  };

  console.log('Simulated payment successful:', simulatedResponse);

  return NextResponse.json(simulatedResponse);
}
