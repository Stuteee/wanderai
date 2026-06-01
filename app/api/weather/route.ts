import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const lat = searchParams.get('lat')
  const lng = searchParams.get('lng')
  const start = searchParams.get('start')
  const end = searchParams.get('end')
  if (!lat || !lng) return NextResponse.json({ error: 'lat and lng required' }, { status: 400 })

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto${start ? `&start_date=${start}` : ''}${end ? `&end_date=${end}` : ''}`
  const res = await fetch(url)
  const data = await res.json()
  return NextResponse.json(data)
}