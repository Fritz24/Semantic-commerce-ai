-- Enable the pgvector extension (must be done in Supabase Dashboard > Database > Extensions first)
CREATE EXTENSION IF NOT EXISTS vector;

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'skin',
  price NUMERIC(10,2) NOT NULL DEFAULT 0,
  brand TEXT,
  attributes JSONB DEFAULT '{}'::jsonb,
  color TEXT DEFAULT '',
  style TEXT DEFAULT '',
  popularity INTEGER DEFAULT 50 CHECK (popularity >= 0 AND popularity <= 100),
  image_url TEXT DEFAULT '',
  embedding VECTOR(384),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Index for vector similarity search
CREATE INDEX IF NOT EXISTS products_embedding_idx ON products
  USING ivfflat (embedding vector_cosine_ops) WITH (lists = 10);

-- Index for common filters
CREATE INDEX IF NOT EXISTS products_category_idx ON products (category);
CREATE INDEX IF NOT EXISTS products_brand_idx ON products (brand);
CREATE INDEX IF NOT EXISTS products_price_idx ON products (price);

-- RPC function: semantic similarity search
CREATE OR REPLACE FUNCTION match_products(
  query_embedding VECTOR(384),
  match_threshold FLOAT DEFAULT 0.3,
  match_count INT DEFAULT 10
)
RETURNS TABLE (
  id UUID,
  name TEXT,
  description TEXT,
  category TEXT,
  price NUMERIC,
  brand TEXT,
  attributes JSONB,
  color TEXT,
  style TEXT,
  popularity INTEGER,
  image_url TEXT,
  similarity FLOAT
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    p.id,
    p.name,
    p.description,
    p.category,
    p.price,
    p.brand,
    p.attributes,
    p.color,
    p.style,
    p.popularity,
    p.image_url,
    1 - (p.embedding <=> query_embedding) AS similarity
  FROM products p
  WHERE p.embedding IS NOT NULL
    AND 1 - (p.embedding <=> query_embedding) > match_threshold
  ORDER BY p.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

-- Auto-update updated_at on row changes
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- Row Level Security (allow all for now — lock down in production)
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read" ON products
  FOR SELECT USING (true);

CREATE POLICY "Allow public insert" ON products
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public update" ON products
  FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "Allow public delete" ON products
  FOR DELETE USING (true);

-- ═══════════════════════════════════════════════════════════════
-- Behavioral Analytics: Product Interactions
-- ═══════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS product_interactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  session_id TEXT NOT NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('view', 'click', 'favorite', 'cart', 'purchase')),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for fast aggregation
CREATE INDEX IF NOT EXISTS interactions_product_idx ON product_interactions (product_id);
CREATE INDEX IF NOT EXISTS interactions_session_idx ON product_interactions (session_id);
CREATE INDEX IF NOT EXISTS interactions_event_idx ON product_interactions (event_type);
CREATE INDEX IF NOT EXISTS interactions_created_idx ON product_interactions (created_at DESC);

-- RLS: allow public read/write for interactions
ALTER TABLE product_interactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read interactions" ON product_interactions
  FOR SELECT USING (true);

CREATE POLICY "Allow public insert interactions" ON product_interactions
  FOR INSERT WITH CHECK (true);

-- ═══════════════════════════════════════════════════════════════
-- Compute Popularity Score from behavioral signals
-- Weighted: view=1, click=2, favorite=5, cart=8, purchase=15
-- Returns 0–100 normalized score
-- ═══════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION compute_popularity(target_product_id UUID)
RETURNS INTEGER
LANGUAGE plpgsql
AS $$
DECLARE
  raw_score NUMERIC;
  max_score NUMERIC;
  normalized INTEGER;
BEGIN
  -- Weighted sum of interactions for this product
  SELECT COALESCE(SUM(
    CASE event_type
      WHEN 'view' THEN 1
      WHEN 'click' THEN 2
      WHEN 'favorite' THEN 5
      WHEN 'cart' THEN 8
      WHEN 'purchase' THEN 15
      ELSE 0
    END
  ), 0) INTO raw_score
  FROM product_interactions
  WHERE product_id = target_product_id;

  -- Get the max score across all products for normalization
  SELECT COALESCE(MAX(product_score), 1) INTO max_score
  FROM (
    SELECT SUM(
      CASE event_type
        WHEN 'view' THEN 1
        WHEN 'click' THEN 2
        WHEN 'favorite' THEN 5
        WHEN 'cart' THEN 8
        WHEN 'purchase' THEN 15
        ELSE 0
      END
    ) AS product_score
    FROM product_interactions
    GROUP BY product_id
  ) scores;

  -- Normalize to 0–100
  normalized := LEAST(ROUND((raw_score / max_score) * 100), 100);
  RETURN normalized;
END;
$$;

-- ═══════════════════════════════════════════════════════════════
-- ═══════════════════════════════════════════════════════════════
-- Behavioral Analytics: Search Feedback
-- Logs every search for admin-only gap detection
-- ═══════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS search_feedback (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  query TEXT NOT NULL,
  result_count INTEGER NOT NULL DEFAULT 0,
  top_product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  session_id TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE search_feedback ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read search_feedback" ON search_feedback FOR SELECT USING (true);
CREATE POLICY "Allow public insert search_feedback" ON search_feedback FOR INSERT WITH CHECK (true);

-- ═══════════════════════════════════════════════════════════════
-- CLOSING THE LOOP: Automatic Popularity Sync
-- ═══════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION sync_product_popularity()
RETURNS TRIGGER AS $$
BEGIN
  -- Perform calculation and update the main product row
  UPDATE products
  SET popularity = compute_popularity(NEW.product_id)
  WHERE id = NEW.product_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update popularity whenever a new interaction is logged
DROP TRIGGER IF EXISTS update_popularity_on_interaction ON product_interactions;
CREATE TRIGGER update_popularity_on_interaction
AFTER INSERT ON product_interactions
FOR EACH ROW
EXECUTE FUNCTION sync_product_popularity();

-- ═══════════════════════════════════════════════════════════════
-- STORAGE: Image Upload Bucket
-- ═══════════════════════════════════════════════════════════════

-- Ensure the products storage bucket exists
INSERT INTO storage.buckets (id, name, public) 
VALUES ('products', 'products', true) 
ON CONFLICT (id) DO NOTHING;

-- Policies for public reading and uploading
CREATE POLICY "Public Access" ON storage.objects FOR SELECT USING ( bucket_id = 'products' );
CREATE POLICY "Public Insert" ON storage.objects FOR INSERT WITH CHECK ( bucket_id = 'products' );
