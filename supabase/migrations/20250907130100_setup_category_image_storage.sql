-- Create the storage bucket for category images
INSERT INTO storage.buckets (id, name, public)
VALUES ('category_images', 'category_images', true)
ON CONFLICT (id) DO NOTHING;

-- Create policies for the category_images bucket
-- 1. Allow anonymous users to view images
CREATE POLICY "Allow public read access on category_images"
ON storage.objects FOR SELECT
TO anon
USING ( bucket_id = 'category_images' );

-- 2. Allow super_admins to upload images
CREATE POLICY "Allow super_admins to upload category images"
ON storage.objects FOR INSERT
WITH CHECK ( bucket_id = 'category_images' AND is_current_user_superadmin() );

-- 3. Allow super_admins to update images
CREATE POLICY "Allow super_admins to update category images"
ON storage.objects FOR UPDATE
USING ( bucket_id = 'category_images' AND is_current_user_superadmin() );

-- 4. Allow super_admins to delete images
CREATE POLICY "Allow super_admins to delete category images"
ON storage.objects FOR DELETE
USING ( bucket_id = 'category_images' AND is_current_user_superadmin() );
