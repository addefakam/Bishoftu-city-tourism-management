'use client'

import Link from 'next/link'
import { RefreshCw, Radio, ArrowRight, Info } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useLiveRooms, formatUpdated } from '@/hooks/use-live-rooms'

/**
 * City-wide live availability board — the real-time view of every
 * hotel's free rooms, fed by the city Guesthouse Management System.
 */
export function LiveRoomsSection() {
  const { data, loading, refresh } = useLiveRooms()
  const live = data?.source === 'gms'
  const rows = [...(data?.hotels ?? [])].sort((a, b) => b.availableRooms - a.availableRooms)
  const occupancy =
    data && data.totals.totalRooms > 0
      ? Math.round(((data.totals.totalRooms - data.totals.availableRooms) / data.totals.totalRooms) * 100)
      : null

  return (
    <section id="live-rooms" className="bg-slate-950 py-20 text-white sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-300">
              <Radio className="h-3.5 w-3.5" /> {live ? 'Live' : 'Sample data'}
            </p>
            <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight sm:text-5xl">Rooms available right now</h2>
            <p className="mt-4 max-w-lg text-lg leading-relaxed text-white/70">
              Availability comes straight from the city&apos;s accommodation management system, the same one
              hotels use to run their front desks. It refreshes every minute.
            </p>

            <dl className="mt-10 grid grid-cols-3 gap-4">
              {[
                { label: 'Rooms free', value: data?.totals.availableRooms },
                { label: 'Hotels with space', value: data?.totals.hotelsWithVacancy },
                { label: 'City occupancy', value: occupancy === null ? undefined : `${occupancy}%` },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <dt className="text-xs text-white/60">{s.label}</dt>
                  <dd className="mt-1 font-display text-3xl font-semibold tabular-nums">
                    {loading && !data ? <Skeleton className="h-8 w-16 bg-white/10" /> : (s.value ?? '—').toLocaleString()}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-white/60">
              <span>Updated {formatUpdated(data?.updatedAt) || '…'}</span>
              <button onClick={() => void refresh()} className="inline-flex items-center gap-1 text-white/80 hover:text-white">
                <RefreshCw className="h-3.5 w-3.5" /> Refresh
              </button>
            </div>
            {!live && data && (
              <p className="mt-4 flex max-w-lg items-start gap-2 rounded-xl border border-amber-300/30 bg-amber-300/10 p-3 text-sm text-amber-100">
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                {data.error ?? 'The city accommodation system is not connected yet, so these figures are sample data.'}
              </p>
            )}

            <Button asChild size="lg" className="mt-8 gap-2 rounded-full bg-amber-400 text-slate-950 hover:bg-amber-300">
              <Link href="/hotels">
                Check your dates <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03]">
            <div className="grid grid-cols-[1fr_auto_auto] gap-4 border-b border-white/10 px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-white/50">
              <span>Hotel</span>
              <span className="w-24 text-right">From / night</span>
              <span className="w-28 text-right">Free rooms</span>
            </div>
            <ul className="max-h-[480px] divide-y divide-white/5 overflow-y-auto">
              {loading && !data
                ? [...Array(6)].map((_, i) => (
                    <li key={i} className="px-5 py-4"><Skeleton className="h-5 w-full bg-white/10" /></li>
                  ))
                : rows.map((r) => {
                    const pct = r.totalRooms ? r.availableRooms / r.totalRooms : 0
                    return (
                      <li key={r.hotelId}>
                        <Link
                          href={`/hotel/${r.hotelId}`}
                          className="grid grid-cols-[1fr_auto_auto] items-center gap-4 px-5 py-3.5 transition hover:bg-white/5"
                        >
                          <span className="min-w-0">
                            <span className="block truncate font-medium">{r.name}</span>
                            <span className="mt-1.5 block h-1 w-full max-w-48 overflow-hidden rounded-full bg-white/10">
                              <span className="block h-full rounded-full bg-emerald-400" style={{ width: `${Math.round(pct * 100)}%` }} />
                            </span>
                          </span>
                          <span className="w-24 text-right text-sm text-white/70 tabular-nums">
                            {r.fromPrice ? `${r.fromPrice.toLocaleString()} ETB` : '—'}
                          </span>
                          <span className="w-28 text-right tabular-nums">
                            <strong className={r.availableRooms === 0 ? 'text-rose-300' : r.availableRooms <= 3 ? 'text-amber-300' : 'text-emerald-300'}>
                              {r.availableRooms}
                            </strong>
                            <span className="text-white/40"> / {r.totalRooms}</span>
                          </span>
                        </Link>
                      </li>
                    )
                  })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
