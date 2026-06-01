'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useToast } from '@/components/ui/Toast'
import { exportTripPDF } from '@/lib/exportPdf'
import DayColumn from './DayColumn'
import type { ItineraryItem, Trip, WeatherDay } from '@/types'

const typeGradient: Record<string, string> = {
  solo: 'from-indigo-600 to-violet-600',
  couple: 'from-rose-500 to-pink-500',
  family: 'from-amber-500 to-orange-500',
  group: 'from-emerald-500 to-teal-500',
}

const typeEmoji: Record<string, string> = {
  solo: '🧳',
  couple: '💑',
  family: '👨‍👩‍👧‍👦',
  group: '👯',
}

function formatCurrency(amount: number | null | undefined, currency?: string) {
  if (amount == null || Number.isNaN(amount)) return '—'
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency: currency || 'USD', maximumFractionDigits: 0 }).format(amount)
  } catch {
    return `${currency ?? ''} ${Math.round(amount)}`
  }
}

type ItineraryViewProps = {
  trip: Trip
  items: ItineraryItem[]
}

function formatDates(startDate: string | null, endDate: string | null) {
  if (!startDate) return 'Dates TBD'
  const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' }
  const start = new Date(startDate).toLocaleDateString('en-US', options)
  const end = endDate ? new Date(endDate).toLocaleDateString('en-US', options) : null
  return end ? `${start} – ${end}` : start
}

function WeatherBar({ tripId, trip, dayNumber }: { tripId: string; trip: Trip; dayNumber: number }) {
  const [weather, setWeather] = useState<WeatherDay | null>(null)
  const geocodeRef = useRef<{ destination: string; lat: string; lon: string } | null>(null)

  useEffect(() => {
    let cancelled = false

    async function loadWeather() {
      if (!trip.start_date || !trip.destination) {
        setWeather(null)
        return
      }

      const base = new Date(trip.start_date)
      base.setDate(base.getDate() + dayNumber - 1)
      const dateStr = base.toISOString().slice(0, 10)

      if (!geocodeRef.current || geocodeRef.current.destination !== trip.destination) {
        geocodeRef.current = null
        const geoResponse = await fetch(`/api/geocode?q=${encodeURIComponent(trip.destination)}`)
        const geo = await geoResponse.json()

        if (!geo?.lat || !geo?.lon) {
          setWeather(null)
          return
        }

        geocodeRef.current = {
          destination: trip.destination,
          lat: String(geo.lat),
          lon: String(geo.lon),
        }
      }

      const geo = geocodeRef.current
      if (!geo) return

      const weatherResponse = await fetch(`/api/weather?lat=${geo.lat}&lng=${geo.lon}&start=${dateStr}&end=${dateStr}`)
      const data = await weatherResponse.json()

      if (!data?.daily || cancelled) return

      const daily = data.daily
      setWeather({
        date: dateStr,
        temp_max: Math.round(daily.temperature_2m_max?.[0] ?? 0),
        temp_min: Math.round(daily.temperature_2m_min?.[0] ?? 0),
        precipitation_probability: Math.round(daily.precipitation_probability_max?.[0] ?? 0),
      })
    }

    void loadWeather().catch(() => {})

    return () => {
      cancelled = true
    }
  }, [dayNumber, trip.destination, trip.id, trip.start_date])

  if (!weather) return null

  const icon = weather.precipitation_probability > 60 ? '🌧️' : weather.precipitation_probability > 30 ? '⛅' : '☀️'

  return (
    <div className="mb-4 flex items-center gap-3 rounded-2xl border border-stone-100 bg-stone-50 px-4 py-2.5 text-sm text-stone-600">
      <span className="text-lg">{icon}</span>
      <span className="font-medium text-stone-800">
        {weather.temp_max}° / {weather.temp_min}°C
      </span>
      <span className="text-stone-400">·</span>
      <span>{weather.precipitation_probability}% rain</span>
    </div>
  )
}

export default function ItineraryView({ trip, items }: ItineraryViewProps) {
  const { showToast } = useToast()
  const groupedDays = useMemo(() => {
    const map = new Map<number, ItineraryItem[]>()
    for (const item of items) {
      const existing = map.get(item.day_number) ?? []
      existing.push(item)
      map.set(item.day_number, existing)
    }
    return [...map.entries()]
      .sort(([a], [b]) => a - b)
      .map(([dayNumber, dayItems]) => ({
        dayNumber,
        items: dayItems.sort((a, b) => a.order_index - b.order_index),
      }))
  }, [items])

  const [activeDay, setActiveDay] = useState(groupedDays[0]?.dayNumber ?? 1)

  useEffect(() => {
    if (!groupedDays.some((day) => day.dayNumber === activeDay)) {
      setActiveDay(groupedDays[0]?.dayNumber ?? 1)
    }
  }, [activeDay, groupedDays])

  const activeItems = groupedDays.find((day) => day.dayNumber === activeDay)?.items ?? []
  const totalCost = items.reduce((sum, item) => sum + (item.estimated_cost ?? 0), 0)

  const gradient = typeGradient[trip.trip_type ?? ''] ?? 'from-stone-900 to-stone-700'
  const emoji = typeEmoji[trip.trip_type ?? ''] ?? '🧭'

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      {/* Sticky nav */}
      <div className="sticky top-0 z-40 border-b border-stone-200/50 bg-white/80 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <Link href="/dashboard" className="text-xs font-semibold uppercase tracking-widest text-stone-500 hover:text-stone-900 transition">
              ← Dashboard
            </Link>

            <div className="hidden sm:block text-xs font-semibold uppercase tracking-wider text-stone-700">
              {trip.title}
            </div>

            <div className="flex items-center gap-2">
              <Link
                href={`/trip/${trip.id}/share`}
                className="rounded-full border border-stone-200 bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-stone-600 hover:border-stone-400 hover:text-stone-900 transition"
              >
                🔗 Share
              </Link>
              <Link
                href={`/trip/${trip.id}/chat`}
                className="rounded-full border border-blue-300 bg-blue-50 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-blue-700 hover:bg-blue-100 transition"
              >
                ✏️ Edit with AI
              </Link>
              <Link
                href={`/trip/${trip.id}/map`}
                className="rounded-full border border-stone-200 bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-stone-600 hover:border-stone-400 hover:text-stone-900 transition"
              >
                🗺️ Map
              </Link>
              <Link
                href={`/trip/${trip.id}/pack`}
                className="rounded-full border border-stone-200 bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-stone-600 hover:border-stone-400 hover:text-stone-900 transition"
              >
                🎒 Pack
              </Link>
              <Link
                href={`/trip/${trip.id}/budget`}
                className="rounded-full border border-stone-200 bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-stone-600 hover:border-stone-400 hover:text-stone-900 transition"
              >
                💰 Budget
              </Link>
              <button
                type="button"
                onClick={() => exportTripPDF(trip, items)}
                className="rounded-full border border-stone-200 bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-stone-600 hover:border-stone-400 hover:text-stone-900 transition"
              >
                📤 Export PDF
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        {/* Header banner */}
        <div className="overflow-hidden rounded-3xl border border-stone-200/50 bg-white shadow-sm">
          {/* Gradient stripe */}
          <div className={`px-6 py-6 text-white bg-gradient-to-r ${gradient}`}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/60">
                  {emoji} {trip.trip_type ? trip.trip_type.charAt(0).toUpperCase() + trip.trip_type.slice(1) : 'Trip'}
                </p>
                <h2 className="mt-1 font-serif text-3xl font-light tracking-tight text-white">
                  {trip.destination ?? 'Your Trip'}
                </h2>
                <p className="mt-1 text-sm font-light text-white/70">
                  {formatDates(trip.start_date ?? null, trip.end_date ?? null)}
                  {trip.travelers && trip.travelers > 1 ? ` · ${trip.travelers} travelers` : ''}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 mt-1">
                {(trip.interests ?? []).slice(0, 3).map((it, i) => (
                  <div key={i} className="rounded-full bg-white/15 px-3 py-1 text-[9px] font-bold uppercase tracking-widest text-white">
                    {it}
                  </div>
                ))}
                {(trip.interests ?? []).length > 3 ? (
                  <div className="rounded-full bg-white/15 px-3 py-1 text-[9px] font-bold uppercase tracking-widest text-white">
                    +{(trip.interests ?? []).length - 3}
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          {/* Summary stats */}
          <div className="grid grid-cols-2 gap-0 divide-x divide-stone-100 sm:grid-cols-4">
            <div className="px-6 py-4 border-b border-stone-100 sm:border-b-0">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-stone-400">Total Days</p>
              <p className="mt-1.5 text-2xl font-serif font-light text-stone-900">{trip.days ?? groupedDays.length}</p>
            </div>
            <div className="px-6 py-4 border-b border-stone-100 sm:border-b-0">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-stone-400">Activities</p>
              <p className="mt-1.5 text-2xl font-serif font-light text-stone-900">{items.filter((it) => it.type === 'activity').length}</p>
            </div>
            <div className="px-6 py-4">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-stone-400">Estimated Cost</p>
              <p className="mt-1.5 text-2xl font-serif font-light text-stone-900">{formatCurrency(totalCost, trip.currency)}</p>
            </div>
            <div className="px-6 py-4">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-stone-400">Remaining</p>
              <p className={`mt-1.5 text-2xl font-serif font-light ${trip.budget != null && trip.budget - totalCost < 0 ? 'text-red-600' : 'text-[#597E52]'}`}>
                {trip.budget != null ? formatCurrency((trip.budget ?? 0) - totalCost, trip.currency) : '—'}
              </p>
            </div>
          </div>
        </div>

        {/* Day tabs and content */}
        {groupedDays.length > 0 ? (
          <>
            <div className="mt-8 flex gap-2 overflow-x-auto pb-1">
              {groupedDays.map((day) => (
                <button
                  key={day.dayNumber}
                  type="button"
                  onClick={() => setActiveDay(day.dayNumber)}
                  className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-widest transition active:scale-95 ${
                    activeDay === day.dayNumber
                      ? 'bg-stone-900 text-white shadow-sm'
                      : 'border border-stone-200 bg-white text-stone-600 hover:border-stone-400 hover:text-stone-900'
                  }`}
                >
                  Day {day.dayNumber}
                </button>
              ))}
            </div>

            <div className="mt-6">
              <WeatherBar tripId={trip.id} trip={trip} dayNumber={activeDay} />
              <DayColumn dayNumber={activeDay} items={activeItems} tripId={trip.id} trip={trip} />
            </div>
          </>
        ) : null}
      </div>
    </div>
  )
}
