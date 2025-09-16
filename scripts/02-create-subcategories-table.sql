-- Crear tabla de subcategorías
CREATE TABLE IF NOT EXISTS subcategories (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(name, category_id)
);

-- Crear índices
CREATE INDEX IF NOT EXISTS idx_subcategories_name ON subcategories(name);
CREATE INDEX IF NOT EXISTS idx_subcategories_category_id ON subcategories(category_id);

-- Insertar subcategorías iniciales
INSERT INTO subcategories (name, category_id, description)
SELECT 
    subcategory_name,
    c.id,
    subcategory_description
FROM (
    VALUES 
        ('Smartphones', 'Electrónicos', 'Teléfonos inteligentes y accesorios'),
        ('Laptops', 'Electrónicos', 'Computadoras portátiles'),
        ('Tablets', 'Electrónicos', 'Tabletas y accesorios'),
        ('Camisas', 'Ropa', 'Camisas para hombre y mujer'),
        ('Pantalones', 'Ropa', 'Pantalones y jeans'),
        ('Zapatos', 'Ropa', 'Calzado en general'),
        ('Muebles', 'Hogar', 'Muebles para el hogar'),
        ('Decoración', 'Hogar', 'Artículos decorativos')
) AS subcats(subcategory_name, category_name, subcategory_description)
JOIN categories c ON c.name = subcats.category_name
ON CONFLICT (name, category_id) DO NOTHING;
