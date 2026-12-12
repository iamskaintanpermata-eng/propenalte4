import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, MapPin, Search } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function Hero() {
  return (
    <section className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:py-20 lg:grid-cols-2 lg:items-center">
      <div className="flex flex-col gap-6">
        <p className="flex w-fit items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
          <MapPin className="size-3.5" aria-hidden="true" />
          Khusus masyarakat kampus UNAND
        </p>
        <h1 className="text-4xl font-extrabold tracking-tight text-balance md:text-5xl lg:text-6xl">
          Lihat sampah dibuang sembarangan? Tandai di peta.
        </h1>
        <p className="max-w-xl text-lg leading-relaxed text-pretty text-muted-foreground">
          Laporkan lokasi pembuangan sampah liar di lingkungan Universitas Andalas. Laporan Anda diverifikasi admin,
          diteruskan ke petugas lapangan, dan statusnya bisa Anda pantau sampai selesai.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href="/lapor" className={cn(buttonVariants({ size: 'lg' }), 'h-11 px-5 text-base')}>
            Buat laporan
            <ArrowRight aria-hidden="true" />
          </Link>
          <Link href="/status" className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'h-11 px-5 text-base')}>
            <Search aria-hidden="true" />
            Cek status laporan
          </Link>
        </div>
        <p className="text-sm text-muted-foreground">
          {'Login menggunakan email institusi '}
          <span className="font-mono font-medium text-foreground">@unand.ac.id</span>
        </p>
      </div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border shadow-sm">
        <Image
          src="/images/hero-kampus-unand.jpg"
          alt="Foto udara kawasan hijau kampus Universitas Andalas di Limau Manis"
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover"
        />
        <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-gradient-to-t from-black/75 via-black/40 to-transparent p-4 text-white">
          <Image
            src="/images/logo-unand.jpg"
            alt="Logo Universitas Andalas"
            width={36}
            height={36}
            className="size-9 rounded-md bg-white/95 object-contain p-0.5"
          />
          <div className="flex flex-col leading-tight">
            <span className="text-xs font-semibold">Kampus Limau Manis</span>
            <span className="text-[11px] text-white/85">Universitas Andalas, Padang</span>
          </div>
        </div>
      </div>
    </section>
  )
}
