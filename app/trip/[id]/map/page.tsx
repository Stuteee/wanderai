'use client'

import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'next/navigation'
import { useToast } from '@/components/ui/Toast'
import { getTripData, saveTripData } from '@/lib/sync'
import type { ItineraryItem, Trip } from '@/types'

const TripMap = dynamic(() => import('@/components/map/TripMap'), { ssr: false })

type LoadedTrip = Trip & { itinerary_items?: ItineraryItem[] }

function formatTimeRange(item: ItineraryItem) {
  if (item.start_time && item.end_time) return `${item.start_time} – ${item.end_time}`
  return item.start_time || item.end_time || 'Any time'
}

function typeColor(type: ItineraryItem['type']) {
  switch (type) {
    case 'meal':
      return 'bg-emerald-500'
    case 'transport':
      return 'bg-amber-500'
    case 'accommodation':
      return 'bg-sky-500'
    case 'activity':
    default:
      return 'bg-indigo-600'
  }
}

export default function TripMapPage() {
  const params = useParams<{ id: string }>()
  const tripId = params?.id
  const { showToast } = useToast()
  const [trip, setTrip] = useState<Trip | null>(null)
  const [items, setItems] = useState<ItineraryItem[]>([])
  const [activeDay, setActiveDay] = useState<number | null>(null)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isGeocoding, setIsGeocoding] = useState(false)
  const geocodedTripRef = useRef<string | null>(null)
  const geocodingTripRef = useRef<string | null>(null)

  useEffect(() => {
    if (!tripId) return

    let cancelled = false

    const loadTrip = async () => {
      setLoading(true)
      setError(null)

      try {
        const data = await getTripData(tripId)
        if (cancelled) return

        if (!data) {
          throw new Error('Unable to load trip data.')
        }

        const loadedItems = (data.items ?? []).slice().sort((a, b) => a.day_number - b.day_number || a.order_index - b.order_index)
        setTrip(data.trip)
        setItems(loadedItems)
        setActiveDay(loadedItems[0]?.day_number ?? null)
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Something went wrong.')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void loadTrip()

    return () => {
      cancelled = true
    }
  }, [tripId])

  useEffect(() => {
    if (!tripId || items.length === 0) return
    if (geocodedTripRef.current === tripId || geocodingTripRef.current === tripId) return

    const geocodeMissingCoordinates = async () => {
      setIsGeocoding(true)
      geocodingTripRef.current = tripId
      const locationCache = new Map<string, { lat: number; lng: number }>()
      const nextItems = [...items]
      let updated = false

      for (let index = 0; index < nextItems.length; index += 1) {
        const item = nextItems[index]
        if (typeof item.lat === 'number' && typeof item.lng === 'number') continue
        if (!item.location_name) continue

        const cached = locationCache.get(item.location_name)
        if (cached) {
          nextItems[index] = { ...item, lat: cached.lat, lng: cached.lng }
          updated = true
          continue
        }

        const response = await fetch(`/api/geocode?q=${encodeURIComponent(item.location_name)}`)
        const result = await response.json()

        const lat = Number.parseFloat(result?.lat)
        const lng = Number.parseFloat(result?.lon)

        if (Number.isFinite(lat) && Number.isFinite(lng)) {
          locationCache.set(item.location_name, { lat, lng })
          nextItems[index] = { ...item, lat, lng }
          updated = true
        } else {
          showToast({
            message: `Could not find ${item.location_name}`,
            type: 'warning',
          })
        }
      }

      if (updated && trip) {
        await saveTripData(trip, nextItems)
      }

      setItems(nextItems.slice().sort((a, b) => a.day_number - b.day_number || a.order_index - b.order_index))
      geocodedTripRef.current = tripId
      geocodingTripRef.current = null
      setIsGeocoding(false)
    }

    void geocodeMissingCoordinates()
  }, [items, showToast, trip, tripId])

  const dayOptions = useMemo(() => {
    const uniqueDays = [...new Set(items.map((item) => item.day_number))].sort((a, b) => a - b)
    return uniqueDays
  }, [items])

  const filteredItems = activeDay == null ? items : items.filter((item) => item.day_number === activeDay)

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-600">
        Loading map...
      </div>
    )
  }

  if (error || !trip) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6 text-center">
        <div>
          <p className="text-xl font-semibold text-slate-900">Unable to load map</p>
          <p className="mt-2 text-slate-600">{error ?? 'Trip not found.'}</p>
          <Link href={`/trip/${tripId}`} className="mt-6 inline-flex rounded-full bg-indigo-600 px-5 py-3 text-sm font-semibold text-white">
            Back to trip
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="relative min-h-screen bg-slate-50 lg:grid lg:grid-cols-[7fr_3fr]">
      <section className="relative min-h-screen bg-slate-200">
        <TripMap items={items} activeDay={activeDay} hoveredId={hoveredId} />

        {isGeocoding ? (
          <div className="absolute inset-0 z-[25] flex items-center justify-center bg-slate-950/20 px-4 backdrop-blur-[1px]">
            <div className="rounded-3xl border border-white/40 bg-white/95 px-5 py-4 text-center shadow-2xl">
              <div className="mx-auto h-5 w-5 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />
              <p className="mt-3 text-sm font-semibold text-slate-900">Finding locations...</p>
            </div>
          </div>
        ) : null}
      </section>

      <aside className="fixed inset-x-0 bottom-0 z-30 flex max-h-[45vh] flex-col rounded-t-3xl border-t border-slate-200 bg-white shadow-2xl lg:static lg:max-h-none lg:min-h-screen lg:rounded-none lg:border-l lg:border-t-0 lg:shadow-none">
        <div className="border-b border-slate-200 px-5 py-5">
          <Link href={`/trip/${trip.id}`} className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
            ← Back
          </Link>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">{trip.title}</h1>
          <p className="mt-1 text-sm text-slate-600">{trip.destination}</p>
        </div>

        <div className="border-b border-slate-200 px-5 py-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveDay(null)}
              className={`rounded-full px-3 py-2 text-sm font-medium transition ${activeDay === null ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
            >
              All days
            </button>
            {dayOptions.map((day) => (
              <button
                key={day}
                type="button"
                onClick={() => setActiveDay(day)}
                className={`rounded-full px-3 py-2 text-sm font-medium transition ${activeDay === day ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
              >
                Day {day}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 pb-8 sm:p-5 lg:pb-5">
          <div className="space-y-3">
            {filteredItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                className="flex w-full items-start gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-left shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50"
              >
                <span className={`mt-1 h-3 w-3 rounded-full ${typeColor(item.type)}`} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-slate-900">{formatTimeRange(item)}</p>
                    {item.estimated_cost != null ? <span className="text-xs font-semibold text-emerald-600">${item.estimated_cost}</span> : null}
                  </div>
                  <p className="mt-1 truncate text-sm text-slate-800">{item.title}</p>
                  <p className="mt-1 truncate text-xs text-slate-500">{item.location_name || 'Location pending'}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </aside>
    </div>
  )
}