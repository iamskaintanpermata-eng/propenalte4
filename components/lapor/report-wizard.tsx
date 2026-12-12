'use client'

import { useState } from 'react'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ReportType } from '@/lib/data'
import { StepVerify } from './step-verify'
import { StepLocation } from './step-location'
import { StepDetails } from './step-details'
import { StepReview } from './step-review'
import { StepSuccess } from './step-success'

export interface Draft {
  email: string
  point: { lat: number; lng: number } | null
  type: ReportType | null
  description: string
  photo: string | null
}

const STEPS = ['Verifikasi identitas', 'Tandai lokasi', 'Detail & foto', 'Tinjau & kirim']

export function ReportWizard() {
  const [step, setStep] = useState(0)
  const [ticketId, setTicketId] = useState<string | null>(null)
  const [draft, setDraft] = useState<Draft>({ email: '', point: null, type: null, description: '', photo: null })

  const update = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }))

  if (ticketId) return <StepSuccess ticketId={ticketId} />

  return (
    <div className="flex flex-col gap-6">
      <ol className="grid grid-cols-2 gap-2 md:grid-cols-4" aria-label="Langkah pengajuan">
        {STEPS.map((label, i) => {
          const state = i < step ? 'done' : i === step ? 'current' : 'todo'
          return (
            <li
              key={label}
              aria-current={state === 'current' ? 'step' : undefined}
              className={cn(
                'flex items-center gap-2 rounded-lg border px-3 py-2 text-sm',
                state === 'current' && 'border-primary bg-secondary font-semibold text-secondary-foreground',
                state === 'done' && 'text-foreground',
                state === 'todo' && 'text-muted-foreground',
              )}
            >
              <span
                className={cn(
                  'flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                  state === 'todo' ? 'bg-muted' : 'bg-primary text-primary-foreground',
                )}
              >
                {state === 'done' ? <Check className="size-3.5" aria-label="Selesai" /> : i + 1}
              </span>
              {label}
            </li>
          )
        })}
      </ol>

      <div className="rounded-2xl border bg-card p-5 md:p-8">
        {step === 0 && (
          <StepVerify
            email={draft.email}
            onVerified={(email) => {
              update({ email })
              setStep(1)
            }}
          />
        )}
        {step === 1 && (
          <StepLocation point={draft.point} onChange={(point) => update({ point })} onBack={() => setStep(0)} onNext={() => setStep(2)} />
        )}
        {step === 2 && <StepDetails draft={draft} onChange={update} onBack={() => setStep(1)} onNext={() => setStep(3)} />}
        {step === 3 && <StepReview draft={draft} onBack={() => setStep(2)} onSubmitted={setTicketId} />}
      </div>
    </div>
  )
}
