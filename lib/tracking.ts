import { TipoCambio, CambioDetalle, EventoCampoData } from './types'

/**
 * Determina el tipo de cambio entre dos valores de string
 */
export function detectarTipoCambio(valorAnterior: string, valorNuevo: string): TipoCambio {
  if (!valorAnterior && valorNuevo) return 'adicion'
  if (valorAnterior && !valorNuevo) return 'borrado'

  const anterior = valorAnterior || ''
  const nuevo = valorNuevo || ''

  // Si el nuevo valor contiene todo el anterior
  if (nuevo.includes(anterior) && nuevo.length > anterior.length) {
    return 'adicion'
  }

  // Si el anterior contiene todo el nuevo (se borró algo)
  if (anterior.includes(nuevo) && nuevo.length < anterior.length) {
    return 'borrado'
  }

  // Si tienen caracteres en común pero no es adición ni borrado
  let caracteresComunes = 0
  const maxLength = Math.max(anterior.length, nuevo.length)

  for (let i = 0; i < Math.min(anterior.length, nuevo.length); i++) {
    if (anterior[i] === nuevo[i]) {
      caracteresComunes++
    } else {
      break
    }
  }

  const similitud = caracteresComunes / maxLength

  if (similitud > 0.3) {
    return 'reemplazo_parcial'
  }

  return 'reemplazo_completo'
}

/**
 * Calcula el cambio porcentual entre dos números
 */
export function calcularCambioPorcentual(valorInicial: number, valorFinal: number): number {
  if (valorInicial === 0) {
    return valorFinal > 0 ? 100 : 0
  }
  return ((valorFinal - valorInicial) / valorInicial) * 100
}

/**
 * Determina si un cambio es brusco (mayor al 50%)
 */
export function esCambioBrusco(cambioPorcentual: number): boolean {
  return Math.abs(cambioPorcentual) > 50
}

/**
 * Extrae valor numérico de un string (para campos de moneda)
 */
export function extraerNumero(valor: string): number | null {
  const numero = parseFloat(valor.replace(/[^0-9.-]/g, ''))
  return isNaN(numero) ? null : numero
}

/**
 * Clase para trackear un campo individual
 */
export class FieldTracker {
  private nombreCampo: string
  private timestampFocus: number | null = null
  private valorInicial: string = ''
  private valorActual: string = ''
  private numeroSesionesEdicion: number = 0 // Contador de sesiones (focus->edit->blur)
  private teclasBorrador: number = 0
  private historialCambios: CambioDetalle[] = []
  private esCampoNumerico: boolean
  private huboEdicionEnEstaSesion: boolean = false // Flag para saber si editó en este focus

  constructor(nombreCampo: string, esCampoNumerico: boolean = false) {
    this.nombreCampo = nombreCampo
    this.esCampoNumerico = esCampoNumerico
  }

  /**
   * Maneja el evento focus en el campo
   */
  onFocus(valorInicial: string = '') {
    this.timestampFocus = Date.now()
    this.valorInicial = valorInicial
    this.valorActual = valorInicial
    this.huboEdicionEnEstaSesion = false // Reset flag al entrar al campo
  }

  /**
   * Maneja cambios en el valor del campo
   */
  onChange(nuevoValor: string) {
    if (this.valorActual !== nuevoValor) {
      const cambio: CambioDetalle = {
        timestamp: Date.now(),
        valorAnterior: this.valorActual,
        valorNuevo: nuevoValor,
        tipoCambio: detectarTipoCambio(this.valorActual, nuevoValor)
      }

      this.historialCambios.push(cambio)
      this.huboEdicionEnEstaSesion = true // Marcar que hubo edición
      this.valorActual = nuevoValor
    }
  }

  /**
   * Maneja teclas de borrado (backspace/delete)
   */
  onKeyDown(key: string) {
    if (key === 'Backspace' || key === 'Delete') {
      this.teclasBorrador++
    }
  }

  /**
   * Maneja el evento blur y retorna los datos del evento
   */
  onBlur(valorFinal: string): EventoCampoData {
    const timestampBlur = Date.now()
    const tiempoEnCampoMs = this.timestampFocus
      ? timestampBlur - this.timestampFocus
      : 0

    // Incrementar sesiones solo si hubo edición en esta sesión
    if (this.huboEdicionEnEstaSesion) {
      this.numeroSesionesEdicion++
    }

    let cambioPorcentual: number | undefined
    let esBrusco = false

    if (this.esCampoNumerico) {
      const numInicial = extraerNumero(this.valorInicial)
      const numFinal = extraerNumero(valorFinal)

      if (numInicial !== null && numFinal !== null) {
        cambioPorcentual = calcularCambioPorcentual(numInicial, numFinal)
        esBrusco = esCambioBrusco(cambioPorcentual)
      }
    }

    return {
      nombreCampo: this.nombreCampo,
      timestampFocus: this.timestampFocus || Date.now(),
      timestampBlur,
      tiempoEnCampoMs,
      valorInicial: this.valorInicial,
      valorFinal,
      numeroEdiciones: this.numeroSesionesEdicion,
      teclasBorrador: this.teclasBorrador,
      cambioPorcentual,
      esCambioBrusco: esBrusco,
      historialCambios: this.historialCambios
    }
  }

  /**
   * Resetea el tracker (NO resetea numeroSesionesEdicion porque es acumulativo)
   */
  reset() {
    this.timestampFocus = null
    this.valorInicial = ''
    this.valorActual = ''
    this.teclasBorrador = 0
    this.historialCambios = []
    this.huboEdicionEnEstaSesion = false
    // NO reseteamos numeroSesionesEdicion porque es acumulativo entre focus/blur
  }
}

/**
 * Clase para trackear toda la sesión del formulario
 */
export class SessionTracker {
  private sessionId: string
  private timestampInicio: number
  private timestampFin: number | null = null
  private pausasDetectadas: number = 0
  private cambiosTab: number = 0
  private camposRevisitados: Set<string> = new Set()
  private ordenLlenado: string[] = []
  private ultimaActividad: number
  private pausaTimeout: NodeJS.Timeout | null = null
  private readonly PAUSA_THRESHOLD_MS = 30000 // 30 segundos

  constructor(sessionId: string) {
    this.sessionId = sessionId
    this.timestampInicio = Date.now()
    this.ultimaActividad = Date.now()
    this.setupVisibilityDetection()
    this.setupActivityDetection()
  }

  /**
   * Detecta cuando el usuario cambia de tab/ventana
   */
  private setupVisibilityDetection() {
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          this.cambiosTab++
        }
      })
    }
  }

  /**
   * Detecta pausas largas en la actividad
   */
  private setupActivityDetection() {
    this.resetPausaTimer()
  }

  /**
   * Resetea el timer de pausa
   */
  resetPausaTimer() {
    if (this.pausaTimeout) {
      clearTimeout(this.pausaTimeout)
    }

    this.pausaTimeout = setTimeout(() => {
      this.pausasDetectadas++
      this.resetPausaTimer()
    }, this.PAUSA_THRESHOLD_MS)
  }

  /**
   * Registra actividad del usuario
   */
  registrarActividad() {
    this.ultimaActividad = Date.now()
    this.resetPausaTimer()
  }

  /**
   * Registra que un campo fue llenado
   */
  registrarCampoLlenado(nombreCampo: string) {
    // Si ya está en el orden, significa que lo revisitó
    if (this.ordenLlenado.includes(nombreCampo)) {
      this.camposRevisitados.add(nombreCampo)
    } else {
      this.ordenLlenado.push(nombreCampo)
    }
    this.registrarActividad()
  }

  /**
   * Finaliza la sesión y retorna metadata
   */
  finalizarSesion() {
    this.timestampFin = Date.now()

    if (this.pausaTimeout) {
      clearTimeout(this.pausaTimeout)
    }

    return {
      sessionId: this.sessionId,
      timestampInicio: this.timestampInicio,
      timestampFin: this.timestampFin,
      duracionTotalMs: this.timestampFin - this.timestampInicio,
      pausasDetectadas: this.pausasDetectadas,
      cambiosTab: this.cambiosTab,
      camposRevisitados: Array.from(this.camposRevisitados),
      ordenLlenado: this.ordenLlenado,
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown'
    }
  }

  /**
   * Obtiene el estado actual de la sesión
   */
  getEstado() {
    return {
      sessionId: this.sessionId,
      timestampInicio: this.timestampInicio,
      duracionActual: Date.now() - this.timestampInicio,
      pausasDetectadas: this.pausasDetectadas,
      cambiosTab: this.cambiosTab,
      camposLlenados: this.ordenLlenado.length,
      camposRevisitados: this.camposRevisitados.size
    }
  }
}

/**
 * Genera un ID único de sesión (UUID v4)
 */
export function generarSessionId(): string {
  // Generar UUID v4 simple
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0
    const v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}

/**
 * Guarda datos en localStorage como backup
 */
export function guardarEnLocalStorage(key: string, data: any) {
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(key, JSON.stringify(data))
    } catch (error) {
      console.error('Error guardando en localStorage:', error)
    }
  }
}

/**
 * Recupera datos de localStorage
 */
export function recuperarDeLocalStorage<T>(key: string): T | null {
  if (typeof window !== 'undefined') {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : null
    } catch (error) {
      console.error('Error recuperando de localStorage:', error)
      return null
    }
  }
  return null
}

/**
 * Limpia datos de localStorage
 */
export function limpiarLocalStorage(key: string) {
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem(key)
    } catch (error) {
      console.error('Error limpiando localStorage:', error)
    }
  }
}
