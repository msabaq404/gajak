import React from 'react';
import type { Product } from '@/types';
import ProductDetails from '@/components/ProductDetails';

interface ProductPageProps {
  params: {
    id: string;
  };
}

async function getProduct(id: string): Promise<Product | null> {
  const apiUrl = `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/products/${id}`;
  try {
    const response = await fetch(apiUrl, { cache: 'no-store' });
    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error('Failed to fetch product');
    }
    return response.json();
  } catch (error) {
    console.error("Error fetching product:", error);
    return null;
  }
}

const ProductPage = async ({ params }: ProductPageProps) => {
  const product = await getProduct(params.id);

  if (!product) {
    return (
      <div className="container mx-auto text-center py-20">
        <h1 className="text-3xl font-bold">Product Not Found</h1>
        <p className="text-gray-500 mt-2">We couldn&apos;t find the product you&apos;re looking for.</p>
      </div>
    );
  }

  return (
    <div>
      <ProductDetails product={product} />
      
    </div>
  );
};

export default ProductPage;
