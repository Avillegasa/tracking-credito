'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Badge } from './ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { AnalisisCompleto, getRiesgoColor, getNivelRiesgo } from '@/lib/types'
import { formatCurrency, formatDate, formatDateTime, formatDuration } from '@/lib/utils'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { AlertCircle, Clock, Edit3, TrendingUp, User, DollarSign, Calendar, MapPin, Phone, Mail, Briefcase, CheckCircle, XCircle } from 'lucide-react'

interface DashboardAnalisisProps {
  solicitudId: string
}

export function DashboardAnalisis({ solicitudId }: DashboardAnalisisProps) {
  const [analisis, setAnalisis] = useState<AnalisisCompleto | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchAnalisis = async () => {
      try {
        const response = await fetch(`/api/dashboard/${solicitudId}`)
        if (!response.ok) {
          throw new Error('Error al cargar análisis')
        }
        const data = await response.json()
        setAnalisis(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error desconocido')
      } finally {
        setLoading(false)
      }
    }

    fetchAnalisis()
  }, [solicitudId])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando análisis...</p>
        </div>
      </div>
    )
  }

  if (error || !analisis) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle className="text-red-600">Error</CardTitle>
          </CardHeader>
          <CardContent>
            <p>{error || 'No se pudo cargar el análisis'}</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const { solicitud, eventos, sesionMetadata, scoreRiesgo, nivelRiesgo, metricas } = analisis

  // Preparar datos para gráfica de tiempo por campo
  const dataTiempoPorCampo = eventos
    .filter(e => e.tiempoEnCampoMs && e.tiempoEnCampoMs > 0)
    .map(e => ({
      campo: e.nombreCampo.replace(/([A-Z])/g, ' $1').trim(),
      tiempo: Math.floor((e.tiempoEnCampoMs || 0) / 1000), // convertir a segundos
      esCambioBrusco: e.esCambioBrusco
    }))
    .sort((a, b) => b.tiempo - a.tiempo)

  const riesgoColorClass = getRiesgoColor(nivelRiesgo)

  return (
    <div className="space-y-6">
      {/* Header con Score de Riesgo */}
      <Card className={`border-2 ${riesgoColorClass}`}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-3xl">Score de Riesgo: {scoreRiesgo}/100</CardTitle>
              <CardDescription className="text-lg mt-2">
                Nivel: <span className="font-bold uppercase">{nivelRiesgo}</span>
              </CardDescription>
            </div>
            <div className="text-right">
              <AlertCircle className={`w-16 h-16 ${nivelRiesgo === 'bajo' ? 'text-green-600' : nivelRiesgo === 'medio' ? 'text-yellow-600' : 'text-red-600'}`} />
            </div>
          </div>
        </CardHeader>
      </Card>

      <Tabs defaultValue="datos" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="datos">Datos del Solicitante</TabsTrigger>
          <TabsTrigger value="eventos">Eventos de Campo</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="metricas">Métricas</TabsTrigger>
        </TabsList>

        {/* Tab: Datos del Solicitante */}
        <TabsContent value="datos">
          <Card>
            <CardHeader>
              <CardTitle>Información del Solicitante</CardTitle>
              <CardDescription>
                Solicitud creada el {formatDateTime(solicitud.createdAt)}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <User className="w-5 h-5 text-gray-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-500">Nombre Completo</p>
                    <p className="text-lg">{solicitud.nombreCompleto}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-gray-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-500">Fecha de Nacimiento</p>
                    <p className="text-lg">{formatDate(solicitud.fechaNacimiento)}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <DollarSign className="w-5 h-5 text-gray-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-500">Ingreso Mensual</p>
                    <p className="text-lg font-semibold text-green-600">
                      {formatCurrency(Number(solicitud.ingresoMensual))}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <DollarSign className="w-5 h-5 text-gray-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-500">Monto Solicitado</p>
                    <p className="text-lg font-semibold text-blue-600">
                      {formatCurrency(Number(solicitud.montoSolicitado))}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-gray-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-500">Plazo</p>
                    <p className="text-lg">{solicitud.plazoMeses} meses</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Briefcase className="w-5 h-5 text-gray-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-500">Ocupación</p>
                    <p className="text-lg">{solicitud.ocupacion}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-gray-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-500">Dirección</p>
                    <p className="text-lg">{solicitud.direccion}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-gray-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-500">Teléfono</p>
                    <p className="text-lg">{solicitud.telefono}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 md:col-span-2">
                  <Mail className="w-5 h-5 text-gray-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-500">Email</p>
                    <p className="text-lg">{solicitud.email}</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t">
                <p className="text-sm text-gray-500">
                  <Clock className="w-4 h-4 inline mr-1" />
                  Tiempo total de llenado: <span className="font-semibold">{formatDuration(solicitud.tiempoTotalSegundos * 1000)}</span>
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab: Eventos de Campo */}
        <TabsContent value="eventos">
          <Card>
            <CardHeader>
              <CardTitle>Detalle de Eventos por Campo</CardTitle>
              <CardDescription>
                Interacciones registradas durante el llenado del formulario
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">Campo</th>
                      <th className="text-left p-2">Valor Inicial</th>
                      <th className="text-left p-2">Valor Final</th>
                      <th className="text-center p-2">Ediciones</th>
                      <th className="text-center p-2">Tiempo</th>
                      <th className="text-center p-2">Cambio %</th>
                      <th className="text-center p-2">Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {eventos.map((evento) => (
                      <tr key={evento.id} className="border-b hover:bg-gray-50">
                        <td className="p-2 font-medium">
                          {evento.nombreCampo.replace(/([A-Z])/g, ' $1').trim()}
                        </td>
                        <td className="p-2 text-gray-600 truncate max-w-[150px]">
                          {evento.valorInicial || '-'}
                        </td>
                        <td className="p-2 text-gray-600 truncate max-w-[150px]">
                          {evento.valorFinal || '-'}
                        </td>
                        <td className="p-2 text-center">
                          <Badge variant={evento.numeroEdiciones > 2 ? 'destructive' : 'secondary'}>
                            {evento.numeroEdiciones}
                          </Badge>
                        </td>
                        <td className="p-2 text-center">
                          {evento.tiempoEnCampoMs ? formatDuration(evento.tiempoEnCampoMs) : '-'}
                        </td>
                        <td className="p-2 text-center">
                          {evento.cambioPorcentual !== null && evento.cambioPorcentual !== undefined
                            ? `${evento.cambioPorcentual.toFixed(1)}%`
                            : '-'}
                        </td>
                        <td className="p-2 text-center">
                          {evento.esCambioBrusco ? (
                            <Badge variant="destructive">Cambio Brusco</Badge>
                          ) : (
                            <CheckCircle className="w-5 h-5 text-green-500 mx-auto" />
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab: Timeline */}
        <TabsContent value="timeline">
          <Card>
            <CardHeader>
              <CardTitle>Timeline de Llenado</CardTitle>
              <CardDescription>
                Orden en que se completaron los campos del formulario
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {eventos
                  .sort((a, b) => (a.ordenLlenado || 0) - (b.ordenLlenado || 0))
                  .map((evento, index) => (
                    <div key={evento.id} className="flex items-start gap-4">
                      <div className="flex flex-col items-center">
                        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-semibold">
                          {index + 1}
                        </div>
                        {index < eventos.length - 1 && (
                          <div className="w-0.5 h-12 bg-gray-200 my-1"></div>
                        )}
                      </div>
                      <div className="flex-1 pb-8">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium">
                            {evento.nombreCampo.replace(/([A-Z])/g, ' $1').trim()}
                          </h4>
                          <span className="text-sm text-gray-500">
                            {evento.tiempoEnCampoMs ? formatDuration(evento.tiempoEnCampoMs) : '-'}
                          </span>
                        </div>
                        <div className="flex gap-2 mt-2">
                          <Badge variant="outline">
                            <Edit3 className="w-3 h-3 mr-1" />
                            {evento.numeroEdiciones} ediciones
                          </Badge>
                          {evento.esCambioBrusco && (
                            <Badge variant="destructive">Cambio Brusco</Badge>
                          )}
                        </div>
                        {evento.valorFinal && (
                          <p className="text-sm text-gray-600 mt-2 truncate">
                            Valor: {evento.valorFinal}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab: Métricas */}
        <TabsContent value="metricas">
          <div className="space-y-6">
            {/* Gráfica de tiempo por campo */}
            <Card>
              <CardHeader>
                <CardTitle>Tiempo por Campo (segundos)</CardTitle>
                <CardDescription>
                  Tiempo que el usuario pasó en cada campo del formulario
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={dataTiempoPorCampo}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="campo" angle={-45} textAnchor="end" height={100} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="tiempo" fill="#3b82f6">
                      {dataTiempoPorCampo.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.esCambioBrusco ? '#ef4444' : '#3b82f6'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Métricas agregadas */}
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Campos Más Editados</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {metricas.camposMasEditados.map((item, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="text-sm">
                          {item.campo.replace(/([A-Z])/g, ' $1').trim()}
                        </span>
                        <Badge variant={item.ediciones > 2 ? 'destructive' : 'secondary'}>
                          {item.ediciones} ediciones
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Resumen de Sesión</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Tiempo promedio por campo:</span>
                    <span className="font-semibold">
                      {formatDuration(metricas.tiempoPromedioPorCampo)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Campo más lento:</span>
                    <span className="font-semibold">
                      {metricas.campoMasLento?.campo.replace(/([A-Z])/g, ' $1').trim() || '-'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Pausas detectadas:</span>
                    <Badge variant={sesionMetadata.pausasDetectadas > 3 ? 'destructive' : 'secondary'}>
                      {sesionMetadata.pausasDetectadas}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Cambios de tab:</span>
                    <Badge variant="outline">{sesionMetadata.cambiosTab}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Campos revisitados:</span>
                    <Badge variant={sesionMetadata.camposRevisitados.length > 0 ? 'destructive' : 'secondary'}>
                      {sesionMetadata.camposRevisitados.length}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Campos con cambios bruscos */}
            {metricas.camposConCambiosBruscos.length > 0 && (
              <Card className="border-red-200 bg-red-50">
                <CardHeader>
                  <CardTitle className="text-red-700 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5" />
                    Campos con Cambios Bruscos
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {metricas.camposConCambiosBruscos.map((campo, index) => (
                      <Badge key={index} variant="destructive">
                        {campo.replace(/([A-Z])/g, ' $1').trim()}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
