import React from 'react';
import { Product, Category } from '@/types';
import ProductGrid from '@/components/ProductGrid';
import LoadingSpinner from '@/components/LoadingSpinner';

async function getProducts(): Promise<Product[]> {
  const url = `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/products`;
 
  try {
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) throw new Error('Failed to fetch products');
    return response.json();
  } catch (error) {
    console.error("Error fetching products:", error);
    return [];
  }
}

async function getCategories(): Promise<Category[]> {
  const apiUrl = `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/categories`;
  try {
    const response = await fetch(apiUrl, { cache: 'no-store' });
    if (!response.ok) throw new Error('Failed to fetch categories');
    return response.json();
  } catch (error) {
    console.error("Error fetching categories:", error);
    return [];
  }
}

interface ProductsPageProps {
  searchParams: { [key: string]: string | string[] | undefined };
}

const ProductsPage = async ({ searchParams }: ProductsPageProps) => {
  const categorySlug = searchParams.category;
  const products = await getProducts();
  const categories = await getCategories();

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {categories.length > 0 ? (
        <ProductGrid products={products} categories={categories} initialCategorySlug={categorySlug as string | undefined} />
      ) : (
        <div className="flex flex-col items-center justify-center min-h-[50vh]">
            <LoadingSpinner />
            <p className="mt-4 text-gray-600">Loading products and categories...</p>
        </div>
      )}
    </div>
  );
};

export default ProductsPage;
