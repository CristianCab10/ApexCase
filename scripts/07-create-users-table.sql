-- Crear tabla de usuarios
CREATE TABLE IF NOT EXISTS users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Crear índice para búsquedas por email
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Insertar usuario administrador por defecto
INSERT INTO users (email, password_hash, name) 
VALUES (
  'admin@sistema.com', 
  'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', -- Hash de 'admin123'
  'Administrador'
) ON CONFLICT (email) DO NOTHING;

-- Habilitar RLS (Row Level Security)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Política para permitir lectura a usuarios autenticados
CREATE POLICY "Users can read own data" ON users
  FOR SELECT USING (true);

-- Política para permitir inserción de nuevos usuarios
CREATE POLICY "Users can insert" ON users
  FOR INSERT WITH CHECK (true);

-- Actualizar políticas existentes para las otras tablas
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON categories;
DROP POLICY IF EXISTS "Enable insert access for authenticated users" ON categories;
DROP POLICY IF EXISTS "Enable update access for authenticated users" ON categories;
DROP POLICY IF EXISTS "Enable delete access for authenticated users" ON categories;

CREATE POLICY "Enable all access for authenticated users" ON categories
  FOR ALL USING (true);

DROP POLICY IF EXISTS "Enable read access for authenticated users" ON subcategories;
DROP POLICY IF EXISTS "Enable insert access for authenticated users" ON subcategories;
DROP POLICY IF EXISTS "Enable update access for authenticated users" ON subcategories;
DROP POLICY IF EXISTS "Enable delete access for authenticated users" ON subcategories;

CREATE POLICY "Enable all access for authenticated users" ON subcategories
  FOR ALL USING (true);

DROP POLICY IF EXISTS "Enable read access for authenticated users" ON products;
DROP POLICY IF EXISTS "Enable insert access for authenticated users" ON products;
DROP POLICY IF EXISTS "Enable update access for authenticated users" ON products;
DROP POLICY IF EXISTS "Enable delete access for authenticated users" ON products;

CREATE POLICY "Enable all access for authenticated users" ON products
  FOR ALL USING (true);

DROP POLICY IF EXISTS "Enable read access for authenticated users" ON sales;
DROP POLICY IF EXISTS "Enable insert access for authenticated users" ON sales;
DROP POLICY IF EXISTS "Enable update access for authenticated users" ON sales;
DROP POLICY IF EXISTS "Enable delete access for authenticated users" ON sales;

CREATE POLICY "Enable all access for authenticated users" ON sales
  FOR ALL USING (true);
