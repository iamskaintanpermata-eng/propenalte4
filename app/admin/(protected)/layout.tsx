import Link from 'next/link'
import { redirect } from 'next/navigation'
import { logoutAdmin } from '@/app/admin/actions'
import { isAdminAuthenticated } from '@/lib/admin-auth'

export const dynamic = 'force-dynamic'

export default async function ProtectedAdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  if (!(await isAdminAuthenticated())) redirect('/admin/login')

  return (
    <>
      <header className="border-b bg-background">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4">
          <div>
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">Area Khusus Admin</p>
            <p className="font-bold">EcoGis UNAND</p>
          </div>
          <nav aria-label="Navigasi admin" className="flex items-center gap-4">
            <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
              Lihat situs publik
            </Link>
            <form action={logoutAdmin}>
              <button type="submit" className="text-sm font-semibold text-primary hover:underline">
                Keluar
              </button>
            </form>
          </nav>
        </div>
      </header>
      {children}
    </>
  )
}
