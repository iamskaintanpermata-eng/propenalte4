import type { Metadata } from 'next'
import { StatusLookup } from '@/components/status/status-lookup'

export const metadata: Metadata = {
  title: 'Cek Status Laporan — EcoGis UNAND',
}

export default async function StatusPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { id } = await searchParams
  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-8 px-4 py-10">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-balance">Cek status laporan</h1>
        <p className="leading-relaxed text-muted-foreground">
          Masukkan nomor laporan atau email institusi Anda untuk melihat tindak lanjut penanganan.
        </p>
      </div>
      <StatusLookup initialQuery={id ?? ''} />
    </main>
  )
}
