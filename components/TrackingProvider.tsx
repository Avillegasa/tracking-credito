'use client'

import React, { createContext, useContext, useRef, useCallback, useEffect } from 'react'
import {
  SessionTracker,
  FieldTracker,
  generarSessionId,
  guardarEnLocalStorage,
  limpiarLocalStorage
} from '@/lib/tracking'
import { EventoCampoData } from '@/lib/types'

interface TrackingContextType {
  sessionId: string
  sessionTracker: SessionTracker
  registrarEventoCampo: (evento: EventoCampoData) => Promise<void>
  finalizarSesion: () => void
}

const TrackingContext = createContext<TrackingContextType | null>(null)

export function TrackingProvider({ children }: { children: React.ReactNode }) {
  const sessionIdRef = useRef<string>(generarSessionId())
  const sessionTrackerRef = useRef<SessionTracker>(
    new SessionTracker(sessionIdRef.current)
  )
  const eventosBufferRef = useRef<EventoCampoData[]>([])
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    // Guardar sessionId en localStorage como backup
    guardarEnLocalStorage('tracking_session_id', sessionIdRef.current)

    return () => {
      // Cleanup
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current)
      }
      limpiarLocalStorage('tracking_session_id')
    }
  }, [])

  /**
   * Registra un evento de campo (con debouncing)
   */
  const registrarEventoCampo = useCallback(async (evento: EventoCampoData) => {
    // Agregar al buffer
    eventosBufferRef.current.push(evento)

    // Guardar backup en localStorage
    guardarEnLocalStorage(`tracking_evento_${evento.nombreCampo}`, evento)

    // Registrar en session tracker
    sessionTrackerRef.current.registrarCampoLlenado(evento.nombreCampo)

    // Debounced send (300ms)
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current)
    }

    debounceTimerRef.current = setTimeout(async () => {
      if (eventosBufferRef.current.length > 0) {
        try {
          // Enviar eventos al servidor
          const response = await fetch('/api/eventos', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              sessionId: sessionIdRef.current,
              eventos: eventosBufferRef.current,
            }),
          })

          if (response.ok) {
            // Limpiar buffer si fue exitoso
            eventosBufferRef.current = []
            limpiarLocalStorage(`tracking_evento_${evento.nombreCampo}`)
          } else {
            console.error('Error al enviar eventos:', await response.text())
          }
        } catch (error) {
          console.error('Error al enviar eventos:', error)
          // Los eventos quedan en el buffer para reintento
        }
      }
    }, 300)
  }, [])

  /**
   * Finaliza la sesión
   */
  const finalizarSesion = useCallback(() => {
    const metadata = sessionTrackerRef.current.finalizarSesion()
    guardarEnLocalStorage('tracking_session_metadata', metadata)
    return metadata
  }, [])

  const value: TrackingContextType = {
    sessionId: sessionIdRef.current,
    sessionTracker: sessionTrackerRef.current,
    registrarEventoCampo,
    finalizarSesion,
  }

  return (
    <TrackingContext.Provider value={value}>
      {children}
    </TrackingContext.Provider>
  )
}

/**
 * Hook para acceder al tracking context
 */
export function useTracking() {
  const context = useContext(TrackingContext)
  if (!context) {
    throw new Error('useTracking debe usarse dentro de TrackingProvider')
  }
  return context
}

/**
 * Hook para trackear un campo individual
 */
export function useFieldTracking(nombreCampo: string, esCampoNumerico: boolean = false) {
  const { registrarEventoCampo } = useTracking()
  const trackerRef = useRef<FieldTracker>(new FieldTracker(nombreCampo, esCampoNumerico))
  const ordenLlenadoRef = useRef<number>(0)

  const onFocus = useCallback((e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    trackerRef.current.onFocus(e.target.value)
  }, [])

  const onChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    trackerRef.current.onChange(e.target.value)
  }, [])

  const onKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    trackerRef.current.onKeyDown(e.key)
  }, [])

  const onBlur = useCallback(async (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const eventoData = trackerRef.current.onBlur(e.target.value)

    // Asignar orden de llenado (usar un contador simple en lugar de timestamp)
    if (ordenLlenadoRef.current === 0) {
      ordenLlenadoRef.current = Math.floor(Math.random() * 1000) + 1
    }
    eventoData.ordenLlenado = ordenLlenadoRef.current

    // Enviar evento
    await registrarEventoCampo(eventoData)

    // Resetear tracker para próximo focus
    trackerRef.current.reset()
  }, [registrarEventoCampo])

  return {
    onFocus,
    onChange,
    onKeyDown,
    onBlur,
  }
}

/**
 * Hook para trackear un select
 */
export function useSelectTracking(nombreCampo: string) {
  const { registrarEventoCampo } = useTracking()
  const trackerRef = useRef<FieldTracker>(new FieldTracker(nombreCampo, false))
  const ordenLlenadoRef = useRef<number>(0)
  const focusTimeRef = useRef<number>(0)

  const onOpenChange = useCallback((open: boolean) => {
    if (open) {
      focusTimeRef.current = Date.now()
      trackerRef.current.onFocus('')
    }
  }, [])

  const onValueChange = useCallback(async (value: string) => {
    trackerRef.current.onChange(value)

    // Para selects, enviamos inmediatamente después de la selección
    const eventoData = trackerRef.current.onBlur(value)

    if (ordenLlenadoRef.current === 0) {
      ordenLlenadoRef.current = Math.floor(Math.random() * 1000) + 1
    }
    eventoData.ordenLlenado = ordenLlenadoRef.current

    await registrarEventoCampo(eventoData)
    trackerRef.current.reset()
  }, [registrarEventoCampo])

  return {
    onOpenChange,
    onValueChange,
  }
}
