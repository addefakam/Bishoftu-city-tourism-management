'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Waves, Hotel as HotelIcon, Building2, MapPin, Phone, Mail } from 'lucide-react'
import { FOOTER_DEFAULTS, type FooterSettings } from '@/lib/site-settings'

// Client-side fallback so the first paint is identical to the defaults
// before the fetch from /api/footer-settings resolves.
function useFooterSettings(): FooterSettings {
  const [settings, setSettings] = useState<FooterSettings>(FOOTER_DEFAULTS)
  useEffect(() => {
    let cancelled = false
    fetch('/api/footer-settings', { cache: 'no-store' })
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return
        if (data?.data) setSettings({ ...FOOTER_DEFAULTS, ...data.data })
      })
      .catch(() => { /* keep defaults on error */ })
    return () => { cancelled = true }
  }, [])
  return settings
}

const EXPLORE_LINKS = [
  { href: '/#discover', label: 'Discover Bishoftu' },
  { href: '/hotels', label: 'Where to stay' },
  { href: '/#live-rooms', label: 'Live room availability' },
  { href: '/#events', label: 'Festivals & events' },
  { href: '/#plan', label: 'Plan your trip' },
  { href: '/#contact', label: 'Emergency contacts' },
]

export function SiteFooter() {
  const s = useFooterSettings()

  return (
    <footer className="mt-auto bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link href="/" className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Waves className="h-5 w-5" />
              </span>
              <span className="flex flex-col leading-tight">
                <span className="font-display text-lg font-semibold text-white">{s.brandName}</span>
                <span className="text-[10px] uppercase tracking-wider text-slate-400">{s.brandTagline}</span>
              </span>
            </Link>
            <p className="mt-4 text-sm text-slate-400 leading-relaxed">{s.brandDescription}</p>
          </div>

          {/* Visitor navigation */}
          <div>
            <p className="text-xs uppercase tracking-wider text-white font-semibold mb-3">Explore</p>
            <ul className="space-y-2 text-sm">
              {EXPLORE_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-slate-400 hover:text-white transition-colors">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Hotel portal */}
          <div>
            <p className="text-xs uppercase tracking-wider text-white font-semibold mb-3">{s.hotelPortalTitle}</p>
            <ul className="space-y-2 text-sm">
              {s.hotelPortal.map((l, i) => (
                <li key={`${l.label}-${i}`}>
                  <Link href={l.href} className="text-slate-400 hover:text-white transition-colors flex items-center gap-1.5">
                    <HotelIcon className="h-3 w-3 opacity-50" /> {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Tourism portal */}
          <div>
            <p className="text-xs uppercase tracking-wider text-white font-semibold mb-3">{s.tourismPortalTitle}</p>
            <ul className="space-y-2 text-sm">
              {s.tourismPortal.map((l, i) => (
                <li key={`${l.label}-${i}`}>
                  <Link href={l.href} className="text-slate-400 hover:text-white transition-colors flex items-center gap-1.5">
                    <Building2 className="h-3 w-3 opacity-50" /> {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <p className="text-xs uppercase tracking-wider text-white font-semibold mb-3">{s.contactTitle}</p>
            <ul className="space-y-2.5 text-sm">
              {s.email && (
                <li className="flex items-start gap-2 text-slate-400">
                  <Mail className="h-4 w-4 mt-0.5 shrink-0" /> {s.email}
                </li>
              )}
              {s.phonePrimary && (
                <li className="flex items-center gap-2 text-slate-400">
                  <Phone className="h-4 w-4 shrink-0" /> {s.phonePrimary}
                </li>
              )}
              {s.phoneSecondary && (
                <li className="flex items-center gap-2 text-slate-400">
                  <Phone className="h-4 w-4 shrink-0" /> {s.phoneSecondary}
                </li>
              )}
              {s.address && (
                <li className="flex items-start gap-2 text-slate-400">
                  <MapPin className="h-4 w-4 mt-0.5 shrink-0" /> {s.address}
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-slate-400">
          <p>{s.copyright}</p>
          <div className="flex items-center gap-3">
            {s.bottomLinks.map((l, i) => (
              <span key={`${l.label}-${i}`} className="flex items-center gap-3">
                {i > 0 && <span className="opacity-50">|</span>}
                <Link href={l.href} className="hover:text-white">{l.label}</Link>
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}

export type { FooterSettings }

