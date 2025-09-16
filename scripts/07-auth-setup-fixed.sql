-- Habilitar Row Level Security en todas las tablas
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE subcategories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;

-- Políticas para la tabla categories
CREATE POLICY "Users can view categories" ON categories
    FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can insert categories" ON categories
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update categories" ON categories
    FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can delete categories" ON categories
    FOR DELETE USING (auth.uid() IS NOT NULL);

-- Políticas para la tabla subcategories
CREATE POLICY "Users can view subcategories" ON subcategories
    FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can insert subcategories" ON subcategories
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update subcategories" ON subcategories
    FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can delete subcategories" ON subcategories
    FOR DELETE USING (auth.uid() IS NOT NULL);

-- Políticas para la tabla products
CREATE POLICY "Users can view products" ON products
    FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can insert products" ON products
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update products" ON products
    FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can delete products" ON products
    FOR DELETE USING (auth.uid() IS NOT NULL);

-- Políticas para la tabla sales
CREATE POLICY "Users can view sales" ON sales
    FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can insert sales" ON sales
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update sales" ON sales
    FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can delete sales" ON sales
    FOR DELETE USING (auth.uid() IS NOT NULL);
