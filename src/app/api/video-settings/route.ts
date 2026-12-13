import { NextResponse } from 'next/server'
import { getVideoSettings, saveVideoSettings, VIDEO_DEFAULTS, type VideoSettings } from '@/lib/site-settings'
import { youtubeId } from '@/lib/youtube'

export const dynamic = 'force-dynamic'

/** GET /api/video-settings — public; the homepage "Watch Bishoftu" video. */
export async function GET() {
  const data = await getVideoSettings()
  return NextResponse.json({ data, defaults: VIDEO_DEFAULTS })
}

/**
 * PUT /api/video-settings — saved from the tourism admin dashboard.
 * Body: { url, title, caption }. An empty url hides the section.
 */
export async function PUT(req: Request) {
  try {
    const body = (await req.json()) as Partial<VideoSettings>
    if (typeof body !== 'object' || body === null) {
      return NextResponse.json({ error: 'Invalid body' }, { status: 400 })
    }
    for (const f of ['url', 'title', 'caption'] as const) {
      if (body[f] !== undefined && typeof body[f] !== 'string') {
        return NextResponse.json({ error: `Field "${f}" must be a string` }, { status: 400 })
      }
    }
    const url = (body.url ?? '').trim()
    if (url && !youtubeId(url)) {
      return NextResponse.json({ error: 'That does not look like a YouTube video link.' }, { status: 400 })
    }
    const current = await getVideoSettings()
    const saved = await saveVideoSettings({
      url,
      title: (body.title ?? current.title).trim(),
      caption: (body.caption ?? current.caption).trim(),
    })
    return NextResponse.json({ ok: true, data: saved })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error'
    console.error('[video-settings] PUT error:', msg)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
