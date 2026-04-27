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
