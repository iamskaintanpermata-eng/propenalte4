'use client'

import { useState } from 'react'
import { Upload, X } from 'lucide-react'

const MAX_BYTES = 5 * 1024 * 1024

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'))
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : ''
      const img = new window.Image()
      img.onerror = () => resolve(dataUrl)
      img.onload = () => {
        const maxSide = 1024
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height))
        if (scale >= 1 && dataUrl.length < 300_000) {
          resolve(dataUrl)
          return
        }
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(dataUrl)
          return
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      }
      img.src = dataUrl
    }
    reader.readAsDataURL(file)
  })
}

export function PhotoInput({
  id,
  value,
  onChange,
  compact = false,
}: {
  id: string
  value: string | null
  onChange: (url: string | null) => void
  compact?: boolean
}) {
  const [error, setError] = useState<string | null>(null)

  const handleFile = async (file: File | undefined) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('File harus berupa gambar (JPG/PNG).')
      return
    }
    if (file.size > MAX_BYTES) {
      setError('Ukuran foto maksimal 5 MB.')
      return
    }
    setError(null)
    try {
      const url = await fileToDataUrl(file)
      onChange(url)
    } catch {
      setError('Gagal memproses gambar. Coba file lain.')
    }
  }

  if (value) {
    return (
      <div className="relative w-fit">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={value}
          alt="Pratinjau foto yang diunggah"
          className={compact ? 'h-32 rounded-lg border object-cover' : 'h-48 rounded-lg border object-cover'}
        />
        <button
          type="button"
          onClick={() => onChange(null)}
          className="absolute top-2 right-2 flex size-7 items-center justify-center rounded-full bg-foreground text-background"
          aria-label="Hapus foto"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={id}
        className={`flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed px-4 text-center text-sm text-muted-foreground transition-colors hover:bg-muted has-focus-visible:ring-3 has-focus-visible:ring-ring/30 ${
          compact ? 'py-4' : 'py-8'
        }`}
      >
        <Upload className="size-5" aria-hidden="true" />
        <span>
          <span className="font-semibold text-foreground">Pilih foto</span> atau ambil dari kamera
        </span>
        <span className="text-xs">JPG/PNG, maksimal 5 MB</span>
        <input
          id={id}
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />
      </label>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
