import Link from 'next/link'
import { CircleCheck } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function StepSuccess({ ticketId }: { ticketId: string }) {
  return (
    <div role="status" className="flex flex-col items-center gap-5 rounded-2xl border bg-card px-6 py-12 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground">
        <CircleCheck className="size-7" aria-hidden="true" />
      </span>
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-bold">Laporan berhasil dikirim</h2>
        <p className="max-w-md leading-relaxed text-muted-foreground">
          Terima kasih telah menjaga kebersihan kampus. Simpan nomor laporan berikut untuk memantau status tindak lanjutnya.
        </p>
      </div>
      <p className="rounded-lg bg-secondary px-5 py-3 font-mono text-2xl font-bold tracking-wider text-secondary-foreground">
        {ticketId}
      </p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Link href={`/status?id=${ticketId}`} className={cn(buttonVariants(), 'h-10 px-4')}>
          Lihat status laporan
        </Link>
        <Link href="/" className={cn(buttonVariants({ variant: 'outline' }), 'h-10 px-4')}>
          Kembali ke beranda
        </Link>
      </div>
    </div>
  )
}
