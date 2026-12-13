'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { HotelCard } from '@/components/hotel-card'
import { mergeLocalUpdates } from '@/lib/hotel-store'
import { useLiveRooms } from '@/hooks/use-live-rooms'
import type { Hotel } from '@/lib/types'

export function FeaturedHotelsSection() {
  const [hotels, setHotels] = useState<Hotel[]>([])
  const [loading, setLoading] = useState(true)
  const { data: live } = useLiveRooms()

  useEffect(() => {
    fetch('/api/hotels')
      .then((r) => r.json())
      .then((data) => {
        // Tourism-admin overrides (website URLs, photos) stored locally
        const merged = mergeLocalUpdates(data.hotels || [])
        const featured = merged.filter((h) => h.featured)
        const others = merged.filter((h) => !h.featured)
        setHotels([...featured, ...others].slice(0, 6))
      })
      .catch((e) => console.error(e))
      .finally(() => setLoading(false))
  }, [])

  const byId = useMemo(() => new Map((live?.hotels ?? []).map((a) => [a.hotelId, a])), [live])

  return (
    <section id="stay" className="bg-muted/40 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Where to stay</p>
            <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">Lakeside resorts &amp; city hotels</h2>
            <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
              Every hotel here is licensed by the city. See what is free right now, then book directly on the
              hotel&apos;s own website.
            </p>
          </div>
          <Button asChild size="lg" variant="outline" className="shrink-0 gap-2 rounded-full">
            <Link href="/hotels">
              All hotels <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {loading
            ? [...Array(6)].map((_, i) => <Skeleton key={i} className="h-[460px] rounded-3xl" />)
            : hotels.map((h) => (
                <HotelCard
                  key={h.id}
                  hotel={h}
                  availability={byId.get(h.id)}
                  source={live?.source}
                  campaign="home_featured"
                />
              ))}
        </div>
      </div>
    </section>
  )
}
