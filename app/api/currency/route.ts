import { NextRequest, NextResponse } from 'next/server'

let cache: { rates: Record<string, number>; base: string; ts: number } | null = null

export async function GET(req: NextRequest) {
  const base = new URL(req.url).searchParams.get('base') || 'USD'

  // Cache for 1 hour
  if (cache && cache.base === base && Date.now() - cache.ts < 3600000) {
    return NextResponse.json(cache)
  }

  const res = await fetch(`https://api.frankfurter.app/latest?from=${base}`)
  if (!res.ok) return NextResponse.json({ error: 'Failed to fetch rates' }, { status: 500 })

  const data = await res.json()
  cache = { rates: data.rates, base: data.base, ts: Date.now() }
  return NextResponse.json(cache)
}
