import { ClipboardCheck, Send, ShieldCheck } from 'lucide-react'

const PHASES = [
  {
    icon: Send,
    title: 'Verifikasi & pengajuan',
    actor: 'Masyarakat kampus',
    steps: [
      'Verifikasi identitas dengan email @unand.ac.id',
      'Tandai lokasi kejadian pada peta',
      'Pilih jenis laporan, isi keterangan, unggah foto',
      'Kirim laporan dan pantau statusnya',
    ],
  },
  {
    icon: ShieldCheck,
    title: 'Verifikasi & penugasan',
    actor: 'Admin',
    steps: [
      'Periksa laporan masuk pada peta dan daftar',
      'Pastikan lokasi, waktu, jenis, dan foto jelas',
      'Ubah status dan tentukan prioritas',
      'Tugaskan petugas lapangan',
    ],
  },
  {
    icon: ClipboardCheck,
    title: 'Penanganan & evaluasi',
    actor: 'Admin & petugas',
    steps: [
      'Pantau tindak lanjut petugas lapangan',
      'Catat laporan selesai berdasarkan bukti',
      'Riwayat penanganan tersimpan per lokasi',
      'Evaluasi area berpapan larangan',
    ],
  },
]

export function ProcessSection() {
  return (
    <section aria-labelledby="alur-title" className="border-y bg-card">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-16">
        <div className="flex max-w-2xl flex-col gap-3">
          <h2 id="alur-title" className="text-3xl font-bold tracking-tight text-balance">
            Bagaimana laporan Anda ditangani
          </h2>
          <p className="leading-relaxed text-muted-foreground">
            Setiap laporan melewati tiga tahap yang tercatat di sistem, sehingga pelapor dan admin melihat progres yang sama.
          </p>
        </div>
        <ol className="grid gap-6 md:grid-cols-3">
          {PHASES.map((phase, i) => (
            <li key={phase.title} className="flex flex-col gap-4 rounded-xl border bg-background p-6">
              <div className="flex items-center justify-between">
                <span className="flex size-10 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
                  <phase.icon className="size-5" aria-hidden="true" />
                </span>
                <span className="font-mono text-xs text-muted-foreground">Tahap {i + 1}</span>
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="text-lg font-bold">{phase.title}</h3>
                <p className="text-sm text-muted-foreground">Oleh: {phase.actor}</p>
              </div>
              <ul className="flex flex-col gap-2 text-sm leading-relaxed">
                {phase.steps.map((step) => (
                  <li key={step} className="flex gap-2">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                    {step}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
