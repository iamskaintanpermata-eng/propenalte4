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
  { id: 'a5', name: 'Kantin', lat: -0.9162, lng: 100.4628, hasSignage: false },
  { id: 'a6', name: 'Tepi Hutan Kampus (dekat FMIPA)', lat: -0.9117, lng: 100.4664, hasSignage: true },
]

export const OFFICERS: Officer[] = [
  { id: 'o1', name: 'intaia', zone: 'Zona Utara' },
  { id: 'o2', name: 'nn', zone: 'Zona Selatan' },
  { id: 'o3', name: 'alimu', zone: 'Zona Timur' },
  { id: 'o4', name: 'kram', zone: 'Zona Barat' },
  { id: 'o5', name: 'alio', zone: 'Zona Tengah' },
  { id: 'o6', name: 'luiiskun', zone: 'Zona Asrama' },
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

export const SEED_REPORTS: Report[] = []
