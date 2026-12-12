'use client'

import { useState } from 'react'
import { ImagePlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PhotoInput } from '@/components/photo-input'
import { fieldClass } from '@/components/report-ui'
import { cn } from '@/lib/utils'
import { REPORT_TYPE_HINT, REPORT_TYPE_LABEL, type ReportType } from '@/lib/data'
import type { Draft } from './report-wizard'

interface Props {
  draft: Draft
  onChange: (patch: Partial<Draft>) => void
  onBack: () => void
  onNext: () => void
}

export function StepDetails({ draft, onChange, onBack, onNext }: Props) {
  const [touched, setTouched] = useState(false)
  const descriptionOk = draft.description.trim().length >= 10
  const valid = Boolean(draft.type && descriptionOk && draft.photo)

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(e) => {
        e.preventDefault()
        setTouched(true)
        if (valid) onNext()
      }}
    >
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-bold">Jenis laporan, keterangan & foto</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">Semua isian wajib diisi agar laporan mudah diverifikasi.</p>
      </div>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 text-sm font-medium">Jenis laporan</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {(Object.keys(REPORT_TYPE_LABEL) as ReportType[]).map((type) => (
            <label
              key={type}
              className={cn(
                'flex cursor-pointer gap-3 rounded-lg border p-4 transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/30',
                draft.type === type ? 'border-primary bg-secondary' : 'hover:bg-muted',
              )}
            >
              <input
                type="radio"
                name="type"
                value={type}
                checked={draft.type === type}
                onChange={() => onChange({ type })}
                className="mt-1 accent-[var(--primary)]"
              />
              <span className="flex flex-col gap-1">
                <span className="text-sm font-semibold">{REPORT_TYPE_LABEL[type]}</span>
                <span className="text-xs leading-relaxed text-muted-foreground">{REPORT_TYPE_HINT[type]}</span>
              </span>
            </label>
          ))}
        </div>
        {touched && !draft.type && <p className="text-sm text-destructive">Pilih salah satu jenis laporan.</p>}
      </fieldset>

      <div className="flex flex-col gap-2">
        <label htmlFor="description" className="text-sm font-medium">
          Keterangan
        </label>
        <textarea
          id="description"
          rows={4}
          maxLength={500}
          placeholder="Contoh: Ada tumpukan kantong plastik di pinggir selokan, sepertinya dibuang tadi pagi."
          value={draft.description}
          onChange={(e) => onChange({ description: e.target.value })}
          aria-invalid={touched && !descriptionOk}
          className={cn(fieldClass, 'resize-y leading-relaxed')}
        />
        <p className={cn('text-xs', touched && !descriptionOk ? 'text-destructive' : 'text-muted-foreground')}>
          Minimal 10 karakter · {draft.description.length}/500
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <span className="flex items-center gap-2 text-sm font-medium">
          <ImagePlus className="size-4" aria-hidden="true" />
          Foto bukti
        </span>
        <PhotoInput id="photo" value={draft.photo} onChange={(photo) => onChange({ photo })} />
        {touched && !draft.photo && <p className="text-sm text-destructive">Unggah minimal satu foto sebagai bukti.</p>}
      </div>

      <div className="flex justify-between gap-2">
        <Button type="button" variant="outline" className="h-10 px-4" onClick={onBack}>
          Kembali
        </Button>
        <Button type="submit" className="h-10 px-4">
          Tinjau laporan
        </Button>
      </div>
    </form>
  )
}
