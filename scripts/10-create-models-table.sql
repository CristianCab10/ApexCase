-- Crear tabla para modelos de celulares
CREATE TABLE IF NOT EXISTS models (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL UNIQUE,
  brand VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insertar algunos modelos iniciales
INSERT INTO models (name, brand) VALUES
  ('iPhone 15 Pro Max', 'Apple'),
  ('iPhone 15 Pro', 'Apple'),
  ('iPhone 15 Plus', 'Apple'),
  ('iPhone 15', 'Apple'),
  ('iPhone 14 Pro Max', 'Apple'),
  ('iPhone 14 Pro', 'Apple'),
  ('iPhone 14 Plus', 'Apple'),
  ('iPhone 14', 'Apple'),
  ('iPhone 13 Pro Max', 'Apple'),
  ('iPhone 13 Pro', 'Apple'),
  ('iPhone 13', 'Apple'),
  ('iPhone 12 Pro Max', 'Apple'),
  ('iPhone 12 Pro', 'Apple'),
  ('iPhone 12', 'Apple'),
  ('Samsung Galaxy S24 Ultra', 'Samsung'),
  ('Samsung Galaxy S24+', 'Samsung'),
  ('Samsung Galaxy S24', 'Samsung'),
  ('Samsung Galaxy S23 Ultra', 'Samsung'),
  ('Samsung Galaxy S23+', 'Samsung'),
  ('Samsung Galaxy S23', 'Samsung'),
  ('Samsung Galaxy A54', 'Samsung'),
  ('Samsung Galaxy A34', 'Samsung'),
  ('Xiaomi Redmi Note 13', 'Xiaomi'),
  ('Xiaomi Redmi Note 12', 'Xiaomi'),
  ('Motorola Edge 40', 'Motorola'),
  ('Motorola G84', 'Motorola');

-- Habilitar RLS
ALTER TABLE models ENABLE ROW LEVEL SECURITY;

-- Política para permitir lectura a todos los usuarios autenticados
CREATE POLICY "Allow read access to models" ON models
  FOR SELECT USING (auth.role() = 'authenticated');

-- Política para permitir inserción a usuarios autenticados
CREATE POLICY "Allow insert access to models" ON models
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Política para permitir actualización a usuarios autenticados
CREATE POLICY "Allow update access to models" ON models
  FOR UPDATE USING (auth.role() = 'authenticated');

-- Política para permitir eliminación a usuarios autenticados
CREATE POLICY "Allow delete access to models" ON models
  FOR DELETE USING (auth.role() = 'authenticated');
