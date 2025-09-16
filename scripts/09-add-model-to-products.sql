-- Agregar columna modelo a la tabla products
ALTER TABLE products ADD COLUMN IF NOT EXISTS model TEXT;

-- Crear índice para mejorar el rendimiento de las consultas por modelo
CREATE INDEX IF NOT EXISTS idx_products_model ON products (model);
