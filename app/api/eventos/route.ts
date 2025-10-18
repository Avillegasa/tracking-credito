import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { EventoCampoData } from '@/lib/types'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { sessionId, eventos } = body as {
      sessionId: string
      eventos: EventoCampoData[]
    }

    if (!sessionId || !eventos || !Array.isArray(eventos)) {
      return NextResponse.json(
        { error: 'Faltan campos requeridos o formato inválido' },
        { status: 400 }
      )
    }

    // Verificar o crear sesión metadata
    const { data: sesionExistente } = await supabase
      .from('sesiones_metadata')
      .select('id')
      .eq('session_id', sessionId)
      .single()

    if (!sesionExistente) {
      // Crear nueva sesión metadata si no existe
      await supabase
        .from('sesiones_metadata')
        .insert({
          session_id: sessionId,
          timestamp_inicio: new Date().toISOString(),
          user_agent: request.headers.get('user-agent') || 'unknown',
        })
    }

    // Procesar cada evento
    const resultados = []

    for (const evento of eventos) {
      // Buscar si ya existe un evento para este campo en esta sesión
      const { data: eventoExistente } = await supabase
        .from('eventos_campo')
        .select('id')
        .eq('session_id', sessionId)
        .eq('nombre_campo', evento.nombreCampo)
        .single()

      let eventoCampo

      if (eventoExistente) {
        // Actualizar evento existente
        const { data, error } = await supabase
          .from('eventos_campo')
          .update({
            timestamp_blur: evento.timestampBlur
              ? new Date(evento.timestampBlur).toISOString()
              : null,
            tiempo_en_campo_ms: evento.tiempoEnCampoMs,
            valor_final: evento.valorFinal,
            numero_ediciones: evento.numeroEdiciones,
            teclas_borrador: evento.teclasBorrador,
            cambio_porcentual: evento.cambioPorcentual,
            es_cambio_brusco: evento.esCambioBrusco,
          })
          .eq('id', eventoExistente.id)
          .select()
          .single()

        eventoCampo = data
      } else {
        // Crear nuevo evento - obtener solicitud_id si existe
        const { data: solicitud } = await supabase
          .from('solicitudes')
          .select('id')
          .eq('session_id', sessionId)
          .single()

        const { data, error } = await supabase
          .from('eventos_campo')
          .insert({
            session_id: sessionId,
            solicitud_id: solicitud?.id || '00000000-0000-0000-0000-000000000000',
            nombre_campo: evento.nombreCampo,
            timestamp_focus: new Date(evento.timestampFocus).toISOString(),
            timestamp_blur: evento.timestampBlur
              ? new Date(evento.timestampBlur).toISOString()
              : null,
            tiempo_en_campo_ms: evento.tiempoEnCampoMs,
            valor_inicial: evento.valorInicial,
            valor_final: evento.valorFinal,
            numero_ediciones: evento.numeroEdiciones,
            teclas_borrador: evento.teclasBorrador,
            cambio_porcentual: evento.cambioPorcentual,
            es_cambio_brusco: evento.esCambioBrusco,
            orden_llenado: evento.ordenLlenado,
          })
          .select()
          .single()

        if (error) {
          console.error('Error creando evento:', error)
        }
        eventoCampo = data
      }

      // Guardar historial de cambios
      if (eventoCampo && evento.historialCambios && evento.historialCambios.length > 0) {
        // Eliminar historial antiguo para este evento
        await supabase
          .from('historial_cambios')
          .delete()
          .eq('evento_campo_id', eventoCampo.id)

        // Crear nuevo historial
        await supabase
          .from('historial_cambios')
          .insert(
            evento.historialCambios.map((cambio) => ({
              evento_campo_id: eventoCampo.id,
              timestamp: new Date(cambio.timestamp).toISOString(),
              valor_anterior: cambio.valorAnterior,
              valor_nuevo: cambio.valorNuevo,
              tipo_cambio: cambio.tipoCambio,
            }))
          )
      }

      resultados.push({
        eventoCampoId: eventoCampo?.id,
        nombreCampo: evento.nombreCampo,
      })
    }

    return NextResponse.json({
      success: true,
      sessionId,
      eventosGuardados: resultados.length,
      eventos: resultados,
    })
  } catch (error) {
    console.error('Error al guardar eventos:', error)
    return NextResponse.json(
      { error: 'Error al guardar eventos', details: String(error) },
      { status: 500 }
    )
  }
}
