-- Eliminar políticas existentes de la tabla models
DROP POLICY IF EXISTS "Allow read access to models" ON models;
DROP POLICY IF EXISTS "Allow insert access to models" ON models;
DROP POLICY IF EXISTS "Allow update access to models" ON models;
DROP POLICY IF EXISTS "Allow delete access to models" ON models;

-- Crear política que permite todas las operaciones (consistente con otras tablas)
CREATE POLICY "Allow all operations on models" ON models
    FOR ALL USING (true) WITH CHECK (true);
