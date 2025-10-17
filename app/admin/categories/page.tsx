'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CategoryTable } from '@/components/admin/CategoryTable';
import { CategoryForm } from '@/components/admin/CategoryForm';
import { Category } from '@/types';
import { PlusCircle } from 'lucide-react';
import LoadingSpinner from '@/components/LoadingSpinner';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { v4 as uuidv4 } from 'uuid';

export default function CategoryPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  

  const fetchCategories = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/categories');
      if (!response.ok) {
        throw new Error('Failed to fetch categories');
      }
      const data = await response.json();
      setCategories(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleCreateNew = () => {
    setSelectedCategory(null);
    setIsFormVisible(true);
  };

  const handleEdit = (category: Category) => {
    setSelectedCategory(category);
    setIsFormVisible(true);
  };

  const handleCancel = () => {
    setIsFormVisible(false);
    setSelectedCategory(null);
  };

  const handleSave = async (categoryData: Omit<Category, 'id' | 'created_at' | 'slug'>, imageFile?: File) => {
    setIsSubmitting(true);
    setError(null);
    const supabase = createClientComponentClient();
    const method = selectedCategory ? 'PUT' : 'POST';
    const url = selectedCategory ? `/api/categories/${selectedCategory.id}` : '/api/categories';

    try {
      let imageUrl = categoryData.image_url;

      if (imageFile) {
        const filePath = `${uuidv4()}-${imageFile.name}`;
        const { error: uploadError } = await supabase.storage
          .from('category_images')
          .upload(filePath, imageFile, {
            cacheControl: '3600',
            upsert: true, // Overwrite file with same name, useful for updates
          });

        if (uploadError) {
          throw new Error(`Image upload failed: ${uploadError.message}`);
        }

        const { data: urlData } = supabase.storage
          .from('category_images')
          .getPublicUrl(filePath);
        
        if (!urlData) {
            throw new Error('Failed to get public URL for the image.');
        }
        imageUrl = urlData.publicUrl;
      }

      const finalCategoryData = { ...categoryData, image_url: imageUrl };

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(finalCategoryData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save category');
      }

      await fetchCategories(); // Refresh the list
      handleCancel();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this category?')) {
      return;
    }

    try {
      const response = await fetch(`/api/categories/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete category');
      }

      await fetchCategories(); 
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <div className="text-red-500">Error: {error}</div>;
  }

  return (
    <div className="space-y-6">
      {isFormVisible ? (
        <CategoryForm
          category={selectedCategory}
          onSave={handleSave}
          onCancel={handleCancel}
          isSubmitting={isSubmitting}
        />
      ) : (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Manage Categories</CardTitle>
            <Button onClick={handleCreateNew}>
              <PlusCircle className="mr-2 h-4 w-4" /> Add New
            </Button>
          </CardHeader>
          <CardContent>
            <CategoryTable
              categories={categories}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}

