'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useCart } from '@/app/contexts/CartContext';
import { Product } from '@/types';
import { CheckCircle, Plus, Minus } from 'lucide-react';

interface ProductDetailsProps {
  product: Product;
}

const ProductDetails: React.FC<ProductDetailsProps> = ({ product }) => {
  const { addToCart, updateQuantity, cartItems } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);

  const cartItem = cartItems.find(item => item.id === product.id);

  const handleAddToCart = () => {
    // If item is already in cart, we just update its quantity
    if (cartItem) {
      updateQuantity(product.id, cartItem.quantity + quantity);
    } else {
      // Create a temporary product object with the selected quantity to add
      const productToAdd = { ...product, quantity };
      addToCart(productToAdd);
    }
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000); // Show confirmation for 2 seconds
  };

  const displayPrice = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(product.price);

  return (
    <div className="grid md:grid-cols-2 gap-12 items-start max-w-6xl mx-auto py-12 px-4">
      {/* Product Image Gallery */}
      <div className="bg-gray-100 rounded-lg p-8">
        <div className="relative aspect-square">
          <Image
            src={product.image_url || '/placeholder.png'}
            alt={product.name}
            layout="fill"
            objectFit="contain"
            className="rounded-md"
          />
        </div>
      </div>

      {/* Product Info & Actions */}
      <div className="space-y-6">
        <div>
          <span className="text-sm font-medium text-orange-600 bg-orange-100 py-1 px-3 rounded-full">
            {product.category}
          </span>
          <h1 className="text-4xl font-bold mt-2">{product.name}</h1>
          <p className="text-gray-500 mt-4 text-lg">{product.description || 'No description available.'}</p>
        </div>

        <div className="flex items-center justify-between">
          <p className="text-3xl font-bold">{displayPrice}</p>
          <span className={`text-sm font-semibold ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of Stock'}
          </span>
        </div>

        <Separator />

        <div className="flex items-center space-x-4">
          <p className="font-medium">Quantity:</p>
          <div className="flex items-center border rounded-md">
            <Button variant="ghost" size="icon" className="h-10 w-10" onClick={() => setQuantity(q => Math.max(1, q - 1))}>
              <Minus className="h-4 w-4" />
            </Button>
            <span className="w-12 text-center font-bold text-lg">{quantity}</span>
            <Button variant="ghost" size="icon" className="h-10 w-10" onClick={() => setQuantity(q => q + 1)}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <Button 
          size="lg" 
          className={`w-full transition-all ${isAdded ? 'bg-green-500 hover:bg-green-600' : 'bg-orange-500 hover:bg-orange-600'}`}
          onClick={handleAddToCart}
          disabled={product.stock === 0}
        >
          {isAdded ? (
            <span className="flex items-center"><CheckCircle className="mr-2 h-5 w-5" /> Added to Cart!</span>
          ) : (
            'Add to Cart'
          )}
        </Button>
      </div>
    </div>
  );
};

export default ProductDetails;
