import { cn } from '@/lib/utils'
import { STATUS_LABEL, STATUS_TONE, formatDateTime, type HistoryEntry, type Status } from '@/lib/data'

export const fieldClass =
  'w-full rounded-lg border border-input bg-card px-3 py-2 text-sm outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 aria-invalid:border-destructive'

const toneClass = {
  menunggu: 'bg-accent text-accent-foreground',
  proses: 'bg-foreground text-background',
  selesai: 'bg-primary text-primary-foreground',
  ditolak: 'bg-destructive text-primary-foreground',
} as const

export function StatusBadge({ status, className }: { status: Status; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap',
        toneClass[STATUS_TONE[status]],
        className,
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  )
}

export function HistoryTimeline({ entries, showActor = false }: { entries: HistoryEntry[]; showActor?: boolean }) {
  return (
    <ol className="flex flex-col">
      {entries.map((entry, i) => (
        <li key={`${entry.at}-${i}`} className="relative flex gap-3 pb-5 last:pb-0">
          {i < entries.length - 1 && (
            <span className="absolute top-4 left-[7px] h-full w-px bg-border" aria-hidden="true" />
          )}
          <span
            className={cn(
              'relative mt-1 size-[15px] shrink-0 rounded-full border-[3px] border-card ring-1 ring-border',
              i === entries.length - 1 ? toneClass[STATUS_TONE[entry.status]].split(' ')[0] : 'bg-muted-foreground/40',
            )}
            aria-hidden="true"
          />
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="text-sm font-semibold">{STATUS_LABEL[entry.status]}</p>
            <p className="text-sm leading-relaxed text-pretty text-muted-foreground">{entry.note}</p>
            <p className="text-xs text-muted-foreground">
              {formatDateTime(entry.at)}
              {showActor && ` · ${entry.actor}`}
              {showActor && !entry.visibleToReporter && ' · internal'}
            </p>
          </div>
        </li>
      ))}
    </ol>
  )
}
