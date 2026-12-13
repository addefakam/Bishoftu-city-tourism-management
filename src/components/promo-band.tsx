'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Share2, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'

const PROMO_IMAGE =
  'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1920&q=80'

/** Closing "come visit" call to action with native sharing. */
export function PromoBand() {
  const [copied, setCopied] = useState(false)

  async function share() {
    const data = {
      title: 'Visit Bishoftu',
      text: "Crater lakes, culture and lakeside resorts — an hour from Addis Ababa. #VisitBishoftu",
      url: window.location.origin,
    }
    try {
      if (navigator.share) await navigator.share(data)
      else {
        await navigator.clipboard.writeText(`${data.text} ${data.url}`)
        setCopied(true)
        setTimeout(() => setCopied(false), 2500)
      }
    } catch {
      /* share sheet dismissed */
    }
  }

  return (
    <section className="relative isolate overflow-hidden py-28 text-white sm:py-36">
      <img src={PROMO_IMAGE} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" loading="lazy" />
      <div className="absolute inset-0 -z-10 bg-slate-950/60" />
      <div className="mx-auto max-w-3xl px-4 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-amber-300">#VisitBishoftu</p>
        <h2 className="mt-4 font-display text-4xl font-semibold leading-tight sm:text-6xl">
          The lakes are waiting.
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-lg text-white/80">
          Slow mornings by the water, warm Oromo hospitality and an easy road home. Your Ethiopian escape starts an hour from the capital.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" className="rounded-full bg-amber-400 px-8 text-slate-950 hover:bg-amber-300">
            <Link href="/hotels">Plan your stay</Link>
          </Button>
          <Button
            size="lg"
            variant="outline"
            onClick={share}
            className="gap-2 rounded-full border-white/40 bg-white/10 text-white backdrop-blur hover:bg-white/20 hover:text-white"
          >
            {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
            {copied ? 'Link copied' : 'Share Bishoftu'}
          </Button>
        </div>
      </div>
    </section>
  )
}
