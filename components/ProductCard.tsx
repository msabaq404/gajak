'use client';

import Image from 'next/image';
import React from 'react';
import { useCart } from '../app/contexts/CartContext';
import { Product } from '@/types';
import Link from 'next/link';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { cartItems, addToCart, updateQuantity } = useCart();
  const cartItem = cartItems.find(item => item.id === product.id);

  // Format the price to a currency string if it's a number
  const displayPrice = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR', // You can change this to your desired currency
  }).format(product.price);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent the link from being triggered
    e.preventDefault(); // Prevent default link behavior
    addToCart(product);
  };

  const handleUpdateQuantity = (e: React.MouseEvent, newQuantity: number) => {
    e.stopPropagation();
    e.preventDefault();
    updateQuantity(product.id, newQuantity);
  };

  return (
    <Link href={`/products/${product.slug}`} className="block bg-white rounded-lg shadow-md overflow-hidden group">
      <div className="relative h-64 w-full">
        <Image 
          src={product.image_url || '/placeholder.png'} // Provide a fallback image
          alt={product.name} 
          layout="fill" 
          objectFit="cover"
          className="transition-transform duration-300 group-hover:scale-105"
        />
      </div>
      <div className="p-4 flex flex-col justify-between h-48">
        <div>
            <h3 className="text-lg font-semibold text-gray-800 group-hover:text-orange-600 transition-colors">{product.name}</h3>
            <p className="text-gray-500 text-sm">{product.category}</p>
            <p className="mt-2 font-bold text-lg text-gray-900">{displayPrice}</p>
        </div>
        <div className="mt-4">
          {cartItem ? (
            <div className="flex items-center justify-center space-x-4">
              <button 
                onClick={(e) => handleUpdateQuantity(e, cartItem.quantity - 1)}
                className="bg-gray-200 text-gray-800 w-8 h-8 rounded-full hover:bg-gray-300 transition-colors z-10"
              >
                -
              </button>
              <span className="font-bold text-lg">{cartItem.quantity}</span>
              <button 
                onClick={(e) => handleUpdateQuantity(e, cartItem.quantity + 1)}
                className="bg-gray-200 text-gray-800 w-8 h-8 rounded-full hover:bg-gray-300 transition-colors z-10"
              >
                +
              </button>
            </div>
          ) : (
            <button 
              onClick={handleAddToCart}
              className="w-full bg-orange-500 text-white py-2 rounded-full hover:bg-orange-600 transition-colors z-10"
            >
              Add to Cart
            </button>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;