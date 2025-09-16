-- Habilitar Row Level Security en todas las tablas
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE subcategories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;

-- Políticas para la tabla categories
CREATE POLICY "Users can view their own categories" ON categories
    FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can insert their own categories" ON categories
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update their own categories" ON categories
    FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can delete their own categories" ON categories
    FOR DELETE USING (auth.uid() IS NOT NULL);

-- Políticas para la tabla subcategories
CREATE POLICY "Users can view their own subcategories" ON subcategories
    FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can insert their own subcategories" ON subcategories
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update their own subcategories" ON subcategories
    FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can delete their own subcategories" ON subcategories
    FOR DELETE USING (auth.uid() IS NOT NULL);

-- Políticas para la tabla products
CREATE POLICY "Users can view their own products" ON products
    FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can insert their own products" ON products
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update their own products" ON products
    FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can delete their own products" ON products
    FOR DELETE USING (auth.uid() IS NOT NULL);

-- Políticas para la tabla sales
CREATE POLICY "Users can view their own sales" ON sales
    FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can insert their own sales" ON sales
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update their own sales" ON sales
    FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can delete their own sales" ON sales
    FOR DELETE USING (auth.uid() IS NOT NULL);

-- Crear función para obtener el ID del usuario actual
CREATE OR REPLACE FUNCTION auth.uid() RETURNS uuid
    LANGUAGE sql STABLE
    AS $$
  SELECT 
    COALESCE(
        nullif(current_setting('request.jwt.claim.sub', true), ''),
        (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')
    )::uuid
$$;
