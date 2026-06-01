import { NextRequest, NextResponse } from 'next/server'

async function getAmadeusToken(): Promise<string | null> {
  try {
    const res = await fetch('https://test.api.amadeus.com/v1/security/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: process.env.AMADEUS_CLIENT_ID!,
        client_secret: process.env.AMADEUS_CLIENT_SECRET!,
      }),
    })
    const data = await res.json()
    return data.access_token || null
  } catch {
    return null
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const cityCode = searchParams.get('cityCode')
  const checkin = searchParams.get('checkin')
  const checkout = searchParams.get('checkout')
  const adults = searchParams.get('adults') || '1'

  if (!cityCode) return NextResponse.json({ error: 'cityCode required' }, { status: 400 })

  const token = await getAmadeusToken()
  if (!token) return NextResponse.json({ error: 'Could not authenticate with Amadeus' }, { status: 500 })

  // Step 1: get hotel IDs for city
  const hotelListRes = await fetch(
    `https://test.api.amadeus.com/v1/reference-data/locations/hotels/by-city?cityCode=${cityCode}&radius=5&radiusUnit=KM&hotelSource=ALL`,
    { headers: { Authorization: `Bearer ${token}` } }
  )
  const hotelList = await hotelListRes.json()
  const hotelIds = (hotelList.data || []).slice(0, 10).map((h: any) => h.hotelId).join(',')

  if (!hotelIds) return NextResponse.json({ results: [] })

  // Step 2: get offers for those hotels
  const offersParams = new URLSearchParams({
    hotelIds,
    adults,
    ...(checkin ? { checkInDate: checkin } : {}),
    ...(checkout ? { checkOutDate: checkout } : {}),
    bestRateOnly: 'true',
    currency: 'USD',
  })

  const offersRes = await fetch(
    `https://test.api.amadeus.com/v3/shopping/hotel-offers?${offersParams}`,
    { headers: { Authorization: `Bearer ${token}` } }
  )
  const offersData = await offersRes.json()

  const results = (offersData.data || []).slice(0, 6).map((item: any) => ({
    id: item.hotel?.hotelId,
    name: item.hotel?.name || 'Hotel',
    rating: item.hotel?.rating || null,
    address: item.hotel?.address?.lines?.join(', ') || '',
    price: item.offers?.[0]?.price?.total || null,
    currency: item.offers?.[0]?.price?.currency || 'USD',
    bookingUrl: `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(item.hotel?.name || '')}&checkin=${checkin || ''}&checkout=${checkout || ''}&group_adults=${adults}`,
  }))

  return NextResponse.json({ results })
}
