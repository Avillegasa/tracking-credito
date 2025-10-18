import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

/**
 * Calcula el score de riesgo basado en el comportamiento del usuario
 */
function calcularScoreRiesgo(
  eventos: any[],
  sesionMetadata: any,
  solicitud: any
): number {
  let score = 0

  // Evento de ingreso mensual
  const eventoIngreso = eventos.find((e) => e.nombre_campo === 'ingresoMensual')
  if (eventoIngreso) {
    if (eventoIngreso.numero_ediciones > 2) {
      score += 20
    }
    if (eventoIngreso.es_cambio_brusco) {
      score += 20
    }
  }

  // Evento de monto solicitado
  const eventoMonto = eventos.find((e) => e.nombre_campo === 'montoSolicitado')
  if (eventoMonto) {
    if (eventoMonto.numero_ediciones > 2) {
      score += 15
    }
    if (eventoMonto.es_cambio_brusco) {
      score += 15
    }
  }

  // Campos revisitados
  const camposRevisitados = Array.isArray(sesionMetadata.campos_revisitados)
    ? sesionMetadata.campos_revisitados
    : []
  score += camposRevisitados.length * 10

  // Pausas detectadas
  if (sesionMetadata.pausas_detectadas > 3) {
    score += 10
  }

  // Tiempo total > 10 minutos
  if (solicitud.tiempo_total_segundos > 600) {
    score += 10
  }

  return Math.min(score, 100)
}

export async function GET(
  request: NextRequest,
  { params }: { params: { solicitudId: string } }
) {
  try {
    const { solicitudId } = params

    // Obtener solicitud
    const { data: solicitud, error: solicitudError } = await supabase
      .from('solicitudes')
      .select('*')
      .eq('id', solicitudId)
      .single()

    if (solicitudError || !solicitud) {
      return NextResponse.json(
        { error: 'Solicitud no encontrada' },
        { status: 404 }
      )
    }

    // Obtener eventos de campo
    const { data: eventos, error: eventosError } = await supabase
      .from('eventos_campo')
      .select('*')
      .eq('session_id', solicitud.session_id)
      .order('orden_llenado', { ascending: true })

    if (eventosError) {
      console.error('Error al obtener eventos:', eventosError)
    }

    // Obtener historial de cambios para cada evento
    const eventosConHistorial = await Promise.all(
      (eventos || []).map(async (evento) => {
        const { data: historial } = await supabase
          .from('historial_cambios')
          .select('*')
          .eq('evento_campo_id', evento.id)
          .order('timestamp', { ascending: true })

        return {
          ...evento,
          historial_cambios: historial || []
        }
      })
    )

    // Obtener sesión metadata
    const { data: sesionMetadata } = await supabase
      .from('sesiones_metadata')
      .select('*')
      .eq('session_id', solicitud.session_id)
      .single()

    // Calcular score de riesgo
    const scoreRiesgo = calcularScoreRiesgo(eventosConHistorial || [], sesionMetadata || {}, solicitud)

    // Determinar nivel de riesgo
    let nivelRiesgo: 'bajo' | 'medio' | 'alto'
    if (scoreRiesgo < 30) {
      nivelRiesgo = 'bajo'
    } else if (scoreRiesgo <= 60) {
      nivelRiesgo = 'medio'
    } else {
      nivelRiesgo = 'alto'
    }

    // Calcular métricas
    const eventosArray = eventosConHistorial || []
    const camposMasEditados = eventosArray
      .map((e) => ({
        campo: e.nombre_campo,
        ediciones: e.numero_ediciones,
      }))
      .sort((a, b) => b.ediciones - a.ediciones)
      .slice(0, 5)

    const camposConCambiosBruscos = eventosArray
      .filter((e) => e.es_cambio_brusco)
      .map((e) => e.nombre_campo)

    const tiemposValidos = eventosArray
      .filter((e) => e.tiempo_en_campo_ms !== null && e.tiempo_en_campo_ms > 0)
      .map((e) => e.tiempo_en_campo_ms!)

    const tiempoPromedioPorCampo =
      tiemposValidos.length > 0
        ? tiemposValidos.reduce((a, b) => a + b, 0) / tiemposValidos.length
        : 0

    const campoMasLento =
      eventosArray.length > 0
        ? eventosArray.reduce((prev, current) =>
            (current.tiempo_en_campo_ms || 0) > (prev.tiempo_en_campo_ms || 0)
              ? current
              : prev
          )
        : null

    // Transformar los datos de snake_case a camelCase para el frontend
    const solicitudTransformada = {
      id: solicitud.id,
      sessionId: solicitud.session_id,
      nombreCompleto: solicitud.nombre_completo,
      fechaNacimiento: solicitud.fecha_nacimiento,
      ingresoMensual: solicitud.ingreso_mensual,
      montoSolicitado: solicitud.monto_solicitado,
      plazoMeses: solicitud.plazo_meses,
      ocupacion: solicitud.ocupacion,
      direccion: solicitud.direccion,
      telefono: solicitud.telefono,
      email: solicitud.email,
      timestampInicio: solicitud.timestamp_inicio,
      timestampFin: solicitud.timestamp_fin,
      tiempoTotalSegundos: solicitud.tiempo_total_segundos,
      createdAt: solicitud.created_at,
    }

    const eventosTransformados = eventosArray.map((e: any) => ({
      id: e.id,
      nombreCampo: e.nombre_campo,
      timestampFocus: e.timestamp_focus,
      timestampBlur: e.timestamp_blur,
      tiempoEnCampoMs: e.tiempo_en_campo_ms,
      valorInicial: e.valor_inicial,
      valorFinal: e.valor_final,
      numeroEdiciones: e.numero_ediciones,
      teclasBorrador: e.teclas_borrador,
      cambioPorcentual: e.cambio_porcentual,
      esCambioBrusco: e.es_cambio_brusco,
      ordenLlenado: e.orden_llenado,
      historialCambios: (e.historial_cambios || []).map((h: any) => ({
        id: h.id,
        timestamp: h.timestamp,
        valorAnterior: h.valor_anterior,
        valorNuevo: h.valor_nuevo,
        tipoCambio: h.tipo_cambio,
      })),
    }))

    const sesionTransformada = sesionMetadata ? {
      id: sesionMetadata.id,
      sessionId: sesionMetadata.session_id,
      timestampInicio: sesionMetadata.timestamp_inicio,
      timestampFin: sesionMetadata.timestamp_fin,
      duracionTotalMs: sesionMetadata.duracion_total_ms,
      pausasDetectadas: sesionMetadata.pausas_detectadas,
      cambiosTab: sesionMetadata.cambios_tab,
      camposRevisitados: sesionMetadata.campos_revisitados || [],
      ordenLlenado: sesionMetadata.orden_llenado || [],
      userAgent: sesionMetadata.user_agent,
    } : {}

    return NextResponse.json({
      solicitud: solicitudTransformada,
      eventos: eventosTransformados,
      sesionMetadata: sesionTransformada,
      scoreRiesgo,
      nivelRiesgo,
      metricas: {
        camposMasEditados,
        camposConCambiosBruscos,
        tiempoPromedioPorCampo,
        campoMasLento: campoMasLento
          ? {
              campo: campoMasLento.nombre_campo,
              tiempo: campoMasLento.tiempo_en_campo_ms || 0,
            }
          : null,
      },
    })
  } catch (error) {
    console.error('Error al obtener análisis:', error)
    return NextResponse.json(
      { error: 'Error al obtener análisis', details: String(error) },
      { status: 500 }
    )
  }
}
