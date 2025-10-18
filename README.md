# Sistema de Solicitud de Crédito con Tracking Avanzado

Sistema completo de formulario de solicitud de crédito con tracking avanzado de comportamiento del usuario en tiempo real.

## Características Principales

- **Tracking en Tiempo Real**: Captura cada interacción del usuario con el formulario
- **Análisis de Comportamiento**: Detecta cambios bruscos, patrones sospechosos y métricas detalladas
- **Score de Riesgo Automático**: Calcula un score de 0-100 basado en el comportamiento
- **Dashboard Completo**: Visualizaciones interactivas con gráficas y métricas
- **Historial de Cambios**: Guarda cada modificación en cada campo del formulario
- **Detección de Pausas**: Identifica inactividad y cambios de pestaña

## Stack Tecnológico

- **Frontend**: Next.js 14 (App Router), React, TypeScript
- **Estilos**: Tailwind CSS, shadcn/ui
- **Base de Datos**: Supabase (PostgreSQL)
- **Cliente de DB**: Supabase JS Client
- **Validación**: Zod, React Hook Form
- **Estado**: React Context (TrackingProvider)
- **Gráficas**: Recharts
- **Deployment**: Vercel (recomendado)

## Estructura del Proyecto

```
proyecto-tracking-credito/
├── app/
│   ├── api/
│   │   ├── solicitudes/route.ts      # API para crear/obtener solicitudes
│   │   ├── eventos/route.ts          # API para guardar eventos de tracking
│   │   └── dashboard/
│   │       └── [solicitudId]/route.ts # API para análisis completo
│   ├── formulario/page.tsx           # Página del formulario
│   ├── dashboard/
│   │   ├── page.tsx                  # Lista de solicitudes
│   │   └── [solicitudId]/page.tsx    # Análisis de solicitud individual
│   ├── layout.tsx
│   ├── page.tsx                      # Página de inicio
│   └── globals.css
├── components/
│   ├── FormularioCredito.tsx         # Formulario principal con tracking
│   ├── TrackingProvider.tsx          # Provider y hooks de tracking
│   ├── DashboardAnalisis.tsx         # Dashboard de visualización
│   └── ui/                           # Componentes de shadcn/ui
├── lib/
│   ├── tracking.ts                   # Lógica de tracking (clases y utilidades)
│   ├── types.ts                      # Tipos y schemas de TypeScript
│   ├── utils.ts                      # Utilidades generales
│   └── supabase.ts                   # Cliente de Supabase
├── supabase-setup.sql                # Script SQL para configurar Supabase
├── package.json
├── tsconfig.json
├── QUICK_START.md                    # Guía rápida de instalación
├── DEPLOYMENT.md                     # Guía de despliegue en Vercel
└── README.md
```

## 🚀 Inicio Rápido

¿Quieres empezar rápido? Lee el **[QUICK_START.md](./QUICK_START.md)** (3 minutos).

¿Quieres desplegarlo en producción? Lee el **[DEPLOYMENT.md](./DEPLOYMENT.md)** (10 minutos).

## Instalación y Configuración

### 1. Prerrequisitos

- Node.js 18+ y npm
- Cuenta de Supabase (gratuita)
- Git (opcional)

### 2. Clonar e Instalar Dependencias

```bash
# Si es un repositorio
git clone <url-del-repositorio>
cd proyecto-tracking-credito

# Instalar dependencias
npm install
```

### 3. Configurar Supabase

#### 3.1 Crear Proyecto en Supabase

1. Ve a [https://supabase.com](https://supabase.com)
2. Crea una cuenta o inicia sesión
3. Crea un nuevo proyecto
4. Anota la URL del proyecto y las API keys (Project Settings > API)

#### 3.2 Ejecutar Script SQL

1. En Supabase, ve a "SQL Editor"
2. Abre el archivo `supabase-setup.sql`
3. Copia todo el contenido y pégalo en el SQL Editor
4. Ejecuta el script (botón "Run")
5. Verifica que las tablas se crearon correctamente en "Table Editor"

### 4. Configurar Variables de Entorno

Crea un archivo `.env.local` en la raíz del proyecto:

```bash
cp .env.example .env.local
```

Edita `.env.local` y completa las variables:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key_aqui
SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key_aqui

# Database URL for Prisma
DATABASE_URL="postgresql://postgres:[TU-PASSWORD]@db.[TU-PROJECT-REF].supabase.co:5432/postgres"

# Application Settings
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**Importante**:
- La `DATABASE_URL` la encuentras en: Project Settings > Database > Connection String (URI)
- Reemplaza `[YOUR-PASSWORD]` con la contraseña de tu proyecto
- Las API keys están en: Project Settings > API

### 5. Configurar Prisma

```bash
# Generar cliente de Prisma
npm run db:generate

# Sincronizar schema con la base de datos
npm run db:push
```

### 6. Ejecutar el Proyecto

```bash
# Modo desarrollo
npm run dev

# El proyecto estará disponible en http://localhost:3000
```

## Uso del Sistema

### Para Usuarios (Solicitantes)

1. **Acceder al Formulario**:
   - Ir a `http://localhost:3000`
   - Click en "Iniciar Solicitud"

2. **Completar el Formulario**:
   - Llenar todos los campos obligatorios
   - El sistema trackea automáticamente cada interacción
   - Los datos se guardan incluso si cierra la pestaña (localStorage backup)

3. **Enviar Solicitud**:
   - Click en "Enviar Solicitud"
   - Será redirigido automáticamente al análisis de su solicitud

### Para Analistas (Dashboard)

1. **Ver Todas las Solicitudes**:
   - Ir a `http://localhost:3000/dashboard`
   - Ver lista de todas las solicitudes

2. **Analizar una Solicitud**:
   - Click en "Ver Análisis" en cualquier solicitud
   - Ver 4 pestañas:
     - **Datos del Solicitante**: Información personal y financiera
     - **Eventos de Campo**: Tabla detallada de interacciones
     - **Timeline**: Orden cronológico del llenado
     - **Métricas**: Gráficas y estadísticas

3. **Interpretar el Score de Riesgo**:
   - **0-29 (Verde)**: Bajo riesgo - Comportamiento normal
   - **30-60 (Amarillo)**: Riesgo medio - Revisar manualmente
   - **60-100 (Rojo)**: Alto riesgo - Revisar con cuidado

## Métricas Trackeadas

### Por Campo Individual

- `timestamp_inicio`: Cuando hace focus
- `timestamp_fin`: Cuando sale del campo (blur)
- `tiempo_en_campo`: Duración en milisegundos
- `valor_inicial`: Primer valor ingresado
- `valor_final`: Valor al salir
- `numero_ediciones`: Cantidad de modificaciones
- `teclas_borrador`: Uso de backspace/delete
- `historial_cambios`: Array con cada cambio
- `tipo_cambio`: adición | borrado | reemplazo_completo | reemplazo_parcial

### Para Campos Numéricos (ingreso/monto)

- `cambio_porcentual`: % de cambio entre inicial y final
- `es_cambio_brusco`: Si cambio > 50%
- `direccion_cambio`: aumento | disminución | sin_cambio

### Para la Sesión Completa

- `session_id`: ID único de la sesión
- `timestamp_inicio`: Inicio del formulario
- `timestamp_fin`: Envío del formulario
- `tiempo_total`: Duración total
- `orden_llenado`: Array con orden de campos
- `campos_revisitados`: Campos que llenó más de una vez
- `pausas_detectadas`: Inactividad > 30 segundos
- `cambios_tab`: Veces que cambió de pestaña

## Algoritmo de Score de Riesgo

```
Score Base = 0

Si ingreso_mensual tiene > 2 ediciones:          +20 puntos
Si hay cambio brusco en ingreso_mensual:         +20 puntos
Si monto_solicitado tiene > 2 ediciones:         +15 puntos
Si hay cambio brusco en monto_solicitado:        +15 puntos
Por cada campo revisitado:                       +10 puntos
Si hay > 3 pausas largas:                        +10 puntos
Si tiempo_total > 10 minutos:                    +10 puntos

Score Final = min(Score, 100)
```

## Scripts Disponibles

```bash
# Desarrollo
npm run dev              # Inicia servidor de desarrollo

# Producción
npm run build            # Construye para producción
npm run start            # Inicia servidor de producción

# Base de datos
npm run db:generate      # Genera cliente de Prisma
npm run db:push          # Sincroniza schema con BD
npm run db:studio        # Abre Prisma Studio (GUI para BD)

# Linting
npm run lint             # Ejecuta ESLint
```

## Base de Datos

### Tablas Principales

1. **solicitudes**: Datos del formulario completado
2. **eventos_campo**: Tracking de cada campo
3. **historial_cambios**: Historial detallado de modificaciones
4. **sesiones_metadata**: Metadata de la sesión

### Relaciones

```
solicitudes (1) ──< (N) eventos_campo
eventos_campo (1) ──< (N) historial_cambios
solicitudes (1) ──── (1) sesiones_metadata
```

### Función SQL Incluida

- `calcular_score_riesgo(solicitud_id)`: Calcula el score directamente en SQL

## Seguridad y Privacidad

- ✓ Validación de datos en frontend y backend
- ✓ Tipos estrictos de TypeScript
- ✓ Sanitización de inputs
- ✓ Variables de entorno para secretos
- ✓ Conexión segura a base de datos (SSL)

**Nota**: Para producción, se recomienda:
- Habilitar Row Level Security (RLS) en Supabase
- Implementar autenticación de usuarios
- Agregar rate limiting en las APIs
- Implementar CAPTCHA en el formulario

## Problemas Comunes y Soluciones

### Error: "Cannot connect to database"

**Solución**:
1. Verifica que la `DATABASE_URL` en `.env.local` sea correcta
2. Asegúrate de haber ejecutado `npm run db:push`
3. Verifica que tu proyecto de Supabase esté activo

### Error: "Missing environment variables"

**Solución**:
1. Copia `.env.example` a `.env.local`
2. Completa todas las variables requeridas
3. Reinicia el servidor de desarrollo

### Los eventos no se guardan

**Solución**:
1. Abre la consola del navegador (F12)
2. Verifica que no haya errores de CORS
3. Confirma que las tablas existan en Supabase
4. Verifica que el `sessionId` se genere correctamente

### Prisma Client no generado

**Solución**:
```bash
npm run db:generate
```

## Próximas Mejoras (Roadmap)

- [ ] Heatmap de clicks en el formulario
- [ ] Replay de sesión (ver cómo llenó el formulario)
- [ ] Exportar análisis a CSV/PDF
- [ ] Notificaciones en tiempo real cuando score > 60
- [ ] Integración con webhook para alertas
- [ ] Panel de administración con filtros avanzados
- [ ] Detección de patrones con Machine Learning
- [ ] Comparación entre múltiples solicitudes

## Tecnologías y Librerías

| Librería | Versión | Propósito |
|----------|---------|-----------|
| Next.js | 14.2+ | Framework React |
| React | 18.3+ | UI Library |
| TypeScript | 5.3+ | Type Safety |
| Prisma | 5.9+ | ORM |
| Supabase | 2.39+ | Backend as a Service |
| Tailwind CSS | 3.4+ | Styling |
| shadcn/ui | Latest | Component Library |
| Zod | 3.22+ | Schema Validation |
| React Hook Form | 7.50+ | Form Management |
| Recharts | 2.10+ | Data Visualization |
| Zustand | 4.5+ | State Management |

## Contribuir

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.

## Soporte

Para preguntas o soporte:
- Abre un Issue en GitHub
- Consulta la documentación de [Next.js](https://nextjs.org/docs)
- Consulta la documentación de [Supabase](https://supabase.com/docs)

---

Desarrollado con Next.js, TypeScript y Supabase
