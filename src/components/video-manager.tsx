'use client'

import { useEffect, useState } from 'react'
import { Youtube, Loader2, Save, Check } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/hooks/use-toast'
import { VIDEO_DEFAULTS, type VideoSettings } from '@/lib/site-settings'
import { youtubeId } from '@/lib/youtube'

/** Tourism admin: set the YouTube video shown in "Watch Bishoftu" on the homepage. */
export function VideoManager() {
  const { toast } = useToast()
  const [v, setV] = useState<VideoSettings>(VIDEO_DEFAULTS)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    fetch('/api/video-settings', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => { if (d?.data) setV({ ...VIDEO_DEFAULTS, ...d.data }) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const id = youtubeId(v.url)
  const invalid = v.url.trim() !== '' && !id

  function set<K extends keyof VideoSettings>(k: K, value: string) {
    setV((p) => ({ ...p, [k]: value }))
    setSaved(false)
  }

  async function save() {
    setSaving(true)
    try {
      const res = await fetch('/api/video-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(v),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok) throw new Error(data?.error || `Save failed (${res.status})`)
      setSaved(true)
      toast({ title: 'Video saved', description: v.url ? 'This video now plays first on the homepage.' : 'The homepage shows the built-in video list.' })
    } catch (e) {
      toast({ title: 'Could not save video', description: e instanceof Error ? e.message : 'Unknown error', variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Youtube className="h-5 w-5 text-rose-600" /> Homepage Video
        </CardTitle>
        <CardDescription>Paste a YouTube link (or YouTube&apos;s Share → Embed code) to play it in the &quot;Watch Bishoftu&quot; section. The homepage already shows a list of Bishoftu videos (src/data/videos.ts); a video saved here is added first. Saving is optional.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {loading ? (
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        ) : (
          <>
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="video-url">YouTube link or embed code</label>
              <Input id="video-url" value={v.url} onChange={(e) => set('url', e.target.value)} placeholder="https://www.youtube.com/watch?v=…" />
              {invalid && <p className="text-xs text-destructive">That doesn&apos;t look like a YouTube video link.</p>}
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="video-title">Title</label>
              <Input id="video-title" value={v.title} onChange={(e) => set('title', e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="video-caption">Caption</label>
              <Textarea id="video-caption" rows={2} value={v.caption} onChange={(e) => set('caption', e.target.value)} />
            </div>
            {id && (
              <div className="aspect-video max-w-md overflow-hidden rounded-xl border">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1`}
                  title="Video preview"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
            )}
            <Button onClick={save} disabled={saving || invalid} className="gap-2">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : saved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
              {saved ? 'Saved' : 'Add this video'}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  )
}
