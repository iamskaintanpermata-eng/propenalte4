'use client'

import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  MapPin,
  RotateCcw,
  Search,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react'
import { CampusMap, MapLegend } from '@/components/map'
import { StatusBadge, fieldClass } from '@/components/report-ui'
import { Button } from '@/components/ui/button'
import {
  AREAS,
  OFFICERS,
  PRIORITY_LABEL,
  REPORT_TYPE_LABEL,
  STATUS_LABEL,
  STATUS_TONE,
  formatDateTime,
  type Status,
} from '@/lib/data'
import { useReports } from '@/lib/store'
import { cn } from '@/lib/utils'
import { LocationEvaluation } from './location-evaluation'
import { OfficerMonitor } from './officer-monitor'
import { ReportDetailPanel } from './report-detail-panel'

type Tab = 'laporan' | 'petugas' | 'evaluasi'
type StatusFilter = 'semua' | 'belum-ditangani' | 'proses' | Status

export function AdminDashboard() {
  const { reports, resetDemoData } = useReports()
  const [tab, setTab] = useState<Tab>('laporan')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('semua')
  const [areaFilter, setAreaFilter] = useState<string>('semua')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(() => reports[0]?.id ?? null)
  const [mapFocus, setMapFocus] = useState<{ lat: number; lng: number } | null>(null)

  const counts = useMemo(() => {
    const menunggu = reports.filter((r) => r.status === 'menunggu').length
    const diverifikasi = reports.filter((r) => r.status === 'diverifikasi').length
    const proses = reports.filter((r) => r.status === 'ditugaskan' || r.status === 'ditangani').length
    const selesai = reports.filter((r) => r.status === 'selesai').length
    const signageNeedsEval = AREAS.filter(
      (a) => a.hasSignage && reports.some((r) => r.areaId === a.id && r.status === 'selesai'),
    ).length
    return { menunggu, diverifikasi, proses, selesai, signageNeedsEval }
  }, [reports])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return reports.filter((r) => {
      if (statusFilter === 'belum-ditangani') {
        if (r.status !== 'menunggu' && r.status !== 'diverifikasi') return false
      } else if (statusFilter === 'proses') {
        if (r.status !== 'ditugaskan' && r.status !== 'ditangani') return false
      } else if (statusFilter !== 'semua' && r.status !== statusFilter) {
        return false
      }

      if (areaFilter !== 'semua' && r.areaId !== areaFilter) return false

      if (q) {
        const areaName = AREAS.find((a) => a.id === r.areaId)?.name.toLowerCase() ?? ''
        const match =
          r.id.toLowerCase().includes(q) ||
          r.email.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          REPORT_TYPE_LABEL[r.type].toLowerCase().includes(q) ||
          areaName.includes(q)
        if (!match) return false
      }
      return true
    })
  }, [reports, statusFilter, areaFilter, search])

  const selectedReport = useMemo(
    () => filtered.find((r) => r.id === selectedId) ?? reports.find((r) => r.id === selectedId) ?? filtered[0] ?? null,
    [filtered, reports, selectedId],
  )

  const mapPins = useMemo(
    () =>
      filtered.map((r) => ({
        id: r.id,
        lat: r.lat,
        lng: r.lng,
        tone: STATUS_TONE[r.status],
        label: `${r.id} · ${REPORT_TYPE_LABEL[r.type]} (${STATUS_LABEL[r.status]})`,
        selected: selectedReport?.id === r.id,
      })),
    [filtered, selectedReport],
  )

  const handleSelectReport = (id: string) => {
    const target = reports.find((r) => r.id === id)
    setSelectedId(id)
    if (target) {
      setMapFocus({ lat: target.lat, lng: target.lng })
    }
    setTab('laporan')
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header Admin */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-semibold tracking-wider text-primary uppercase">Panel Admin Kebersihan Kampus UNAND</p>
          <h1 className="text-3xl font-bold tracking-tight text-balance">Dashboard Admin EcoGis</h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Periksa laporan masuk pada peta, verifikasi & tentukan prioritas, tugaskan petugas lapangan, pantau penyelesaian,
            serta evaluasi area berpapan larangan.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            resetDemoData()
            setStatusFilter('semua')
            setAreaFilter('semua')
            setSearch('')
          }}
        >
          <RotateCcw aria-hidden="true" />
          Reset Data Demo
        </Button>
      </div>

      {/* Ringkasan KPI */}
      <section aria-label="Ringkasan status laporan" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => {
            setTab('laporan')
            setStatusFilter('menunggu')
          }}
          className="flex items-center justify-between rounded-xl border bg-card p-4 text-left transition-colors hover:bg-muted/50"
        >
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-muted-foreground">Menunggu Verifikasi</span>
            <span className="text-2xl font-bold">{counts.menunggu}</span>
          </div>
          <span className="flex size-10 items-center justify-center rounded-lg bg-accent/60 text-accent-foreground">
            <Clock className="size-5" aria-hidden="true" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setTab('laporan')
            setStatusFilter('diverifikasi')
          }}
          className="flex items-center justify-between rounded-xl border bg-card p-4 text-left transition-colors hover:bg-muted/50"
        >
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-muted-foreground">Siap Ditugaskan</span>
            <span className="text-2xl font-bold">{counts.diverifikasi}</span>
          </div>
          <span className="flex size-10 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
            <ShieldCheck className="size-5" aria-hidden="true" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setTab('laporan')
            setStatusFilter('proses')
          }}
          className="flex items-center justify-between rounded-xl border bg-card p-4 text-left transition-colors hover:bg-muted/50"
        >
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-muted-foreground">Ditugaskan & Ditangani</span>
            <span className="text-2xl font-bold">{counts.proses}</span>
          </div>
          <span className="flex size-10 items-center justify-center rounded-lg bg-foreground/10 text-foreground">
            <Users className="size-5" aria-hidden="true" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setTab('laporan')
            setStatusFilter('selesai')
          }}
          className="flex items-center justify-between rounded-xl border bg-card p-4 text-left transition-colors hover:bg-muted/50"
        >
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-muted-foreground">Selesai Ditangani</span>
            <span className="text-2xl font-bold text-primary">{counts.selesai}</span>
          </div>
          <span className="flex size-10 items-center justify-center rounded-lg bg-primary/15 text-primary">
            <CheckCircle2 className="size-5" aria-hidden="true" />
          </span>
        </button>
      </section>

      {/* Navigasi Tab Admin */}
      <div role="tablist" aria-label="Bagian dashboard admin" className="flex flex-wrap gap-2 border-b pb-3">
        <button
          role="tab"
          aria-selected={tab === 'laporan'}
          type="button"
          onClick={() => setTab('laporan')}
          className={cn(
            'inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors',
            tab === 'laporan' ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground hover:bg-muted hover:text-foreground',
          )}
        >
          <MapPin className="size-4" aria-hidden="true" />
          Peta & Laporan Masuk ({reports.length})
        </button>

        <button
          role="tab"
          aria-selected={tab === 'petugas'}
          type="button"
          onClick={() => setTab('petugas')}
          className={cn(
            'inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors',
            tab === 'petugas' ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground hover:bg-muted hover:text-foreground',
          )}
        >
          <UserCheck className="size-4" aria-hidden="true" />
          Penugasan & Petugas ({counts.menunggu + counts.diverifikasi + counts.proses})
        </button>

        <button
          role="tab"
          aria-selected={tab === 'evaluasi'}
          type="button"
          onClick={() => setTab('evaluasi')}
          className={cn(
            'inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors',
            tab === 'evaluasi' ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground hover:bg-muted hover:text-foreground',
          )}
        >
          <ClipboardCheck className="size-4" aria-hidden="true" />
          Riwayat & Evaluasi Lokasi
          {counts.signageNeedsEval > 0 && (
            <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-bold text-accent-foreground">
              {counts.signageNeedsEval}
            </span>
          )}
        </button>
      </div>

      {/* Tab 1: Peta + Daftar Laporan + Detail Aksi */}
      {tab === 'laporan' && (
        <div className="grid items-start gap-6 lg:grid-cols-[1.15fr_1fr]">
          <div className="flex flex-col gap-5">
            {/* Peta Laporan Admin */}
            <section className="flex flex-col gap-3 rounded-2xl border bg-card p-4" aria-label="Peta laporan masuk">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold">Peta Sebaran Pengaduan ({filtered.length})</h2>
                <MapLegend />
              </div>
              <div className="isolate h-[340px] overflow-hidden rounded-xl border">
                <CampusMap
                  pins={mapPins}
                  focus={mapFocus}
                  onPinClick={(id) => {
                    const target = reports.find((r) => r.id === id)
                    setSelectedId(id)
                    if (target) setMapFocus({ lat: target.lat, lng: target.lng })
                  }}
                />
              </div>
            </section>

            {/* Filter & Pencarian */}
            <section className="flex flex-col gap-3 rounded-2xl border bg-card p-4" aria-label="Daftar laporan masuk">
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                  <input
                    aria-label="Cari laporan"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari ID, email pelapor, lokasi, atau keterangan..."
                    className={cn(fieldClass, 'pl-9')}
                  />
                </div>
                <select
                  aria-label="Filter area kampus"
                  value={areaFilter}
                  onChange={(e) => setAreaFilter(e.target.value)}
                  className={cn(fieldClass, 'sm:w-56')}
                >
                  <option value="semua">Semua Area Kampus</option>
                  {AREAS.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { key: 'semua', label: 'Semua' },
                    { key: 'belum-ditangani', label: 'Belum Ditangani' },
                    { key: 'menunggu', label: 'Menunggu' },
                    { key: 'diverifikasi', label: 'Terverifikasi' },
                    { key: 'proses', label: 'Ditugaskan / Ditangani' },
                    { key: 'selesai', label: 'Selesai' },
                    { key: 'ditolak', label: 'Ditolak' },
                  ] as { key: StatusFilter; label: string }[]
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setStatusFilter(item.key)}
                    className={cn(
                      'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                      statusFilter === item.key
                        ? 'border-primary bg-secondary font-semibold text-secondary-foreground'
                        : 'bg-background text-muted-foreground hover:bg-muted hover:text-foreground',
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* List Laporan */}
              {filtered.length === 0 ? (
                <p className="rounded-xl border bg-background p-6 text-center text-sm text-muted-foreground">
                  Tidak ada laporan yang cocok dengan filter saat ini.
                </p>
              ) : (
                <ul className="flex max-h-[560px] flex-col gap-2.5 overflow-y-auto pr-1">
                  {filtered.map((report) => {
                    const area = AREAS.find((a) => a.id === report.areaId)
                    const officer = report.officerId ? OFFICERS.find((o) => o.id === report.officerId) : null
                    const isSelected = selectedReport?.id === report.id

                    return (
                      <li key={report.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedId(report.id)
                            setMapFocus({ lat: report.lat, lng: report.lng })
                          }}
                          className={cn(
                            'flex w-full flex-col gap-2 rounded-xl border p-3.5 text-left transition-colors',
                            isSelected
                              ? 'border-primary bg-secondary/50 ring-2 ring-ring/30'
                              : 'bg-background hover:bg-muted/60',
                          )}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-xs font-bold">{report.id}</span>
                              {report.priority && (
                                <span className="rounded bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                                  {PRIORITY_LABEL[report.priority]}
                                </span>
                              )}
                              {area?.hasSignage && (
                                <span className="inline-flex items-center gap-1 rounded bg-accent/60 px-1.5 py-0.5 text-[11px] font-medium text-accent-foreground">
                                  <AlertTriangle className="size-3" aria-hidden="true" />
                                  Papan larangan
                                </span>
                              )}
                            </div>
                            <StatusBadge status={report.status} />
                          </div>

                          <p className="text-sm font-semibold">{REPORT_TYPE_LABEL[report.type]}</p>
                          <p className="line-clamp-2 text-xs text-muted-foreground">{report.description}</p>

                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
                            <span>
                              {area?.name} · {formatDateTime(report.createdAt)}
                            </span>
                            {officer && <span className="font-medium text-foreground">Petugas: {officer.name}</span>}
                          </div>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </section>
          </div>

          {/* Detail & Aksi Panel */}
          <div className="lg:sticky lg:top-20">
            {selectedReport ? (
              <ReportDetailPanel key={selectedReport.id} report={selectedReport} onFocusMap={setMapFocus} />
            ) : (
              <div className="rounded-2xl border bg-card p-8 text-center text-sm text-muted-foreground">
                Pilih salah satu laporan dari peta atau daftar untuk melihat detail dan memproses tindak lanjut.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Penugasan & Pemantauan Petugas */}
      {tab === 'petugas' && <OfficerMonitor onSelectReport={handleSelectReport} />}

      {/* Tab 3: Riwayat Penanganan per Lokasi & Evaluasi Papan Larangan */}
      {tab === 'evaluasi' && <LocationEvaluation onSelectReport={handleSelectReport} />}
    </div>
  )
}
