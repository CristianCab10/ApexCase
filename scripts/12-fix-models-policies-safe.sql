-- Corregir políticas RLS de la tabla models de forma segura
-- Este script maneja el caso donde las políticas ya existen

-- Eliminar políticas existentes si existen
DROP POLICY IF EXISTS "Allow all operations on models" ON models;
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON models;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON models;
DROP POLICY IF EXISTS "Enable update for authenticated users" ON models;
DROP POLICY IF EXISTS "Enable delete for authenticated users" ON models;

-- Crear política simple que permite todas las operaciones
CREATE POLICY "Allow all operations on models" ON models
    FOR ALL 
    USING (true) 
    WITH CHECK (true);

-- Verificar que RLS esté habilitado
ALTER TABLE models ENABLE ROW LEVEL SECURITY;
