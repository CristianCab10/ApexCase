-- Script para generar datos de ejemplo para importación
-- Este script crea algunas categorías y subcategorías adicionales para pruebas

INSERT INTO categories (name, description) VALUES
    ('Deportes', 'Artículos deportivos y equipamiento'),
    ('Libros', 'Libros y material de lectura'),
    ('Juguetes', 'Juguetes y entretenimiento infantil'),
    ('Salud', 'Productos de salud y bienestar'),
    ('Automóvil', 'Accesorios y repuestos para automóviles')
ON CONFLICT (name) DO NOTHING;

-- Insertar subcategorías para las nuevas categorías
INSERT INTO subcategories (name, category_id, description)
SELECT 
    subcategory_name,
    c.id,
    subcategory_description
FROM (
    VALUES 
        ('Fútbol', 'Deportes', 'Equipamiento de fútbol'),
        ('Basketball', 'Deportes', 'Equipamiento de basketball'),
        ('Natación', 'Deportes', 'Equipamiento de natación'),
        ('Ficción', 'Libros', 'Libros de ficción y novelas'),
        ('Técnicos', 'Libros', 'Libros técnicos y educativos'),
        ('Infantiles', 'Libros', 'Libros para niños'),
        ('Educativos', 'Juguetes', 'Juguetes educativos'),
        ('Electrónicos', 'Juguetes', 'Juguetes electrónicos'),
        ('Construcción', 'Juguetes', 'Juguetes de construcción'),
        ('Vitaminas', 'Salud', 'Vitaminas y suplementos'),
        ('Cuidado Personal', 'Salud', 'Productos de cuidado personal'),
        ('Primeros Auxilios', 'Salud', 'Botiquín y primeros auxilios'),
        ('Llantas', 'Automóvil', 'Llantas y neumáticos'),
        ('Aceites', 'Automóvil', 'Aceites y lubricantes'),
        ('Accesorios', 'Automóvil', 'Accesorios para automóvil')
) AS subcats(subcategory_name, category_name, subcategory_description)
JOIN categories c ON c.name = subcats.category_name
ON CONFLICT (name, category_id) DO NOTHING;
