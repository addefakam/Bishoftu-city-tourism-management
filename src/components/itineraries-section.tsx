'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

const ITINERARIES = [
  {
    length: '1 day',
    title: 'Day trip from Addis',
    stops: ['Morning drive down the expressway', 'Coffee at Lake Hora', 'Lunch with a view over Lake Babogaya', 'Sunset at Lake Kuriftu'],
  },
  {
    length: '2 days',
    title: 'Lakeside weekend',
    stops: ['Check in to a lakeside resort', 'Crater-rim walk and spa afternoon', 'Early birdwatching at Cheleleka', 'Lakeshore walk at Lake Hora on the way home'],
  },
  {
    length: '3+ days',
    title: 'Culture & nature',
    stops: ['Time your visit with Irreecha or Meskel', 'Kayak Lake Bishoftu', 'Soak at Sodre hot springs', 'Traditional Oromo dinner and coffee ceremony'],
  },
]

export function ItinerariesSection() {
  return (
    <section className="bg-muted/40 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Ideas for your trip</p>
        <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">However long you have</h2>
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {ITINERARIES.map((it, i) => (
            <div key={it.title} className="flex flex-col rounded-3xl border bg-card p-7">
              <div className="flex items-baseline justify-between">
                <span className="font-display text-5xl font-semibold text-primary/20">0{i + 1}</span>
                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">{it.length}</span>
              </div>
              <h3 className="mt-4 font-display text-2xl font-semibold">{it.title}</h3>
              <ol className="mt-5 space-y-3 border-l-2 border-primary/20 pl-5">
                {it.stops.map((s) => (
                  <li key={s} className="relative text-sm text-muted-foreground">
                    <span className="absolute -left-[27px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-primary bg-card" />
                    {s}
                  </li>
                ))}
              </ol>
              <Link href="/hotels" className="mt-auto inline-flex items-center gap-1 pt-6 text-sm font-medium text-primary hover:underline">
                Find a place to stay <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
