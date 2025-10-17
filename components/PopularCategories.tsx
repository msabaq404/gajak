import React from 'react';
import { Category } from '@/types';
import CategoriesCarousel from './CategoriesCarousel';

async function getCategories(): Promise<Category[]> {
  const apiUrl = `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/categories`;
  try {
    const response = await fetch(apiUrl, { cache: 'no-store' });
    if (!response.ok) {
      throw new Error('Failed to fetch categories');
    }
    return response.json();
  } catch (error) {
    console.error("Error fetching categories:", error);
    return [];
  }
}

const PopularCategories = async () => {
  const categories = await getCategories();

  return (
    <div className="py-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-8">
          Popular Categories
        </h2>
        {categories.length > 0 ? (
          <CategoriesCarousel categories={categories} />
        ) : (
          <div className="text-center text-gray-500">Could not load categories.</div>
        )}
      </div>
    </div>
  );
};

export default PopularCategories;
