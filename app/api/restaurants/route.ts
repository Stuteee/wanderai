import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const lat = searchParams.get('lat')
  const lng = searchParams.get('lng')
  const query = searchParams.get('q') || 'restaurant'

  if (!lat || !lng) return NextResponse.json({ error: 'lat and lng required' }, { status: 400 })

  const apiKey = process.env.FOURSQUARE_API_KEY
  if (!apiKey) {
    // Fallback: use Overpass API (free, no key)
    const overpassQuery = `
      [out:json][timeout:10];
      node["amenity"~"restaurant|cafe|food_court"](around:500,${lat},${lng});
      out body 5;
    `
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      body: `data=${encodeURIComponent(overpassQuery)}`,
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    })
    const data = await res.json()
    const results = (data.elements || []).slice(0, 5).map((el: any) => ({
      id: String(el.id),
      name: el.tags?.name || 'Restaurant',
      cuisine: el.tags?.cuisine || '',
      address: el.tags?.['addr:street'] || '',
      mapsUrl: `https://www.google.com/maps/search/${encodeURIComponent((el.tags?.name || 'restaurant') + ' ' + (el.tags?.['addr:city'] || ''))}`,
    }))
    return NextResponse.json({ results })
  }

  // Foursquare Places API
  const params = new URLSearchParams({
    ll: `${lat},${lng}`,
    query,
    limit: '5',
    sort: 'RATING',
    categories: '13000', // Food category
  })
  const res = await fetch(`https://api.foursquare.com/v3/places/search?${params}`, {
    headers: { Authorization: apiKey, Accept: 'application/json' },
  })
  const data = await res.json()
  const results = (data.results || []).map((place: any) => ({
    id: place.fsq_id,
    name: place.name,
    cuisine: place.categories?.[0]?.name || '',
    address: place.location?.formatted_address || '',
    rating: place.rating ? (place.rating / 2).toFixed(1) : null,
    price: place.price ? ['', '$', '$$', '$$$', '$$$$'][place.price] : null,
    mapsUrl: `https://www.google.com/maps/search/${encodeURIComponent(place.name + ', ' + (place.location?.formatted_address || ''))}`,
  }))
  return NextResponse.json({ results })
}
