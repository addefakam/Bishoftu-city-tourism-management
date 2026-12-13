'use client'

import Link from 'next/link'
import { Star, MapPin, BedDouble, ExternalLink, Phone, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { hotelWebsiteUrl, hotelDisplayDomain } from '@/lib/hotel-links'
import type { Hotel } from '@/lib/types'
import type { HotelAvailability } from '@/lib/live-rooms'

interface HotelCardProps {
  hotel: Hotel
  availability?: HotelAvailability
  /** 'gms' = live from the city system; 'static' = sample data */
  source?: 'gms' | 'static'
  /** Availability answers a check-in/check-out range rather than "now" */
  dated?: boolean
  campaign?: string
  /** Extra overlay content on the photo (e.g. the tourist photo upload) */
  imageSlot?: React.ReactNode
}

export function AvailabilityBadge({
  availability,
  source,
  dated,
}: { availability?: HotelAvailability; source?: 'gms' | 'static'; dated?: boolean }) {
  if (!availability) return null
  const n = availability.availableRooms
  const live = source === 'gms'
  const tone =
    n === 0
      ? 'bg-rose-600 text-white'
      : n <= 3
        ? 'bg-amber-400 text-slate-950'
        : 'bg-emerald-600 text-white'
  const label =
    n === 0
      ? dated ? 'Full for your dates' : 'Fully booked now'
      : n <= 3
        ? `Only ${n} room${n === 1 ? '' : 's'} left`
        : `${n} rooms free${dated ? ' for your dates' : ''}`
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-sm ${tone}`}>
      {live && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" aria-hidden />}
      {label}
      {!live && <span className="font-normal opacity-80">· sample</span>}
    </span>
  )
}

export function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`${rating} star rating`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={`h-3.5 w-3.5 ${n <= rating ? 'fill-amber-400 text-amber-400' : 'fill-muted text-muted'}`} />
      ))}
    </span>
  )
}

export function HotelCard({ hotel: h, availability, source, dated, campaign, imageSlot }: HotelCardProps) {
  const photo = h.touristPhotoUrl || h.imageUrl
  const website = hotelWebsiteUrl(h.website, campaign)
  const domain = hotelDisplayDomain(h.website)
  const price = availability?.fromPrice ?? h.pricePerNight

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border bg-card shadow-sm transition hover:-translate-y-0.5 hover:shadow-xl">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {photo ? (
          <img
            src={photo}
            alt={h.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            <BedDouble className="h-10 w-10" />
          </div>
        )}
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold capitalize text-slate-900 shadow-sm">
            {h.type}
          </span>
          <AvailabilityBadge availability={availability} source={source} dated={dated} />
        </div>
        {imageSlot}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <Stars rating={h.starRating} />
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3.5 w-3.5" /> {h.subCity}
          </span>
        </div>
        <h3 className="mt-2 font-display text-xl font-semibold leading-snug">
          <Link href={`/hotel/${h.id}`} className="hover:text-primary">{h.name}</Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{h.description}</p>

        <div className="mt-auto pt-5">
          <div className="flex items-end justify-between gap-3 border-t pt-4">
            <div>
              {price ? (
                <>
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground">From</p>
                  <p className="text-lg font-bold">
                    {price.toLocaleString()} <span className="text-xs font-normal text-muted-foreground">ETB / night</span>
                  </p>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">Rates on request</p>
              )}
            </div>
            <Link href={`/hotel/${h.id}`} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
              Details <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4">
            {website ? (
              <Button asChild className="w-full gap-2 rounded-full">
                <a href={website} target="_blank" rel="noopener" aria-label={`Book direct on ${h.name}'s website (opens in a new tab)`}>
                  Book on hotel website <ExternalLink className="h-4 w-4" />
                </a>
              </Button>
            ) : h.phone ? (
              <Button asChild variant="outline" className="w-full gap-2 rounded-full">
                <a href={`tel:${h.phone.replace(/\s+/g, '')}`}>
                  <Phone className="h-4 w-4" /> Call to book · {h.phone}
                </a>
              </Button>
            ) : (
              <Button asChild variant="outline" className="w-full gap-2 rounded-full">
                <Link href={`/hotel/${h.id}`}>View hotel</Link>
              </Button>
            )}
            {domain && <p className="mt-2 text-center text-[11px] text-muted-foreground">Opens {domain}</p>}
          </div>
        </div>
      </div>
    </article>
  )
}
