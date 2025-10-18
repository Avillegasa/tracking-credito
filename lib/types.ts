import { z } from 'zod'

// Tipos de cambio en campos
export type TipoCambio = 'adicion' | 'borrado' | 'reemplazo_completo' | 'reemplazo_parcial'

export type DireccionCambio = 'aumento' | 'disminucion' | 'sin_cambio'

// Schema de validación para el formulario
export const solicitudSchema = z.object({
  nombreCompleto: z.string().min(3, 'Nombre debe tener al menos 3 caracteres'),
  fechaNacimiento: z.string().refine((date) => {
    const edad = new Date().getFullYear() - new Date(date).getFullYear()
    return edad >= 18 && edad <= 80
  }, 'Debe ser mayor de 18 años'),
  ingresoMensual: z.number()
    .min(1000, 'Ingreso mínimo: $1,000')
    .max(1000000, 'Ingreso máximo: $1,000,000'),
  montoSolicitado: z.number()
    .min(5000, 'Monto mínimo: $5,000')
    .max(500000, 'Monto máximo: $500,000'),
  plazoMeses: z.number().int().refine((val) => [12, 24, 36, 48].includes(val), {
    message: 'Plazo debe ser 12, 24, 36 o 48 meses'
  }),
  ocupacion: z.string().min(3, 'Ocupación requerida'),
  direccion: z.string().min(10, 'Dirección completa requerida'),
  telefono: z.string().regex(/^\d{10}$/, 'Teléfono debe tener 10 dígitos'),
  email: z.string().email('Email inválido'),
})

export type SolicitudFormData = z.infer<typeof solicitudSchema>

// Tipos para tracking
export interface CambioDetalle {
  timestamp: number
  valorAnterior: string
  valorNuevo: string
  tipoCambio: TipoCambio
}

export interface EventoCampoData {
  nombreCampo: string
  timestampFocus: number
  timestampBlur?: number
  tiempoEnCampoMs?: number
  valorInicial: string
  valorFinal: string
  numeroEdiciones: number
  teclasBorrador: number
  cambioPorcentual?: number
  esCambioBrusco: boolean
  ordenLlenado?: number
  historialCambios: CambioDetalle[]
}

export interface SesionMetadataData {
  sessionId: string
  timestampInicio: number
  timestampFin?: number
  duracionTotalMs?: number
  pausasDetectadas: number
  cambiosTab: number
  camposRevisitados: string[]
  ordenLlenado: string[]
  userAgent: string
}

export interface SolicitudCompleta {
  id: string
  sessionId: string
  nombreCompleto: string
  fechaNacimiento: string
  ingresoMensual: number
  montoSolicitado: number
  plazoMeses: number
  ocupacion: string
  direccion: string
  telefono: string
  email: string
  timestampInicio: string
  timestampFin: string
  tiempoTotalSegundos: number
  createdAt: string
}

// Tipos para dashboard
export interface EventoCampoConHistorial {
  id: string
  nombreCampo: string
  timestampFocus: string
  timestampBlur?: string
  tiempoEnCampoMs?: number
  valorInicial?: string
  valorFinal?: string
  numeroEdiciones: number
  teclasBorrador: number
  cambioPorcentual?: number
  esCambioBrusco: boolean
  ordenLlenado?: number
  historialCambios: {
    id: string
    timestamp: string
    valorAnterior?: string
    valorNuevo?: string
    tipoCambio: string
  }[]
}

export interface AnalisisCompleto {
  solicitud: SolicitudCompleta
  eventos: EventoCampoConHistorial[]
  sesionMetadata: SesionMetadataData & { id: string }
  scoreRiesgo: number
  nivelRiesgo: 'bajo' | 'medio' | 'alto'
  metricas: {
    camposMasEditados: { campo: string; ediciones: number }[]
    camposConCambiosBruscos: string[]
    tiempoPromedioPorCampo: number
    campoMasLento: { campo: string; tiempo: number }
  }
}

// Niveles de riesgo
export const getNivelRiesgo = (score: number): 'bajo' | 'medio' | 'alto' => {
  if (score < 30) return 'bajo'
  if (score <= 60) return 'medio'
  return 'alto'
}

// Colores para niveles de riesgo
export const getRiesgoColor = (nivel: 'bajo' | 'medio' | 'alto') => {
  switch (nivel) {
    case 'bajo':
      return 'text-green-600 bg-green-50 border-green-200'
    case 'medio':
      return 'text-yellow-600 bg-yellow-50 border-yellow-200'
    case 'alto':
      return 'text-red-600 bg-red-50 border-red-200'
  }
}
