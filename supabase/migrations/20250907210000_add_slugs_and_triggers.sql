-- Enable the unaccent extension to handle special characters
CREATE EXTENSION IF NOT EXISTS "unaccent";

-- Function to create a slug from a given text
CREATE OR REPLACE FUNCTION slugify(
  "value" TEXT
)
RETURNS TEXT AS $$
  -- 1. trim whitespace
  -- 2. replace non-alphanumeric characters with a hyphen
  -- 3. unaccent (replace special characters with their ASCII equivalent)
  -- 4. lowercase
  -- 5. remove duplicate hyphens
  -- 6. remove leading/trailing hyphens
  SELECT trim(both '-' from regexp_replace(lower(unaccent("value")), '[^a-z0-9\-_]+', '-', 'gi'));
$$ LANGUAGE SQL IMMUTABLE;

-- Function to set the slug from the name column
CREATE OR REPLACE FUNCTION set_slug_from_name()
RETURNS TRIGGER AS $$
BEGIN
  NEW.slug = slugify(NEW.name);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add slug column to categories
ALTER TABLE public.categories ADD COLUMN slug TEXT;
ALTER TABLE public.categories ADD CONSTRAINT categories_slug_key UNIQUE (slug);

-- Add trigger to categories to automatically update the slug
CREATE TRIGGER handle_category_slug_insert
BEFORE INSERT ON public.categories
FOR EACH ROW
EXECUTE PROCEDURE set_slug_from_name();

CREATE TRIGGER handle_category_slug_update
BEFORE UPDATE OF name ON public.categories
FOR EACH ROW
WHEN (OLD.name IS DISTINCT FROM NEW.name)
EXECUTE PROCEDURE set_slug_from_name();

-- Add slug column to products
ALTER TABLE public.products ADD COLUMN slug TEXT;
ALTER TABLE public.products ADD CONSTRAINT products_slug_key UNIQUE (slug);

-- Add trigger to products to automatically update the slug
CREATE TRIGGER handle_product_slug_insert
BEFORE INSERT ON public.products
FOR EACH ROW
EXECUTE PROCEDURE set_slug_from_name();

CREATE TRIGGER handle_product_slug_update
BEFORE UPDATE OF name ON public.products
FOR EACH ROW
WHEN (OLD.name IS DISTINCT FROM NEW.name)
EXECUTE PROCEDURE set_slug_from_name();

-- Backfill existing slugs
UPDATE public.categories SET slug = slugify(name) WHERE slug IS NULL;
UPDATE public.products SET slug = slugify(name) WHERE slug IS NULL;
