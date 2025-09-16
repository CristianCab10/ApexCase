-- Habilitar Row Level Security (RLS) para todas las tablas
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE subcategories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;

-- Políticas para permitir todas las operaciones (puedes ajustar según tus necesidades)
-- Categorías
CREATE POLICY "Allow all operations on categories" ON categories
    FOR ALL USING (true) WITH CHECK (true);

-- Subcategorías
CREATE POLICY "Allow all operations on subcategories" ON subcategories
    FOR ALL USING (true) WITH CHECK (true);

-- Productos
CREATE POLICY "Allow all operations on products" ON products
    FOR ALL USING (true) WITH CHECK (true);

-- Ventas
CREATE POLICY "Allow all operations on sales" ON sales
    FOR ALL USING (true) WITH CHECK (true);
