'use client'

import { useState } from 'react'
import { Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { fieldClass } from '@/components/report-ui'
import { useReports } from '@/lib/store'
import { StatusCard } from './status-card'

export function StatusLookup({ initialQuery }: { initialQuery: string }) {
  const { reports } = useReports()
  const [input, setInput] = useState(initialQuery)
  const [query, setQuery] = useState(initialQuery)

  const q = query.trim().toLowerCase()
  const results = q
    ? reports.filter((r) => r.id.toLowerCase() === q || (q.includes('@') && r.email.toLowerCase() === q))
    : []

  return (
    <div className="flex flex-col gap-6">
      <form
        role="search"
        className="flex flex-col gap-2 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault()
          setQuery(input)
        }}
      >
        <label htmlFor="query" className="sr-only">
          Nomor laporan atau email
        </label>
        <input
          id="query"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="ECO-0003 atau nama@unand.ac.id"
          className={`${fieldClass} h-11`}
        />
        <Button type="submit" className="h-11 px-5">
          <Search aria-hidden="true" />
          Cari
        </Button>
      </form>

      <div aria-live="polite" className="flex flex-col gap-6">
        {q && results.length === 0 && (
          <p className="rounded-lg border bg-card p-6 text-center text-sm text-muted-foreground">
            Laporan tidak ditemukan. Periksa kembali nomor laporan atau email Anda.
          </p>
        )}
        {results.map((report) => (
          <StatusCard key={report.id} report={report} />
        ))}
        {!q && (
          <p className="text-sm text-muted-foreground">
            {'Coba contoh: '}
            <button type="button" className="font-mono font-medium text-primary underline" onClick={() => { setInput('ECO-0003'); setQuery('ECO-0003') }}>
              ECO-0003
            </button>
            {' atau '}
            <button type="button" className="font-mono font-medium text-primary underline" onClick={() => { setInput('ECO-0001'); setQuery('ECO-0001') }}>
              ECO-0001
            </button>
          </p>
        )}
      </div>
    </div>
  )
}
