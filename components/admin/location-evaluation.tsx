'use client'

import { useState } from 'react'
import { AlertTriangle, CheckCircle2, ClipboardList, History, ShieldAlert } from 'lucide-react'
import { StatusBadge, fieldClass } from '@/components/report-ui'
import { Button } from '@/components/ui/button'
import {
  AREAS,
  FOLLOW_UP_LABEL,
  OFFICERS,
  REPORT_TYPE_LABEL,
  formatDateTime,
  type FollowUpAction,
} from '@/lib/data'
import { useReports } from '@/lib/store'
import { cn } from '@/lib/utils'

const FOLLOW_UP_OPTIONS = Object.keys(FOLLOW_UP_LABEL) as FollowUpAction[]

function AreaEvaluationCard({
  areaId,
  onSelectReport,
}: {
  areaId: string
  onSelectReport: (id: string) => void
}) {
  const { reports, evaluations, evaluationHistory, saveEvaluation } = useReports()
  const area = AREAS.find((a) => a.id === areaId)
  if (!area) return null

  const areaReports = reports.filter((r) => r.areaId === area.id && r.status !== 'ditolak')
  const completedReports = areaReports.filter((r) => r.status === 'selesai')
  const activeReports = areaReports.filter((r) => r.status !== 'selesai')
  const currentEval = evaluations[area.id]
  const areaEvalLogs = evaluationHistory.filter((e) => e.areaId === area.id)

  const [action, setAction] = useState<FollowUpAction>(currentEval?.action ?? 'peningkatan-pengawasan')
  const [note, setNote] = useState(currentEval?.note ?? '')
  const [savedBanner, setSavedBanner] = useState(false)

  const needsSignageEvaluation = area.hasSignage && areaReports.length > 0

  return (
    <article
      className={cn(
        'flex flex-col gap-4 rounded-2xl border bg-card p-5',
        needsSignageEvaluation && 'border-accent',
      )}
    >
      <header className="flex flex-col gap-2 border-b pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-bold">{area.name}</h3>
            {area.hasSignage ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-accent/70 px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">
                <AlertTriangle className="size-3.5" aria-hidden="true" />
                Terpasang Papan Larangan
              </span>
            ) : (
              <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                Belum Ada Papan Larangan
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            {areaReports.length} total laporan valid · {completedReports.length} selesai ditangani · {activeReports.length} dalam proses
          </p>
        </div>

        {currentEval && (
          <div className="flex flex-col items-start gap-0.5 rounded-lg bg-secondary px-3 py-2 text-xs text-secondary-foreground sm:items-end">
            <span className="font-semibold">Tindak lanjut: {FOLLOW_UP_LABEL[currentEval.action]}</span>
            <span className="text-[11px] opacity-80">Dievaluasi {formatDateTime(currentEval.at)}</span>
          </div>
        )}
      </header>

      {needsSignageEvaluation && (
        <div className="flex items-start gap-2.5 rounded-lg bg-accent/25 px-3.5 py-2.5 text-xs leading-relaxed text-accent-foreground">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>
            <strong>Perhatian Evaluasi Pencegahan:</strong> Lokasi ini sudah memiliki papan larangan, namun masih tercatat{' '}
            {areaReports.length} laporan pembuangan sampah ({completedReports.length} sudah selesai ditangani). Tentukan
            tindak lanjut pencegahan seperti peningkatan pengawasan atau penegasan sanksi.
          </p>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
        {/* 3.3 Riwayat Penanganan per Lokasi */}
        <div className="flex flex-col gap-3">
          <h4 className="flex items-center gap-1.5 text-sm font-bold">
            <History className="size-4 text-primary" aria-hidden="true" />
            Riwayat Penanganan Lokasi ({areaReports.length})
          </h4>
          {areaReports.length === 0 ? (
            <p className="rounded-lg border bg-background p-3 text-xs text-muted-foreground">
              Belum ada riwayat laporan di lokasi ini.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {areaReports.map((r) => {
                const officer = r.officerId ? OFFICERS.find((o) => o.id === r.officerId) : null
                const completionEntry = r.history.findLast((h) => h.status === 'selesai')
                return (
                  <li key={r.id} className="flex flex-col gap-1.5 rounded-xl border bg-background p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectReport(r.id)}
                        className="font-mono text-xs font-bold text-primary hover:underline"
                      >
                        {r.id}
                      </button>
                      <StatusBadge status={r.status} />
                    </div>
                    <p className="text-xs font-semibold">{REPORT_TYPE_LABEL[r.type]}</p>
                    <p className="text-xs text-muted-foreground">{r.description}</p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                      <span>Masuk: {formatDateTime(r.createdAt)}</span>
                      {officer && <span>Petugas: {officer.name}</span>}
                    </div>
                    {completionEntry && (
                      <p className="flex items-start gap-1.5 rounded bg-secondary/60 px-2.5 py-1.5 text-[11px] text-secondary-foreground">
                        <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
                        <span>
                          Selesai ({formatDateTime(completionEntry.at)}): {completionEntry.note}
                        </span>
                      </p>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        {/* 3.4 Evaluasi & Tindak Lanjut Pencegahan */}
        <form
          className="flex flex-col gap-3 rounded-xl border bg-background p-4"
          onSubmit={(e) => {
            e.preventDefault()
            saveEvaluation({
              areaId: area.id,
              action,
              note: note.trim() || `Tindak lanjut pencegahan: ${FOLLOW_UP_LABEL[action]}.`,
              at: new Date().toISOString(),
            })
            setSavedBanner(true)
          }}
        >
          <h4 className="flex items-center gap-1.5 text-sm font-bold">
            <ClipboardList className="size-4 text-primary" aria-hidden="true" />
            Evaluasi & Tindak Lanjut Pencegahan
          </h4>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Tentukan langkah pencegahan agar pembuangan liar tidak terulang di area ini.
          </p>

          <div className="flex flex-col gap-1.5">
            <label htmlFor={`action-${area.id}`} className="text-xs font-medium">
              Jenis tindak lanjut pencegahan
            </label>
            <select
              id={`action-${area.id}`}
              value={action}
              onChange={(e) => {
                setAction(e.target.value as FollowUpAction)
                setSavedBanner(false)
              }}
              className={fieldClass}
            >
              {FOLLOW_UP_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {FOLLOW_UP_LABEL[opt]}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor={`eval-note-${area.id}`} className="text-xs font-medium">
              Catatan evaluasi admin
            </label>
            <textarea
              id={`eval-note-${area.id}`}
              rows={3}
              value={note}
              onChange={(e) => {
                setNote(e.target.value)
                setSavedBanner(false)
              }}
              placeholder="Contoh: Sudah ada papan larangan namun masih terjadi pembuangan berulang. Jadwalkan patroli rutin & penegasan sanksi."
              className={fieldClass}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" size="sm">
              Simpan Evaluasi Lokasi
            </Button>
            {savedBanner && (
              <span role="status" className="text-xs font-semibold text-primary">
                Evaluasi tersimpan.
              </span>
            )}
          </div>

          {areaEvalLogs.length > 0 && (
            <div className="mt-1 flex flex-col gap-1.5 border-t pt-3">
              <p className="text-[11px] font-semibold text-muted-foreground uppercase">Riwayat Evaluasi Area</p>
              <ul className="flex flex-col gap-1.5">
                {areaEvalLogs.slice(0, 3).map((ev, idx) => (
                  <li key={`${ev.at}-${idx}`} className="rounded bg-muted/60 px-2.5 py-1.5 text-xs">
                    <span className="font-semibold">{FOLLOW_UP_LABEL[ev.action]}</span>
                    <span className="text-muted-foreground"> · {formatDateTime(ev.at)}</span>
                    <p className="mt-0.5 text-muted-foreground">{ev.note}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </form>
      </div>
    </article>
  )
}

export function LocationEvaluation({ onSelectReport }: { onSelectReport: (id: string) => void }) {
  const { reports, evaluations } = useReports()
  const [onlySignage, setOnlySignage] = useState(false)

  const sortedAreas = [...AREAS]
    .filter((a) => !onlySignage || a.hasSignage)
    .sort((a, b) => {
      const aScore = (a.hasSignage ? 100 : 0) + reports.filter((r) => r.areaId === a.id && r.status !== 'ditolak').length
      const bScore = (b.hasSignage ? 100 : 0) + reports.filter((r) => r.areaId === b.id && r.status !== 'ditolak').length
      return bScore - aScore
    })

  const signageAlertCount = AREAS.filter(
    (a) => a.hasSignage && reports.some((r) => r.areaId === a.id && r.status === 'selesai'),
  ).length
  const evaluatedCount = Object.keys(evaluations).length

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 rounded-2xl border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-bold">Riwayat Penanganan & Evaluasi Lokasi</h2>
          <p className="text-sm text-muted-foreground">
            {signageAlertCount} area berpapan larangan telah ditangani dan perlu evaluasi pencegahan · {evaluatedCount} area sudah dievaluasi.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            variant={!onlySignage ? 'default' : 'outline'}
            onClick={() => setOnlySignage(false)}
          >
            Semua Area ({AREAS.length})
          </Button>
          <Button
            type="button"
            size="sm"
            variant={onlySignage ? 'default' : 'outline'}
            onClick={() => setOnlySignage(true)}
          >
            Berpapan Larangan ({AREAS.filter((a) => a.hasSignage).length})
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-5">
        {sortedAreas.map((area) => (
          <AreaEvaluationCard key={area.id} areaId={area.id} onSelectReport={onSelectReport} />
        ))}
      </div>
    </div>
  )
}
