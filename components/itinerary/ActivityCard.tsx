'use client'

import { useEffect, useMemo, useState } from 'react'
import type { ItineraryItem } from '@/types'

type ActivityCardProps = {
  item: ItineraryItem
  trip: { destination: string; start_date: string | null; end_date: string | null; travelers: number; currency: string }
  onEdit: (item: ItineraryItem) => void
  onDelete: (id: string) => void
}

const typeMeta: Record<ItineraryItem['type'], { border: string; icon: string }> = {
  activity: { border: 'border-l-indigo-600', icon: '🎯' },
  meal: { border: 'border-l-emerald-500', icon: '🍽️' },
  transport: { border: 'border-l-amber-500', icon: '🚗' },
  accommodation: { border: 'border-l-sky-500', icon: '🏨' },
}

function normalizeItem(item: ItineraryItem): ItineraryItem {
  return {
    ...item,
    description: item.description ?? '',
    location_name: item.location_name ?? '',
    start_time: item.start_time ?? '',
    end_time: item.end_time ?? '',
    notes: item.notes ?? '',
  }
}

export default function ActivityCard({ item, trip, onEdit, onDelete }: ActivityCardProps) {
  const [isEditing, setIsEditing] = useState(item.title.trim() === '')
  const [draft, setDraft] = useState<ItineraryItem>(() => normalizeItem(item))

  useEffect(() => {
    setDraft(normalizeItem(item))
    if (item.title.trim()) {
      setIsEditing(false)
    }
  }, [item])

  const meta = typeMeta[item.type] ?? typeMeta.activity
  const canSave = draft.title.trim().length > 0

  const timeLabel = useMemo(() => {
    if (!item.start_time && !item.end_time) return null
    if (item.start_time && item.end_time) return `${item.start_time} – ${item.end_time}`
    return item.start_time || item.end_time
  }, [item.end_time, item.start_time])

  const save = () => {
    if (!canSave) return

    onEdit({
      ...draft,
      title: draft.title.trim(),
      description: draft.description?.trim() || null,
      location_name: draft.location_name?.trim() || null,
      start_time: draft.start_time?.trim() || null,
      end_time: draft.end_time?.trim() || null,
      notes: draft.notes?.trim() || null,
    })
    setIsEditing(false)
  }

  const cancel = () => {
    if (!item.title.trim()) {
      onDelete(item.id)
      return
    }

    setDraft(normalizeItem(item))
    setIsEditing(false)
  }

  if (isEditing) {
    return (
      <div className={`rounded-3xl border border-slate-200 border-l-4 bg-white p-4 shadow-sm ${meta.border}`}>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 sm:col-span-2">
            <span className="text-xs font-medium uppercase tracking-wide text-slate-500">Title</span>
            <input
              value={draft.title}
              onChange={(event) => setDraft({ ...draft, title: event.target.value })}
              className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
              placeholder="Activity title"
            />
          </label>

          <label className="space-y-1">
            <span className="text-xs font-medium uppercase tracking-wide text-slate-500">Type</span>
            <select
              value={draft.type}
              onChange={(event) => setDraft({ ...draft, type: event.target.value as ItineraryItem['type'] })}
              className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
            >
              <option value="activity">Activity</option>
              <option value="meal">Meal</option>
              <option value="transport">Transport</option>
              <option value="accommodation">Accommodation</option>
            </select>
          </label>

          <label className="space-y-1">
            <span className="text-xs font-medium uppercase tracking-wide text-slate-500">Cost</span>
            <input
              type="number"
              value={draft.estimated_cost ?? ''}
              onChange={(event) =>
                setDraft({ ...draft, estimated_cost: event.target.value === '' ? null : Number(event.target.value) })
              }
              className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
              placeholder="0"
            />
          </label>

          <label className="space-y-1 sm:col-span-2">
            <span className="text-xs font-medium uppercase tracking-wide text-slate-500">Description</span>
            <textarea
              value={draft.description ?? ''}
              onChange={(event) => setDraft({ ...draft, description: event.target.value })}
              rows={3}
              className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
              placeholder="What happens here?"
            />
          </label>

          <label className="space-y-1 sm:col-span-2">
            <span className="text-xs font-medium uppercase tracking-wide text-slate-500">Location</span>
            <input
              value={draft.location_name ?? ''}
              onChange={(event) => setDraft({ ...draft, location_name: event.target.value })}
              className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
              placeholder="Where is it?"
            />
          </label>

          <label className="space-y-1">
            <span className="text-xs font-medium uppercase tracking-wide text-slate-500">Start time</span>
            <input
              value={draft.start_time ?? ''}
              onChange={(event) => setDraft({ ...draft, start_time: event.target.value })}
              className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
              placeholder="09:00"
            />
          </label>

          <label className="space-y-1">
            <span className="text-xs font-medium uppercase tracking-wide text-slate-500">End time</span>
            <input
              value={draft.end_time ?? ''}
              onChange={(event) => setDraft({ ...draft, end_time: event.target.value })}
              className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
              placeholder="11:00"
            />
          </label>

          <label className="space-y-1 sm:col-span-2">
            <span className="text-xs font-medium uppercase tracking-wide text-slate-500">Notes</span>
            <textarea
              value={draft.notes ?? ''}
              onChange={(event) => setDraft({ ...draft, notes: event.target.value })}
              rows={2}
              className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
              placeholder="Optional notes"
            />
          </label>
        </div>

        <div className="mt-4 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={cancel}
            className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={save}
            disabled={!canSave}
            className="rounded-full bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-300"
          >
            Save
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className={`group relative rounded-3xl border border-slate-200 border-l-4 bg-white p-4 shadow-sm transition hover:shadow-md ${meta.border}`}>
      <div className="absolute right-3 top-3 flex gap-2 opacity-0 transition group-hover:opacity-100">
        <button
          type="button"
          onClick={() => setIsEditing(true)}
          className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-700 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-50"
        >
          Edit
        </button>
        <button
          type="button"
          onClick={() => onDelete(item.id)}
          className="rounded-full bg-white px-3 py-1 text-xs font-medium text-rose-600 shadow-sm ring-1 ring-rose-200 transition hover:bg-rose-50"
        >
          Delete
        </button>
      </div>

      <div className="flex items-start gap-3 pr-20">
        <div className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-xl">
          {meta.icon}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold text-slate-900">{item.title}</h3>
            {timeLabel ? (
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                {timeLabel}
              </span>
            ) : null}
            {item.estimated_cost != null ? (
              <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                ${item.estimated_cost}
              </span>
            ) : null}
          </div>

          {item.description ? (
            <p
              className="mt-2 text-sm leading-6 text-slate-600"
              style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
            >
              {item.description}
            </p>
          ) : null}

          {item.location_name ? (
            <div className="mt-3 inline-flex max-w-full items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
              <span>📍</span>
              <span className="truncate">{item.location_name}</span>
            </div>
          ) : null}

          {item.notes ? <p className="mt-3 text-xs italic text-slate-500">{item.notes}</p> : null}
        </div>
                {item.type === 'meal' && <RestaurantPanel item={item} destination={trip.destination} />}
                {item.type === 'accommodation' && <HotelPanel item={item} trip={trip} />}
                <BookingButtons item={item} trip={trip} />
      </div>
    </div>
  )
}

function buildGoogleFlightsUrl(origin: string, destination: string, depart: string, returnDate: string) {
  const base = 'https://www.google.com/travel/flights'
  return `${base}?q=flights+to+${encodeURIComponent(destination)}+from+${encodeURIComponent(origin)}&hl=en`
}

function HotelPanel({ item, trip }: { item: ItineraryItem; trip: { destination: string; start_date: string | null; end_date: string | null; travelers: number } }) {
  const [open, setOpen] = useState(false)
  const [hotels, setHotels] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [fetched, setFetched] = useState(false)

  const load = async () => {
    if (fetched) { setOpen(o => !o); return }
    setOpen(true)
    setLoading(true)
    try {
      const { getCityIataCode } = await import('@/lib/iataCode')
      const cityCode = getCityIataCode(trip.destination)
      const params = new URLSearchParams({
        cityCode,
        adults: String(trip.travelers || 1),
        ...(trip.start_date ? { checkin: trip.start_date } : {}),
        ...(trip.end_date ? { checkout: trip.end_date } : {}),
      })
      const data = await fetch(`/api/hotels?${params}`).then(r => r.json())
      setHotels(data.results || [])
      setFetched(true)
    } catch {}
    setLoading(false)
  }

  return (
    <div className="mt-2">
      <button
        type="button"
        onClick={load}
        className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 px-3 py-1.5 text-xs font-semibold text-sky-700 transition hover:bg-sky-50"
      >
        🏨 {open && !loading ? 'Hide hotels' : 'Search hotels'} {loading ? '...' : ''}
      </button>

      {open && !loading && hotels.length > 0 && (
        <div className="mt-2 space-y-2 rounded-2xl border border-stone-100 bg-stone-50 p-3">
          {hotels.map(h => (
            <a
              key={h.id}
              href={h.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start justify-between gap-2 rounded-xl bg-white px-3 py-2.5 text-xs shadow-sm hover:shadow-md transition"
            >
              <div>
                <p className="font-semibold text-stone-800">{h.name}</p>
                <p className="mt-0.5 text-stone-500">{h.address}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                {h.rating && <span className="text-amber-500">{'⭐'.repeat(Math.min(Math.round(h.rating || 0), 5))}</span>}
                {h.price && <span className="font-semibold text-sky-700">{h.currency} {h.price}/night</span>}
              </div>
            </a>
          ))}
        </div>
      )}

      {open && !loading && hotels.length === 0 && fetched && (
        <p className="mt-2 text-xs text-stone-400 pl-1">No hotels found. <a href={`https://www.booking.com/searchresults.html?ss=${encodeURIComponent(trip.destination)}`} target="_blank" rel="noopener noreferrer" className="text-sky-600 underline">Search Booking.com →</a></p>
      )}
    </div>
  )
}

function buildBookingUrl(destination: string, checkin: string | null, checkout: string | null, guests: number) {
  const params = new URLSearchParams({
    ss: destination,
    ...(checkin ? { checkin } : {}),
    ...(checkout ? { checkout } : {}),
    group_adults: String(guests),
    no_rooms: '1',
    selected_currency: 'USD',
  })
  return `https://www.booking.com/searchresults.html?${params.toString()}`
}

function buildViatorUrl(activityTitle: string, destination: string) {
  return `https://www.viator.com/searchResults/all?text=${encodeURIComponent(activityTitle + ' ' + destination)}`
}

function buildGoogleMapsUrl(locationName: string) {
  return `https://www.google.com/maps/search/${encodeURIComponent(locationName)}`
}

function BookingButtons({ item, trip }: { item: ItineraryItem; trip: { destination: string; start_date: string | null; end_date: string | null; travelers: number; currency: string } }) {
  const buttons: { label: string; emoji: string; url: string; color: string }[] = []

  if (item.type === 'accommodation') {
    buttons.push({
      label: 'Search hotels',
      emoji: '🏨',
      url: buildBookingUrl(trip.destination, trip.start_date, trip.end_date, trip.travelers),
      color: 'border-blue-200 text-blue-700 hover:bg-blue-50',
    })
  }

  if (item.type === 'transport') {
    buttons.push({
      label: 'Search flights',
      emoji: '✈️',
      url: buildGoogleFlightsUrl('', trip.destination, trip.start_date ?? '', trip.end_date ?? ''),
      color: 'border-indigo-200 text-indigo-700 hover:bg-indigo-50',
    })
  }

  if (item.type === 'meal') {
    const mapsUrl = buildGoogleMapsUrl((item.location_name || item.title) + ', ' + trip.destination)
    buttons.push({
      label: 'Find on Maps',
      emoji: '🗺️',
      url: mapsUrl,
      color: 'border-emerald-200 text-emerald-700 hover:bg-emerald-50',
    })
  }

  if (item.type === 'activity') {
    buttons.push({
      label: 'Book on Viator',
      emoji: '🎟️',
      url: buildViatorUrl(item.title, trip.destination),
      color: 'border-amber-200 text-amber-700 hover:bg-amber-50',
    })
    if (item.location_name) {
      buttons.push({
        label: 'View on Maps',
        emoji: '📍',
        url: buildGoogleMapsUrl(item.location_name + ', ' + trip.destination),
        color: 'border-stone-200 text-stone-600 hover:bg-stone-50',
      })
    }
  }

  if (buttons.length === 0) return null

  return (
    <div className="mt-3 flex flex-wrap gap-2 border-t border-stone-100 pt-3">
      {buttons.map((btn) => (
        <a
          key={btn.label}
          href={btn.url}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${btn.color}`}
          onClick={(e) => e.stopPropagation()}
        >
          <span>{btn.emoji}</span>
          <span>{btn.label} ↗</span>
        </a>
      ))}
    </div>
  )
}

type Restaurant = {
  id: string
  name: string
  cuisine: string
  address: string
  rating?: string | null
  price?: string | null
  mapsUrl: string
}

function RestaurantPanel({ item, destination }: { item: ItineraryItem; destination: string }) {
  const [open, setOpen] = useState(false)
  const [restaurants, setRestaurants] = useState<Restaurant[]>([])
  const [loading, setLoading] = useState(false)
  const [fetched, setFetched] = useState(false)

  const load = async () => {
    if (fetched) { setOpen(o => !o); return }

    setOpen(true)
    setLoading(true)

    try {
      // First get lat/lng from location_name
      let lat: string | null = item.lat ? String(item.lat) : null
      let lng: string | null = item.lng ? String(item.lng) : null

      if (!lat || !lng) {
        const geo = await fetch(`/api/geocode?q=${encodeURIComponent((item.location_name || '') + ' ' + destination)}`).then(r => r.json())
        lat = geo?.lat ? String(geo.lat) : null
        lng = geo?.lon ? String(geo.lon) : null
      }

      if (!lat || !lng) { setLoading(false); return }

      const data = await fetch(`/api/restaurants?lat=${lat}&lng=${lng}&q=restaurant`).then(r => r.json())
      setRestaurants(data.results || [])
      setFetched(true)
    } catch {}

    setLoading(false)
  }

  return (
    <div className="mt-2">
      <button
        type="button"
        onClick={load}
        className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50"
      >
        🍽️ {open && !loading ? 'Hide' : 'Find restaurants nearby'} {loading ? '...' : ''}
      </button>

      {open && !loading && restaurants.length > 0 && (
        <div className="mt-2 space-y-2 rounded-2xl border border-stone-100 bg-stone-50 p-3">
          {restaurants.map(r => (
            <a
              key={r.id}
              href={r.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start justify-between gap-2 rounded-xl bg-white px-3 py-2.5 text-xs shadow-sm hover:shadow-md transition"
            >
              <div>
                <p className="font-semibold text-stone-800">{r.name}</p>
                <p className="mt-0.5 text-stone-500">{r.cuisine}{r.address ? ` · ${r.address}` : ''}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                {r.rating && <span className="font-semibold text-amber-600">⭐ {r.rating}</span>}
                {r.price && <span className="text-stone-400">{r.price}</span>}
              </div>
            </a>
          ))}
        </div>
      )}

      {open && !loading && restaurants.length === 0 && fetched && (
        <p className="mt-2 text-xs text-stone-400 pl-1">No restaurants found nearby.</p>
      )}
    </div>
  )
}
