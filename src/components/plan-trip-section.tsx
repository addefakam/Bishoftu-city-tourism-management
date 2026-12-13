'use client'

import { Plane, TrainFront, FileCheck, Banknote, CloudSun, Languages, ExternalLink } from 'lucide-react'

const ITEMS = [
  {
    icon: Plane,
    title: 'Getting here',
    body: 'Bishoftu is about 45 km south-east of Addis Ababa. From Bole International Airport it is roughly an hour by taxi or transfer on the Addis–Adama Expressway.',
  },
  {
    icon: TrainFront,
    title: 'By rail',
    body: 'The Addis Ababa–Djibouti railway stops at Bishoftu, an easy alternative to the road.',
  },
  {
    icon: FileCheck,
    title: 'Visas',
    body: 'Most visitors need a visa for Ethiopia. Apply online through the official e-Visa portal before you travel.',
    link: { href: 'https://www.evisa.gov.et', label: 'Ethiopian e-Visa portal' },
  },
  {
    icon: Banknote,
    title: 'Money',
    body: 'The currency is the Ethiopian Birr (ETB). Larger resorts accept cards; carry some cash for cafés, taxis and markets.',
  },
  {
    icon: CloudSun,
    title: 'Weather',
    body: 'At about 1,900 m the climate is mild all year. The dry season runs from October to May; the main rains fall from June to September.',
  },
  {
    icon: Languages,
    title: 'Language & time',
    body: 'Afaan Oromoo and Amharic are spoken locally, and English is widely used in hotels. Ethiopia is on East Africa Time (UTC+3).',
  },
]

export function PlanTripSection() {
  return (
    <section id="plan" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Plan your trip</p>
          <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">Good to know before you go</h2>
        </div>
        <div className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {ITEMS.map((it) => (
            <div key={it.title}>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <it.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-lg font-semibold">{it.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{it.body}</p>
              {it.link && (
                <a href={it.link.href} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                  {it.link.label} <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
