-- 1. Roles enum and table
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING ((select auth.uid()) = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

REVOKE EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) TO authenticated, service_role;

-- 2. Collections table
CREATE TABLE public.collections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.collections TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.collections TO authenticated;
GRANT ALL ON public.collections TO service_role;

ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Collections are publicly readable"
ON public.collections
FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "Admins can insert collections"
ON public.collections
FOR INSERT
TO authenticated
WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Admins can update collections"
ON public.collections
FOR UPDATE
TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')))
WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Admins can delete collections"
ON public.collections
FOR DELETE
TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')));

-- 3. Products table
CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  price_npr INTEGER NOT NULL CHECK (price_npr >= 0),
  collection_id UUID REFERENCES public.collections(id) ON DELETE SET NULL,
  images TEXT[] NOT NULL DEFAULT '{}',
  sizes TEXT[] NOT NULL DEFAULT ARRAY['S', 'M', 'L', 'XL', 'XXL'],
  colors TEXT[] NOT NULL DEFAULT ARRAY['Black'],
  is_new_arrival BOOLEAN NOT NULL DEFAULT false,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_sold_out BOOLEAN NOT NULL DEFAULT false,
  stock_quantity INTEGER NOT NULL DEFAULT 20 CHECK (stock_quantity >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX products_collection_id_idx ON public.products (collection_id);
CREATE INDEX products_created_at_idx ON public.products (created_at DESC);

GRANT SELECT ON public.products TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT ALL ON public.products TO service_role;

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Products are publicly readable"
ON public.products
FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "Admins can insert products"
ON public.products
FOR INSERT
TO authenticated
WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Admins can update products"
ON public.products
FOR UPDATE
TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')))
WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Admins can delete products"
ON public.products
FOR DELETE
TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')));

-- 4. Orders table
CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  delivery_address TEXT NOT NULL,
  city TEXT NOT NULL,
  payment_method TEXT NOT NULL DEFAULT 'cod' CHECK (payment_method IN ('cod', 'esewa', 'khalti', 'whatsapp')),
  payment_status TEXT NOT NULL DEFAULT 'Unpaid',
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Confirmed', 'Shipped', 'Delivered')),
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  subtotal_npr INTEGER NOT NULL CHECK (subtotal_npr >= 0),
  total_npr INTEGER NOT NULL CHECK (total_npr >= 0),
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX orders_created_at_idx ON public.orders (created_at DESC);

GRANT INSERT ON public.orders TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.orders TO authenticated;
GRANT ALL ON public.orders TO service_role;

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view all orders"
ON public.orders
FOR SELECT
TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Admins can update orders"
ON public.orders
FOR UPDATE
TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')))
WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Admins can delete orders"
ON public.orders
FOR DELETE
TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')));

-- 5. Storage policies for product-images bucket
CREATE POLICY "Product images are publicly accessible"
ON storage.objects
FOR SELECT
TO anon, authenticated
USING (bucket_id = 'product-images');

CREATE POLICY "Admins can upload product images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'product-images'
  AND (select public.has_role((select auth.uid()), 'admin'))
);

CREATE POLICY "Admins can update product images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'product-images'
  AND (select public.has_role((select auth.uid()), 'admin'))
);

CREATE POLICY "Admins can delete product images"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'product-images'
  AND (select public.has_role((select auth.uid()), 'admin'))
);

-- 6. Seed 6 collections
INSERT INTO public.collections (name, slug, description, image_url, sort_order) VALUES
  ('T-Shirts', 't-shirts', 'Heavyweight organic cotton tees cut with dropped shoulders and a relaxed drape.', '/images/col-tshirts.jpg', 1),
  ('Sweatshirts', 'sweatshirts', 'Brushed French terry crewnecks engineered for clean structure and everyday warmth.', '/images/col-sweatshirts.jpg', 2),
  ('Hoodies', 'hoodies', 'Double-lined 460 GSM fleece hoodies with a boxy, modern silhouette.', '/images/col-hoodies.jpg', 3),
  ('Shirts', 'shirts', 'Crisp poplin and structured overshirts tailored for effortless layering.', '/images/col-shirts.jpg', 4),
  ('Bottom Wear', 'bottom-wear', 'Wide-leg pleated trousers and relaxed utility pants built for movement.', '/images/col-bottomwear.jpg', 5),
  ('Unisex Essentials', 'unisex-essentials', 'Timeless monochrome foundations designed to pair seamlessly across every season.', '/images/col-essentials.jpg', 6);

-- 7. Seed 8 initial unisex products
INSERT INTO public.products (
  name, slug, description, price_npr, collection_id, images, sizes, colors, is_new_arrival, is_featured, is_sold_out, stock_quantity
)
SELECT
  v.name,
  v.slug,
  v.description,
  v.price_npr,
  c.id,
  v.images,
  v.sizes,
  v.colors,
  v.is_new_arrival,
  v.is_featured,
  false,
  v.stock_quantity
FROM (
  VALUES
    (
      'Heavyweight Boxy Tee',
      'heavyweight-boxy-tee',
      'Cut from 280 GSM combed cotton jersey with a high ribbed collar and clean dropped shoulders. Pre-shrunk for a consistent architectural drape.',
      2450,
      't-shirts',
      ARRAY['/images/prod-tee-black-1.jpg', '/images/prod-tee-black-2.jpg'],
      ARRAY['S', 'M', 'L', 'XL', 'XXL'],
      ARRAY['Obsidian Black', 'Chalk White', 'Ash Grey'],
      true,
      true,
      35
    ),
    (
      'Essential Raw Hem Tee',
      'essential-raw-hem-tee',
      'Minimalist unisex crew tee in warm off-white cotton with subtle tonal stitching and an elongated, relaxed torso.',
      2200,
      't-shirts',
      ARRAY['/images/prod-tee-white-1.jpg', '/images/col-tshirts.jpg'],
      ARRAY['S', 'M', 'L', 'XL', 'XXL'],
      ARRAY['Off-White', 'Obsidian Black'],
      true,
      false,
      28
    ),
    (
      'Structured Loopback Crewneck',
      'structured-loopback-crewneck',
      '420 GSM cotton loopback sweatshirt finished with wide double-rib cuffs and a clean collar line for effortless daily layering.',
      4650,
      'sweatshirts',
      ARRAY['/images/prod-sweatshirt-1.jpg', '/images/col-sweatshirts.jpg'],
      ARRAY['S', 'M', 'L', 'XL', 'XXL'],
      ARRAY['Heather Slate', 'Obsidian Black', 'Stone'],
      true,
      true,
      22
    ),
    (
      '460 GSM Studio Hoodie',
      '460-gsm-studio-hoodie',
      'Our signature heavyweight unisex hoodie with a double-layered hood, no-drawstring clean neckline, and structured kangaroo pocket.',
      5800,
      'hoodies',
      ARRAY['/images/prod-hoodie-1.jpg', '/images/col-hoodies.jpg'],
      ARRAY['S', 'M', 'L', 'XL', 'XXL'],
      ARRAY['Obsidian Black', 'Charcoal', 'Bone'],
      true,
      true,
      18
    ),
    (
      'Relaxed Poplin Overshirt',
      'relaxed-poplin-overshirt',
      'Crisp mid-weight cotton poplin overshirt with concealed placket, single chest pocket, and straight hem.',
      4400,
      'shirts',
      ARRAY['/images/prod-shirt-1.jpg', '/images/col-shirts.jpg'],
      ARRAY['S', 'M', 'L', 'XL', 'XXL'],
      ARRAY['Chalk White', 'Obsidian Black'],
      false,
      true,
      16
    ),
    (
      'Wide-Leg Pleated Trouser',
      'wide-leg-pleated-trouser',
      'Tailored unisex wide-leg trouser in breathable twill with deep front pleats and a clean concealed hook-and-bar closure.',
      5200,
      'bottom-wear',
      ARRAY['/images/prod-trouser-1.jpg', '/images/col-bottomwear.jpg'],
      ARRAY['S', 'M', 'L', 'XL', 'XXL'],
      ARRAY['Obsidian Black', 'Warm Grey'],
      false,
      true,
      20
    ),
    (
      'Monochrome Knit Zip Cardigan',
      'monochrome-knit-zip-cardigan',
      'Fine-gauge cotton-blend two-way zip cardigan designed as a sharp transitional layer for both minimal tailoring and streetwear.',
      5950,
      'unisex-essentials',
      ARRAY['/images/col-essentials.jpg', '/images/prod-sweatshirt-1.jpg'],
      ARRAY['S', 'M', 'L', 'XL'],
      ARRAY['Obsidian Black', 'Stone'],
      true,
      false,
      14
    ),
    (
      'Architectural Relaxed Cargo',
      'architectural-relaxed-cargo',
      'Minimal utility trousers with flush bellows pockets, matte tonal hardware, and adjustable ankle tabs.',
      5450,
      'bottom-wear',
      ARRAY['/images/col-bottomwear.jpg', '/images/prod-trouser-1.jpg'],
      ARRAY['S', 'M', 'L', 'XL', 'XXL'],
      ARRAY['Charcoal', 'Obsidian Black'],
      false,
      false,
      19
    )
) AS v(name, slug, description, price_npr, col_slug, images, sizes, colors, is_new_arrival, is_featured, stock_quantity)
JOIN public.collections c ON c.slug = v.col_slug;
