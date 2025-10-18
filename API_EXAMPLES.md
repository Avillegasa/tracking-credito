# Ejemplos de Uso de la API

Esta guía muestra cómo interactuar con las APIs del sistema.

## Tabla de Contenidos

- [Endpoints Disponibles](#endpoints-disponibles)
- [POST /api/solicitudes](#post-apisolicitudes)
- [GET /api/solicitudes](#get-apisolicitudes)
- [POST /api/eventos](#post-apieventos)
- [GET /api/dashboard/:id](#get-apidashboardid)

---

## Endpoints Disponibles

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/solicitudes` | Crear nueva solicitud |
| GET | `/api/solicitudes` | Listar solicitudes |
| POST | `/api/eventos` | Guardar eventos de tracking |
| GET | `/api/dashboard/:id` | Obtener análisis completo |

---

## POST /api/solicitudes

Crea una nueva solicitud de crédito con sus datos y metadata de sesión.

### Request

```http
POST /api/solicitudes
Content-Type: application/json

{
  "sessionId": "1710456789123-abc123",
  "formData": {
    "nombreCompleto": "Juan Pérez García",
    "fechaNacimiento": "1990-05-15",
    "ingresoMensual": 15000,
    "montoSolicitado": 50000,
    "plazoMeses": 24,
    "ocupacion": "Ingeniero de Software",
    "direccion": "Av. Reforma 123, CDMX",
    "telefono": "5512345678",
    "email": "juan@ejemplo.com"
  },
  "metadata": {
    "sessionId": "1710456789123-abc123",
    "timestampInicio": 1710456789123,
    "timestampFin": 1710456989123,
    "duracionTotalMs": 200000,
    "pausasDetectadas": 1,
    "cambiosTab": 0,
    "camposRevisitados": ["ingresoMensual"],
    "ordenLlenado": [
      "nombreCompleto",
      "fechaNacimiento",
      "ingresoMensual",
      "montoSolicitado",
      "plazoMeses",
      "ocupacion",
      "direccion",
      "telefono",
      "email"
    ],
    "userAgent": "Mozilla/5.0..."
  }
}
```

### Response (200 OK)

```json
{
  "success": true,
  "solicitudId": "550e8400-e29b-41d4-a716-446655440000",
  "sessionId": "1710456789123-abc123"
}
```

### Errores

```json
// 400 Bad Request
{
  "error": "Faltan campos requeridos"
}

// 500 Internal Server Error
{
  "error": "Error al procesar la solicitud"
}
```

### Ejemplo con cURL

```bash
curl -X POST http://localhost:3000/api/solicitudes \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "1710456789123-abc123",
    "formData": {
      "nombreCompleto": "Juan Pérez García",
      "fechaNacimiento": "1990-05-15",
      "ingresoMensual": 15000,
      "montoSolicitado": 50000,
      "plazoMeses": 24,
      "ocupacion": "Ingeniero de Software",
      "direccion": "Av. Reforma 123, CDMX",
      "telefono": "5512345678",
      "email": "juan@ejemplo.com"
    },
    "metadata": {
      "sessionId": "1710456789123-abc123",
      "timestampInicio": 1710456789123,
      "timestampFin": 1710456989123,
      "duracionTotalMs": 200000,
      "pausasDetectadas": 1,
      "cambiosTab": 0,
      "camposRevisitados": ["ingresoMensual"],
      "ordenLlenado": ["nombreCompleto", "fechaNacimiento"],
      "userAgent": "curl/7.64.1"
    }
  }'
```

---

## GET /api/solicitudes

Obtiene una lista paginada de solicitudes.

### Request

```http
GET /api/solicitudes?limit=10&offset=0
```

### Query Parameters

| Parámetro | Tipo | Default | Descripción |
|-----------|------|---------|-------------|
| limit | number | 10 | Cantidad de resultados |
| offset | number | 0 | Desde qué registro empezar |

### Response (200 OK)

```json
{
  "solicitudes": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "sessionId": "1710456789123-abc123",
      "nombreCompleto": "Juan Pérez García",
      "ingresoMensual": "15000.00",
      "montoSolicitado": "50000.00",
      "plazoMeses": 24,
      "createdAt": "2024-03-15T10:33:09.123Z",
      "tiempoTotalSegundos": 200
    }
  ],
  "total": 1,
  "limit": 10,
  "offset": 0
}
```

### Ejemplo con cURL

```bash
curl http://localhost:3000/api/solicitudes?limit=5&offset=0
```

### Ejemplo con JavaScript/Fetch

```javascript
async function getSolicitudes(limit = 10, offset = 0) {
  const response = await fetch(
    `/api/solicitudes?limit=${limit}&offset=${offset}`
  )
  const data = await response.json()
  return data
}

// Uso
const { solicitudes, total } = await getSolicitudes(20, 0)
console.log(`Total de solicitudes: ${total}`)
```

---

## POST /api/eventos

Guarda eventos de tracking de campos del formulario.

### Request

```http
POST /api/eventos
Content-Type: application/json

{
  "sessionId": "1710456789123-abc123",
  "eventos": [
    {
      "nombreCampo": "ingresoMensual",
      "timestampFocus": 1710456800000,
      "timestampBlur": 1710456815000,
      "tiempoEnCampoMs": 15000,
      "valorInicial": "",
      "valorFinal": "20000",
      "numeroEdiciones": 5,
      "teclasBorrador": 2,
      "cambioPorcentual": 33.33,
      "esCambioBrusco": false,
      "ordenLlenado": 1710456800000,
      "historialCambios": [
        {
          "timestamp": 1710456801000,
          "valorAnterior": "",
          "valorNuevo": "1",
          "tipoCambio": "adicion"
        },
        {
          "timestamp": 1710456802000,
          "valorAnterior": "1",
          "valorNuevo": "15",
          "tipoCambio": "adicion"
        },
        {
          "timestamp": 1710456803000,
          "valorAnterior": "15",
          "valorNuevo": "150",
          "tipoCambio": "adicion"
        },
        {
          "timestamp": 1710456805000,
          "valorAnterior": "150",
          "valorNuevo": "15000",
          "tipoCambio": "adicion"
        },
        {
          "timestamp": 1710456810000,
          "valorAnterior": "15000",
          "valorNuevo": "20000",
          "tipoCambio": "reemplazo_parcial"
        }
      ]
    }
  ]
}
```

### Response (200 OK)

```json
{
  "success": true,
  "sessionId": "1710456789123-abc123",
  "eventosGuardados": 1,
  "eventos": [
    {
      "eventoCampoId": "660e8400-e29b-41d4-a716-446655440001",
      "nombreCampo": "ingresoMensual"
    }
  ]
}
```

### Tipos de Cambio

| Tipo | Descripción | Ejemplo |
|------|-------------|---------|
| `adicion` | Se agregaron caracteres | "" → "123" |
| `borrado` | Se eliminaron caracteres | "123" → "12" |
| `reemplazo_completo` | Cambio total del valor | "123" → "abc" |
| `reemplazo_parcial` | Cambio parcial | "123" → "124" |

### Ejemplo con cURL

```bash
curl -X POST http://localhost:3000/api/eventos \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "1710456789123-abc123",
    "eventos": [{
      "nombreCampo": "ingresoMensual",
      "timestampFocus": 1710456800000,
      "timestampBlur": 1710456815000,
      "tiempoEnCampoMs": 15000,
      "valorInicial": "",
      "valorFinal": "20000",
      "numeroEdiciones": 2,
      "teclasBorrador": 0,
      "cambioPorcentual": null,
      "esCambioBrusco": false,
      "ordenLlenado": 1710456800000,
      "historialCambios": []
    }]
  }'
```

---

## GET /api/dashboard/:id

Obtiene el análisis completo de una solicitud específica.

### Request

```http
GET /api/dashboard/550e8400-e29b-41d4-a716-446655440000
```

### Response (200 OK)

```json
{
  "solicitud": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "sessionId": "1710456789123-abc123",
    "nombreCompleto": "Juan Pérez García",
    "fechaNacimiento": "1990-05-15T00:00:00.000Z",
    "ingresoMensual": "15000.00",
    "montoSolicitado": "50000.00",
    "plazoMeses": 24,
    "ocupacion": "Ingeniero de Software",
    "direccion": "Av. Reforma 123, CDMX",
    "telefono": "5512345678",
    "email": "juan@ejemplo.com",
    "timestampInicio": "2024-03-15T10:33:09.123Z",
    "timestampFin": "2024-03-15T10:36:29.123Z",
    "tiempoTotalSegundos": 200,
    "createdAt": "2024-03-15T10:36:29.456Z"
  },
  "eventos": [
    {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "nombreCampo": "ingresoMensual",
      "timestampFocus": "2024-03-15T10:33:20.000Z",
      "timestampBlur": "2024-03-15T10:33:35.000Z",
      "tiempoEnCampoMs": 15000,
      "valorInicial": "",
      "valorFinal": "20000",
      "numeroEdiciones": 5,
      "teclasBorrador": 2,
      "cambioPorcentual": "33.33",
      "esCambioBrusco": false,
      "ordenLlenado": 1710456800000,
      "historialCambios": [
        {
          "id": "770e8400-e29b-41d4-a716-446655440002",
          "timestamp": "2024-03-15T10:33:21.000Z",
          "valorAnterior": "",
          "valorNuevo": "15000",
          "tipoCambio": "adicion"
        }
      ]
    }
  ],
  "sesionMetadata": {
    "id": "880e8400-e29b-41d4-a716-446655440003",
    "sessionId": "1710456789123-abc123",
    "timestampInicio": 1710456789123,
    "timestampFin": 1710456989123,
    "duracionTotalMs": 200000,
    "pausasDetectadas": 1,
    "cambiosTab": 0,
    "camposRevisitados": ["ingresoMensual"],
    "ordenLlenado": ["nombreCompleto", "fechaNacimiento", "..."],
    "userAgent": "Mozilla/5.0..."
  },
  "scoreRiesgo": 25,
  "nivelRiesgo": "bajo",
  "metricas": {
    "camposMasEditados": [
      { "campo": "ingresoMensual", "ediciones": 5 },
      { "campo": "montoSolicitado", "ediciones": 3 }
    ],
    "camposConCambiosBruscos": [],
    "tiempoPromedioPorCampo": 8500,
    "campoMasLento": {
      "campo": "direccion",
      "tiempo": 22000
    }
  }
}
```

### Errores

```json
// 404 Not Found
{
  "error": "Solicitud no encontrada"
}

// 500 Internal Server Error
{
  "error": "Error al obtener análisis",
  "details": "..."
}
```

### Ejemplo con cURL

```bash
curl http://localhost:3000/api/dashboard/550e8400-e29b-41d4-a716-446655440000
```

### Ejemplo con JavaScript/Fetch

```javascript
async function getAnalisis(solicitudId) {
  const response = await fetch(`/api/dashboard/${solicitudId}`)

  if (!response.ok) {
    throw new Error('Error al obtener análisis')
  }

  const data = await response.json()
  return data
}

// Uso
const analisis = await getAnalisis('550e8400-...')
console.log(`Score de riesgo: ${analisis.scoreRiesgo}`)
console.log(`Nivel: ${analisis.nivelRiesgo}`)
```

---

## Autenticación

**Actual**: No requiere autenticación (para pruebas/desarrollo)

**Para Producción**: Se recomienda implementar:
- JWT tokens
- API keys
- Rate limiting por IP

---

## Rate Limiting (Recomendado para Producción)

```javascript
// Ejemplo con express-rate-limit
import rateLimit from 'express-rate-limit'

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // límite de 100 requests por ventana
  message: 'Demasiadas solicitudes, intente más tarde'
})

// Aplicar a rutas específicas
app.use('/api/solicitudes', limiter)
```

---

## Testing de la API

### Con Postman

1. Importa la colección (crear archivo JSON con endpoints)
2. Configura environment con `BASE_URL=http://localhost:3000`
3. Ejecuta tests

### Con Jest + Supertest

```javascript
import request from 'supertest'

describe('POST /api/solicitudes', () => {
  it('debería crear una solicitud', async () => {
    const response = await request(app)
      .post('/api/solicitudes')
      .send({
        sessionId: '123-abc',
        formData: { /* ... */ },
        metadata: { /* ... */ }
      })
      .expect(200)

    expect(response.body.success).toBe(true)
    expect(response.body.solicitudId).toBeDefined()
  })
})
```

---

## Webhooks (Futuro)

Para notificaciones en tiempo real cuando se detecte riesgo alto:

```json
POST https://tu-servidor.com/webhook

{
  "event": "solicitud.riesgo_alto",
  "solicitudId": "550e8400-...",
  "scoreRiesgo": 85,
  "timestamp": "2024-03-15T10:36:29.456Z"
}
```

---

## Paginación Avanzada

```javascript
// Ejemplo de paginación completa
async function getSolicitudesPaginadas(page = 1, perPage = 10) {
  const offset = (page - 1) * perPage
  const response = await fetch(
    `/api/solicitudes?limit=${perPage}&offset=${offset}`
  )
  const data = await response.json()

  return {
    data: data.solicitudes,
    pagination: {
      total: data.total,
      page,
      perPage,
      totalPages: Math.ceil(data.total / perPage),
      hasNext: offset + perPage < data.total,
      hasPrev: page > 1
    }
  }
}
```

---

Para más información sobre la arquitectura, consulta `ARQUITECTURA.md`
