'use client'

import { useEffect, useState } from 'react'
import { Play } from 'lucide-react'
import { VIDEO_DEFAULTS, type VideoSettings } from '@/lib/site-settings'
import { youtubeId, youtubeStart } from '@/lib/youtube'

/**
 * "Watch Bishoftu" — an embedded YouTube video on the homepage.
 * Shows the video's thumbnail first and only loads the YouTube player
 * (privacy-enhanced youtube-nocookie.com) when the visitor presses play.
 * Hidden entirely until a video link is set in the tourism admin dashboard.
 */
export function VideoSection() {
  const [video, setVideo] = useState<VideoSettings>(VIDEO_DEFAULTS)
  const [playing, setPlaying] = useState(false)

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
          {playing ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1${start ? `&start=${start}` : ''}`}
              title={video.title || 'Bishoftu video'}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              className="absolute inset-0 h-full w-full"
            />
          ) : (
            <button
              onClick={() => setPlaying(true)}
              className="group absolute inset-0 h-full w-full"
              aria-label={`Play video: ${video.title}`}
            >
              <img
                src={`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`}
                onError={(e) => {
                  const fallback = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
                  if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback
                }}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover opacity-80 transition duration-500 group-hover:scale-105 group-hover:opacity-100"
              />
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="flex h-20 w-20 items-center justify-center rounded-full bg-amber-400 text-slate-950 shadow-xl transition group-hover:scale-110">
                  <Play className="ml-1 h-8 w-8 fill-current" />
                </span>
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
