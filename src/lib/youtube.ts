// YouTube helpers shared by the public video section and the admin editor.

/** Extracts the 11-character video id from any common YouTube URL form (or a bare id). */
export function youtubeId(input: string | null | undefined): string | null {
  if (!input) return null
  const s = input.trim()
  if (/^[\w-]{11}$/.test(s)) return s
  try {
    const url = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`)
    const host = url.hostname.replace(/^(www\.|m\.|music\.)/, '')
    let id: string | null = null
    if (host === 'youtu.be') id = url.pathname.slice(1).split('/')[0]
    else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      if (url.pathname === '/watch') id = url.searchParams.get('v')
      else {
        const m = url.pathname.match(/^\/(embed|shorts|live|v)\/([\w-]{11})/)
        if (m) id = m[2]
      }
    }
    return id && /^[\w-]{11}$/.test(id) ? id : null
  } catch {
    return null
  }
}

/** Start time in seconds from ?t= / ?start= (e.g. "90", "1m30s"). */
export function youtubeStart(input: string | null | undefined): number {
  if (!input) return 0
  try {
    const url = new URL(/^https?:\/\//i.test(input.trim()) ? input.trim() : `https://${input.trim()}`)
    const t = url.searchParams.get('t') || url.searchParams.get('start')
    if (!t) return 0
    if (/^\d+$/.test(t)) return Number(t)
    const m = t.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/)
    return m ? Number(m[1] || 0) * 3600 + Number(m[2] || 0) * 60 + Number(m[3] || 0) : 0
  } catch {
    return 0
  }
}
