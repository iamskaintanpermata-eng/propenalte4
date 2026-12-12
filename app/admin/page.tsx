import type { Metadata } from 'next'
import { AdminDashboard } from '@/components/admin/admin-dashboard'

export const metadata: Metadata = {
  title: 'Dashboard Admin — EcoGis UNAND',
  description: 'Verifikasi laporan, tugaskan petugas lapangan, pantau penyelesaian, dan evaluasi lokasi pengaduan EcoGis UNAND.',
}

export default function AdminPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <AdminDashboard />
    </main>
  )
}
