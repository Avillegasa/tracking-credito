'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { solicitudSchema, type SolicitudFormData } from '@/lib/types'
import { useTracking, useFieldTracking, useSelectTracking } from './TrackingProvider'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { toast } from 'sonner'
import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'

export function FormularioCredito() {
  const router = useRouter()
  const { sessionId, finalizarSesion } = useTracking()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<SolicitudFormData>({
    resolver: zodResolver(solicitudSchema),
  })

  // Field trackers
  const nombreTracking = useFieldTracking('nombreCompleto', false)
  const fechaTracking = useFieldTracking('fechaNacimiento', false)
  const ingresoTracking = useFieldTracking('ingresoMensual', true)
  const montoTracking = useFieldTracking('montoSolicitado', true)
  const ocupacionTracking = useFieldTracking('ocupacion', false)
  const direccionTracking = useFieldTracking('direccion', false)
  const telefonoTracking = useFieldTracking('telefono', false)
  const emailTracking = useFieldTracking('email', false)
  const plazoTracking = useSelectTracking('plazoMeses')

  const onSubmit = async (data: SolicitudFormData) => {
    setIsSubmitting(true)
    try {
      // Finalizar sesión y obtener metadata
      const metadata = finalizarSesion()

      // Enviar solicitud
      const response = await fetch('/api/solicitudes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId,
          formData: data,
          metadata,
        }),
      })

      if (!response.ok) {
        throw new Error('Error al enviar la solicitud')
      }

      const result = await response.json()

      toast.success('Solicitud enviada exitosamente', {
        description: `ID de solicitud: ${result.solicitudId}`,
      })

      // Redirigir al dashboard con el ID de la solicitud
      setTimeout(() => {
        router.push(`/dashboard/${result.solicitudId}`)
      }, 1500)
    } catch (error) {
      console.error('Error:', error)
      toast.error('Error al enviar la solicitud', {
        description: 'Por favor intente nuevamente',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle>Solicitud de Crédito</CardTitle>
        <CardDescription>
          Complete todos los campos del formulario. Sus datos están seguros y protegidos.
        </CardDescription>
        <div className="text-xs text-muted-foreground mt-2">
          Session ID: {sessionId}
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Nombre Completo */}
          <div className="space-y-2">
            <Label htmlFor="nombreCompleto">Nombre Completo *</Label>
            <Input
              id="nombreCompleto"
              type="text"
              placeholder="Ej: Juan Pérez García"
              {...register('nombreCompleto', {
                onBlur: nombreTracking.onBlur,
              })}
              onFocus={nombreTracking.onFocus}
              onChange={(e) => {
                register('nombreCompleto').onChange(e)
                nombreTracking.onChange(e)
              }}
              onKeyDown={nombreTracking.onKeyDown}
              className={errors.nombreCompleto ? 'border-red-500' : ''}
            />
            {errors.nombreCompleto && (
              <p className="text-sm text-red-500">{errors.nombreCompleto.message}</p>
            )}
          </div>

          {/* Fecha de Nacimiento */}
          <div className="space-y-2">
            <Label htmlFor="fechaNacimiento">Fecha de Nacimiento *</Label>
            <Input
              id="fechaNacimiento"
              type="date"
              {...register('fechaNacimiento', {
                onBlur: fechaTracking.onBlur,
              })}
              onFocus={fechaTracking.onFocus}
              onChange={(e) => {
                register('fechaNacimiento').onChange(e)
                fechaTracking.onChange(e)
              }}
              onKeyDown={fechaTracking.onKeyDown}
              className={errors.fechaNacimiento ? 'border-red-500' : ''}
            />
            {errors.fechaNacimiento && (
              <p className="text-sm text-red-500">{errors.fechaNacimiento.message}</p>
            )}
          </div>

          {/* Ingreso Mensual */}
          <div className="space-y-2">
            <Label htmlFor="ingresoMensual">Ingreso Mensual (MXN) *</Label>
            <Input
              id="ingresoMensual"
              type="number"
              step="0.01"
              placeholder="Ej: 15000"
              {...register('ingresoMensual', {
                valueAsNumber: true,
                onBlur: ingresoTracking.onBlur,
              })}
              onFocus={ingresoTracking.onFocus}
              onChange={(e) => {
                register('ingresoMensual').onChange(e)
                ingresoTracking.onChange(e)
              }}
              onKeyDown={ingresoTracking.onKeyDown}
              className={errors.ingresoMensual ? 'border-red-500' : ''}
            />
            {errors.ingresoMensual && (
              <p className="text-sm text-red-500">{errors.ingresoMensual.message}</p>
            )}
            <p className="text-xs text-muted-foreground">Mínimo: $1,000 | Máximo: $1,000,000</p>
          </div>

          {/* Monto Solicitado */}
          <div className="space-y-2">
            <Label htmlFor="montoSolicitado">Monto Solicitado (MXN) *</Label>
            <Input
              id="montoSolicitado"
              type="number"
              step="0.01"
              placeholder="Ej: 50000"
              {...register('montoSolicitado', {
                valueAsNumber: true,
                onBlur: montoTracking.onBlur,
              })}
              onFocus={montoTracking.onFocus}
              onChange={(e) => {
                register('montoSolicitado').onChange(e)
                montoTracking.onChange(e)
              }}
              onKeyDown={montoTracking.onKeyDown}
              className={errors.montoSolicitado ? 'border-red-500' : ''}
            />
            {errors.montoSolicitado && (
              <p className="text-sm text-red-500">{errors.montoSolicitado.message}</p>
            )}
            <p className="text-xs text-muted-foreground">Mínimo: $5,000 | Máximo: $500,000</p>
          </div>

          {/* Plazo Deseado */}
          <div className="space-y-2">
            <Label htmlFor="plazoMeses">Plazo Deseado *</Label>
            <Select
              onValueChange={(value) => {
                setValue('plazoMeses', parseInt(value))
                plazoTracking.onValueChange(value)
              }}
              onOpenChange={plazoTracking.onOpenChange}
            >
              <SelectTrigger className={errors.plazoMeses ? 'border-red-500' : ''}>
                <SelectValue placeholder="Seleccione un plazo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="12">12 meses</SelectItem>
                <SelectItem value="24">24 meses</SelectItem>
                <SelectItem value="36">36 meses</SelectItem>
                <SelectItem value="48">48 meses</SelectItem>
              </SelectContent>
            </Select>
            {errors.plazoMeses && (
              <p className="text-sm text-red-500">{errors.plazoMeses.message}</p>
            )}
          </div>

          {/* Ocupación */}
          <div className="space-y-2">
            <Label htmlFor="ocupacion">Ocupación *</Label>
            <Input
              id="ocupacion"
              type="text"
              placeholder="Ej: Ingeniero de Software"
              {...register('ocupacion', {
                onBlur: ocupacionTracking.onBlur,
              })}
              onFocus={ocupacionTracking.onFocus}
              onChange={(e) => {
                register('ocupacion').onChange(e)
                ocupacionTracking.onChange(e)
              }}
              onKeyDown={ocupacionTracking.onKeyDown}
              className={errors.ocupacion ? 'border-red-500' : ''}
            />
            {errors.ocupacion && (
              <p className="text-sm text-red-500">{errors.ocupacion.message}</p>
            )}
          </div>

          {/* Dirección */}
          <div className="space-y-2">
            <Label htmlFor="direccion">Dirección Completa *</Label>
            <Input
              id="direccion"
              type="text"
              placeholder="Ej: Av. Reforma 123, Col. Centro, CDMX"
              {...register('direccion', {
                onBlur: direccionTracking.onBlur,
              })}
              onFocus={direccionTracking.onFocus}
              onChange={(e) => {
                register('direccion').onChange(e)
                direccionTracking.onChange(e)
              }}
              onKeyDown={direccionTracking.onKeyDown}
              className={errors.direccion ? 'border-red-500' : ''}
            />
            {errors.direccion && (
              <p className="text-sm text-red-500">{errors.direccion.message}</p>
            )}
          </div>

          {/* Teléfono */}
          <div className="space-y-2">
            <Label htmlFor="telefono">Teléfono *</Label>
            <Input
              id="telefono"
              type="tel"
              placeholder="Ej: 5512345678"
              maxLength={10}
              {...register('telefono', {
                onBlur: telefonoTracking.onBlur,
              })}
              onFocus={telefonoTracking.onFocus}
              onChange={(e) => {
                register('telefono').onChange(e)
                telefonoTracking.onChange(e)
              }}
              onKeyDown={telefonoTracking.onKeyDown}
              className={errors.telefono ? 'border-red-500' : ''}
            />
            {errors.telefono && (
              <p className="text-sm text-red-500">{errors.telefono.message}</p>
            )}
            <p className="text-xs text-muted-foreground">10 dígitos sin espacios</p>
          </div>

          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email">Correo Electrónico *</Label>
            <Input
              id="email"
              type="email"
              placeholder="Ej: correo@ejemplo.com"
              {...register('email', {
                onBlur: emailTracking.onBlur,
              })}
              onFocus={emailTracking.onFocus}
              onChange={(e) => {
                register('email').onChange(e)
                emailTracking.onChange(e)
              }}
              onKeyDown={emailTracking.onKeyDown}
              className={errors.email ? 'border-red-500' : ''}
            />
            {errors.email && (
              <p className="text-sm text-red-500">{errors.email.message}</p>
            )}
          </div>

          {/* Botón de envío */}
          <div className="pt-4">
            <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Enviando solicitud...
                </>
              ) : (
                'Enviar Solicitud'
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
