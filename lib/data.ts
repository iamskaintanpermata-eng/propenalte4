export type Status =
  | 'menunggu'
  | 'diverifikasi'
  | 'ditugaskan'
  | 'ditangani'
  | 'selesai'
  | 'ditolak'

export type Priority = 'rendah' | 'sedang' | 'tinggi'

export type ReportType =
  | 'pembuangan-sembarangan'
  | 'lokasi-tidak-sesuai'
  | 'tumpukan-sampah'
  | 'tps-penuh'

export type FollowUpAction =
  | 'peningkatan-pengawasan'
  | 'penegasan-sanksi'
  | 'pemasangan-cctv'
  | 'penambahan-tempat-sampah'

export interface Area {
  id: string
  name: string
  lat: number
  lng: number
  hasSignage: boolean
}

export interface Officer {
  id: string
  name: string
  zone: string
}

export interface HistoryEntry {
  at: string
  status: Status
  note: string
  actor: string
  visibleToReporter: boolean
}

export interface Report {
  id: string
  email: string
  lat: number
  lng: number
  areaId: string
  type: ReportType
  description: string
  photo: string
  createdAt: string
  status: Status
  priority: Priority | null
  officerId: string | null
  proofPhoto: string | null
  history: HistoryEntry[]
}

export interface Evaluation {
  areaId: string
  action: FollowUpAction
  note: string
  at: string
}

export const STATUS_LABEL: Record<Status, string> = {
  menunggu: 'Menunggu Verifikasi',
  diverifikasi: 'Terverifikasi',
  ditugaskan: 'Ditugaskan',
  ditangani: 'Sedang Ditangani',
  selesai: 'Selesai',
  ditolak: 'Ditolak',
}

export type StatusTone = 'menunggu' | 'proses' | 'selesai' | 'ditolak'

export const STATUS_TONE: Record<Status, StatusTone> = {
  menunggu: 'menunggu',
  diverifikasi: 'proses',
  ditugaskan: 'proses',
  ditangani: 'proses',
  selesai: 'selesai',
  ditolak: 'ditolak',
}

export const PUBLIC_STEPS: Status[] = [
  'menunggu',
  'diverifikasi',
  'ditugaskan',
  'ditangani',
  'selesai',
]

export const REPORT_TYPE_LABEL: Record<ReportType, string> = {
  'pembuangan-sembarangan': 'Pembuangan sampah sembarangan',
  'lokasi-tidak-sesuai': 'Lokasi pembuangan tidak sesuai',
  'tumpukan-sampah': 'Tumpukan sampah menumpuk',
  'tps-penuh': 'Tempat sampah penuh / rusak',
}

export const REPORT_TYPE_HINT: Record<ReportType, string> = {
  'pembuangan-sembarangan': 'Sampah dibuang di jalan, selokan, atau area hijau.',
  'lokasi-tidak-sesuai': 'Sampah dibuang di area yang ada papan larangan.',
  'tumpukan-sampah': 'Sampah menumpuk dan belum diangkut.',
  'tps-penuh': 'Tempat sampah meluap atau dalam kondisi rusak.',
}

export const PRIORITY_LABEL: Record<Priority, string> = {
  rendah: 'Rendah',
  sedang: 'Sedang',
  tinggi: 'Tinggi',
}

export const FOLLOW_UP_LABEL: Record<FollowUpAction, string> = {
  'peningkatan-pengawasan': 'Peningkatan pengawasan',
  'penegasan-sanksi': 'Penegasan sanksi',
  'pemasangan-cctv': 'Pemasangan CCTV',
  'penambahan-tempat-sampah': 'Penambahan tempat sampah',
}

export const CAMPUS_CENTER = { lat: -0.9142, lng: 100.4612 }

export const UNAND_EMAIL = /^[^\s@]+@([a-z0-9-]+\.)*unand\.ac\.id$/i

export const AREAS: Area[] = [
  { id: 'a1', name: 'Gerbang Utama Limau Manis', lat: -0.9188, lng: 100.4566, hasSignage: true },
  { id: 'a2', name: 'Belakang Gedung Fakultas Teknik', lat: -0.9131, lng: 100.4638, hasSignage: true },
  { id: 'a3', name: 'Area Parkir Rektorat', lat: -0.9151, lng: 100.4603, hasSignage: false },
  { id: 'a4', name: 'Jalan Menuju Asrama Mahasiswa', lat: -0.9098, lng: 100.4578, hasSignage: true },
  { id: 'a5', name: 'Kantin Pusat & Area Kuliner', lat: -0.9162, lng: 100.4628, hasSignage: false },
  { id: 'a6', name: 'Tepi Hutan Kampus (dekat FMIPA)', lat: -0.9117, lng: 100.4664, hasSignage: true },
]

export const OFFICERS: Officer[] = [
  { id: 'o1', name: 'Rahmat Hidayat', zone: 'Zona Utara' },
  { id: 'o2', name: 'Siti Aisyah', zone: 'Zona Selatan' },
  { id: 'o3', name: 'Andi Saputra', zone: 'Zona Timur' },
]

export function nearestArea(lat: number, lng: number, areas: Area[] = AREAS): Area {
  return areas.reduce((best, area) => {
    const d = (area.lat - lat) ** 2 + (area.lng - lng) ** 2
    const bd = (best.lat - lat) ** 2 + (best.lng - lng) ** 2
    return d < bd ? area : best
  })
}

const dateTimeFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Jakarta',
})

export function formatDateTime(iso: string) {
  return `${dateTimeFormatter.format(new Date(iso))} WIB`
}

export function maskEmail(email: string) {
  const [user, domain] = email.split('@')
  return `${user.slice(0, 3)}${'*'.repeat(Math.max(user.length - 3, 2))}@${domain}`
}

function h(
  at: string,
  status: Status,
  note: string,
  actor: string,
  visibleToReporter = true,
): HistoryEntry {
  return { at, status, note, actor, visibleToReporter }
}

export const SEED_REPORTS: Report[] = [
  {
    id: 'ECO-0001',
    email: '2111521004@student.unand.ac.id',
    lat: -0.9133,
    lng: 100.4641,
    areaId: 'a2',
    type: 'pembuangan-sembarangan',
    description: 'Kantong plastik berisi sampah rumah tangga dibuang di pinggir selokan belakang gedung.',
    photo: '/images/laporan-admin-demo.png',
    createdAt: '2026-12-01T01:12:00.000Z',
    status: 'selesai',
    priority: 'tinggi',
    officerId: 'o3',
    proofPhoto: null,
    history: [
      h('2026-12-01T01:12:00.000Z', 'menunggu', 'Laporan diterima sistem.', 'Sistem'),
      h('2026-12-01T03:30:00.000Z', 'diverifikasi', 'Laporan lengkap dan valid. Prioritas tinggi.', 'Admin'),
      h('2026-12-01T03:35:00.000Z', 'ditugaskan', 'Petugas lapangan ditugaskan ke lokasi.', 'Admin'),
      h('2026-12-01T07:10:00.000Z', 'ditangani', 'Petugas tiba di lokasi dan mulai membersihkan.', 'Andi Saputra', false),
      h('2026-12-01T08:45:00.000Z', 'selesai', 'Sampah telah diangkut ke TPS kampus.', 'Admin'),
    ],
  },
  {
    id: 'ECO-0002',
    email: 'nadia.putri@unand.ac.id',
    lat: -0.9186,
    lng: 100.4569,
    areaId: 'a1',
    type: 'lokasi-tidak-sesuai',
    description: 'Sampah dibuang tepat di bawah papan larangan dekat gerbang utama.',
    photo: '/images/laporan-2.png',
    createdAt: '2026-12-03T23:40:00.000Z',
    status: 'selesai',
    priority: 'sedang',
    officerId: 'o2',
    proofPhoto: null,
    history: [
      h('2026-12-03T23:40:00.000Z', 'menunggu', 'Laporan diterima sistem.', 'Sistem'),
      h('2026-12-04T02:00:00.000Z', 'diverifikasi', 'Laporan valid.', 'Admin'),
      h('2026-12-04T02:05:00.000Z', 'ditugaskan', 'Petugas lapangan ditugaskan ke lokasi.', 'Admin'),
      h('2026-12-04T05:20:00.000Z', 'ditangani', 'Pembersihan sedang dilakukan.', 'Siti Aisyah', false),
      h('2026-12-04T06:00:00.000Z', 'selesai', 'Lokasi sudah bersih.', 'Admin'),
    ],
  },
  {
    id: 'ECO-0003',
    email: '2210432011@student.unand.ac.id',
    lat: -0.919,
    lng: 100.4562,
    areaId: 'a1',
    type: 'lokasi-tidak-sesuai',
    description: 'Kembali ditemukan tumpukan sampah di bawah papan larangan gerbang utama.',
    photo: '/images/laporan-2.png',
    createdAt: '2026-12-10T00:15:00.000Z',
    status: 'ditangani',
    priority: 'tinggi',
    officerId: 'o2',
    proofPhoto: null,
    history: [
      h('2026-12-10T00:15:00.000Z', 'menunggu', 'Laporan diterima sistem.', 'Sistem'),
      h('2026-12-10T01:00:00.000Z', 'diverifikasi', 'Lokasi berulang. Prioritas tinggi.', 'Admin'),
      h('2026-12-10T01:05:00.000Z', 'ditugaskan', 'Petugas lapangan ditugaskan ke lokasi.', 'Admin'),
      h('2026-12-10T04:30:00.000Z', 'ditangani', 'Petugas sedang mengangkut sampah, estimasi selesai sore ini.', 'Siti Aisyah', false),
    ],
  },
  {
    id: 'ECO-0004',
    email: 'fikri.ramadhan@unand.ac.id',
    lat: -0.9164,
    lng: 100.4631,
    areaId: 'a5',
    type: 'tumpukan-sampah',
    description: 'Bungkus makanan dan botol plastik berserakan di belakang area parkir kantin.',
    photo: '/images/laporan-3.png',
    createdAt: '2026-12-11T02:20:00.000Z',
    status: 'ditugaskan',
    priority: 'sedang',
    officerId: 'o2',
    proofPhoto: null,
    history: [
      h('2026-12-11T02:20:00.000Z', 'menunggu', 'Laporan diterima sistem.', 'Sistem'),
      h('2026-12-11T03:10:00.000Z', 'diverifikasi', 'Laporan valid.', 'Admin'),
      h('2026-12-11T03:15:00.000Z', 'ditugaskan', 'Petugas lapangan ditugaskan ke lokasi.', 'Admin'),
    ],
  },
  {
    id: 'ECO-0005',
    email: '2311011020@student.unand.ac.id',
    lat: -0.9149,
    lng: 100.4606,
    areaId: 'a3',
    type: 'tps-penuh',
    description: 'Tempat sampah di parkiran rektorat sudah penuh dan meluap ke jalan.',
    photo: '/images/laporan-3.png',
    createdAt: '2026-12-11T06:45:00.000Z',
    status: 'diverifikasi',
    priority: 'sedang',
    officerId: null,
    proofPhoto: null,
    history: [
      h('2026-12-11T06:45:00.000Z', 'menunggu', 'Laporan diterima sistem.', 'Sistem'),
      h('2026-12-11T08:00:00.000Z', 'diverifikasi', 'Laporan valid. Menunggu penugasan petugas.', 'Admin'),
    ],
  },
  {
    id: 'ECO-0006',
    email: 'larasati@unand.ac.id',
    lat: -0.9115,
    lng: 100.4667,
    areaId: 'a6',
    type: 'pembuangan-sembarangan',
    description: 'Ada yang membuang karung berisi sampah ke tepi hutan dekat FMIPA.',
    photo: '/images/laporan-1.png',
    createdAt: '2026-12-12T00:05:00.000Z',
    status: 'menunggu',
    priority: null,
    officerId: null,
    proofPhoto: null,
    history: [h('2026-12-12T00:05:00.000Z', 'menunggu', 'Laporan diterima sistem.', 'Sistem')],
  },
  {
    id: 'ECO-0007',
    email: '2010952033@student.unand.ac.id',
    lat: -0.91,
    lng: 100.4575,
    areaId: 'a4',
    type: 'lokasi-tidak-sesuai',
    description: 'Sampah plastik dibuang di semak dekat papan larangan jalan asrama.',
    photo: '/images/laporan-3.png',
    createdAt: '2026-12-12T01:30:00.000Z',
    status: 'menunggu',
    priority: null,
    officerId: null,
    proofPhoto: null,
    history: [h('2026-12-12T01:30:00.000Z', 'menunggu', 'Laporan diterima sistem.', 'Sistem')],
  },
  {
    id: 'ECO-0008',
    email: 'yusuf.hakim@unand.ac.id',
    lat: -0.9129,
    lng: 100.4635,
    areaId: 'a2',
    type: 'pembuangan-sembarangan',
    description: 'Sampah kembali dibuang di selokan belakang Fakultas Teknik.',
    photo: '/images/laporan-1.png',
    createdAt: '2026-12-08T02:00:00.000Z',
    status: 'selesai',
    priority: 'tinggi',
    officerId: 'o3',
    proofPhoto: null,
    history: [
      h('2026-12-08T02:00:00.000Z', 'menunggu', 'Laporan diterima sistem.', 'Sistem'),
      h('2026-12-08T02:40:00.000Z', 'diverifikasi', 'Lokasi berulang. Prioritas tinggi.', 'Admin'),
      h('2026-12-08T02:45:00.000Z', 'ditugaskan', 'Petugas lapangan ditugaskan ke lokasi.', 'Admin'),
      h('2026-12-08T05:00:00.000Z', 'ditangani', 'Pembersihan selokan dimulai.', 'Andi Saputra', false),
      h('2026-12-08T07:30:00.000Z', 'selesai', 'Selokan sudah dibersihkan.', 'Admin'),
    ],
  },
]
