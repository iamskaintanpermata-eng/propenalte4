'use client'

import { useState } from 'react'
import { MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CampusMap } from '@/components/map'
import { AREAS, nearestArea } from '@/lib/data'

interface Props {
  point: { lat: number; lng: number } | null
  onChange: (point: { lat: number; lng: number }) => void
  onBack: () => void
  onNext: () => void
}

export function StepLocation({ point, onChange, onBack, onNext }: Props) {
  const [focus, setFocus] = useState<{ lat: number; lng: number } | null>(point)
  const area = point ? nearestArea(point.lat, point.lng) : null

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-bold">Tandai lokasi kejadian</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Klik pada peta tepat di titik pembuangan sampah sembarangan atau lokasi pembuangan yang tidak sesuai.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-xs font-medium text-muted-foreground">Arahkan peta ke area:</span>
        {AREAS.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => setFocus({ lat: a.lat, lng: a.lng })}
            className="rounded-md border bg-background px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            {a.name}
          </button>
        ))}
      </div>
      <div className="isolate h-[380px] overflow-hidden rounded-xl border">
        <CampusMap picked={point} onPick={onChange} focus={focus} zoom={17} />
      </div>
      <div className="flex items-start gap-3 rounded-lg bg-muted p-4 text-sm" aria-live="polite">
        <MapPin className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
        {point && area ? (
          <div className="flex flex-col gap-0.5">
            <p className="font-semibold">
              Dekat: {area.name}
              {area.hasSignage && (
                <span className="ml-2 rounded bg-accent/60 px-1.5 py-0.5 text-[11px] font-medium text-accent-foreground">
                  Area berpapan larangan
                </span>
              )}
            </p>
            <p className="font-mono text-xs text-muted-foreground">
              {point.lat.toFixed(5)}, {point.lng.toFixed(5)}
            </p>
          </div>
        ) : (
          <p className="text-muted-foreground">Belum ada titik yang ditandai. Klik pada peta di atas untuk menandai lokasi.</p>
        )}
      </div>
      <div className="flex justify-between gap-2">
        <Button type="button" variant="outline" className="h-10 px-4" onClick={onBack}>
          Kembali
        </Button>
        <Button type="button" className="h-10 px-4" disabled={!point} onClick={onNext}>
          Lanjutkan
        </Button>
      </div>
    </div>
  )
}
