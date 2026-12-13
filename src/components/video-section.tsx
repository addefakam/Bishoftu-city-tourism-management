'use client'

import { useEffect, useMemo, useState } from 'react'
import { Play } from 'lucide-react'
import { VIDEO_DEFAULTS, type VideoSettings } from '@/lib/site-settings'
import { youtubeId, youtubeStart } from '@/lib/youtube'
import { VIDEOS } from '@/data/videos'

interface Item {
  id: string
  start: number
  title: string
}

/**
 * "Watch Bishoftu" — a playlist of embedded YouTube videos on the homepage.
 * The big player (privacy-enhanced youtube-nocookie.com) plays here on the
 * page; the thumbnails below switch which video is in the player.
 * Videos come from src/data/videos.ts, plus the one set in the admin
 * dashboard (shown first) when it isn't already in that list.
 */
export function VideoSection() {
  const [settings, setSettings] = useState<VideoSettings>(VIDEO_DEFAULTS)
  const [activeId, setActiveId] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/video-settings', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => { if (d?.data) setSettings({ ...VIDEO_DEFAULTS, ...d.data }) })
      .catch(() => {})
  }, [])

  const items = useMemo<Item[]>(() => {
    const list: Item[] = []
    const seen = new Set<string>()
    const add = (url: string, title: string) => {
      const id = youtubeId(url)
      if (!id || seen.has(id)) return
      seen.add(id)
      list.push({ id, start: youtubeStart(url), title })
    }
    add(settings.url, settings.title)
    for (const v of VIDEOS) add(v.url, v.title)
    return list
  }, [settings.url, settings.title])

  if (items.length === 0) return null
  const current = items.find((v) => v.id === activeId) ?? items[0]

  return (
    <section id="watch" className="bg-slate-950 py-20 text-white sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">Watch Bishoftu</p>
          <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">{VIDEO_DEFAULTS.title}</h2>
          {settings.caption && <p className="mt-4 text-lg leading-relaxed text-white/70">{settings.caption}</p>}
        </div>

        <div className="relative mt-10 aspect-video overflow-hidden rounded-3xl bg-black shadow-2xl shadow-black/50 ring-1 ring-white/10">
          {/* The YouTube player is embedded directly, so the video plays here on the page */}
          <iframe
            key={current.id}
            src={`https://www.youtube-nocookie.com/embed/${current.id}?rel=0&modestbranding=1&playsinline=1${current.start ? `&start=${current.start}` : ''}${activeId ? '&autoplay=1' : ''}`}
            title={current.title || 'Bishoftu video'}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            loading="lazy"
            className="absolute inset-0 h-full w-full"
          />
        </div>
        <p className="mt-4 text-base font-medium text-white/90">{current.title}</p>

        {items.length > 1 && (
          <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {items.map((v) => {
              const isActive = v.id === current.id
              return (
                <li key={v.id}>
                  <button
                    type="button"
                    onClick={() => setActiveId(v.id)}
                    aria-pressed={isActive}
                    className={`group block w-full text-left focus:outline-none ${isActive ? '' : 'opacity-80 hover:opacity-100'}`}
                  >
                    <span className={`relative block aspect-video overflow-hidden rounded-xl bg-slate-800 ring-2 ${isActive ? 'ring-amber-300' : 'ring-transparent group-focus-visible:ring-white/60'}`}>
                      <img
                        src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-black/60 backdrop-blur">
                          <Play className="h-4 w-4 fill-white text-white" />
                        </span>
                      </span>
                      {isActive && (
                        <span className="absolute left-2 top-2 rounded-full bg-amber-300 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-950">Now playing</span>
                      )}
                    </span>
                    <span className="mt-2 line-clamp-2 block text-sm text-white/80">{v.title}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}
