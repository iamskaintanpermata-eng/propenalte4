'use client'

import { useState } from 'react'
import { MailCheck, ShieldAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { fieldClass } from '@/components/report-ui'
import { UNAND_EMAIL } from '@/lib/data'

export function StepVerify({ email: initialEmail, onVerified }: { email: string; onVerified: (email: string) => void }) {
  const [email, setEmail] = useState(initialEmail)
  const [sentCode, setSentCode] = useState<string | null>(null)
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)

  const sendCode = (e: React.FormEvent) => {
    e.preventDefault()
    if (!UNAND_EMAIL.test(email.trim())) {
      setError('Gunakan email institusi UNAND (berakhiran @unand.ac.id).')
      return
    }
    setError(null)
    setSentCode(String(Math.floor(100000 + Math.random() * 900000)))
  }

  const confirmCode = (e: React.FormEvent) => {
    e.preventDefault()
    if (code.trim() !== sentCode) {
      setError('Kode verifikasi tidak sesuai. Periksa kembali email Anda.')
      return
    }
    onVerified(email.trim().toLowerCase())
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-bold">Verifikasi identitas warga UNAND</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Masukkan email institusi Anda. Kami akan mengirim kode verifikasi untuk memastikan Anda bagian dari masyarakat kampus.
        </p>
      </div>

      {!sentCode ? (
        <form onSubmit={sendCode} className="flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-2">
            <label htmlFor="email" className="text-sm font-medium">
              Email institusi
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="nim@student.unand.ac.id"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'email-error' : undefined}
              className={fieldClass}
            />
          </div>
          {error && (
            <p id="email-error" role="alert" className="flex items-center gap-2 text-sm text-destructive">
              <ShieldAlert className="size-4" aria-hidden="true" />
              {error}
            </p>
          )}
          <Button type="submit" className="h-10 w-fit px-4">
            Kirim kode verifikasi
          </Button>
        </form>
      ) : (
        <form onSubmit={confirmCode} className="flex flex-col gap-4">
          <div className="flex items-start gap-3 rounded-lg bg-secondary p-4 text-sm text-secondary-foreground">
            <MailCheck className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            <div className="flex flex-col gap-1">
              <p>
                {'Kode dikirim ke '}
                <span className="font-semibold">{email}</span>
              </p>
              <p className="text-xs">
                {'Mode prototipe — kode demo: '}
                <span className="font-mono text-sm font-bold">{sentCode}</span>
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="code" className="text-sm font-medium">
              Kode verifikasi (6 digit)
            </label>
            <input
              id="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              aria-invalid={Boolean(error)}
              className={`${fieldClass} max-w-48 font-mono text-lg tracking-[0.3em]`}
            />
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <div className="flex gap-2">
            <Button type="submit" className="h-10 px-4" disabled={code.length !== 6}>
              Verifikasi & lanjutkan
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="h-10 px-4"
              onClick={() => {
                setSentCode(null)
                setCode('')
                setError(null)
              }}
            >
              Ganti email
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}
