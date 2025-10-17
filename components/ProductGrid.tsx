'use client';

import React, { useState } from 'react';
import ProductCard from './ProductCard';
import { Product, Category } from '@/types';

interface ProductGridProps {
  products: Product[];
  categories: Category[];
  initialCategorySlug?: string;
}

const ProductGrid: React.FC<ProductGridProps> = ({ products, categories, initialCategorySlug }) => {
  const [activeCategory, setActiveCategory] = useState(initialCategorySlug || 'all');

  const filteredProducts = activeCategory === 'all'
    ? products
    : products.filter(p => p.category_slug === activeCategory);

  const allCategories = [{ slug: 'all', name: 'All' }, ...categories];

  return (
    <div>
      <div className="bg-gray-100  rounded-md w-full mb-12">
        <div className="container flex justify-center mx-auto">
            <div className="flex items-center py-4 overflow-x-auto space-x-4 px-4">
                {allCategories.map(category => (
                <button
                    key={category.slug}
                    onClick={() => setActiveCategory(category.slug)}
                    className={`flex-shrink-0 py-2 px-5 rounded-full font-medium text-base transition-colors duration-300 ${
                    activeCategory === category.slug
                        ? 'bg-orange-500 text-white shadow'
                        : 'bg-white text-gray-600 hover:bg-gray-200'
                    }`}
                >
                    {category.name}
                </button>
                ))}
            </div>
        </div>
      </div>

      {/* Products Grid */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {filteredProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center col-span-full py-16">
            <h2 className="text-2xl font-semibold">No Products Found</h2>
            <p className="text-gray-500 mt-2">Try selecting a different category.</p>
        </div>
      )}
    </div>
  );
};

export default ProductGrid;
