-- Añadir la columna 'color' a la tabla 'products' si no existe
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='products' AND column_name='color') THEN
        ALTER TABLE products
        ADD COLUMN color TEXT;
        RAISE NOTICE 'Columna "color" añadida a la tabla "products".';
    ELSE
        RAISE NOTICE 'La columna "color" ya existe en la tabla "products". No se realizó ningún cambio.';
    END IF;
END
$$;
