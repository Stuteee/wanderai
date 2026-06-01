import { NextRequest, NextResponse } from 'next/server'

let lastCall = 0

export async function GET(req: NextRequest) {
  const q = new URL(req.url).searchParams.get('q')
  if (!q) return NextResponse.json({ error: 'q required' }, { status: 400 })

  // Rate limit: 1 req/sec for Nominatim
  const now = Date.now()
  if (now - lastCall < 1000) await new Promise(r => setTimeout(r, 1000 - (now - lastCall)))
  lastCall = Date.now()

  const res = await fetch(
    `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=1`,
    { headers: { 'User-Agent': 'WanderAI/1.0 (personal project)' } }
  )
  const data = await res.json()
  return NextResponse.json(data[0] || null)
}