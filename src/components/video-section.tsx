'use client'

import { useEffect, useState } from 'react'
import { VIDEO_DEFAULTS, type VideoSettings } from '@/lib/site-settings'
import { youtubeId, youtubeStart } from '@/lib/youtube'

/**
 * "Watch Bishoftu" — an embedded YouTube video on the homepage.
 * The YouTube player (privacy-enhanced youtube-nocookie.com) is embedded
 * in the page, so visitors press play and watch here without leaving the site.
 * Shows the built-in Bishoftu video (DEFAULT_VIDEO_URL) unless the admin picks another.
 */
export function VideoSection() {
  const [video, setVideo] = useState<VideoSettings>(VIDEO_DEFAULTS)

  useEffect(() => {
    fetch('/api/video-settings', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => { if (d?.data) setVideo({ ...VIDEO_DEFAULTS, ...d.data }) })
      .catch(() => {})
  }, [])

  const id = youtubeId(video.url)
  if (!id) return null
  const start = youtubeStart(video.url)

  return (
    <section id="watch" className="bg-slate-950 py-20 text-white sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">Watch Bishoftu</p>
          <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">{video.title}</h2>
          {video.caption && <p className="mt-4 text-lg leading-relaxed text-white/70">{video.caption}</p>}
        </div>

        <div className="relative mt-10 aspect-video overflow-hidden rounded-3xl bg-black shadow-2xl shadow-black/50 ring-1 ring-white/10">
          {/* The YouTube player is embedded directly, so the video plays here on the page */}
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1${start ? `&start=${start}` : ''}`}
            title={video.title || 'Bishoftu video'}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            loading="lazy"
            className="absolute inset-0 h-full w-full"
          />
        </div>
      </div>
    </section>
  )
}
