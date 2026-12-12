'use client'

import { Button } from '@/components/ui/button'
import { REPORT_TYPE_LABEL, nearestArea } from '@/lib/data'
import { useReports } from '@/lib/store'
import type { Draft } from './report-wizard'

export function StepReview({
  draft,
  onBack,
  onSubmitted,
}: {
  draft: Draft
  onBack: () => void
  onSubmitted: (id: string) => void
}) {
  const { submitReport } = useReports()
  const { point, type, photo } = draft
  if (!point || !type || !photo) return null
  const area = nearestArea(point.lat, point.lng)

  const rows = [
    { label: 'Pelapor', value: draft.email },
    { label: 'Lokasi', value: `${area.name} (${point.lat.toFixed(5)}, ${point.lng.toFixed(5)})` },
    { label: 'Jenis laporan', value: REPORT_TYPE_LABEL[type] },
    { label: 'Keterangan', value: draft.description },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-bold">Tinjau laporan Anda</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">Pastikan data sudah benar sebelum dikirim.</p>
      </div>
      <div className="grid gap-6 md:grid-cols-[1fr_220px]">
        <dl className="flex flex-col divide-y rounded-lg border">
          {rows.map((row) => (
            <div key={row.label} className="flex flex-col gap-1 p-4 sm:flex-row sm:gap-4">
              <dt className="w-32 shrink-0 text-sm text-muted-foreground">{row.label}</dt>
              <dd className="text-sm leading-relaxed font-medium break-words">{row.value}</dd>
            </div>
          ))}
        </dl>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo} alt="Foto bukti laporan" className="aspect-square w-full rounded-lg border object-cover" />
      </div>
      <div className="flex justify-between gap-2">
        <Button type="button" variant="outline" className="h-10 px-4" onClick={onBack}>
          Ubah
        </Button>
        <Button
          type="button"
          className="h-10 px-5"
          onClick={() =>
            onSubmitted(
              submitReport({ email: draft.email, lat: point.lat, lng: point.lng, type, description: draft.description.trim(), photo }),
            )
          }
        >
          Kirim laporan
        </Button>
      </div>
    </div>
  )
}
