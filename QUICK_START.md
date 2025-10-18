# Guía Rápida de Instalación - 3 Minutos

Esta guía te ayudará a tener el proyecto funcionando en menos de 3 minutos.

## Paso 1: Instalar Dependencias (1 min)

```bash
npm install
```

## Paso 2: Configurar Supabase (1 min)

### 2.1 Crear Proyecto en Supabase

1. Ve a [supabase.com](https://supabase.com) y crea una cuenta gratuita
2. Click en "New Project"
3. Nombra tu proyecto: `tracking-credito` (o el nombre que prefieras)
4. Elige una contraseña fuerte para la base de datos (guárdala, la necesitarás)
5. Elige una región cercana a ti
6. Espera 1-2 minutos a que se cree el proyecto

### 2.2 Ejecutar Script SQL

1. En el menú lateral de Supabase, click en **"SQL Editor"**
2. Abre el archivo `supabase-setup.sql` de este proyecto en tu editor
3. **Copia TODO el contenido** del archivo
4. Pégalo en el SQL Editor de Supabase
5. Click en **"RUN"** (botón verde en la esquina inferior derecha)
6. Deberías ver: **"Success. No rows returned"**

Esto crea automáticamente todas las tablas, índices y funciones necesarias.

### 2.3 Desactivar RLS (Row Level Security)

**IMPORTANTE:** Este proyecto usa un formulario público, por lo que necesitas desactivar RLS en las tablas.

1. Ve a **"Table Editor"** en el menú lateral
2. Para cada tabla (`solicitudes`, `eventos_campo`, `historial_cambios`, `sesiones_metadata`):
   - Click en la tabla
   - Click en el botón de opciones (⋮) → **"Edit Table"** o **"RLS"**
   - Asegúrate de que **RLS esté desactivado** (toggle OFF)

O simplemente ejecuta este SQL adicional en el SQL Editor:

```sql
ALTER TABLE solicitudes DISABLE ROW LEVEL SECURITY;
ALTER TABLE eventos_campo DISABLE ROW LEVEL SECURITY;
ALTER TABLE historial_cambios DISABLE ROW LEVEL SECURITY;
ALTER TABLE sesiones_metadata DISABLE ROW LEVEL SECURITY;
```

### 2.4 Obtener Credenciales de API

1. Click en el ícono de **configuración** (engranaje) → **"Project Settings"**
2. Click en **"API"** en el menú lateral
3. Copia estos valores (los necesitarás en el siguiente paso):
   - **Project URL**: `https://xxxxx.supabase.co` (sin "/dashboard" al final)
   - **anon public key**: Empieza con `eyJ...`
   - **service_role key**: Empieza con `eyJ...` (click en "Reveal" para verla)

**⚠️ IMPORTANTE:** La URL del proyecto debe ser solo `https://xxxxx.supabase.co`, NO incluyas `/dashboard/project/...`

## Paso 3: Configurar Variables de Entorno (30 seg)

Crea un archivo `.env` o `.env.local` en la raíz del proyecto:

```bash
# Puedes copiar desde el ejemplo si existe
cp .env.example .env.local
```

Edita `.env.local` (o `.env`) y completa con tus credenciales de Supabase:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Application Settings
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**⚠️ Verificaciones importantes:**
- `NEXT_PUBLIC_SUPABASE_URL` debe ser la URL del proyecto (sin `/dashboard`)
- Las keys deben empezar con `eyJ`
- NO uses comillas adicionales ni espacios

## Paso 4: Ejecutar el Proyecto (10 seg)

```bash
npm run dev
```

Abre tu navegador en: [http://localhost:3000](http://localhost:3000)

## ¡Listo! 🎉 Prueba el Sistema

### Probar el Formulario

1. En la página principal, click en **"Ir al Formulario"** o ve a `/formulario`
2. Llena el formulario (puedes usar los datos de prueba de abajo)
3. **Prueba el tracking**:
   - Edita un campo, sal, vuelve a entrar, edita de nuevo (para ver múltiples ediciones)
   - Cambia el monto o ingreso drásticamente (para activar "cambio brusco")
4. Click en **"Enviar Solicitud"**
5. Serás redirigido automáticamente al dashboard de análisis

### Ver el Dashboard de Análisis

Después de enviar el formulario, verás:

- **Score de Riesgo**: De 0 a 100, calculado en base al comportamiento
- **Nivel de Riesgo**: Bajo (verde), Medio (amarillo), o Alto (rojo)
- **4 Pestañas**:
  - **Datos del Solicitante**: Información del formulario
  - **Eventos de Campo**: Tabla detallada de cada campo con ediciones, tiempo, cambios
  - **Timeline**: Orden cronológico de cómo llenó el formulario
  - **Métricas**: Gráficas y estadísticas (campos más editados, tiempo promedio, etc.)

### Ver Todas las Solicitudes

1. Ve a [http://localhost:3000/dashboard](http://localhost:3000/dashboard)
2. Verás una lista de todas las solicitudes enviadas
3. Click en **"Ver Análisis"** en cualquier solicitud para ver sus métricas

## Datos de Prueba

Usa estos datos para probar rápidamente:

```
Nombre: Juan Pérez García
Fecha de Nacimiento: 1990-05-15
Ingreso Mensual: 15000
Monto Solicitado: 50000
Plazo: 24 meses
Ocupación: Ingeniero de Software
Dirección: Av. Reforma 123, Col. Centro, CDMX
Teléfono: 5512345678
Email: juan@ejemplo.com
```

**Tips para generar un score alto (sospechoso):**
- Edita el campo "Ingreso Mensual" varias veces
- Cambia el monto solicitado drásticamente (ej: de 10000 a 100000)
- Pausa por más de 30 segundos mientras llenas el formulario
- Edita varios campos múltiples veces (entrando y saliendo)

## Solución de Problemas

### Error: "Error al crear solicitud" o response vacío

**Causa:** URL incorrecta de Supabase o credenciales inválidas.

**Solución:**
```bash
# 1. Verifica que el archivo .env.local existe
ls -la .env.local

# 2. Revisa que la URL NO tenga /dashboard
cat .env.local | grep SUPABASE_URL
# Debe ser: https://xxxxx.supabase.co (SIN /dashboard/project/...)

# 3. Reinicia el servidor de Next.js
# Presiona Ctrl+C y luego:
npm run dev
```

### Error: "Missing environment variables"

- Verifica que el archivo sea `.env.local` (NO `.env` en Next.js development)
- Verifica que todas las variables empiecen con `NEXT_PUBLIC_` si se usan en el cliente
- Reinicia el servidor después de cambiar las variables

### Las tablas no existen en Supabase

1. Ve a Supabase → **Table Editor**
2. Si no ves las tablas `solicitudes`, `eventos_campo`, etc.:
   - Ve a **SQL Editor**
   - Ejecuta el script `supabase-setup.sql` completo
   - Verifica que dice "Success"

### El formulario no guarda eventos / Dashboard vacío

1. Abre la consola del navegador (**F12** → pestaña "Console")
2. Busca errores en rojo
3. Verifica en la terminal de Next.js si hay errores
4. Común: Verificar que RLS esté desactivado en todas las tablas

### Error: "Could not find relationship" en logs

Este error ya está solucionado en el código actual. Si lo ves:
- Asegúrate de tener la última versión del código
- Reinicia el servidor Next.js

## Comandos Útiles

```bash
# Reiniciar el servidor de desarrollo
# Presiona Ctrl+C y luego:
npm run dev

# Limpiar caché de Next.js y reconstruir
rm -rf .next
npm run dev

# Ver la base de datos en Supabase
# Ve a: https://supabase.com/dashboard/project/[tu-proyecto]/editor

# Ver logs en tiempo real
# Los logs del servidor aparecen en la terminal donde corriste npm run dev
# Los logs del cliente están en la consola del navegador (F12)
```

## Siguientes Pasos

### 📖 Documentación Completa

Lee el `README.md` completo para entender:
- Cómo funciona el sistema de tracking
- Qué métricas se capturan
- Cómo se calcula el score de riesgo
- Arquitectura del proyecto

### 🚀 Desplegar en Producción

¿Listo para desplegar tu proyecto en Vercel?

Lee el tutorial completo: **[DEPLOYMENT.md](./DEPLOYMENT.md)** (10 minutos)

Incluye:
- Paso a paso para desplegar en Vercel
- Configuración de variables de entorno en producción
- Configuración de dominio personalizado
- Solución de problemas en producción
- Monitoreo y analytics

---

**¿Problemas?** Revisa la sección de "Solución de Problemas" arriba o los logs en la terminal.
