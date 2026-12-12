'use client'

import { ArrowRight, CheckCircle2, Clock, MapPin, UserCheck, Wrench } from 'lucide-react'
import { StatusBadge } from '@/components/report-ui'
import { Button } from '@/components/ui/button'
import { AREAS, OFFICERS, PRIORITY_LABEL, REPORT_TYPE_LABEL, formatDateTime } from '@/lib/data'
import { useReports } from '@/lib/store'

export function OfficerMonitor({ onSelectReport }: { onSelectReport: (id: string) => void }) {
  const { reports, assignOfficer } = useReports()

  const unassignedQueue = reports.filter(
    (r) => (r.status === 'menunggu' || r.status === 'diverifikasi') && !r.officerId,
  )

  return (
    <div className="flex flex-col gap-6">
      {/* Daftar Laporan Belum Ditugaskan (Level 2.4) */}
      <section className="flex flex-col gap-3 rounded-2xl border bg-card p-5" aria-labelledby="unassigned-heading">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="unassigned-heading" className="text-lg font-bold">
              Laporan Belum Ditangani / Belum Ditugaskan ({unassignedQueue.length})
            </h2>
            <p className="text-sm text-muted-foreground">
              Laporan berstatus menunggu verifikasi atau terverifikasi yang belum memiliki petugas lapangan.
            </p>
          </div>
        </div>

        {unassignedQueue.length === 0 ? (
          <p className="rounded-lg border bg-background p-4 text-sm text-muted-foreground">
            Semua laporan masuk yang valid sudah ditugaskan ke petugas lapangan.
          </p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {unassignedQueue.map((report) => {
              const area = AREAS.find((a) => a.id === report.areaId)
              return (
                <div key={report.id} className="flex flex-col justify-between gap-3 rounded-xl border bg-background p-4">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold">{report.id}</span>
                      <StatusBadge status={report.status} />
                    </div>
                    <p className="text-sm font-semibold">{REPORT_TYPE_LABEL[report.type]}</p>
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                      {area?.name} · {formatDateTime(report.createdAt)}
                    </p>
                    <p className="line-clamp-2 text-xs text-muted-foreground">{report.description}</p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                    {report.status === 'diverifikasi' ? (
                      <div className="flex flex-wrap gap-1.5">
                        {OFFICERS.map((o) => (
                          <Button
                            key={o.id}
                            type="button"
                            size="xs"
                            variant="secondary"
                            onClick={() => assignOfficer(report.id, o.id, o.name)}
                          >
                            Tugaskan {o.name.split(' ')[0]}
                          </Button>
                        ))}
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">Perlu verifikasi sebelum penugasan</span>
                    )}
                    <Button type="button" size="xs" variant="outline" onClick={() => onSelectReport(report.id)}>
                      Periksa
                      <ArrowRight className="size-3" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* Pantauan per Petugas Lapangan (Level 3.1) */}
      <section className="flex flex-col gap-3" aria-labelledby="officers-heading">
        <div>
          <h2 id="officers-heading" className="text-lg font-bold">
            Pantauan Tindak Lanjut Petugas Lapangan
          </h2>
          <p className="text-sm text-muted-foreground">
            Daftar penugasan aktif dan riwayat penyelesaian untuk setiap petugas zona kampus.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {OFFICERS.map((officer) => {
            const assigned = reports.filter((r) => r.officerId === officer.id)
            const active = assigned.filter((r) => r.status === 'ditugaskan' || r.status === 'ditangani')
            const completed = assigned.filter((r) => r.status === 'selesai')

            return (
              <div key={officer.id} className="flex flex-col gap-4 rounded-2xl border bg-card p-5">
                <div className="flex items-start justify-between gap-2 border-b pb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-9 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
                      <UserCheck className="size-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold">{officer.name}</h3>
                      <p className="text-xs text-muted-foreground">{officer.zone}</p>
                    </div>
                  </div>
                  <div className="flex gap-1.5 text-xs">
                    <span className="rounded-md bg-accent/60 px-2 py-0.5 font-semibold text-accent-foreground">
                      {active.length} aktif
                    </span>
                    <span className="rounded-md bg-secondary px-2 py-0.5 font-semibold text-secondary-foreground">
                      {completed.length} selesai
                    </span>
                  </div>
                </div>

                {active.length === 0 ? (
                  <p className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
                    Tidak ada tugas aktif saat ini.
                  </p>
                ) : (
                  <ul className="flex flex-col gap-2.5">
                    {active.map((r) => {
                      const area = AREAS.find((a) => a.id === r.areaId)
                      const lastEntry = r.history[r.history.length - 1]
                      return (
                        <li key={r.id} className="flex flex-col gap-2 rounded-xl border bg-background p-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-bold">{r.id}</span>
                            <StatusBadge status={r.status} />
                          </div>
                          <p className="text-xs font-semibold">{area?.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {REPORT_TYPE_LABEL[r.type]}
                            {r.priority && ` · Prioritas ${PRIORITY_LABEL[r.priority]}`}
                          </p>
                          {lastEntry && (
                            <p className="flex items-start gap-1.5 rounded bg-muted/60 p-2 text-[11px] leading-relaxed text-muted-foreground">
                              <Wrench className="mt-0.5 size-3 shrink-0" aria-hidden="true" />
                              <span>{lastEntry.note}</span>
                            </p>
                          )}
                          <div className="flex items-center justify-between pt-1">
                            <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                              <Clock className="size-3" aria-hidden="true" />
                              {formatDateTime(r.createdAt)}
                            </span>
                            <Button type="button" size="xs" variant="outline" onClick={() => onSelectReport(r.id)}>
                              Kelola
                            </Button>
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                )}

                {completed.length > 0 && (
                  <div className="flex flex-col gap-1.5 border-t pt-3">
                    <p className="flex items-center gap-1 text-xs font-semibold text-primary">
                      <CheckCircle2 className="size-3.5" aria-hidden="true" />
                      Riwayat selesai ({completed.length})
                    </p>
                    <ul className="flex flex-col gap-1">
                      {completed.slice(0, 3).map((r) => {
                        const area = AREAS.find((a) => a.id === r.areaId)
                        return (
                          <li key={r.id} className="flex items-center justify-between text-xs text-muted-foreground">
                            <button
                              type="button"
                              onClick={() => onSelectReport(r.id)}
                              className="truncate text-left hover:text-foreground hover:underline"
                            >
                              <span className="font-mono font-medium">{r.id}</span> · {area?.name}
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
