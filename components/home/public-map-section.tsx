'use client'

import { CampusMap, MapLegend } from '@/components/map'
import { AREAS, REPORT_TYPE_LABEL, STATUS_LABEL, STATUS_TONE } from '@/lib/data'
import { useReports } from '@/lib/store'

export function PublicMapSection() {
  const { reports } = useReports()
  const visible = reports.filter((r) => r.status !== 'ditolak')
  const pins = visible.map((r) => ({
    id: r.id,
    lat: r.lat,
    lng: r.lng,
    tone: STATUS_TONE[r.status],
    label: `${REPORT_TYPE_LABEL[r.type]} — ${STATUS_LABEL[r.status]}`,
  }))
  const done = visible.filter((r) => r.status === 'selesai').length

  return (
    <section aria-labelledby="peta-title" className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-16">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="flex max-w-2xl flex-col gap-3">
          <h2 id="peta-title" className="text-3xl font-bold tracking-tight text-balance">
            Peta laporan kampus
          </h2>
          <p className="leading-relaxed text-muted-foreground">
            {visible.length === 0
              ? 'Belum ada laporan yang masuk. Laporan baru bakal muncul di sini.'
              : `${visible.length} laporan tercatat, ${done} sudah selesai ditangani. Detail pelapor tidak ditampilkan untuk publik.`}
          </p>
        </div>
        <MapLegend />
      </div>
      <div className="isolate h-[420px] overflow-hidden rounded-2xl border">
        <CampusMap pins={pins} />
      </div>
      <p className="text-xs text-muted-foreground">
        {`Area pantauan: ${AREAS.map((a) => a.name).join(' · ')}`}
      </p>
    </section>
  )
}
