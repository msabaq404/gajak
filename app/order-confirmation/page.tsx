'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

const ConfirmationContent = () => {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');

  return (
    <div className="container mx-auto px-4 py-16 text-center">
      <div className="inline-block bg-green-100 p-4 rounded-full mb-6">
        <CheckCircle2 className="h-16 w-16 text-green-600" />
      </div>
      <h1 className="text-4xl font-bold mb-4">Thank You for Your Order!</h1>
      <p className="text-gray-600 text-lg mb-2">Your order has been placed successfully.</p>
      {orderId && (
        <p className="text-gray-800 font-semibold text-xl mb-8">
          Order ID: <span className="font-mono bg-gray-100 p-1 rounded">{orderId}</span>
        </p>
      )}
      <p className="text-gray-500 mb-8">You will receive an email confirmation shortly.</p>
      <div className="flex justify-center space-x-4">
        <Link href="/products">
          <Button size="lg" className="bg-orange-500 hover:bg-orange-600">Continue Shopping</Button>
        </Link>
        <Link href="/profile/orders">
          <Button size="lg" variant="outline">View My Orders</Button>
        </Link>
      </div>
    </div>
  );
};

const OrderConfirmationPage = () => {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ConfirmationContent />
    </Suspense>
  );
};

export default OrderConfirmationPage;
