'use client';

import { useState, FormEvent, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import type { Product, Category } from '@/types';
import Image from 'next/image';

interface ProductFormProps {
  onSubmit: (product: Omit<Product, 'id' | 'created_at' | 'updated_at' | 'category' | 'category_slug' | 'slug'>, imageFile?: File) => void;
  initialData?: Product;
  isSubmitting: boolean;
}

const ProductForm = ({ onSubmit, initialData, isSubmitting }: ProductFormProps) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState<string | number>('');
  const [stock, setStock] = useState(0);
  const [isPopular, setIsPopular] = useState(false);
  const [categoryId, setCategoryId] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | undefined>(undefined);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch('/api/categories');
        if (!res.ok) throw new Error('Failed to fetch categories');
        const data = await res.json();
        setCategories(data);
      } catch (error) {
        console.error(error);
        // Handle error (e.g., show a toast message)
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    if (initialData) {
      setName(initialData.name || '');
      setDescription(initialData.description || '');
      setPrice(initialData.price || '');
      setStock(initialData.stock || 0);
      setIsPopular(initialData.is_popular || false);
      setCategoryId(initialData.category_id || '');
      setImageUrl(initialData.image_url || null);
      setImagePreview(initialData.image_url || null); // Set preview for existing image
    } else {
      // Reset form when there is no initial data (i.e., for creating a new product)
      setName('');
      setDescription('');
      setPrice('');
      setStock(0);
      setCategoryId('');
      setIsPopular(false);
      setImageUrl(null);
      setImageFile(undefined);
      setImagePreview(null);
    }
  }, [initialData]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!categoryId) {
      alert('Please select a category.');
      return;
    }
    const productData = { 
      name, 
      description: description || null, 
      price: Number(price), 
      stock: Number(stock), 
      is_popular: isPopular,
      category_id: categoryId, 
      image_url: imageUrl || '' // Keep existing image url if no new one is uploaded
    };
    onSubmit(productData, imageFile);
  };

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle>{initialData?.id ? 'Edit Product' : 'Add New Product'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="name">Product Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Gajak Roll"
                required
                disabled={isSubmitting}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select onValueChange={setCategoryId} value={categoryId} disabled={isSubmitting}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 col-span-full">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. A delicious sweet treat made with sesame and jaggery."
                disabled={isSubmitting}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="price">Price</Label>
              <Input
                id="price"
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g. 250"
                required
                disabled={isSubmitting}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="stock">Stock</Label>
              <Input
                id="stock"
                type="number"
                value={stock}
                onChange={(e) => setStock(Number(e.target.value))}
                placeholder="e.g. 100"
                required
                disabled={isSubmitting}
              />
            </div>
            <div className="flex items-center space-x-2 pt-8">
              <Switch id="is-popular" checked={isPopular} onCheckedChange={setIsPopular} disabled={isSubmitting} />
              <Label htmlFor="is-popular" className="text-base">Mark as Popular</Label>
            </div>
            <div className="space-y-2 col-span-full">
              <Label htmlFor="image">Product Image</Label>
              <Input
                id="image"
                type="file"
                onChange={handleImageChange}
                accept="image/*"
                disabled={isSubmitting}
              />
              {imagePreview && (
                <div className="mt-4 relative w-32 h-32">
                  <Image
                    src={imagePreview}
                    alt="Product preview"
                    layout="fill"
                    objectFit="cover"
                    className="rounded-md"
                  />
                </div>
              )}
            </div>
          </div>
          <div className="flex justify-end mt-6">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting 
                ? (initialData?.id ? 'Updating...' : 'Adding...') 
                : (initialData?.id ? 'Update Product' : 'Add Product')}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default ProductForm;
