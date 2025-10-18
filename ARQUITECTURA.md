# Arquitectura del Sistema

## Visión General

Este sistema está diseñado para capturar y analizar el comportamiento del usuario durante el llenado de un formulario de solicitud de crédito.

```
┌─────────────────────────────────────────────────────────────┐
│                     FLUJO DEL SISTEMA                        │
└─────────────────────────────────────────────────────────────┘

Usuario llena formulario
         │
         ▼
┌─────────────────────┐
│  TrackingProvider   │ ◄── Captura cada interacción
│  (React Context)    │     en tiempo real
└──────────┬──────────┘
           │
           ├──► useFieldTracking Hook
           │    (Por cada campo)
           │
           ├──► FieldTracker Class
           │    (Lógica de tracking)
           │
           └──► SessionTracker Class
                (Metadata de sesión)
                     │
                     ▼
              ┌─────────────┐
              │ Debounced   │
              │ Send (300ms)│
              └──────┬──────┘
                     │
                     ▼
              ┌─────────────┐
              │ POST /api/  │
              │   eventos   │
              └──────┬──────┘
                     │
                     ▼
              ┌─────────────┐
              │  Prisma     │
              │  Client     │
              └──────┬──────┘
                     │
                     ▼
              ┌─────────────┐
              │  Supabase   │
              │ PostgreSQL  │
              └─────────────┘
```

## Componentes Principales

### 1. Frontend (Next.js 14 App Router)

#### Páginas

- **`/`** (app/page.tsx)
  - Landing page con navegación
  - Links a formulario y dashboard

- **`/formulario`** (app/formulario/page.tsx)
  - Formulario de solicitud
  - Envuelto en TrackingProvider
  - Integración completa de tracking

- **`/dashboard`** (app/dashboard/page.tsx)
  - Lista de todas las solicitudes
  - Vista resumida de cada solicitud

- **`/dashboard/[solicitudId]`** (app/dashboard/[solicitudId]/page.tsx)
  - Análisis completo de una solicitud
  - Visualizaciones y métricas

#### Componentes Core

```
components/
├── FormularioCredito.tsx
│   ├── Usa React Hook Form
│   ├── Integra validaciones con Zod
│   ├── Hooks de tracking en cada campo
│   └── Envía datos al finalizar
│
├── TrackingProvider.tsx
│   ├── Context Provider
│   ├── useTracking() hook
│   ├── useFieldTracking() hook
│   └── useSelectTracking() hook
│
└── DashboardAnalisis.tsx
    ├── Fetch datos de API
    ├── 4 tabs de visualización
    ├── Gráficas con Recharts
    └── Score de riesgo destacado
```

### 2. Backend (Next.js API Routes)

```
app/api/
├── solicitudes/
│   └── route.ts
│       ├── POST: Crear solicitud
│       └── GET: Listar solicitudes
│
├── eventos/
│   └── route.ts
│       └── POST: Guardar eventos de tracking
│
└── dashboard/
    └── [solicitudId]/
        └── route.ts
            └── GET: Análisis completo de solicitud
```

### 3. Sistema de Tracking (lib/tracking.ts)

#### Clases Principales

**FieldTracker**
```typescript
class FieldTracker {
  - nombreCampo: string
  - timestampFocus: number
  - valorInicial: string
  - valorActual: string
  - numeroEdiciones: number
  - teclasBorrador: number
  - historialCambios: CambioDetalle[]

  + onFocus(valor)
  + onChange(valor)
  + onKeyDown(key)
  + onBlur(valor) → EventoCampoData
}
```

**SessionTracker**
```typescript
class SessionTracker {
  - sessionId: string
  - timestampInicio: number
  - pausasDetectadas: number
  - cambiosTab: number
  - camposRevisitados: Set<string>
  - ordenLlenado: string[]

  + registrarActividad()
  + registrarCampoLlenado(campo)
  + finalizarSesion() → SesionMetadataData
}
```

#### Funciones Utilitarias

- `detectarTipoCambio()`: adicion | borrado | reemplazo_completo | reemplazo_parcial
- `calcularCambioPorcentual()`: % de cambio en campos numéricos
- `esCambioBrusco()`: Si cambio > 50%
- `extraerNumero()`: Parse número de string con formato

### 4. Base de Datos (Supabase PostgreSQL)

```sql
┌─────────────────────────────────────────────────────────┐
│                    SCHEMA DE BD                          │
└─────────────────────────────────────────────────────────┘

solicitudes (1) ──────< (N) eventos_campo
     │                        │
     │                        │
     │                        └───< (N) historial_cambios
     │
     └────── (1) sesiones_metadata


TABLAS:

1. solicitudes
   - Datos del formulario completado
   - Timestamps de inicio/fin
   - Tiempo total en segundos

2. eventos_campo
   - Por cada campo del formulario
   - Tiempo en campo, ediciones, cambios
   - Cambio porcentual y si es brusco

3. historial_cambios
   - Cada modificación individual
   - Timestamp, valor anterior/nuevo
   - Tipo de cambio

4. sesiones_metadata
   - Metadata de toda la sesión
   - Pausas, cambios de tab
   - Orden de llenado, campos revisitados
```

## Flujo de Datos Detallado

### Durante el Llenado del Formulario

```
1. Usuario hace focus en campo "ingresoMensual"
   │
   ├─► FieldTracker.onFocus()
   │   └─► Guarda timestamp_inicio y valor_inicial
   │
   ▼
2. Usuario escribe "15000"
   │
   ├─► FieldTracker.onChange() (5 veces: 1, 15, 150, 1500, 15000)
   │   └─► Cada cambio se guarda en historialCambios[]
   │
   ▼
3. Usuario borra y escribe "20000"
   │
   ├─► FieldTracker.onChange() (detecta borrado)
   │   └─► tipoCambio = 'reemplazo_parcial'
   │
   ▼
4. Usuario sale del campo (blur)
   │
   ├─► FieldTracker.onBlur()
   │   ├─► Calcula tiempo_en_campo_ms
   │   ├─► Calcula cambio_porcentual: (20000-15000)/15000 = 33.3%
   │   ├─► es_cambio_brusco: false (< 50%)
   │   └─► Retorna EventoCampoData completo
   │
   ▼
5. TrackingProvider envía evento (debounced 300ms)
   │
   └─► POST /api/eventos
       └─► Prisma guarda en eventos_campo + historial_cambios
```

### Al Enviar el Formulario

```
1. Usuario click en "Enviar Solicitud"
   │
   ├─► Validación con Zod
   │   └─► Si falla: muestra errores
   │
   ▼
2. Si válido: SessionTracker.finalizarSesion()
   │
   ├─► Calcula duracion_total_ms
   ├─► Genera sesion_metadata completa
   │
   ▼
3. POST /api/solicitudes
   │
   ├─► Crea registro en tabla 'solicitudes'
   ├─► Crea/Actualiza 'sesiones_metadata'
   └─► Retorna solicitudId
   │
   ▼
4. Redirección a /dashboard/[solicitudId]
```

### Al Ver el Análisis

```
1. GET /api/dashboard/[solicitudId]
   │
   ├─► Fetch solicitud
   ├─► Fetch eventos_campo (con historial_cambios)
   ├─► Fetch sesiones_metadata
   │
   ▼
2. Calcular Score de Riesgo
   │
   ├─► Analizar eventos de ingreso_mensual
   ├─► Analizar eventos de monto_solicitado
   ├─► Contar campos revisitados
   ├─► Verificar pausas y tiempo total
   └─► Score = suma de puntos (max 100)
   │
   ▼
3. Calcular Métricas
   │
   ├─► Campos más editados (top 5)
   ├─► Campos con cambios bruscos
   ├─► Tiempo promedio por campo
   └─► Campo más lento
   │
   ▼
4. Retornar AnalisisCompleto
   └─► Frontend renderiza en 4 tabs
```

## Algoritmo de Score de Riesgo

```typescript
function calcularScoreRiesgo() {
  let score = 0

  // Análisis de ingreso_mensual
  if (ingreso.ediciones > 2)      score += 20
  if (ingreso.cambioBrusco)       score += 20

  // Análisis de monto_solicitado
  if (monto.ediciones > 2)        score += 15
  if (monto.cambioBrusco)         score += 15

  // Comportamiento general
  score += camposRevisitados.length * 10
  if (pausas > 3)                 score += 10
  if (tiempoTotal > 600s)         score += 10

  return Math.min(score, 100)
}
```

**Interpretación**:
- **0-29**: Bajo riesgo (comportamiento normal)
- **30-60**: Riesgo medio (revisar manualmente)
- **60-100**: Alto riesgo (posible fraude o duda)

## Decisiones de Diseño

### ¿Por qué Debouncing de 300ms?

- Balance entre tiempo real y reducir llamadas a API
- Suficiente para capturar cambios sin abrumar el servidor
- Backup en localStorage por si falla el envío

### ¿Por qué Context API y no Zustand?

- Context es suficiente para este scope
- Zustand se dejó como dependencia para futuras mejoras
- Evita complejidad innecesaria

### ¿Por qué Prisma si usamos Supabase?

- Type safety completo en TypeScript
- Mejor DX para desarrollo
- Supabase provee la BD, Prisma el ORM
- Flexibilidad para migrar a otra BD si es necesario

### ¿Por qué no usar Supabase Realtime?

- Para este caso, HTTP requests son suficientes
- Realtime sería útil para dashboard en vivo (futura mejora)
- Simplicidad > complejidad prematura

## Seguridad

### Actual

- Validación de datos con Zod (frontend + backend)
- TypeScript estricto
- Variables de entorno para secretos
- Sanitización básica de inputs

### Para Producción

- [ ] Habilitar RLS en Supabase
- [ ] Implementar autenticación de usuarios
- [ ] Rate limiting en APIs
- [ ] CAPTCHA en formulario
- [ ] Encriptación de datos sensibles
- [ ] Logs de auditoría
- [ ] Sanitización avanzada (XSS, SQL Injection)

## Performance

### Optimizaciones Actuales

- Debouncing de eventos (reduce llamadas a API)
- Paginación en lista de solicitudes
- Índices en BD (sessionId, solicitudId)
- Server Components donde es posible
- Lazy loading de gráficas (Recharts)

### Futuras Mejoras

- [ ] Virtualización de listas largas
- [ ] Cache de análisis (Redis)
- [ ] Agregaciones en BD (materialized views)
- [ ] Compresión de historial_cambios
- [ ] CDN para assets estáticos

## Escalabilidad

**Actual**: Soporta ~1000 solicitudes/día sin problemas

**Para mayor escala**:
- Queue de eventos (Bull/BullMQ)
- Procesamiento asíncrono
- Sharding de BD por fecha
- Microservicios para análisis pesados
- Caching agresivo

## Testing (Recomendado)

```
tests/
├── unit/
│   ├── tracking.test.ts          # FieldTracker, SessionTracker
│   └── types.test.ts             # Validaciones Zod
│
├── integration/
│   ├── api-solicitudes.test.ts   # API routes
│   └── api-eventos.test.ts
│
└── e2e/
    ├── formulario.test.ts        # Cypress/Playwright
    └── dashboard.test.ts
```

## Monitoreo (Producción)

- **Logs**: Winston/Pino
- **APM**: Sentry, DataDog
- **Métricas**: Prometheus + Grafana
- **Alertas**: PagerDuty para scores > 80

---

**Documentación adicional**:
- Ver `README.md` para setup completo
- Ver `QUICK_START.md` para instalación rápida
