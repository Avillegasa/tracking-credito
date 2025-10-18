-- Script de configuración de Supabase para sistema de tracking de formularios
-- Ejecutar este script en el SQL Editor de Supabase

-- Habilitar extensión UUID si no está habilitada
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tabla: solicitudes
CREATE TABLE IF NOT EXISTS solicitudes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID UNIQUE NOT NULL,
  nombre_completo TEXT NOT NULL,
  fecha_nacimiento DATE NOT NULL,
  ingreso_mensual NUMERIC(12, 2) NOT NULL,
  monto_solicitado NUMERIC(12, 2) NOT NULL,
  plazo_meses INTEGER NOT NULL,
  ocupacion TEXT NOT NULL,
  direccion TEXT NOT NULL,
  telefono TEXT NOT NULL,
  email TEXT NOT NULL,
  timestamp_inicio TIMESTAMPTZ NOT NULL,
  timestamp_fin TIMESTAMPTZ NOT NULL,
  tiempo_total_segundos INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla: eventos_campo
CREATE TABLE IF NOT EXISTS eventos_campo (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  solicitud_id UUID NOT NULL REFERENCES solicitudes(id) ON DELETE CASCADE,
  session_id UUID NOT NULL,
  nombre_campo TEXT NOT NULL,
  timestamp_focus TIMESTAMPTZ NOT NULL,
  timestamp_blur TIMESTAMPTZ,
  tiempo_en_campo_ms INTEGER,
  valor_inicial TEXT,
  valor_final TEXT,
  numero_ediciones INTEGER DEFAULT 0,
  teclas_borrador INTEGER DEFAULT 0,
  cambio_porcentual NUMERIC(10, 2),
  es_cambio_brusco BOOLEAN DEFAULT FALSE,
  orden_llenado INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla: historial_cambios
CREATE TABLE IF NOT EXISTS historial_cambios (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  evento_campo_id UUID NOT NULL REFERENCES eventos_campo(id) ON DELETE CASCADE,
  timestamp TIMESTAMPTZ NOT NULL,
  valor_anterior TEXT,
  valor_nuevo TEXT,
  tipo_cambio TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT tipo_cambio_valido CHECK (tipo_cambio IN ('adicion', 'borrado', 'reemplazo_completo', 'reemplazo_parcial'))
);

-- Tabla: sesiones_metadata
CREATE TABLE IF NOT EXISTS sesiones_metadata (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID UNIQUE NOT NULL,
  solicitud_id UUID UNIQUE REFERENCES solicitudes(id) ON DELETE SET NULL,
  timestamp_inicio TIMESTAMPTZ NOT NULL,
  timestamp_fin TIMESTAMPTZ,
  duracion_total_ms INTEGER,
  pausas_detectadas INTEGER DEFAULT 0,
  cambios_tab INTEGER DEFAULT 0,
  campos_revisitados JSONB DEFAULT '[]'::jsonb,
  orden_llenado JSONB DEFAULT '[]'::jsonb,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para optimizar consultas
CREATE INDEX IF NOT EXISTS idx_eventos_solicitud ON eventos_campo(solicitud_id);
CREATE INDEX IF NOT EXISTS idx_eventos_session ON eventos_campo(session_id);
CREATE INDEX IF NOT EXISTS idx_historial_evento ON historial_cambios(evento_campo_id);
CREATE INDEX IF NOT EXISTS idx_sesiones_session ON sesiones_metadata(session_id);
CREATE INDEX IF NOT EXISTS idx_solicitudes_created ON solicitudes(created_at DESC);

-- Función para calcular score de riesgo
CREATE OR REPLACE FUNCTION calcular_score_riesgo(p_solicitud_id UUID)
RETURNS INTEGER AS $$
DECLARE
  v_score INTEGER := 0;
  v_ingreso_ediciones INTEGER;
  v_monto_ediciones INTEGER;
  v_ingreso_cambio_brusco BOOLEAN;
  v_monto_cambio_brusco BOOLEAN;
  v_campos_revisitados INTEGER;
  v_pausas INTEGER;
  v_tiempo_total INTEGER;
BEGIN
  -- Obtener ediciones en ingreso_mensual
  SELECT COALESCE(numero_ediciones, 0), COALESCE(es_cambio_brusco, FALSE)
  INTO v_ingreso_ediciones, v_ingreso_cambio_brusco
  FROM eventos_campo
  WHERE solicitud_id = p_solicitud_id AND nombre_campo = 'ingreso_mensual'
  LIMIT 1;

  -- Obtener ediciones en monto_solicitado
  SELECT COALESCE(numero_ediciones, 0), COALESCE(es_cambio_brusco, FALSE)
  INTO v_monto_ediciones, v_monto_cambio_brusco
  FROM eventos_campo
  WHERE solicitud_id = p_solicitud_id AND nombre_campo = 'monto_solicitado'
  LIMIT 1;

  -- Obtener metadata de sesión
  SELECT
    COALESCE(jsonb_array_length(campos_revisitados), 0),
    COALESCE(pausas_detectadas, 0)
  INTO v_campos_revisitados, v_pausas
  FROM sesiones_metadata sm
  JOIN solicitudes s ON s.session_id = sm.session_id
  WHERE s.id = p_solicitud_id
  LIMIT 1;

  -- Obtener tiempo total
  SELECT tiempo_total_segundos
  INTO v_tiempo_total
  FROM solicitudes
  WHERE id = p_solicitud_id;

  -- Calcular score
  IF v_ingreso_ediciones > 2 THEN
    v_score := v_score + 20;
  END IF;

  IF v_ingreso_cambio_brusco THEN
    v_score := v_score + 20;
  END IF;

  IF v_monto_ediciones > 2 THEN
    v_score := v_score + 15;
  END IF;

  IF v_monto_cambio_brusco THEN
    v_score := v_score + 15;
  END IF;

  v_score := v_score + (v_campos_revisitados * 10);

  IF v_pausas > 3 THEN
    v_score := v_score + 10;
  END IF;

  IF v_tiempo_total > 600 THEN -- más de 10 minutos
    v_score := v_score + 10;
  END IF;

  RETURN LEAST(v_score, 100); -- Cap at 100
END;
$$ LANGUAGE plpgsql;

-- Desactivar Row Level Security (RLS) para permitir acceso público al formulario
-- IMPORTANTE: Esto permite que cualquiera pueda insertar y leer datos
-- Si necesitas autenticación, activa RLS y crea políticas específicas

ALTER TABLE solicitudes DISABLE ROW LEVEL SECURITY;
ALTER TABLE eventos_campo DISABLE ROW LEVEL SECURITY;
ALTER TABLE historial_cambios DISABLE ROW LEVEL SECURITY;
ALTER TABLE sesiones_metadata DISABLE ROW LEVEL SECURITY;

-- Si en el futuro necesitas autenticación, puedes habilitar RLS así:
-- ALTER TABLE solicitudes ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE eventos_campo ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE historial_cambios ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE sesiones_metadata ENABLE ROW LEVEL SECURITY;
--
-- Y crear políticas como:
-- CREATE POLICY "Permitir inserciones públicas" ON solicitudes FOR INSERT WITH CHECK (true);
-- CREATE POLICY "Permitir lectura pública" ON solicitudes FOR SELECT USING (true);

-- Datos seed de ejemplo (OPCIONAL - descomentar para pruebas)
/*
INSERT INTO solicitudes (session_id, nombre_completo, fecha_nacimiento, ingreso_mensual, monto_solicitado, plazo_meses, ocupacion, direccion, telefono, email, timestamp_inicio, timestamp_fin, tiempo_total_segundos)
VALUES
  (uuid_generate_v4(), 'Juan Pérez García', '1985-05-15', 15000.00, 50000.00, 24, 'Ingeniero de Software', 'Av. Reforma 123, CDMX', '5512345678', 'juan.perez@email.com', NOW() - INTERVAL '10 minutes', NOW(), 600),
  (uuid_generate_v4(), 'María López Hernández', '1990-08-22', 25000.00, 100000.00, 36, 'Gerente de Ventas', 'Calle Insurgentes 456, Guadalajara', '3398765432', 'maria.lopez@email.com', NOW() - INTERVAL '15 minutes', NOW(), 900);
*/

-- Comentarios en tablas
COMMENT ON TABLE solicitudes IS 'Almacena las solicitudes de crédito completadas';
COMMENT ON TABLE eventos_campo IS 'Registra cada interacción con los campos del formulario';
COMMENT ON TABLE historial_cambios IS 'Guarda el historial detallado de cambios en cada campo';
COMMENT ON TABLE sesiones_metadata IS 'Metadata de la sesión de usuario durante el llenado del formulario';

COMMENT ON FUNCTION calcular_score_riesgo IS 'Calcula un score de riesgo (0-100) basado en el comportamiento del usuario';
