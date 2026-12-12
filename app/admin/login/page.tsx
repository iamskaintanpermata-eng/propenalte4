import type { Metadata } from 'next'
import Link from 'next/link'
import { loginAdmin } from '@/app/admin/actions'

export const metadata: Metadata = {
  title: 'Login Admin — EcoGis UNAND',
  robots: { index: false, follow: false },
}

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/30 px-4 py-12">
      <section className="w-full max-w-md rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold tracking-wider text-primary uppercase">Area Khusus</p>
        <h1 className="mt-2 text-2xl font-bold">Login Admin EcoGis</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Masuk untuk mengelola laporan dan penugasan petugas.
        </p>

        {error === '1' && (
          <p role="alert" className="mt-5 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
            Password tidak sesuai. Silakan coba lagi.
          </p>
        )}

        <form action={loginAdmin} className="mt-6 flex flex-col gap-4">
          <label htmlFor="password" className="flex flex-col gap-2 text-sm font-medium">
            Password admin
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="h-11 rounded-lg border bg-background px-3 outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>
          <button
            type="submit"
            className="h-11 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            Masuk ke Dashboard
          </button>
        </form>

        <Link href="/" className="mt-5 inline-block text-sm text-muted-foreground hover:text-foreground">
          Kembali ke situs publik
        </Link>
      </section>
    </main>
  )
}
