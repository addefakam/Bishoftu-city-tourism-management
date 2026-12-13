'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { BedDouble, SearchX, Camera, Loader2, Search, CalendarDays, SlidersHorizontal, X, Radio } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import {
  Pagination, PaginationContent, PaginationItem,
  PaginationPrevious, PaginationNext, PaginationLink, PaginationEllipsis,
} from '@/components/ui/pagination'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { HotelCard } from '@/components/hotel-card'
import { mergeLocalUpdates } from '@/lib/hotel-store'
import { compressToDataUrl } from '@/lib/image-utils'
import { useLiveRooms, formatUpdated } from '@/hooks/use-live-rooms'
import type { Hotel } from '@/lib/types'

const PAGE_SIZE = 9

type Sort = 'recommended' | 'price_asc' | 'price_desc' | 'availability' | 'stars'

function pageNumbers(current: number, total: number): Array<number | 'ellipsis'> {
  // Compact window: 1 … (c-1 c c+1) … total — always shows first and last page.
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const pages = new Set<number>([1, total, current - 1, current, current + 1])
  const sorted = [...pages].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b)
  const out: Array<number | 'ellipsis'> = []
  let prev = 0
  for (const n of sorted) {
    if (n - prev > 1) out.push('ellipsis')
    out.push(n)
    prev = n
  }
  return out
}

function todayIso(): string {
  const d = new Date()
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 10)
}

export default function AllHotelsPage() {
  const [hotels, setHotels] = useState<Hotel[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [uploadingId, setUploadingId] = useState<string | null>(null)
  const [uploadErrorId, setUploadErrorId] = useState<string | null>(null)
  const [uploadErrorMsg, setUploadErrorMsg] = useState<string | null>(null)

  // Filters
  const [query, setQuery] = useState('')
  const [type, setType] = useState('all')
  const [minStars, setMinStars] = useState(0)
  const [sort, setSort] = useState<Sort>('recommended')
  const [onlyAvailable, setOnlyAvailable] = useState(false)
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  // Dates actually sent to the availability API (applied on "Check")
  const [range, setRange] = useState<{ checkIn: string; checkOut: string } | null>(null)
  const [today, setToday] = useState('')

  const { data: live, loading: liveLoading } = useLiveRooms(range?.checkIn, range?.checkOut)

  const load = useCallback(() => {
    setLoading(true)
    setError(null)
    fetch('/api/hotels')
      .then((r) => {
        if (!r.ok) throw new Error(`API returned ${r.status}`)
        return r.json()
      })
      .then((data) => {
        // Merge localStorage overrides (website URLs set by tourism admin)
        // on top of the API data (from GMS).
        setHotels(mergeLocalUpdates(data.hotels || []))
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load hotels'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  // Deep links: /hotels?page=2&checkIn=YYYY-MM-DD&checkOut=YYYY-MM-DD
  useEffect(() => {
    setToday(todayIso())
    const q = new URLSearchParams(window.location.search)
    const p = parseInt(q.get('page') || '1', 10)
    if (Number.isFinite(p) && p > 1) setPage(p)
    const ci = q.get('checkIn')
    const co = q.get('checkOut')
    if (ci && co && co > ci) {
      setCheckIn(ci)
      setCheckOut(co)
      setRange({ checkIn: ci, checkOut: co })
      setOnlyAvailable(true)
    }
  }, [])

  const availability = useMemo(() => new Map((live?.hotels ?? []).map((a) => [a.hotelId, a])), [live])
  const types = useMemo(() => [...new Set(hotels.map((h) => h.type.toLowerCase()))].sort(), [hotels])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const price = (h: Hotel) => availability.get(h.id)?.fromPrice ?? h.pricePerNight ?? Number.POSITIVE_INFINITY
    const free = (h: Hotel) => availability.get(h.id)?.availableRooms ?? -1
    const list = hotels.filter((h) => {
      if (q && !`${h.name} ${h.subCity} ${h.description}`.toLowerCase().includes(q)) return false
      if (type !== 'all' && h.type.toLowerCase() !== type) return false
      if (h.starRating < minStars) return false
      if (onlyAvailable && live && free(h) <= 0) return false
      return true
    })
    const byName = (a: Hotel, b: Hotel) => a.name.localeCompare(b.name)
    switch (sort) {
      case 'price_asc': return list.sort((a, b) => price(a) - price(b) || byName(a, b))
      case 'price_desc': return list.sort((a, b) => (price(b) === Infinity ? -1 : price(b)) - (price(a) === Infinity ? -1 : price(a)) || byName(a, b))
      case 'availability': return list.sort((a, b) => free(b) - free(a) || byName(a, b))
      case 'stars': return list.sort((a, b) => b.starRating - a.starRating || byName(a, b))
      default:
        // Featured first, then hotels with free rooms, then by name
        return list.sort((a, b) =>
          Number(b.featured) - Number(a.featured) || Number(free(b) > 0) - Number(free(a) > 0) || byName(a, b))
    }
  }, [hotels, query, type, minStars, onlyAvailable, sort, availability, live])

  const filtersActive = query !== '' || type !== 'all' || minStars > 0 || onlyAvailable

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageHotels = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  // Any filter change sends the visitor back to page 1
  function filter<T>(set: (v: T) => void) {
    return (v: T) => { set(v); setPage(1); syncUrl(1) }
  }

  function syncUrl(p: number, r = range) {
    const q = new URLSearchParams()
    if (r) { q.set('checkIn', r.checkIn); q.set('checkOut', r.checkOut) }
    if (p > 1) q.set('page', String(p))
    // Keep the URL shareable without triggering a Next.js navigation.
    window.history.replaceState(null, '', `/hotels${q.size ? `?${q}` : ''}`)
  }

  function goTo(p: number) {
    const clamped = Math.max(1, Math.min(totalPages, p))
    setPage(clamped)
    syncUrl(clamped)
    document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' })
  }

  function applyDates(e: React.FormEvent) {
    e.preventDefault()
    if (checkIn && checkOut && checkOut > checkIn) {
      const r = { checkIn, checkOut }
      setRange(r)
      setOnlyAvailable(true)
      setPage(1)
      syncUrl(1, r)
    }
  }

  function clearDates() {
    setRange(null)
    setCheckIn('')
    setCheckOut('')
    setPage(1)
    syncUrl(1, null)
  }

  function resetFilters() {
    setQuery('')
    setType('all')
    setMinStars(0)
    setOnlyAvailable(false)
    setSort('recommended')
    setPage(1)
    syncUrl(1)
  }

  // Tourist photo upload: compress in the browser, persist server-side
  // (POST /api/hotels/[id]/photo), then show it on the card immediately.
  async function handlePhotoUpload(hotelId: string, file: File | undefined) {
    if (!file) return
    setUploadingId(hotelId)
    setUploadErrorId(null)
    setUploadErrorMsg(null)
    try {
      const dataUrl = await compressToDataUrl(file)
      const res = await fetch(`/api/hotels/${hotelId}/photo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dataUrl }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => null)
        throw new Error(data?.error || `Upload failed (${res.status})`)
      }
      setHotels((prev) => prev.map((x) => (x.id === hotelId ? { ...x, touristPhotoUrl: dataUrl } : x)))
    } catch (e) {
      setUploadErrorId(hotelId)
      setUploadErrorMsg(e instanceof Error ? e.message : 'Upload failed — please try again')
      console.error(e)
    } finally {
      setUploadingId(null)
    }
  }

  const isLive = live?.source === 'gms'
  const datesIgnored = !!range && live && !live.dated

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="flex-1">
        {/* Page header */}
        <section className="relative isolate overflow-hidden bg-slate-950 text-white">
          <img
            src="https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1920&q=70"
            alt=""
            className="absolute inset-0 -z-10 h-full w-full object-cover opacity-40"
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-slate-950 to-slate-950/30" />
          <div className="mx-auto max-w-7xl px-4 pb-24 pt-16 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">Where to stay</p>
            <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-6xl">Hotels &amp; resorts in Bishoftu</h1>
            <p className="mt-4 max-w-2xl text-lg text-white/80">
              Every licensed hotel, resort, motel and lodge in the city, with room availability from the city&apos;s
              accommodation system. Found the one? Book directly on the hotel&apos;s own website.
            </p>
            <p className="mt-5 inline-flex items-center gap-2 text-sm text-white/70">
              <Radio className={`h-4 w-4 ${isLive ? 'text-emerald-400' : 'text-white/50'}`} />
              {live
                ? isLive
                  ? `Live availability · updated ${formatUpdated(live.updatedAt)} · refreshes every minute`
                  : 'Availability shown is sample data until the city accommodation system is connected'
                : 'Loading availability…'}
            </p>
          </div>
        </section>

        {/* Search & filters */}
        <div className="relative z-10 mx-auto -mt-14 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border bg-card p-4 shadow-xl sm:p-5">
            <form onSubmit={applyDates} className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
              <label className="flex flex-col rounded-xl border px-4 py-2">
                <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  <CalendarDays className="h-3.5 w-3.5" /> Check-in
                </span>
                <input type="date" value={checkIn} min={today} onChange={(e) => setCheckIn(e.target.value)} className="bg-transparent text-sm font-medium outline-none" />
              </label>
              <label className="flex flex-col rounded-xl border px-4 py-2">
                <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  <CalendarDays className="h-3.5 w-3.5" /> Check-out
                </span>
                <input type="date" value={checkOut} min={checkIn || today} onChange={(e) => setCheckOut(e.target.value)} className="bg-transparent text-sm font-medium outline-none" />
              </label>
              <div className="flex gap-2">
                <Button type="submit" size="lg" className="h-full min-h-12 flex-1 gap-2 rounded-xl" disabled={!checkIn || !checkOut || checkOut <= checkIn}>
                  <Search className="h-4 w-4" /> Check availability
                </Button>
                {range && (
                  <Button type="button" variant="outline" size="icon" className="h-full min-h-12 w-12 rounded-xl" onClick={clearDates} aria-label="Clear dates">
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-3 border-t pt-4 text-sm">
              <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
              <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={query}
                  onChange={(e) => filter(setQuery)(e.target.value)}
                  placeholder="Search by name or area"
                  className="h-9 w-full rounded-full border bg-background pl-9 pr-3 outline-none focus:ring-2 focus:ring-ring/40"
                  aria-label="Search hotels"
                />
              </div>
              <select value={type} onChange={(e) => filter(setType)(e.target.value)} className="h-9 rounded-full border bg-background px-3 capitalize" aria-label="Property type">
                <option value="all">All types</option>
                {types.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <select value={minStars} onChange={(e) => filter(setMinStars)(Number(e.target.value))} className="h-9 rounded-full border bg-background px-3" aria-label="Minimum stars">
                <option value={0}>Any stars</option>
                {[3, 4, 5].map((n) => <option key={n} value={n}>{n}+ stars</option>)}
              </select>
              <select value={sort} onChange={(e) => filter(setSort)(e.target.value as Sort)} className="h-9 rounded-full border bg-background px-3" aria-label="Sort by">
                <option value="recommended">Recommended</option>
                <option value="availability">Most rooms free</option>
                <option value="price_asc">Price: low to high</option>
                <option value="price_desc">Price: high to low</option>
                <option value="stars">Star rating</option>
              </select>
              <label className="flex items-center gap-2">
                <Switch checked={onlyAvailable} onCheckedChange={filter(setOnlyAvailable)} aria-label="Only hotels with free rooms" />
                Only with free rooms
              </label>
              {filtersActive && (
                <button onClick={resetFilters} className="ml-auto text-sm font-medium text-primary hover:underline">Reset filters</button>
              )}
            </div>
            {datesIgnored && (
              <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
                Date-specific availability needs the city accommodation system to be connected. Showing current sample figures instead.
              </p>
            )}
          </div>
        </div>

        <div id="results" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-12 sm:px-6 lg:px-8">
          {!loading && !error && (
            <p className="mb-6 text-sm text-muted-foreground" aria-live="polite">
              {filtered.length} of {hotels.length} hotels
              {range && live?.dated && <> · available {range.checkIn} → {range.checkOut}</>}
              {liveLoading && <Loader2 className="ml-2 inline h-3.5 w-3.5 animate-spin" />}
              {totalPages > 1 && <> · page {safePage} of {totalPages}</>}
            </p>
          )}

          {error && (
            <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-8 text-center">
              <SearchX className="mx-auto mb-3 h-10 w-10 text-destructive" />
              <p className="font-medium">Could not load hotels</p>
              <p className="mt-1 text-sm text-muted-foreground">{error}</p>
              <Button variant="outline" className="mt-4" onClick={load}>Try again</Button>
            </div>
          )}

          {loading && !error && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-[460px] rounded-3xl" />)}
            </div>
          )}

          {!loading && !error && filtered.length === 0 && (
            <div className="rounded-3xl border bg-muted/30 p-12 text-center">
              <BedDouble className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
              <p className="font-medium">{hotels.length === 0 ? 'No hotels are registered yet' : 'No hotels match your search'}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {hotels.length === 0
                  ? 'Accommodations will appear here once the Tourism Office approves them.'
                  : 'Try other dates or fewer filters.'}
              </p>
              {filtersActive && <Button variant="outline" className="mt-4" onClick={resetFilters}>Reset filters</Button>}
            </div>
          )}

          {!loading && !error && filtered.length > 0 && (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {pageHotels.map((h) => {
                  const uploading = uploadingId === h.id
                  return (
                    <HotelCard
                      key={h.id}
                      hotel={h}
                      availability={availability.get(h.id)}
                      source={live?.source}
                      dated={live?.dated}
                      campaign="hotel_directory"
                      imageSlot={
                        <>
                          {/* Tourist photo upload — replaces the card photo */}
                          <label
                            className={`absolute bottom-3 right-3 flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium shadow-sm transition-colors ${
                              uploading ? 'pointer-events-none bg-white/80 text-muted-foreground' : 'bg-white/95 text-foreground hover:bg-white'
                            }`}
                            title="Add your own photo of this hotel"
                          >
                            {uploading ? (
                              <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Uploading…</>
                            ) : (
                              <><Camera className="h-3.5 w-3.5" /> Add your photo</>
                            )}
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              disabled={uploading}
                              onChange={(e) => {
                                const file = e.target.files?.[0]
                                e.target.value = ''
                                void handlePhotoUpload(h.id, file)
                              }}
                            />
                          </label>
                          {uploadErrorId === h.id && (
                            <p className="absolute bottom-12 right-3 rounded-md bg-destructive px-2 py-1 text-[11px] font-medium text-white shadow-sm">
                              {uploadErrorMsg ?? 'Upload failed — please try again'}
                            </p>
                          )}
                        </>
                      }
                    />
                  )
                })}
              </div>

              {totalPages > 1 && (
                <Pagination className="mt-12">
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        href={safePage > 1 ? `/hotels?page=${safePage - 1}` : '#'}
                        aria-disabled={safePage <= 1}
                        className={safePage <= 1 ? 'pointer-events-none opacity-50' : ''}
                        onClick={(e) => { e.preventDefault(); if (safePage > 1) goTo(safePage - 1) }}
                      />
                    </PaginationItem>
                    {pageNumbers(safePage, totalPages).map((n, i) => (
                      <PaginationItem key={n === 'ellipsis' ? `e${i}` : n}>
                        {n === 'ellipsis' ? (
                          <PaginationEllipsis />
                        ) : (
                          <PaginationLink
                            href={`/hotels?page=${n}`}
                            isActive={n === safePage}
                            onClick={(e) => { e.preventDefault(); goTo(n) }}
                          >
                            {n}
                          </PaginationLink>
                        )}
                      </PaginationItem>
                    ))}
                    <PaginationItem>
                      <PaginationNext
                        href={safePage < totalPages ? `/hotels?page=${safePage + 1}` : '#'}
                        aria-disabled={safePage >= totalPages}
                        className={safePage >= totalPages ? 'pointer-events-none opacity-50' : ''}
                        onClick={(e) => { e.preventDefault(); if (safePage < totalPages) goTo(safePage + 1) }}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              )}
            </>
          )}

          <p className="mx-auto mt-14 max-w-2xl text-center text-xs text-muted-foreground">
            Bookings are made directly with each hotel. The Bishoftu City Culture &amp; Tourism Office lists licensed
            accommodation and does not take payments. Rates shown are indicative and may change.
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
