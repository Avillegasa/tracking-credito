import { FormularioCredito } from '@/components/FormularioCredito'
import { TrackingProvider } from '@/components/TrackingProvider'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default function FormularioPage() {
  return (
    <TrackingProvider>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <Link
            href="/"
            className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Volver al inicio
          </Link>

          <FormularioCredito />

          <div className="mt-8 text-center text-sm text-gray-600">
            <p>
              Al enviar este formulario, usted acepta nuestros términos y condiciones.
            </p>
            <p className="mt-2">
              Sus datos están protegidos y serán utilizados únicamente para procesar su solicitud.
            </p>
          </div>
        </div>
      </div>
    </TrackingProvider>
  )
}
