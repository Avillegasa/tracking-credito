import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Sistema de Solicitud de Crédito
          </h1>
          <p className="text-lg text-gray-600">
            Con tracking avanzado de comportamiento del usuario
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Solicitar Crédito</CardTitle>
              <CardDescription>
                Completa el formulario de solicitud de crédito
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/formulario">
                <Button className="w-full" size="lg">
                  Iniciar Solicitud
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Dashboard de Análisis</CardTitle>
              <CardDescription>
                Visualiza y analiza el comportamiento de los solicitantes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/dashboard">
                <Button className="w-full" size="lg" variant="outline">
                  Ver Dashboard
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-blue-900">Características del Sistema</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-blue-800">
            <div className="flex items-start gap-2">
              <span className="text-blue-600">✓</span>
              <span>Tracking en tiempo real de cada interacción del usuario</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-blue-600">✓</span>
              <span>Detección de cambios bruscos en campos numéricos</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-blue-600">✓</span>
              <span>Análisis de patrones de comportamiento sospechoso</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-blue-600">✓</span>
              <span>Score de riesgo automático (0-100)</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-blue-600">✓</span>
              <span>Visualización completa del timeline de llenado</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
