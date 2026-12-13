// Live room availability — one aggregated view of every hotel's free rooms.
//
// Source of truth is the city-level Guesthouse Management System (GMS),
// reached through @/lib/gms-client. When GMS_API_URL / GMS_API_KEY are not
// set (or the GMS is unreachable) we fall back to the static dataset and
// say so via `source: 'static'`, so the UI never presents demo numbers as
// live data.

import { store } from '@/lib/data'
import { isGmsConfigured, getProviders, getRooms, checkAvailability, type GmsRoom } from '@/lib/gms-client'

export interface HotelAvailability {
  hotelId: string
  name: string
  totalRooms: number
  availableRooms: number
  /** Cheapest available room price per night (ETB), if known. */
  fromPrice: number | null
}

export interface LiveRoomsSnapshot {
  source: 'gms' | 'static'
  /** True when the numbers answer a specific check-in/check-out range. */
  dated: boolean
  checkIn: string | null
  checkOut: string | null
  updatedAt: string
  totals: { hotels: number; hotelsWithVacancy: number; totalRooms: number; availableRooms: number }
  hotels: HotelAvailability[]
  error?: string
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

export function validRange(checkIn?: string | null, checkOut?: string | null): boolean {
  if (!checkIn || !checkOut || !ISO_DATE.test(checkIn) || !ISO_DATE.test(checkOut)) return false
  return new Date(checkOut).getTime() > new Date(checkIn).getTime()
}

function providerIdOf(room: GmsRoom): string | undefined {
  return room.provider?.id || (room as unknown as { providerId?: string }).providerId
}

function summarize(hotels: HotelAvailability[]): LiveRoomsSnapshot['totals'] {
  return {
    hotels: hotels.length,
    hotelsWithVacancy: hotels.filter((h) => h.availableRooms > 0).length,
    totalRooms: hotels.reduce((s, h) => s + h.totalRooms, 0),
    availableRooms: hotels.reduce((s, h) => s + h.availableRooms, 0),
  }
}

async function fromGms(checkIn: string | null, checkOut: string | null): Promise<LiveRoomsSnapshot> {
  const dated = validRange(checkIn, checkOut)
  const [providersRes, roomsRes, availRes] = await Promise.all([
    getProviders({ limit: 100 }),
    getRooms({ limit: 100 }),
    dated ? checkAvailability({ checkIn: checkIn!, checkOut: checkOut! }) : Promise.resolve(null),
  ])

  const allByProvider = new Map<string, GmsRoom[]>()
  for (const r of roomsRes.data) {
    const pid = providerIdOf(r)
    if (!pid) continue
    if (!allByProvider.has(pid)) allByProvider.set(pid, [])
    allByProvider.get(pid)!.push(r)
  }

  // For a date range the GMS answers with the rooms that are free for the
  // whole stay; otherwise "available now" is the room's current status.
  const freeByProvider = new Map<string, GmsRoom[]>()
  const freeRooms = availRes ? availRes.data : roomsRes.data.filter((r) => r.status === 'AVAILABLE')
  for (const r of freeRooms) {
    const pid = providerIdOf(r)
    if (!pid) continue
    if (!freeByProvider.has(pid)) freeByProvider.set(pid, [])
    freeByProvider.get(pid)!.push(r)
  }

  const hotels: HotelAvailability[] = providersRes.data.map((p) => {
    const free = freeByProvider.get(p.id) || []
    const prices = free.map((r) => r.pricePerNight).filter((n) => typeof n === 'number' && n > 0)
    return {
      hotelId: p.id,
      name: p.name,
      totalRooms: (allByProvider.get(p.id) || []).length,
      availableRooms: free.length,
      fromPrice: prices.length ? Math.min(...prices) : null,
    }
  })

  return {
    source: 'gms',
    dated,
    checkIn: dated ? checkIn : null,
    checkOut: dated ? checkOut : null,
    updatedAt: new Date().toISOString(),
    totals: summarize(hotels),
    hotels,
  }
}

function fromStatic(error?: string): LiveRoomsSnapshot {
  const hotels: HotelAvailability[] = store.hotels.findMany().map((h) => ({
    hotelId: h.id,
    name: h.name,
    totalRooms: h.totalRooms,
    availableRooms: Math.max(0, h.totalRooms - h.occupiedRooms),
    fromPrice: h.pricePerNight,
  }))
  return {
    source: 'static',
    dated: false,
    checkIn: null,
    checkOut: null,
    updatedAt: new Date().toISOString(),
    totals: summarize(hotels),
    hotels,
    ...(error ? { error } : {}),
  }
}

export async function getLiveRooms(checkIn: string | null = null, checkOut: string | null = null): Promise<LiveRoomsSnapshot> {
  if (!isGmsConfigured()) return fromStatic()
  try {
    return await fromGms(checkIn, checkOut)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'GMS unavailable'
    console.error('[live-rooms] GMS fetch failed, serving static data:', msg)
    return fromStatic('The city accommodation system could not be reached.')
  }
}
