'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Eye } from 'lucide-react'
import { formatCurrency, formatDateTime } from '@/lib/utils'

interface SolicitudResumen {
  id: string
  sessionId: string
  nombreCompleto: string
  ingresoMensual: number
  montoSolicitado: number
  plazoMeses: number
  createdAt: string
  tiempoTotalSegundos: number
}

export default function DashboardPage() {
  const [solicitudes, setSolicitudes] = useState<SolicitudResumen[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchSolicitudes = async () => {
      try {
        const response = await fetch('/api/solicitudes?limit=20')
        if (response.ok) {
          const data = await response.json()
          setSolicitudes(data.solicitudes)
        }
      } catch (error) {
        console.error('Error al cargar solicitudes:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchSolicitudes()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
            <p className="mt-4 text-gray-600">Cargando solicitudes...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <Link
          href="/"
          className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Volver al inicio
        </Link>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-3xl">Dashboard de Solicitudes</CardTitle>
            <CardDescription>
              Visualiza y analiza todas las solicitudes de crédito enviadas
            </CardDescription>
          </CardHeader>
        </Card>

        {solicitudes.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-gray-600">
                No hay solicitudes registradas aún.
              </p>
              <Link href="/formulario">
                <Button className="mt-4">
                  Crear Primera Solicitud
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {solicitudes.map((solicitud) => (
              <Card key={solicitud.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold mb-2">
                        {solicitud.nombreCompleto}
                      </h3>
                      <div className="grid md:grid-cols-3 gap-4 text-sm text-gray-600">
                        <div>
                          <span className="font-medium">Ingreso:</span>{' '}
                          {formatCurrency(Number(solicitud.ingresoMensual))}
                        </div>
                        <div>
                          <span className="font-medium">Monto Solicitado:</span>{' '}
                          {formatCurrency(Number(solicitud.montoSolicitado))}
                        </div>
                        <div>
                          <span className="font-medium">Plazo:</span> {solicitud.plazoMeses} meses
                        </div>
                      </div>
                      <div className="mt-3 flex items-center gap-3 text-xs text-gray-500">
                        <span>{formatDateTime(solicitud.createdAt)}</span>
                        <Badge variant="outline">
                          {Math.floor(solicitud.tiempoTotalSegundos / 60)}m {solicitud.tiempoTotalSegundos % 60}s
                        </Badge>
                      </div>
                    </div>
                    <div>
                      <Link href={`/dashboard/${solicitud.id}`}>
                        <Button variant="outline" size="sm">
                          <Eye className="w-4 h-4 mr-2" />
                          Ver Análisis
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
