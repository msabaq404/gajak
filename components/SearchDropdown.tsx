'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Product } from '@/types';
import { usePathname, useRouter } from 'next/navigation';

interface SearchDropdownProps {
  results: Pick<Product, 'name' | 'slug' | 'image_url'>[];
}

const SearchDropdown = ({ results }: SearchDropdownProps) => {
  const router = useRouter();

  // This component now only renders the list, logic is in SearchBar
  return (
    <div className="max-h-[60vh] overflow-y-auto">
      <div className="p-2">
        <p className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase">Products</p>
        <ul>
          {results.map((product) => (
            <li key={product.slug}>
              <Link
                href={`/products/${product.slug}`}
                className="flex items-center p-3 rounded-lg hover:bg-orange-50 transition-colors"
              >
                <div className="relative w-14 h-14 rounded-md overflow-hidden mr-4 border bg-gray-50">
                  <Image
                    src={product.image_url || '/file.svg'}
                    alt={product.name}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
                <span className="font-medium text-gray-800">{product.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default SearchDropdown;
