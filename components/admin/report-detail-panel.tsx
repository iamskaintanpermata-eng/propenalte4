'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ExternalLink,
  MapPin,
  ShieldCheck,
  UserCheck,
  Wrench,
  X,
  XCircle,
} from 'lucide-react'
import { PhotoInput } from '@/components/photo-input'
import { HistoryTimeline, StatusBadge, fieldClass } from '@/components/report-ui'
import { Button } from '@/components/ui/button'
import {
  AREAS,
  OFFICERS,
  PRIORITY_LABEL,
  REPORT_TYPE_LABEL,
  formatDateTime,
  type Priority,
  type Report,
} from '@/lib/data'
import { useReports } from '@/lib/store'
import { cn } from '@/lib/utils'

const PRIORITY_STYLE: Record<Priority, string> = {
  rendah: 'bg-muted text-muted-foreground',
  sedang: 'bg-accent/70 text-accent-foreground',
  tinggi: 'bg-destructive/15 text-destructive',
}

export function ReportDetailPanel({
  report,
  onFocusMap,
}: {
  report: Report
  onFocusMap: (point: { lat: number; lng: number }) => void
}) {
  const {
    reports,
    verifyReport,
    rejectReport,
    setPriority,
    assignOfficer,
    recordOfficerUpdate,
    completeReport,
  } = useReports()

  const area = AREAS.find((a) => a.id === report.areaId)
  const assignedOfficer = report.officerId ? OFFICERS.find((o) => o.id === report.officerId) : null

  const [priorityInput, setPriorityInput] = useState<Priority>(report.priority ?? 'sedang')
  const [verifyNote, setVerifyNote] = useState('')
  const [rejectMode, setRejectMode] = useState(false)
  const [rejectReason, setRejectReason] = useState('')
  const [selectedOfficerId, setSelectedOfficerId] = useState(report.officerId ?? OFFICERS[0].id)
  const [officerNote, setOfficerNote] = useState('')
  const [visibleToReporter, setVisibleToReporter] = useState(true)
  const [completeNote, setCompleteNote] = useState('')
  const [proofPhoto, setProofPhoto] = useState<string | null>(null)
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  const activeCountByOfficer = (officerId: string) =>
    reports.filter((r) => r.officerId === officerId && (r.status === 'ditugaskan' || r.status === 'ditangani')).length

  const notify = (msg: string) => {
    setFeedback(msg)
  }

  return (
    <aside className="flex flex-col gap-5 rounded-2xl border bg-card p-5" aria-label={`Detail laporan ${report.id}`}>
      {/* Header */}
      <div className="flex flex-col gap-3 border-b pb-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm font-bold text-foreground">{report.id}</span>
              {report.priority && (
                <span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold', PRIORITY_STYLE[report.priority])}>
                  Prioritas {PRIORITY_LABEL[report.priority]}
                </span>
              )}
            </div>
            <h3 className="text-lg font-bold leading-snug">{REPORT_TYPE_LABEL[report.type]}</h3>
          </div>
          <StatusBadge status={report.status} />
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="size-3.5" aria-hidden="true" />
            {formatDateTime(report.createdAt)}
          </span>
          <span>Pelapor: {report.email}</span>
        </div>
      </div>

      {feedback && (
        <div role="status" className="flex items-center justify-between gap-2 rounded-lg bg-secondary px-3 py-2 text-xs font-medium text-secondary-foreground">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback(null)} aria-label="Tutup notifikasi" className="opacity-70 hover:opacity-100">
            <X className="size-3.5" />
          </button>
        </div>
      )}

      {/* 2.2 Kelengkapan Lokasi, Keterangan & Foto Bukti */}
      <div className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2 rounded-lg border bg-background p-3">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1 text-sm font-semibold">
                <MapPin className="size-3.5 text-primary" aria-hidden="true" />
                {area?.name ?? 'Area Kampus'}
              </span>
              {area?.hasSignage && (
                <span className="inline-flex items-center gap-1 rounded bg-accent/70 px-1.5 py-0.5 text-[11px] font-semibold text-accent-foreground">
                  <AlertTriangle className="size-3" aria-hidden="true" />
                  Ada Papan Larangan
                </span>
              )}
            </div>
            <span className="font-mono text-xs text-muted-foreground">
              {report.lat.toFixed(5)}, {report.lng.toFixed(5)}
            </span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onFocusMap({ lat: report.lat, lng: report.lng })}
          >
            Fokus peta
          </Button>
        </div>

        <div className="flex flex-col gap-1.5">
          <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Keterangan Pelapor</p>
          <p className="rounded-lg bg-muted/60 p-3 text-sm leading-relaxed">{report.description}</p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Foto Bukti Laporan</p>
            <button
              type="button"
              onClick={() => setLightboxSrc(report.photo)}
              className="group relative overflow-hidden rounded-lg border text-left"
              title="Perbesar foto laporan"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={report.photo}
                alt={`Foto bukti laporan ${report.id}`}
                className="h-36 w-full object-cover transition-transform group-hover:scale-[1.02]"
              />
              <span className="absolute right-2 bottom-2 rounded bg-black/70 px-2 py-0.5 text-[11px] font-medium text-white">
                Perbesar
              </span>
            </button>
          </div>

          {report.proofPhoto && (
            <div className="flex flex-col gap-1.5">
              <p className="text-xs font-semibold tracking-wide text-primary uppercase">Foto Bukti Penanganan</p>
              <button
                type="button"
                onClick={() => setLightboxSrc(report.proofPhoto)}
                className="group relative overflow-hidden rounded-lg border text-left"
                title="Perbesar foto bukti penanganan"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={report.proofPhoto}
                  alt={`Foto bukti penanganan ${report.id}`}
                  className="h-36 w-full object-cover transition-transform group-hover:scale-[1.02]"
                />
                <span className="absolute right-2 bottom-2 rounded bg-black/70 px-2 py-0.5 text-[11px] font-medium text-white">
                  Perbesar
                </span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 2.2 & 2.3 Verifikasi Laporan (Menunggu) */}
      {report.status === 'menunggu' && (
        <section className="flex flex-col gap-3 rounded-xl border border-primary/25 bg-secondary/40 p-4" aria-label="Verifikasi laporan">
          <div className="flex items-center gap-2 text-sm font-bold text-secondary-foreground">
            <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
            Verifikasi & Prioritas Penanganan
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Pastikan lokasi, waktu, jenis laporan, keterangan, dan foto bukti sudah jelas sebelum memverifikasi laporan.
          </p>

          {!rejectMode ? (
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium">Tentukan prioritas penanganan</span>
                <div className="grid grid-cols-3 gap-2">
                  {(['rendah', 'sedang', 'tinggi'] as Priority[]).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriorityInput(p)}
                      className={cn(
                        'rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors',
                        priorityInput === p
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'bg-card text-foreground hover:bg-muted',
                      )}
                    >
                      {PRIORITY_LABEL[p]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor={`verify-note-${report.id}`} className="text-xs font-medium">
                  Catatan verifikasi (opsional)
                </label>
                <input
                  id={`verify-note-${report.id}`}
                  value={verifyNote}
                  onChange={(e) => setVerifyNote(e.target.value)}
                  placeholder="Contoh: Lokasi dan foto jelas. Siap ditugaskan."
                  className={fieldClass}
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  onClick={() => {
                    verifyReport(report.id, priorityInput, verifyNote.trim())
                    setVerifyNote('')
                    notify(`Laporan ${report.id} diverifikasi dengan prioritas ${PRIORITY_LABEL[priorityInput]}.`)
                  }}
                >
                  <ShieldCheck aria-hidden="true" />
                  Verifikasi Laporan
                </Button>
                <Button type="button" variant="destructive" onClick={() => setRejectMode(true)}>
                  <XCircle aria-hidden="true" />
                  Tolak
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor={`reject-note-${report.id}`} className="text-xs font-medium text-destructive">
                  Alasan penolakan (terlihat oleh pelapor)
                </label>
                <textarea
                  id={`reject-note-${report.id}`}
                  rows={2}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Contoh: Foto bukti kurang jelas atau titik lokasi berada di luar kawasan kampus."
                  className={fieldClass}
                />
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="destructive"
                  disabled={rejectReason.trim().length < 5}
                  onClick={() => {
                    rejectReport(report.id, rejectReason.trim())
                    setRejectMode(false)
                    setRejectReason('')
                    notify(`Laporan ${report.id} ditolak.`)
                  }}
                >
                  Konfirmasi Tolak
                </Button>
                <Button type="button" variant="outline" onClick={() => setRejectMode(false)}>
                  Batal
                </Button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Ubah Prioritas kapan saja pada laporan aktif */}
      {(report.status === 'diverifikasi' || report.status === 'ditugaskan' || report.status === 'ditangani') && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-background px-3 py-2.5">
          <span className="text-xs font-medium text-muted-foreground">Ubah prioritas:</span>
          <div className="flex gap-1.5">
            {(['rendah', 'sedang', 'tinggi'] as Priority[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => {
                  setPriority(report.id, p)
                  notify(`Prioritas ${report.id} diperbarui menjadi ${PRIORITY_LABEL[p]}.`)
                }}
                className={cn(
                  'rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors',
                  report.priority === p
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'bg-card text-foreground hover:bg-muted',
                )}
              >
                {PRIORITY_LABEL[p]}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 2.4 Penugasan Petugas Lapangan */}
      {(report.status === 'diverifikasi' || report.status === 'ditugaskan' || report.status === 'ditangani') && (
        <section className="flex flex-col gap-3 rounded-xl border bg-background p-4" aria-label="Penugasan petugas lapangan">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-sm font-bold">
              <UserCheck className="size-4 text-primary" aria-hidden="true" />
              {assignedOfficer ? 'Petugas Lapangan Ditugaskan' : 'Tugaskan Petugas Lapangan'}
            </span>
            {assignedOfficer && (
              <span className="rounded-md bg-secondary px-2 py-0.5 text-xs font-semibold text-secondary-foreground">
                {assignedOfficer.name} · {assignedOfficer.zone}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <select
              aria-label="Pilih petugas lapangan"
              value={selectedOfficerId}
              onChange={(e) => setSelectedOfficerId(e.target.value)}
              className={fieldClass}
            >
              {OFFICERS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name} ({o.zone}) — {activeCountByOfficer(o.id)} tugas aktif
                </option>
              ))}
            </select>
            <Button
              type="button"
              variant={assignedOfficer ? 'outline' : 'default'}
              className="shrink-0"
              onClick={() => {
                const chosen = OFFICERS.find((o) => o.id === selectedOfficerId)
                if (!chosen) return
                assignOfficer(report.id, chosen.id, chosen.name)
                notify(`${chosen.name} ditugaskan menangani ${report.id}.`)
              }}
            >
              {assignedOfficer ? 'Alihkan Petugas' : 'Tugaskan Petugas'}
            </Button>
          </div>
        </section>
      )}

      {/* 3.1 Pantau Tindak Lanjut Petugas Lapangan */}
      {(report.status === 'ditugaskan' || report.status === 'ditangani') && (
        <section className="flex flex-col gap-3 rounded-xl border bg-background p-4" aria-label="Catat tindak lanjut petugas">
          <div className="flex items-center gap-2 text-sm font-bold">
            <Wrench className="size-4 text-primary" aria-hidden="true" />
            Catat Tindak Lanjut Petugas
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`officer-note-${report.id}`} className="text-xs font-medium">
              Catatan progres di lapangan ({assignedOfficer?.name ?? 'Petugas'})
            </label>
            <textarea
              id={`officer-note-${report.id}`}
              rows={2}
              value={officerNote}
              onChange={(e) => setOfficerNote(e.target.value)}
              placeholder="Contoh: Petugas tiba di lokasi dan mulai mengangkut kantong sampah."
              className={fieldClass}
            />
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={visibleToReporter}
              onChange={(e) => setVisibleToReporter(e.target.checked)}
              className="accent-[var(--primary)]"
            />
            Izinkan pelapor melihat catatan progres ini pada halaman Cek Status
          </label>
          <Button
            type="button"
            variant="secondary"
            className="w-fit"
            onClick={() => {
              recordOfficerUpdate(
                report.id,
                assignedOfficer?.name ?? 'Petugas Lapangan',
                officerNote.trim(),
                visibleToReporter,
              )
              setOfficerNote('')
              notify(`Progres penanganan ${report.id} dicatat (${visibleToReporter ? 'terlihat pelapor' : 'catatan internal'}).`)
            }}
          >
            Catat Progres Penanganan
          </Button>
        </section>
      )}

      {/* 3.2 & 3.3 Penyelesaian Laporan */}
      {(report.status === 'ditugaskan' || report.status === 'ditangani') && (
        <section className="flex flex-col gap-3 rounded-xl border border-primary/30 bg-primary/5 p-4" aria-label="Selesaikan laporan">
          <div className="flex items-center gap-2 text-sm font-bold text-primary">
            <ClipboardCheck className="size-4" aria-hidden="true" />
            Konfirmasi & Selesaikan Laporan
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Catat laporan selesai berdasarkan konfirmasi atau bukti penanganan dari petugas. Status akan langsung diperbarui untuk pelapor.
          </p>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`complete-note-${report.id}`} className="text-xs font-medium">
              Ringkasan penyelesaian
            </label>
            <textarea
              id={`complete-note-${report.id}`}
              rows={2}
              value={completeNote}
              onChange={(e) => setCompleteNote(e.target.value)}
              placeholder="Contoh: Sampah sudah dibersihkan dan diangkut ke TPS kampus."
              className={fieldClass}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium">Foto bukti penanganan petugas (opsional)</span>
            <PhotoInput id={`proof-${report.id}`} value={proofPhoto} onChange={setProofPhoto} compact />
          </div>
          <Button
            type="button"
            onClick={() => {
              completeReport(report.id, completeNote.trim(), proofPhoto)
              setCompleteNote('')
              setProofPhoto(null)
              notify(`Laporan ${report.id} ditandai selesai dan tercatat dalam riwayat lokasi.`)
            }}
          >
            <CheckCircle2 aria-hidden="true" />
            Tandai Laporan Selesai
          </Button>
        </section>
      )}

      {/* Riwayat lengkap (internal + publik) */}
      <div className="flex flex-col gap-3 border-t pt-4">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-sm font-bold">Riwayat Penanganan</h4>
          <Link
            href={`/status?id=${report.id}`}
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            Lihat tampilan pelapor
            <ExternalLink className="size-3" aria-hidden="true" />
          </Link>
        </div>
        <HistoryTimeline entries={report.history} showActor />
      </div>

      {/* Lightbox untuk foto bukti */}
      {lightboxSrc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau foto ukuran penuh"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4"
          onClick={() => setLightboxSrc(null)}
        >
          <div className="relative max-h-[90vh] max-w-3xl" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setLightboxSrc(null)}
              className="absolute -top-3 -right-3 flex size-8 items-center justify-center rounded-full bg-white text-foreground shadow-md"
              aria-label="Tutup pratinjau foto"
            >
              <X className="size-4" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={lightboxSrc} alt="Foto ukuran penuh" className="max-h-[85vh] rounded-xl object-contain" />
          </div>
        </div>
      )}
    </aside>
  )
}
