-- Drop the old triggers and the old function
DROP TRIGGER IF EXISTS handle_category_slug_insert ON public.categories;
DROP TRIGGER IF EXISTS handle_category_slug_update ON public.categories;
DROP TRIGGER IF EXISTS handle_product_slug_insert ON public.products;
DROP TRIGGER IF EXISTS handle_product_slug_update ON public.products;
DROP FUNCTION IF EXISTS set_slug_from_name();

-- Create a new, smarter function to ensure slug uniqueness
CREATE OR REPLACE FUNCTION set_slug_from_name_with_uniqueness()
RETURNS TRIGGER AS $$
DECLARE
  base_slug TEXT;
  new_slug TEXT;
  counter INT := 1;
  slug_exists BOOLEAN;
BEGIN
  -- Generate the base slug from the name
  base_slug := slugify(NEW.name);
  new_slug := base_slug;

  LOOP
    -- Check if the generated slug already exists in the target table
    EXECUTE format('SELECT EXISTS(SELECT 1 FROM %I WHERE slug = %L AND id != %L)', TG_TABLE_NAME, new_slug, COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid))
    INTO slug_exists;

    -- If the slug doesn't exist, we're done
    IF NOT slug_exists THEN
      EXIT;
    END IF;

    -- If it exists, increment the counter and append it to the slug
    counter := counter + 1;
    new_slug := base_slug || '-' || counter;
  END LOOP;

  -- Set the final, unique slug
  NEW.slug = new_slug;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Re-create triggers for the 'categories' table using the new function
CREATE TRIGGER handle_category_slug_insert
BEFORE INSERT ON public.categories
FOR EACH ROW
EXECUTE PROCEDURE set_slug_from_name_with_uniqueness();

CREATE TRIGGER handle_category_slug_update
BEFORE UPDATE OF name ON public.categories
FOR EACH ROW
WHEN (OLD.name IS DISTINCT FROM NEW.name)
EXECUTE PROCEDURE set_slug_from_name_with_uniqueness();

-- Re-create triggers for the 'products' table using the new function
CREATE TRIGGER handle_product_slug_insert
BEFORE INSERT ON public.products
FOR EACH ROW
EXECUTE PROCEDURE set_slug_from_name_with_uniqueness();

CREATE TRIGGER handle_product_slug_update
BEFORE UPDATE OF name ON public.products
FOR EACH ROW
WHEN (OLD.name IS DISTINCT FROM NEW.name)
EXECUTE PROCEDURE set_slug_from_name_with_uniqueness();
