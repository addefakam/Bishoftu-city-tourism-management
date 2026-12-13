'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { MapPin, CalendarDays, Search, ChevronLeft, ChevronRight, ArrowDown, PlayCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useLiveRooms } from '@/hooks/use-live-rooms'

// Default carousel images — used until /api/carousel-settings answers, or
// if the tourism admin has not configured any.
// Irreecha at Lake Hora always leads the carousel (Wikimedia Commons, credited below).
const IRREECHA_IMAGE = 'https://commons.wikimedia.org/wiki/Special:FilePath/Irreecha_Festival.jpg?width=1920'
const IRREECHA_CREDIT = 'https://commons.wikimedia.org/wiki/File:Irreecha_Festival.jpg'

const DEFAULT_IMAGES = [
  IRREECHA_IMAGE,
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1920&q=80',
  'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1920&q=80',
  'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1920&q=80',
]

function isoDate(d: Date): string {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60_000)
  return z.toISOString().slice(0, 10)
}

function addDays(iso: string, n: number): string {
  const d = new Date(`${iso}T00:00:00`)
  d.setDate(d.getDate() + n)
  return isoDate(d)
}

export function HeroSection() {
  const router = useRouter()
  const [currentImage, setCurrentImage] = useState(0)
  const [carouselImages, setCarouselImages] = useState<string[]>(DEFAULT_IMAGES)
  const [intervalSec, setIntervalSec] = useState(6)
  const touchStartX = useRef(0)
  const touchEndX = useRef(0)

  const [today, setToday] = useState('')
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')

  const { data: live } = useLiveRooms()

  useEffect(() => {
    // Dates are set on the client so server and client render the same markup.
    const t = isoDate(new Date())
    setToday(t)
    setCheckIn(t)
    setCheckOut(addDays(t, 2))

    fetch('/api/carousel-settings')
      .then((r) => r.json())
      .then((data) => {
        const settings = data.data
        if (settings?.images?.length > 0) {
          setCarouselImages([IRREECHA_IMAGE, ...settings.images.filter((u: string) => u !== IRREECHA_IMAGE)])
        }
        if (settings?.interval) setIntervalSec(settings.interval)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % carouselImages.length)
    }, intervalSec * 1000)
    return () => clearInterval(timer)
  }, [carouselImages, intervalSec])

  const goToSlide = (i: number) =>
    setCurrentImage(((i % carouselImages.length) + carouselImages.length) % carouselImages.length)

  function onSearch(e: React.FormEvent) {
    e.preventDefault()
    const q = new URLSearchParams()
    if (checkIn && checkOut && checkOut > checkIn) {
      q.set('checkIn', checkIn)
      q.set('checkOut', checkOut)
    }
    router.push(`/hotels${q.size ? `?${q}` : ''}`)
  }

  return (
    <section
      id="home"
      className="relative isolate flex min-h-[640px] items-end overflow-hidden bg-slate-950 lg:min-h-[88vh]"
      onTouchStart={(e) => { touchStartX.current = e.touches[0].clientX }}
      onTouchMove={(e) => { touchEndX.current = e.touches[0].clientX }}
      onTouchEnd={() => {
        const dx = touchStartX.current - touchEndX.current
        if (dx > 50) goToSlide(currentImage + 1)
        else if (dx < -50) goToSlide(currentImage - 1)
      }}
      aria-label="Welcome to Bishoftu"
    >
      {/* Full-bleed imagery */}
      <div className="absolute inset-0 -z-10">
        {carouselImages.map((img, i) => (
          <img
            key={`${img}-${i}`}
            src={img}
            alt=""
            aria-hidden={i !== currentImage}
            className={`absolute inset-0 h-full w-full object-cover transition-all duration-[1500ms] ease-out ${
              i === currentImage ? 'scale-100 opacity-100' : 'scale-105 opacity-0'
            }`}
            fetchPriority={i === 0 ? 'high' : 'low'}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/45 to-slate-950/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/60 to-transparent" />
      </div>

      {carouselImages[currentImage] === IRREECHA_IMAGE && (
        <a
          href={IRREECHA_CREDIT}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute right-3 top-3 z-20 rounded-full bg-black/40 px-2.5 py-1 text-[11px] text-white/80 backdrop-blur hover:text-white"
        >
          Irreecha at Lake Hora · Photo: Wikimedia Commons
        </a>
      )}

      {carouselImages.length > 1 && (
        <>
          <button
            onClick={() => goToSlide(currentImage - 1)}
            className="absolute left-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition hover:bg-white/25 md:flex"
            aria-label="Previous photo"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={() => goToSlide(currentImage + 1)}
            className="absolute right-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition hover:bg-white/25 md:flex"
            aria-label="Next photo"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-10 pt-28 sm:px-6 lg:px-8 lg:pb-14">
        <div className="max-w-3xl text-white">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] backdrop-blur">
            <MapPin className="h-3.5 w-3.5" /> Bishoftu · Oromia · Ethiopia
          </p>
          <h1 className="mt-5 font-display text-5xl font-semibold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
            Ethiopia&apos;s <em className="font-normal text-amber-300">Lake City</em>
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/85 sm:text-xl">
            Volcanic crater lakes, the great Irreecha thanksgiving and lakeside resorts, all an hour from
            Addis Ababa and Bole International Airport.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild size="lg" className="gap-2 rounded-full bg-amber-400 text-slate-950 hover:bg-amber-300">
              <Link href="#discover">
                Start exploring <ArrowDown className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="gap-2 rounded-full border-white/40 bg-white/10 text-white backdrop-blur hover:bg-white/20 hover:text-white"
            >
              <Link href="/virtual-bishoftu">
                <PlayCircle className="h-4 w-4" /> Take the virtual tour
              </Link>
            </Button>
          </div>
        </div>

        {/* Availability search — hands off to the hotels directory with dates */}
        <form
          onSubmit={onSearch}
          className="mt-10 grid max-w-3xl gap-2 rounded-2xl bg-white p-2 shadow-2xl shadow-black/30 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto]"
          aria-label="Find available rooms"
        >
          <label className="flex flex-col rounded-xl px-4 py-2.5 transition hover:bg-slate-50">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <CalendarDays className="h-3.5 w-3.5" /> Check-in
            </span>
            <input
              type="date"
              value={checkIn}
              min={today}
              onChange={(e) => {
                setCheckIn(e.target.value)
                if (checkOut <= e.target.value) setCheckOut(addDays(e.target.value, 1))
              }}
              className="mt-0.5 bg-transparent text-sm font-medium text-slate-900 outline-none"
              required
            />
          </label>
          <label className="flex flex-col rounded-xl px-4 py-2.5 transition hover:bg-slate-50">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <CalendarDays className="h-3.5 w-3.5" /> Check-out
            </span>
            <input
              type="date"
              value={checkOut}
              min={checkIn ? addDays(checkIn, 1) : today}
              onChange={(e) => setCheckOut(e.target.value)}
              className="mt-0.5 bg-transparent text-sm font-medium text-slate-900 outline-none"
              required
            />
          </label>
          <Button type="submit" size="lg" className="h-auto min-h-12 gap-2 rounded-xl px-7 text-base">
            <Search className="h-4 w-4" /> Find rooms
          </Button>
        </form>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-white/80">
          <Link href="#live-rooms" className="inline-flex items-center gap-2 hover:text-white">
            <span className="relative flex h-2.5 w-2.5">
              {live?.source === 'gms' && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              )}
              <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${live?.source === 'gms' ? 'bg-emerald-400' : 'bg-white/50'}`} />
            </span>
            {live ? (
              <span>
                <strong className="font-semibold text-white tabular-nums">{live.totals.availableRooms.toLocaleString()}</strong> rooms free
                across <strong className="font-semibold text-white">{live.totals.hotelsWithVacancy}</strong> hotels
                {live.source === 'gms' ? ' right now' : ' (sample data)'}
              </span>
            ) : (
              <span>Checking room availability across the city…</span>
            )}
          </Link>
          {carouselImages.length > 1 && (
            <div className="flex gap-1.5" role="tablist" aria-label="Photos">
              {carouselImages.map((_, i) => (
                <button
                  key={i}
                  onClick={() => goToSlide(i)}
                  role="tab"
                  aria-selected={i === currentImage}
                  className={`h-1.5 rounded-full transition-all ${i === currentImage ? 'w-8 bg-white' : 'w-3 bg-white/40 hover:bg-white/70'}`}
                  aria-label={`Show photo ${i + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
