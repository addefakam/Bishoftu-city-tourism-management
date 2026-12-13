import { NextResponse } from 'next/server'
import { getLiveRooms } from '@/lib/live-rooms'

export const dynamic = 'force-dynamic'

/**
 * GET /api/live-rooms[?checkIn=YYYY-MM-DD&checkOut=YYYY-MM-DD]
 *
 * City-wide room availability, per hotel, from the Guesthouse Management
 * System. Without dates it reports rooms free right now; with a valid
 * range it reports rooms free for the whole stay. `source` is 'static'
 * when the GMS is not configured or unreachable.
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const snapshot = await getLiveRooms(searchParams.get('checkIn'), searchParams.get('checkOut'))
  return NextResponse.json(snapshot, {
    headers: { 'Cache-Control': 'no-store' },
  })
}
