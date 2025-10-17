'use client';

import React from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import Image from 'next/image';
import Link from 'next/link';
import { Category } from '@/types';

interface CategoriesCarouselProps {
  categories: Category[];
}


const CategoriesCarousel: React.FC<CategoriesCarouselProps> = ({ categories }) => {
  const [emblaRef] = useEmblaCarousel({ loop: true, align: 'start' }, [
  ]);

  return (
    <div className="overflow-hidden" ref={emblaRef}>
      <div className="flex justify-center -ml-4">
        {categories.map((category) => (
          <div key={category.id} className="flex-[0_0_50%] sm:flex-[0_0_33.33%] md:flex-[0_0_25%] lg:flex-[0_0_20%] pl-4 py-2">
            <Link 
              href={`/products?category=${category.slug}`} 
              className="group block relative w-full aspect-[4/3] overflow-hidden rounded-xl shadow-md transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
            >
              <Image
                src={category.image_url || '/file.svg'}
                alt={category.name}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 20vw"
                objectFit="cover"
                className="transition-transform duration-500 ease-in-out group-hover:scale-110"
                onError={(e) => { e.currentTarget.src = '/file.svg'; }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
              <h3 className="absolute bottom-0 left-0 p-4 text-white font-bold text-lg md:text-xl drop-shadow-md">
                {category.name}
              </h3>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CategoriesCarousel;
