# Guía de Despliegue en Vercel

Esta guía te ayudará a desplegar tu aplicación de tracking de crédito en Vercel en menos de 10 minutos.

## 📋 Resumen del Proceso

```
Local → GitHub → Vercel → ✅ Producción
  |        |        |
  |        |        └─ Variables de entorno
  |        └─────────── Push del código
  └──────────────────── Proyecto funcionando
```

**Tiempo total:** ~10 minutos
**Costo:** Gratis (con plan Hobby de Vercel)

## Prerrequisitos

Antes de empezar, asegúrate de tener:

- ✅ El proyecto funcionando localmente (prueba con `npm run dev`)
- ✅ Una cuenta de GitHub (gratuita) - [Crear cuenta](https://github.com/signup)
- ✅ Supabase configurado y funcionando
- ✅ Las credenciales de Supabase a la mano (URL, anon key, service role key)

## Paso 1: Preparar el Repositorio en GitHub (2 min)

### 1.1 Crear repositorio en GitHub

1. Ve a [github.com/new](https://github.com/new)
2. Nombre del repositorio: `tracking-credito` (o el que prefieras)
3. Selecciona **Private** o **Public** según tus necesidades
4. **NO** marques "Initialize with README" (ya tienes uno)
5. Click en **"Create repository"**

### 1.2 Subir tu código a GitHub

Ejecuta estos comandos en tu terminal desde la raíz del proyecto:

```bash
# Inicializar git si no lo has hecho
git init

# Agregar todos los archivos
git add .

# Hacer el primer commit
git commit -m "Initial commit - Sistema de tracking de crédito"

# Conectar con GitHub (reemplaza con tu URL)
git remote add origin https://github.com/TU-USUARIO/tracking-credito.git

# Subir el código
git branch -M main
git push -u origin main
```

**⚠️ IMPORTANTE:** Asegúrate de que `.env.local` o `.env` esté en el `.gitignore` para NO subir tus credenciales.

Verifica tu `.gitignore`:
```bash
cat .gitignore | grep env
```

Debería mostrar:
```
.env*.local
.env
```

## Paso 2: Desplegar en Vercel (3 min)

### 2.1 Crear cuenta en Vercel

1. Ve a [vercel.com](https://vercel.com)
2. Click en **"Sign Up"**
3. Selecciona **"Continue with GitHub"**
4. Autoriza a Vercel para acceder a tus repositorios

### 2.2 Importar proyecto

1. En el dashboard de Vercel, click en **"Add New..."** → **"Project"**
2. Busca tu repositorio `tracking-credito`
3. Click en **"Import"**

### 2.3 Configurar el proyecto

En la pantalla de configuración:

1. **Framework Preset**: Next.js (se detecta automáticamente)
2. **Root Directory**: `./` (dejar por defecto)
3. **Build Command**: `npm run build` (ya está configurado)
4. **Output Directory**: `.next` (ya está configurado)

### 2.4 Agregar Variables de Entorno

**MUY IMPORTANTE:** Antes de hacer click en "Deploy", debes agregar las variables de entorno.

1. Expande la sección **"Environment Variables"**
2. Agrega las siguientes variables una por una:

| Nombre | Valor | Nota |
|--------|-------|------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://xxxxx.supabase.co` | Tu URL de Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbGciOi...` | Tu anon key de Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | `eyJhbGciOi...` | Tu service role key |
| `NEXT_PUBLIC_APP_URL` | `https://tu-proyecto.vercel.app` | La URL que te dará Vercel (la puedes cambiar después) |

**Cómo agregar cada variable:**
- Escribe el nombre en "Key"
- Escribe el valor en "Value"
- Click en "Add"
- Repite para cada variable

**⚠️ NOTAS IMPORTANTES:**
- Las variables que empiezan con `NEXT_PUBLIC_` son públicas (se exponen al cliente)
- `SUPABASE_SERVICE_ROLE_KEY` es privada (solo servidor)
- Asegúrate de copiar exactamente las mismas credenciales que usaste en local

### 2.5 Desplegar

1. Verifica que todas las 4 variables estén agregadas
2. Click en **"Deploy"**
3. Espera 1-2 minutos mientras Vercel construye tu proyecto
4. Verás una pantalla de "Congratulations!" cuando termine

## Paso 3: Actualizar la URL de la App (30 seg)

Después del primer despliegue:

1. Vercel te dará una URL como: `https://tracking-credito-abc123.vercel.app`
2. Copia esa URL
3. Ve a **"Settings"** → **"Environment Variables"**
4. Busca `NEXT_PUBLIC_APP_URL`
5. Click en los **3 puntos** → **"Edit"**
6. Reemplaza el valor con tu URL real de Vercel
7. Click en **"Save"**
8. Ve a **"Deployments"**
9. Click en los **3 puntos** del deployment más reciente → **"Redeploy"**
10. Click en **"Redeploy"** para confirmar

## Paso 4: Configurar Dominio Personalizado (Opcional)

Si quieres usar tu propio dominio como `credito.tudominio.com`:

### 4.1 Agregar dominio en Vercel

1. Ve a **"Settings"** → **"Domains"**
2. Click en **"Add"**
3. Escribe tu dominio: `credito.tudominio.com`
4. Click en **"Add"**

### 4.2 Configurar DNS

Vercel te dará instrucciones específicas. Generalmente:

1. Ve a tu proveedor de dominio (GoDaddy, Namecheap, Cloudflare, etc.)
2. Agrega un registro CNAME:
   - **Name/Host**: `credito` (o el subdominio que elegiste)
   - **Value/Points to**: `cname.vercel-dns.com`
   - **TTL**: 3600 (o automático)
3. Guarda los cambios
4. Espera 5-60 minutos para que se propaguen los cambios DNS

### 4.3 Actualizar variables de entorno

1. Ve a **"Settings"** → **"Environment Variables"**
2. Edita `NEXT_PUBLIC_APP_URL` con tu dominio personalizado
3. Redeploy el proyecto

## Paso 5: Verificar que Todo Funciona

### 5.1 Probar el formulario

1. Ve a tu URL de Vercel: `https://tu-proyecto.vercel.app`
2. Click en **"Ir al Formulario"**
3. Llena el formulario con datos de prueba
4. Click en **"Enviar Solicitud"**
5. Deberías ser redirigido al dashboard de análisis

### 5.2 Verificar el dashboard

1. Ve a `https://tu-proyecto.vercel.app/dashboard`
2. Deberías ver la solicitud que acabas de crear
3. Click en **"Ver Análisis"**
4. Verifica que todas las pestañas muestren información:
   - ✅ Datos del Solicitante
   - ✅ Eventos de Campo
   - ✅ Timeline
   - ✅ Métricas

### 5.3 Revisar logs en Vercel

Si hay errores:

1. Ve a tu proyecto en Vercel
2. Click en **"Deployments"**
3. Click en el deployment actual
4. Ve a la pestaña **"Functions"** para ver logs del servidor
5. Ve a la pestaña **"Runtime Logs"** para ver errores en tiempo real

## Solución de Problemas en Producción

### Error: "Failed to load resource: 500"

**Causa:** Variables de entorno incorrectas o faltantes.

**Solución:**
1. Ve a **Settings** → **Environment Variables**
2. Verifica que todas las variables estén presentes
3. Verifica que no haya espacios extras o comillas
4. Redeploy el proyecto

### Error: "CORS" o "Network Error"

**Causa:** URL de Supabase incorrecta.

**Solución:**
1. Verifica que `NEXT_PUBLIC_SUPABASE_URL` NO tenga `/dashboard` al final
2. Debe ser: `https://xxxxx.supabase.co`
3. Redeploy

### Dashboard vacío o sin datos

**Causa:** RLS no está desactivado en Supabase.

**Solución:**
1. Ve a Supabase → SQL Editor
2. Ejecuta:
   ```sql
   ALTER TABLE solicitudes DISABLE ROW LEVEL SECURITY;
   ALTER TABLE eventos_campo DISABLE ROW LEVEL SECURITY;
   ALTER TABLE historial_cambios DISABLE ROW LEVEL SECURITY;
   ALTER TABLE sesiones_metadata DISABLE ROW LEVEL SECURITY;
   ```

### Error: "Module not found" en build

**Causa:** Dependencias no instaladas o imports incorrectos.

**Solución:**
1. Verifica que `package.json` tenga todas las dependencias
2. Haz commit y push de los cambios:
   ```bash
   git add .
   git commit -m "Fix dependencies"
   git push
   ```
3. Vercel automáticamente redesplegará

### El formulario no envía datos

**Causa:** `NEXT_PUBLIC_APP_URL` apunta a localhost.

**Solución:**
1. Actualiza `NEXT_PUBLIC_APP_URL` con la URL real de Vercel
2. Redeploy

## Actualizaciones Futuras

### Cómo actualizar el proyecto después de cambios

```bash
# 1. Hacer cambios en tu código local
# 2. Probar localmente
npm run dev

# 3. Hacer commit de los cambios
git add .
git commit -m "Descripción de los cambios"

# 4. Push a GitHub
git push

# 5. Vercel automáticamente desplegará los cambios
```

Vercel detecta automáticamente los push a la rama `main` y redespliega.

### Ver el progreso del deployment

1. Ve a tu proyecto en Vercel
2. Click en **"Deployments"**
3. Verás el estado en tiempo real (Building → Ready)

## Monitoreo y Analytics

### Ver estadísticas de uso

1. En Vercel, ve a **"Analytics"** (puede requerir plan Pro)
2. Verás:
   - Número de visitantes
   - Tiempos de carga
   - Errores del servidor

### Ver logs en tiempo real

```bash
# Instalar Vercel CLI
npm i -g vercel

# Login
vercel login

# Ver logs en tiempo real
vercel logs tu-proyecto.vercel.app
```

## Configuración Avanzada (Opcional)

### Configurar límites de rate limiting

Edita `next.config.js` y agrega:

```javascript
module.exports = {
  // ... configuración existente
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'X-RateLimit-Limit', value: '100' },
          { key: 'X-RateLimit-Remaining', value: '99' },
        ],
      },
    ]
  },
}
```

### Habilitar Edge Functions

Para mejor rendimiento en las API routes:

1. Crea `middleware.ts` en la raíz:
```typescript
export const config = {
  runtime: 'edge',
}
```

### Configurar regiones de deployment

En `vercel.json`:
```json
{
  "regions": ["iad1", "sfo1"]
}
```

## Costos

### Vercel
- **Plan Hobby (Gratuito)**:
  - ✅ Hosting ilimitado
  - ✅ 100 GB bandwidth/mes
  - ✅ Deployments automáticos
  - ✅ Suficiente para proyectos personales y demos

- **Plan Pro ($20/mes)**:
  - Analytics avanzados
  - Mayor bandwidth
  - Equipos colaborativos

### Supabase
- **Plan Gratuito**:
  - ✅ 500 MB de base de datos
  - ✅ 1 GB de transferencia
  - ✅ 50,000 usuarios activos mensuales
  - ✅ Suficiente para este proyecto en fase de prueba

## Checklist Final ✅

Antes de compartir tu proyecto, verifica:

- [ ] El formulario funciona correctamente
- [ ] Los datos se guardan en Supabase
- [ ] El dashboard muestra las solicitudes
- [ ] Las métricas se calculan correctamente
- [ ] No hay errores en la consola del navegador
- [ ] Las variables de entorno están configuradas
- [ ] RLS está desactivado en Supabase (o configurado correctamente)
- [ ] La URL en `NEXT_PUBLIC_APP_URL` es correcta

## Recursos Útiles

- [Documentación de Vercel](https://vercel.com/docs)
- [Documentación de Next.js Deployment](https://nextjs.org/docs/deployment)
- [Supabase Production Checklist](https://supabase.com/docs/guides/platform/going-into-prod)
- [Vercel Support](https://vercel.com/support)

---

**🎉 ¡Felicidades!** Tu aplicación de tracking de crédito está ahora en producción y accesible desde cualquier lugar del mundo.

**URL de tu proyecto:** `https://tu-proyecto.vercel.app`

Si tienes problemas, revisa:
1. Los logs en Vercel → Deployments → [Tu deployment] → Runtime Logs
2. La consola del navegador (F12) para errores del cliente
3. Las variables de entorno en Vercel → Settings → Environment Variables
