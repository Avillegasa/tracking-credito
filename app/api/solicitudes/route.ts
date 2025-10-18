import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { sessionId, formData, metadata } = body

    if (!sessionId || !formData || !metadata) {
      return NextResponse.json(
        { error: 'Faltan campos requeridos' },
        { status: 400 }
      )
    }

    // Calcular tiempo total en segundos
    const tiempoTotalSegundos = Math.floor(
      (metadata.timestampFin - metadata.timestampInicio) / 1000
    )

    // Crear la solicitud
    const { data: solicitud, error: solicitudError } = await supabase
      .from('solicitudes')
      .insert({
        session_id: sessionId,
        nombre_completo: formData.nombreCompleto,
        fecha_nacimiento: formData.fechaNacimiento,
        ingreso_mensual: formData.ingresoMensual,
        monto_solicitado: formData.montoSolicitado,
        plazo_meses: formData.plazoMeses,
        ocupacion: formData.ocupacion,
        direccion: formData.direccion,
        telefono: formData.telefono,
        email: formData.email,
        timestamp_inicio: new Date(metadata.timestampInicio).toISOString(),
        timestamp_fin: new Date(metadata.timestampFin).toISOString(),
        tiempo_total_segundos: tiempoTotalSegundos,
      })
      .select()
      .single()

    if (solicitudError) {
      console.error('Error al crear solicitud:', solicitudError)
      console.error('Detalles completos:', JSON.stringify(solicitudError, null, 2))
      console.error('Body enviado:', JSON.stringify({
        session_id: sessionId,
        nombre_completo: formData.nombreCompleto,
        fecha_nacimiento: formData.fechaNacimiento,
        ingreso_mensual: formData.ingresoMensual,
        monto_solicitado: formData.montoSolicitado,
        plazo_meses: formData.plazoMeses,
      }, null, 2))
      return NextResponse.json(
        {
          error: 'Error al crear solicitud en base de datos',
          details: solicitudError.message,
          code: solicitudError.code,
          hint: solicitudError.hint
        },
        { status: 500 }
      )
    }

    // Actualizar la sesión metadata con toda la información
    await supabase
      .from('sesiones_metadata')
      .update({
        solicitud_id: solicitud.id,
        timestamp_fin: new Date(metadata.timestampFin).toISOString(),
        duracion_total_ms: metadata.duracionTotalMs || (metadata.timestampFin - metadata.timestampInicio),
        pausas_detectadas: metadata.pausasDetectadas || 0,
        cambios_tab: metadata.cambiosTab || 0,
        campos_revisitados: metadata.camposRevisitados || [],
        orden_llenado: metadata.ordenLlenado || [],
      })
      .eq('session_id', sessionId)

    // Actualizar todos los eventos con el solicitud_id correcto
    const { error: updateEventosError } = await supabase
      .from('eventos_campo')
      .update({ solicitud_id: solicitud.id })
      .eq('session_id', sessionId)

    if (updateEventosError) {
      console.error('Error al actualizar eventos con solicitud_id:', updateEventosError)
    }

    return NextResponse.json({
      success: true,
      solicitudId: solicitud.id,
      sessionId: solicitud.session_id,
    })
  } catch (error) {
    console.error('Error al crear solicitud:', error)
    return NextResponse.json(
      { error: 'Error al procesar la solicitud', details: String(error) },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const limit = parseInt(searchParams.get('limit') || '10')
    const offset = parseInt(searchParams.get('offset') || '0')

    const { data: solicitudes, error: solicitudesError } = await supabase
      .from('solicitudes')
      .select('id, session_id, nombre_completo, ingreso_mensual, monto_solicitado, plazo_meses, created_at, tiempo_total_segundos')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (solicitudesError) {
      console.error('Error al obtener solicitudes:', solicitudesError)
      return NextResponse.json(
        { error: 'Error al obtener solicitudes' },
        { status: 500 }
      )
    }

    const { count } = await supabase
      .from('solicitudes')
      .select('*', { count: 'exact', head: true })

    return NextResponse.json({
      solicitudes: solicitudes.map(s => ({
        id: s.id,
        sessionId: s.session_id,
        nombreCompleto: s.nombre_completo,
        ingresoMensual: s.ingreso_mensual,
        montoSolicitado: s.monto_solicitado,
        plazoMeses: s.plazo_meses,
        createdAt: s.created_at,
        tiempoTotalSegundos: s.tiempo_total_segundos,
      })),
      total: count || 0,
      limit,
      offset,
    })
  } catch (error) {
    console.error('Error al obtener solicitudes:', error)
    return NextResponse.json(
      { error: 'Error al obtener solicitudes' },
      { status: 500 }
    )
  }
}
