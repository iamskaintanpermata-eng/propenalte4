import type { Metadata } from 'next'
import { ReportWizard } from '@/components/lapor/report-wizard'

export const metadata: Metadata = {
  title: 'Buat Laporan — EcoGis UNAND',
}

export default function LaporPage() {
  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-8 px-4 py-10">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-balance">Buat laporan pengaduan</h1>
        <p className="leading-relaxed text-muted-foreground">
          Lengkapi empat langkah berikut. Laporan hanya dapat diajukan oleh warga UNAND yang terverifikasi.
        </p>
      </div>
      <ReportWizard />
    </main>
  )
}
