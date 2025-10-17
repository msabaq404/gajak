-- Drop existing policies if they exist, to start fresh
DROP POLICY IF EXISTS "Allow all users to view categories" ON public.categories;
DROP POLICY IF EXISTS "Allow super_admins to perform all actions on categories" ON public.categories;

DROP POLICY IF EXISTS "Allow all users to view products" ON public.products;
DROP POLICY IF EXISTS "Allow super_admins to perform all actions on products" ON public.products;

-- Enable RLS on the tables if it's not already enabled
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Create policies for the 'categories' table
CREATE POLICY "Allow all users to view categories"
ON public.categories
FOR SELECT
USING (true);

CREATE POLICY "Allow super_admins to perform all actions on categories"
ON public.categories
FOR ALL -- Covers INSERT, UPDATE, DELETE
USING (is_current_user_superadmin())
WITH CHECK (is_current_user_superadmin());

-- Create policies for the 'products' table
CREATE POLICY "Allow all users to view products"
ON public.products
FOR SELECT
USING (true);

CREATE POLICY "Allow super_admins to perform all actions on products"
ON public.products
FOR ALL -- Covers INSERT, UPDATE, DELETE
USING (is_current_user_superadmin())
WITH CHECK (is_current_user_superadmin());
