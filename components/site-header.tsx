'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const NAV = [
  { href: '/', label: 'Beranda' },
  { href: '/lapor', label: 'Buat Laporan' },
  { href: '/status', label: 'Cek Status' },
  { href: '/admin/login', label: 'Login Admin' },
]

export function SiteHeader() {
  const pathname = usePathname()

  if (pathname.startsWith('/admin')) return null

  return (
    <header className="sticky top-0 z-50 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 md:flex-row md:items-center md:justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <Image
            src="/images/logo-unand.jpg"
            alt="Logo Universitas Andalas"
            width={36}
            height={36}
            className="size-9 rounded-lg border bg-white object-contain p-0.5"
          />
          <span className="flex flex-col leading-tight">
            <span className="text-base font-bold text-foreground">EcoGis</span>
            <span className="text-xs text-muted-foreground">Universitas Andalas</span>
          </span>
        </Link>
        <nav aria-label="Navigasi utama" className="-mx-1 overflow-x-auto">
          <ul className="flex items-center gap-1">
            {NAV.map((item) => {
              const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href)
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'block whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                      active
                        ? 'bg-secondary text-secondary-foreground'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>
    </header>
  )
}
