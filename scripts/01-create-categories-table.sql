-- Crear tabla de categorías
CREATE TABLE IF NOT EXISTS categories (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Crear índice para búsquedas por nombre
CREATE INDEX IF NOT EXISTS idx_categories_name ON categories(name);

-- Insertar categorías iniciales
INSERT INTO categories (name, description) VALUES
    ('Electrónicos', 'Dispositivos electrónicos y tecnología'),
    ('Ropa', 'Prendas de vestir y accesorios'),
    ('Hogar', 'Artículos para el hogar y decoración')
ON CONFLICT (name) DO NOTHING;
