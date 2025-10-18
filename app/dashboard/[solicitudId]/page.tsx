import { DashboardAnalisis } from '@/components/DashboardAnalisis'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default function DashboardSolicitudPage({
  params,
}: {
  params: { solicitudId: string }
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Link
            href="/dashboard"
            className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Volver al dashboard
          </Link>
        </div>

        <DashboardAnalisis solicitudId={params.solicitudId} />
      </div>
    </div>
  )
}
