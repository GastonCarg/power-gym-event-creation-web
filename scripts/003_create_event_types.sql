-- =====================================================
-- Script: 003_create_event_types.sql
-- Descripción: Crea la tabla event_types con RLS
-- Autor: Power Gym Admin
-- Fecha: 2025-11-26
-- =====================================================

-- Crear tabla event_types
CREATE TABLE IF NOT EXISTS public.event_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  icon TEXT, -- Nombre del icono de lucide-react (ej: 'Dumbbell', 'Swords')
  color TEXT, -- Color hex (ej: '#e74c3c') o nombre de color
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  CONSTRAINT event_types_name_not_empty CHECK (char_length(name) > 0)
);

-- Crear índice para búsquedas por nombre
CREATE INDEX IF NOT EXISTS idx_event_types_name ON public.event_types(name);

-- Crear índice para filtrar activos
CREATE INDEX IF NOT EXISTS idx_event_types_is_active ON public.event_types(is_active);

-- Habilitar Row Level Security
ALTER TABLE public.event_types ENABLE ROW LEVEL SECURITY;

-- Política RLS: Todos pueden VER tipos activos
CREATE POLICY "event_types_select_active" ON public.event_types
  FOR SELECT
  USING (is_active = true);

-- Política RLS: Solo ADMIN puede INSERT, UPDATE y DELETE
CREATE POLICY "event_types_admin_all" ON public.event_types
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Crear o reemplazar función para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Crear trigger para updated_at en event_types
DROP TRIGGER IF EXISTS update_event_types_updated_at ON public.event_types;
CREATE TRIGGER update_event_types_updated_at
  BEFORE UPDATE ON public.event_types
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Insertar datos iniciales (seed data)
INSERT INTO public.event_types (name, description, icon, color) VALUES
  ('Taekwondo', 'Clases y torneos de Taekwondo para todos los niveles', 'Swords', '#e74c3c'),
  ('Simulación de Disparos', 'Entrenamiento de tiro táctico y simulación', 'Target', '#3498db'),
  ('Defensa Personal', 'Técnicas de defensa personal y autoprotección', 'Shield', '#2ecc71'),
  ('Fitness', 'Entrenamiento físico y acondicionamiento general', 'Dumbbell', '#f39c12'),
  ('Artes Marciales', 'Diversas disciplinas de artes marciales mixtas', 'Flame', '#9b59b6'),
  ('Otro', 'Otros tipos de eventos especiales', 'Circle', '#95a5a6')
ON CONFLICT (name) DO NOTHING;

-- Mensaje de confirmación
DO $$
BEGIN
  RAISE NOTICE 'Tabla event_types creada exitosamente con % registros iniciales',
    (SELECT COUNT(*) FROM public.event_types);
END $$;
