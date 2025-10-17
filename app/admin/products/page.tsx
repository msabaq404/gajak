'use client';

import { useState, useEffect } from 'react';
import ProductForm from '@/components/admin/ProductForm';
import ProductTable from '@/components/admin/ProductTable';
import type { Product } from '@/types';
import LoadingSpinner from '@/components/LoadingSpinner';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';

const AdminProductsPage = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [editingProduct, setEditingProduct] = useState<Product | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/products');
      if (!res.ok) throw new Error('Failed to fetch products');
      const data = await res.json();
      // The API now returns a flattened 'category' field
      const formattedData = data.map((p: Product) => ({ ...p, category: p.category_slug || 'N/A' }));
      setProducts(formattedData);
    } catch (error) {
      console.error(error);
      // You should add a user-facing error message here (e.g., using a toast library)
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleFormSubmit = async (
    productData: Omit<Product, 'id' | 'created_at' | 'updated_at' | 'category' | 'category_slug' | 'slug'>,
    imageFile?: File
  ) => {
    setIsSubmitting(true);
    const supabase = createClientComponentClient();
    let finalImageUrl = productData.image_url;

    // 1. Handle image upload if a new file is provided
    if (imageFile) {
      const fileName = `${Date.now()}-${imageFile.name}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('product_images')
        .upload(fileName, imageFile, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) {
        console.error('Error uploading image:', uploadError);
        alert('Failed to upload image. Please try again.');
        setIsSubmitting(false);
        return;
      }
      
      // 2. Get the public URL of the uploaded image
      const { data: urlData } = supabase.storage
        .from('product_images')
        .getPublicUrl(uploadData.path);
      
      finalImageUrl = urlData.publicUrl;
    }

    // 3. Prepare the final product data
    const finalProductData = {
      ...productData,
      image_url: finalImageUrl,
    };

    // 4. Send data to your API route (POST or PUT)
    const method = editingProduct ? 'PUT' : 'POST';
    const url = editingProduct ? `/api/products/${editingProduct.id}` : '/api/products';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(finalProductData),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Something went wrong');
      }

      await fetchProducts(); // Refresh the product list
      setEditingProduct(undefined); // Reset form
    } catch (error) {
      console.error('Failed to submit product:', error);
      alert(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Failed to delete product');
        await fetchProducts(); // Refresh list
      } catch (error) {
        console.error(error);
        // Add a user-facing error message here
      }
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Manage Products</h1>
      <ProductForm
        onSubmit={handleFormSubmit}
        initialData={editingProduct}
        isSubmitting={isSubmitting}
      />
      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <ProductTable products={products} onEdit={handleEdit} onDelete={handleDelete} />
      )}
    </div>
  );
};

export default AdminProductsPage;
