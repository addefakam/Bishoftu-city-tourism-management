'use client'

import { CalendarDays, MapPin } from 'lucide-react'

// Recurring festivals and seasons visitors plan around. Dates follow the
// Ethiopian calendar, so Gregorian dates shift by a day in leap years and
// Irreecha is announced each year.
const CALENDAR = [
  { when: 'Sep 11', name: 'Enkutatash', body: 'Ethiopian New Year — fields of yellow Meskel daisies after the rains.' },
  { when: 'Sep 27', name: 'Meskel', body: 'Finding of the True Cross, celebrated with the great Demera bonfire.' },
  { when: 'Late Sep – early Oct', name: 'Irreecha Hora Arsadi', body: 'Millions gather at Lake Hora to give thanks for the end of the rains.' },
  { when: 'Nov – Mar', name: 'Birding season', body: 'Migratory waterfowl and flamingos at Cheleleka and the crater lakes.' },
  { when: 'Jan 19', name: 'Timket', body: 'Epiphany processions in white, with music through the streets.' },
]

const IRECHA_IMAGE = 'https://commons.wikimedia.org/wiki/Special:FilePath/Irreecha_Festival.jpg?width=1600'
const IRECHA_CREDIT = 'https://commons.wikimedia.org/wiki/File:Irreecha_Festival.jpg'

export function EventsSection() {
  return (
    <section id="events" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid overflow-hidden rounded-[2rem] bg-amber-50 lg:grid-cols-2">
          <div className="relative min-h-[320px]">
            <img src={IRECHA_IMAGE} alt="Irreecha festival celebrations" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent lg:bg-gradient-to-r" />
            <a href={IRECHA_CREDIT} target="_blank" rel="noopener noreferrer" className="absolute bottom-3 left-3 rounded-full bg-black/40 px-2 py-0.5 text-[10px] text-white/80 backdrop-blur hover:text-white">
              Photo: Wikimedia Commons
            </a>
          </div>
          <div className="p-8 sm:p-12">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">Signature festival</p>
            <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">Irreecha at Lake Hora</h2>
            <p className="mt-4 text-lg leading-relaxed text-slate-700">
              Each year at the end of the rainy season, the Oromo people gather on the shores of Lake Hora Arsadi
              with fresh grass and flowers to give thanks — one of the largest cultural celebrations in Africa.
              Visitors are welcome to watch respectfully.
            </p>
            <ul className="mt-6 space-y-2 text-sm text-slate-700">
              <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-amber-700" /> Lake Hora Arsadi, central Bishoftu</li>
              <li className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-amber-700" /> Late September or early October, announced each year</li>
            </ul>
            <p className="mt-6 rounded-xl bg-white/70 p-4 text-sm text-slate-700">
              Hotels fill weeks ahead of Irreecha. Check live availability and book early.
            </p>
          </div>
        </div>

        <div className="mt-16">
          <h3 className="font-display text-2xl font-semibold sm:text-3xl">The year in Bishoftu</h3>
          <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {CALENDAR.map((e) => (
              <li key={e.name} className="rounded-2xl border bg-card p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">{e.when}</p>
                <p className="mt-2 font-semibold">{e.name}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{e.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
