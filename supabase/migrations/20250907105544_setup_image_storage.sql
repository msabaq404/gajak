-- 1. Create a storage bucket for product images
-- We are setting it to public so that anyone can view the images.
INSERT INTO storage.buckets (id, name, public)
VALUES ('product_images', 'product_images', true)
ON CONFLICT (id) DO NOTHING;

-- 2. Set up Row Level Security (RLS) policies for the storage bucket
-- These policies control who can do what in the 'product_images' bucket.

-- 2.1. Policy for viewing images: Allow public access
-- This allows anyone to view the images, which is necessary for your website to display them.
CREATE POLICY "Allow public read access to product images"
ON storage.objects FOR SELECT
USING ( bucket_id = 'product_images' );

-- 2.2. Policy for uploading images: Only super_admins can upload
-- This uses the 'is_current_user_superadmin' function we created earlier.
CREATE POLICY "Allow super_admins to upload product images"
ON storage.objects FOR INSERT
WITH CHECK ( bucket_id = 'product_images' AND is_current_user_superadmin() );

-- 2.3. Policy for updating images: Only super_admins can update
CREATE POLICY "Allow super_admins to update product images"
ON storage.objects FOR UPDATE
USING ( bucket_id = 'product_images' AND is_current_user_superadmin() );

-- 2.4. Policy for deleting images: Only super_admins can delete
CREATE POLICY "Allow super_admins to delete product images"
ON storage.objects FOR DELETE
USING ( bucket_id = 'product_images' AND is_current_user_superadmin() );
