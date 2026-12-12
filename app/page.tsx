import { Hero } from '@/components/home/hero'
import { ProcessSection } from '@/components/home/process-section'
import { PublicMapSection } from '@/components/home/public-map-section'

export default function HomePage() {
  return (
    <main>
      <Hero />
      <ProcessSection />
      <PublicMapSection />
      <footer className="border-t">
        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-8 text-sm text-muted-foreground md:flex-row md:justify-between">
          <p>EcoGis — Sistem Informasi Geografis Pengaduan Sampah Universitas Andalas</p>
          <p>Kampus Limau Manis, Padang</p>
        </div>
      </footer>
    </main>
  )
}
