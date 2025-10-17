import Image from "next/image";
import Link from "next/link";
import ProductCard from "../components/ProductCard";
import PopularCategories from "../components/PopularCategories";
import { Product } from "@/types";

async function getPopularProducts(): Promise<Product[]> {
  // Construct the full URL for server-side fetching
  const apiUrl = `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/products?is_popular=true`;
  try {
    const response = await fetch(apiUrl, { cache: 'no-store' }); 
    if (!response.ok) {
      throw new Error('Failed to fetch popular products');
    }
    return response.json();
  } catch (error) {
    console.error("Error fetching popular products:", error);
    return []; 
  }
}

export default async function Home() {
  const popularProducts = await getPopularProducts();

  return (
    <main>
      {/* Hero Section */}
      <section className="relative h-[560px] w-full">
        <Image
          src="/hero.png"
          alt="Delicious food"
          layout="fill"
          objectFit="cover"
          quality={100}
        />
        <div className="absolute text-shadow-2xs text-shadow-black text-white bg-black/40 inset-0 flex flex-col items-center justify-center text-center p-4">
          <h1 className="text-4xl md:text-6xl font-bold mb-4">
            Discover Authentic Flavors
          </h1>
          <p className="text-lg  md:text-xl mb-8 max-w-2xl">
            Experience the taste of tradition with our handcrafted food products, made with love and the finest ingredients.
          </p>
          <Link
            href="/products"
            className="bg-orange-500 text-shadow-none hover:bg-orange-600 text-white font-bold py-3 px-8 rounded-full text-lg transition duration-300"
          >
            Shop Now
          </Link>
        </div>
      </section>

      {/* Best Sellers Section */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-8">
          Our Best Sellers
        </h2>
        
        {/* Products Grid */}
        {popularProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 place-content-center gap-8">
            {popularProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-500">Could not load popular products at this time.</div>
        )}

        <PopularCategories />

      </div>
    </main>
  );
}
