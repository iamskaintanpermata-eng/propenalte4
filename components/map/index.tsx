'use client'

import dynamic from 'next/dynamic'

export type { MapPin } from './campus-map'

export const CampusMap = dynamic(() => import('./campus-map'), {
  ssr: false,
  loading: () => (
    <div className="flex size-full items-center justify-center bg-muted text-sm text-muted-foreground">
      Memuat peta kampus...
    </div>
  ),
})

export function MapLegend() {
  const items = [
    { tone: 'menunggu', label: 'Menunggu verifikasi' },
    { tone: 'proses', label: 'Dalam proses' },
    { tone: 'selesai', label: 'Selesai' },
  ]
  return (
    <ul className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
      {items.map((item) => (
        <li key={item.tone} className="flex items-center gap-2">
          <span className="eco-pin size-3! border-2!" data-tone={item.tone} aria-hidden="true" />
          {item.label}
        </li>
      ))}
    </ul>
  )
}
