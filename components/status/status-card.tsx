import { AlertCircle, CircleCheck, UserCheck } from 'lucide-react'
import { HistoryTimeline, StatusBadge } from '@/components/report-ui'
import { cn } from '@/lib/utils'
import {
  AREAS,
  OFFICERS,
  PRIORITY_LABEL,
  PUBLIC_STEPS,
  REPORT_TYPE_LABEL,
  STATUS_LABEL,
  formatDateTime,
  maskEmail,
  type Report,
} from '@/lib/data'

export function StatusCard({ report }: { report: Report }) {
  const area = AREAS.find((a) => a.id === report.areaId)
  const officer = report.officerId ? OFFICERS.find((o) => o.id === report.officerId) : null
  const currentIndex = PUBLIC_STEPS.indexOf(report.status)
  const publicHistory = report.history.filter((h) => h.visibleToReporter)
  const rejectionNote = report.status === 'ditolak' ? report.history.findLast((h) => h.status === 'ditolak')?.note : null

  return (
    <article className="flex flex-col gap-6 rounded-2xl border bg-card p-5 md:p-8" aria-labelledby={`title-${report.id}`}>
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-mono text-sm text-muted-foreground">{report.id}</p>
            {report.priority && (
              <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                Prioritas: {PRIORITY_LABEL[report.priority]}
              </span>
            )}
          </div>
          <h2 id={`title-${report.id}`} className="text-xl font-bold">
            {REPORT_TYPE_LABEL[report.type]}
          </h2>
          <p className="text-sm text-muted-foreground">
            {area?.name} · Dilaporkan {formatDateTime(report.createdAt)} · {maskEmail(report.email)}
          </p>
        </div>
        <StatusBadge status={report.status} />
      </header>

      {report.status === 'selesai' && (
        <div className="flex items-start gap-3 rounded-lg bg-primary p-4 text-sm text-primary-foreground">
          <CircleCheck className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <p className="leading-relaxed">
            Laporan Anda telah selesai ditangani. Terima kasih telah berkontribusi menjaga kebersihan kampus UNAND.
          </p>
        </div>
      )}

      {report.status === 'ditolak' && (
        <div className="flex items-start gap-3 rounded-lg bg-destructive/10 p-4 text-sm text-destructive">
          <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <div className="flex flex-col gap-0.5">
            <p className="font-semibold">Laporan tidak dapat diproses</p>
            {rejectionNote && <p className="leading-relaxed">{rejectionNote}</p>}
          </div>
        </div>
      )}

      {report.status !== 'ditolak' && (
        <ol className="grid grid-cols-5 gap-1" aria-label="Progres laporan">
          {PUBLIC_STEPS.map((step, i) => (
            <li key={step} className="flex flex-col gap-2">
              <span className={cn('h-1.5 rounded-full', i <= currentIndex ? 'bg-primary' : 'bg-muted')} />
              <span className={cn('text-xs leading-tight', i === currentIndex ? 'font-semibold' : 'text-muted-foreground')}>
                {STATUS_LABEL[step]}
              </span>
            </li>
          ))}
        </ol>
      )}

      {officer && report.status !== 'ditolak' && (
        <div className="flex items-center gap-2 rounded-lg bg-secondary/70 px-3.5 py-2.5 text-sm text-secondary-foreground">
          <UserCheck className="size-4 shrink-0" aria-hidden="true" />
          <span>
            Petugas lapangan ditugaskan: <strong className="font-semibold">{officer.name}</strong> ({officer.zone})
          </span>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-[1fr_220px]">
        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-semibold">Riwayat tindak lanjut</h3>
          <HistoryTimeline entries={publicHistory} />
        </div>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-semibold">Foto laporan</h3>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={report.photo} alt={`Foto bukti ${report.id}`} className="aspect-square w-full rounded-lg border object-cover" />
            <p className="text-sm leading-relaxed text-muted-foreground">{report.description}</p>
          </div>

          {report.proofPhoto && (
            <div className="flex flex-col gap-2 border-t pt-4">
              <h3 className="text-sm font-semibold text-primary">Bukti penanganan petugas</h3>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={report.proofPhoto}
                alt={`Foto bukti penanganan ${report.id}`}
                className="aspect-square w-full rounded-lg border object-cover"
              />
            </div>
          )}
        </div>
      </div>
    </article>
  )
}
