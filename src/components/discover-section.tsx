'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Waves, Bird, Droplets, Sparkles, Footprints, Mountain } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import type { Attraction } from '@/lib/types'

const CATEGORY_LABELS: Record<string, string> = {
  lake: 'Crater lake',
  wetland: 'Wetland',
  hot_spring: 'Hot spring',
  museum: 'Museum',
  church: 'Heritage',
  festival: 'Culture & festival',
  viewpoint: 'Viewpoint',
  park: 'Park',
}

const FACTS = [
  { value: '45 km', label: 'from Addis Ababa by expressway' },
  { value: '~1,900 m', label: 'altitude, mild all year' },
  { value: '7', label: 'crater lakes in and around town' },
  { value: 'Irreecha', label: 'Oromo thanksgiving at Lake Hora' },
]

const EXPERIENCES = [
  { icon: Waves, title: 'Lakes & water sports', body: 'Kayak, paddle-board or lunch lakeside on Kuriftu and Babogaya.' },
  { icon: Bird, title: 'Birdwatching', body: 'Flamingos, pelicans and migrants at Cheleleka Wetland.' },
  { icon: Droplets, title: 'Hot springs & spas', body: 'Geothermal pools at Sodre and resort spas.' },
  { icon: Sparkles, title: 'Oromo culture', body: 'Music, crafts, coffee ceremony and the Irreecha festival.' },
  { icon: Footprints, title: 'Lake Hora walks', body: 'Stroll the shore of the sacred lake where Irreecha is held.' },
  { icon: Mountain, title: 'Crater-rim hikes', body: 'Half-day walks with views across the Rift Valley.' },
]

export function DiscoverSection() {
  const [attractions, setAttractions] = useState<Attraction[]>([])
  const [loading, setLoading] = useState(true)
  const [overrides, setOverrides] = useState<Record<string, string>>({})

  useEffect(() => {
    fetch('/api/attractions')
      .then((r) => r.json())
      .then((data) => {
        const list: Attraction[] = data.attractions || []
        const rank = (a: Attraction) => (a.category === 'festival' ? 0 : a.featured ? 1 : 2)
        setAttractions([...list].sort((a, b) => rank(a) - rank(b)).slice(0, 5))
      })
      .catch(() => {})
      .finally(() => setLoading(false))
    // Admin-uploaded attraction photos (Site Image Manager)
    fetch('/api/site-images')
      .then((r) => r.json())
      .then((data) => setOverrides(data.images ?? {}))
      .catch(() => {})
  }, [])

  const img = (a: Attraction) => overrides[`attraction_${a.id}`] || a.imageUrl

  return (
    <section id="discover" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Discover Bishoftu</p>
            <h2 className="mt-3 font-display text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
              Seven lakes, one easy escape
            </h2>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Bishoftu sits on a ring of volcanic crater lakes at the edge of the
              Great Rift Valley. Come for a lakeside weekend, stay for the birdlife, hot springs and Oromo culture.
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border bg-border">
            {FACTS.map((f) => (
              <div key={f.label} className="bg-card p-5">
                <dt className="sr-only">{f.label}</dt>
                <dd className="font-display text-3xl font-semibold text-primary">{f.value}</dd>
                <dd className="mt-1 text-sm text-muted-foreground">{f.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Attraction mosaic */}
        <div className="mt-14 grid auto-rows-[220px] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {loading
            ? [...Array(5)].map((_, i) => (
                <Skeleton key={i} className={`rounded-3xl ${i === 0 ? 'sm:col-span-2 sm:row-span-2' : ''}`} />
              ))
            : attractions.map((a, i) => (
                <article
                  key={a.id}
                  className={`group relative overflow-hidden rounded-3xl bg-slate-900 ${
                    i === 0 ? 'sm:col-span-2 sm:row-span-2' : ''
                  }`}
                >
                  {img(a) && (
                    <img
                      src={img(a)!}
                      alt={a.name}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  {img(a)?.includes('wikimedia.org') && (
                    <a
                      href={img(a)!.replace(/Special:FilePath\/([^?]+).*/, 'File:$1')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="absolute right-3 top-3 rounded-full bg-black/40 px-2 py-0.5 text-[10px] text-white/80 backdrop-blur hover:text-white"
                    >
                      Photo: Wikimedia Commons
                    </a>
                  )}
                  <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-6">
                    <span className="inline-block rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider backdrop-blur">
                      {CATEGORY_LABELS[a.category] ?? a.category}
                    </span>
                    <h3 className={`mt-2 font-display font-semibold leading-tight ${i === 0 ? 'text-3xl' : 'text-xl'}`}>{a.name}</h3>
                    <p className={`mt-1.5 text-sm text-white/80 ${i === 0 ? 'line-clamp-3 max-w-lg' : 'line-clamp-2'}`}>
                      {a.description}
                    </p>
                  </div>
                </article>
              ))}
        </div>

        {/* Experiences */}
        <div className="mt-16">
          <div className="flex items-end justify-between gap-4">
            <h3 className="font-display text-2xl font-semibold sm:text-3xl">Things to do</h3>
            <Link href="/virtual-bishoftu" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
              Explore the virtual city <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {EXPERIENCES.map((e) => (
              <div key={e.title} className="flex gap-4 rounded-2xl border bg-card p-5 transition hover:border-primary/40 hover:shadow-sm">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <e.icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-semibold">{e.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{e.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
