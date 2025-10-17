'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useCart } from '@/app/contexts/CartContext';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Trash2, Wallet, CreditCard, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Toaster, toast } from "sonner";

type PaymentMethod = 'cod' | 'upi';

const CartPage = () => {
  const { cartItems, updateQuantity, removeFromCart, clearCart, totalPrice, cartCount, } = useCart();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const shippingCost = 50.00;
  const finalTotal = totalPrice + shippingCost;

  const handlePlaceOrder = async () => {
    setIsLoading(true);
    let paymentDetails = null;

    try {
      // Step 1: Check user profile
      const profileResponse = await fetch('/api/profile');
      if (!profileResponse.ok) {
        throw new Error('Failed to fetch user profile.');
      }
      const profile = await profileResponse.json();

      if (!profile.address || !profile.phone || !profile.postal_code) {
        toast.error("Please complete your profile before placing an order.");
        router.push('/profile');
        return;
      }

      // Step 2: Simulate payment if not COD
      if (paymentMethod !== 'cod') {
        const paymentResponse = await fetch('/api/payment/simulate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ amount: finalTotal }),
        });

        if (!paymentResponse.ok) {
          throw new Error('Payment simulation failed.');
        }
        paymentDetails = await paymentResponse.json();
      }

      // Step 3: Create the order
      const orderResponse = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cart: cartItems,
          totalAmount: finalTotal,
          paymentMethod,
          paymentDetails, // This will be null for COD
        }),
      });

      if (!orderResponse.ok) {
        const errorData = await orderResponse.json();
        throw new Error(errorData.error || 'Order creation failed.');
      }

      const orderData = await orderResponse.json();

      // Step 4: Handle success
      toast.success(
       "Order Placed Successfully!",
      );
      
      
      router.push(`/order-confirmation?orderId=${orderData.orderId}`);
      clearCart();

    } catch (error: any) {
      console.error('Checkout process failed:', error);
      toast.error(
        "Uh oh! Something went wrong.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (cartCount === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <Toaster richColors />
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Your Cart is Empty</h1>
            <p className="text-gray-600 mb-8">Looks like you haven&apos;t added anything to your cart yet.</p>
            <Link href="/products">
              <Button size="lg" className="bg-orange-500 hover:bg-orange-600">Start Shopping</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <Toaster />
      <div className="max-w-6xl mx-auto px-4">
        <h1 className="text-2xl font-bold mb-8">Shopping Cart</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex justify-between items-end mb-4">
                <h2 className="text-2xl font-bold text-gray-800">Your Cart ({cartCount} items)</h2>
                <Button variant="outline" size="sm" onClick={clearCart} className="text-gray-600">
                  Clear Cart
                </Button>
              </div>
              <Separator />
              <div className="divide-y divide-gray-200">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex items-center py-6">
                    <Image
                      src={item.image_url!}
                      alt={item.name}
                      width={100}
                      height={100}
                      className="rounded-lg object-cover border"
                    />
                    <div className="ml-6 flex-1">
                      <h3 className="font-semibold text-lg text-gray-800">{item.name}</h3>
                      <p className="text-gray-500 text-sm">₹{item.price.toFixed(2)} per item</p>
                      <div className="flex items-center mt-3">
                        <p className="text-sm text-gray-600 mr-4">Quantity:</p>
                        <div className="flex items-center border rounded-md">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="px-3"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          >
                            -
                          </Button>
                          <span className="w-10 text-center font-medium">{item.quantity}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="px-3"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          >
                            +
                          </Button>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg text-gray-800">₹{(item.price * item.quantity).toFixed(2)}</p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFromCart(item.id)}
                        className="mt-2 text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Remove
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-md p-6 sticky top-28">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-4">Order Summary</h2>
              
              <div className="space-y-3 text-gray-600 mb-6">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-medium">₹{totalPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping & Handling</span>
                  <span className="font-medium">₹{shippingCost.toFixed(2)}</span>
                </div>
                <Separator className="my-3" />
                <div className="flex justify-between text-lg font-bold text-gray-800">
                  <span>Grand Total</span>
                  <span>₹{finalTotal.toFixed(2)}</span>
                </div>
              </div>

              <h3 className="text-xl font-bold text-gray-800 pt-6 border-t">Payment Method</h3>
              <div className="mt-4 space-y-4">
                <div 
                  className={`flex items-center p-4 rounded-lg border-2 cursor-pointer transition-all ${paymentMethod === 'cod' ? 'border-orange-500 bg-orange-50 shadow-sm' : 'border-gray-200 hover:border-gray-400'}`}
                  onClick={() => setPaymentMethod('cod')}
                >
                  <Wallet className="h-6 w-6 mr-4 text-orange-600" />
                  <div>
                    <p className="font-semibold text-gray-800">Cash on Delivery</p>
                    <p className="text-sm text-gray-500">Pay upon arrival</p>
                  </div>
                </div>
                <div 
                  className={`flex items-center p-4 rounded-lg border-2 cursor-pointer transition-all ${paymentMethod === 'upi' ? 'border-orange-500 bg-orange-50 shadow-sm' : 'border-gray-200 hover:border-gray-400'}`}
                  onClick={() => setPaymentMethod('upi')}
                >
                  <CreditCard className="h-6 w-6 mr-4 text-blue-600" />
                  <div>
                    <p className="font-semibold text-gray-800">UPI / Card</p>
                    <p className="text-sm text-gray-500">Pay securely online (Simulated)</p>
                  </div>
                </div>
              </div>

              <Button 
                className="w-full mt-8 bg-orange-500 hover:bg-orange-600 text-lg font-bold py-6" 
                size="lg" 
                onClick={handlePlaceOrder}
                disabled={isLoading}
              >
                {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : null}
                {isLoading ? 'Processing...' : `Place Order`}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
