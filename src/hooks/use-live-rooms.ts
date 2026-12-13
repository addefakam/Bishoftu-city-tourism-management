'use client'

import { useCallback, useEffect, useState } from 'react'
import type { LiveRoomsSnapshot } from '@/lib/live-rooms'

const REFRESH_MS = 60_000

/**
 * Polls /api/live-rooms so availability shown to visitors stays current
 * while the page is open. Pauses while the tab is hidden.
 */
export function useLiveRooms(checkIn?: string | null, checkOut?: string | null) {
  const [data, setData] = useState<LiveRoomsSnapshot | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    const q = new URLSearchParams()
    if (checkIn && checkOut) {
      q.set('checkIn', checkIn)
      q.set('checkOut', checkOut)
    }
    try {
      const res = await fetch(`/api/live-rooms${q.size ? `?${q}` : ''}`, { cache: 'no-store' })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      setData(await res.json())
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load availability')
    } finally {
      setLoading(false)
    }
  }, [checkIn, checkOut])

  useEffect(() => {
    setLoading(true)
    void load()
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') void load()
    }, REFRESH_MS)
    return () => clearInterval(id)
  }, [load])

  return { data, loading, error, refresh: load }
}

export function formatUpdated(iso: string | undefined): string {
  if (!iso) return ''
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}
