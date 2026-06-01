"use client"

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { getTripData } from '@/lib/sync'
import { exportTripPDF } from '@/lib/exportPdf'
import { useToast } from '@/components/ui/Toast'
import type { ItineraryItem, Trip } from '@/types'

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

function formatDates(startDate: string | null, endDate: string | null) {
  if (!startDate) return 'Dates TBD'
  const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' }
  const start = new Date(startDate).toLocaleDateString('en-US', options)
  const end = endDate ? new Date(endDate).toLocaleDateString('en-US', options) : null
  return end ? `${start} – ${end}` : start
}

export default function SharePage() {
  const params = useParams()
  const id = params?.id as string
  const { showToast } = useToast()

  const [trip, setTrip] = useState<Trip | null>(null)
  const [items, setItems] = useState<ItineraryItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    if (!id) return
    void (async () => {
      setLoading(true)
      const data = await getTripData(id)
      if (!mounted) return
      if (data) {
        setTrip(data.trip)
        setItems(data.items)
      }
      setLoading(false)
    })()
    return () => { mounted = false }
  }, [id])

  const grouped = useMemo(() => {
    const map = new Map<number, ItineraryItem[]>()
    for (const it of items) {
      const arr = map.get(it.day_number) ?? []
      arr.push(it)
      map.set(it.day_number, arr)
    }
    return [...map.entries()].sort(([a], [b]) => a - b).map(([day, arr]) => ({ day, items: arr }))
  }, [items])

  const totalCost = items.reduce((s, it) => s + (it.estimated_cost ?? 0), 0)

  if (loading) return <div className="p-6">Loading…</div>
  if (!trip) return <div className="p-6">Trip not found. Note: shared links only work on the same device because trip data is stored in this browser's localStorage.</div>

  const gradient = typeGradient[trip.trip_type ?? ''] ?? 'from-stone-900 to-stone-700'
  const emoji = typeEmoji[trip.trip_type ?? ''] ?? '🧭'

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      showToast('Copied!')
    } catch {
      showToast('Copy failed')
    }
  }

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <header className={`pb-8 pt-12 px-4 text-white bg-gradient-to-r ${gradient}`}>
        <div className="mx-auto max-w-7xl">
          <h1 className="font-serif text-4xl font-light">{trip.destination}</h1>
          <p className="mt-2 text-sm">{emoji} {trip.trip_type ? trip.trip_type.charAt(0).toUpperCase() + trip.trip_type.slice(1) : 'Trip'} · {formatDates(trip.start_date, trip.end_date)}{trip.travelers ? ` · ${trip.travelers} travelers` : ''}{trip.travel_style ? ` · ${trip.travel_style}` : ''}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {(trip.interests ?? []).map((it, i) => (
              <div key={i} className="rounded-full bg-white/15 px-3 py-1 text-[9px] font-bold uppercase tracking-widest text-white">{it}</div>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div className="rounded-2xl bg-white p-4 shadow-sm"> 
            <p className="text-[10px] uppercase text-stone-400">Days</p>
            <p className="mt-1 text-2xl font-serif">{trip.days ?? grouped.length}</p>
          </div>
          <div className="rounded-2xl bg-white p-4 shadow-sm"> 
            <p className="text-[10px] uppercase text-stone-400">Activities</p>
            <p className="mt-1 text-2xl font-serif">{items.filter(i=>i.type==='activity').length}</p>
          </div>
          <div className="rounded-2xl bg-white p-4 shadow-sm"> 
            <p className="text-[10px] uppercase text-stone-400">Estimated Cost</p>
            <p className="mt-1 text-2xl font-serif">${totalCost}</p>
          </div>
          <div className="rounded-2xl bg-white p-4 shadow-sm"> 
            <p className="text-[10px] uppercase text-stone-400">Remaining</p>
            <p className="mt-1 text-2xl font-serif">{trip.budget != null ? `$${Math.round((trip.budget ?? 0) - totalCost)}` : '—'}</p>
          </div>
        </section>

        <section className="mt-8 space-y-4">
          {grouped.map((day) => (
            <div key={day.day} className="rounded-2xl border border-stone-100 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Day {day.day}</h3>
                <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-medium">Day {day.day}</span>
              </div>
              <div className="mt-3 space-y-3">
                {day.items.sort((a,b)=> (a.order_index||0)-(b.order_index||0)).map((it) => (
                  <div key={it.id} className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="text-lg">{it.start_time ? it.start_time : '—'}</div>
                      <div className="text-xl">{it.type === 'activity' ? '🎯' : it.type === 'meal' ? '🍽️' : it.type === 'transport' ? '🚗' : '🏨'}</div>
                      <div>
                        <div className="font-semibold">{it.title}</div>
                        {it.location_name ? <div className="text-xs text-stone-500">{it.location_name}</div> : null}
                      </div>
                    </div>
                    <div className="text-sm text-stone-700">{it.estimated_cost != null ? `$${it.estimated_cost}` : '—'}</div>
                  </div>
                ))}
              </div>
              <div className="mt-3 text-sm text-stone-600">Day total: ${day.items.reduce((s,i)=>s+(i.estimated_cost||0),0)}</div>
            </div>
          ))}
        </section>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-50 block bg-white/80 backdrop-blur-md p-3 sm:hidden">
        <div className="mx-auto max-w-7xl flex items-center justify-between gap-2">
          <button onClick={handleCopy} className="rounded-full border border-stone-200 bg-white px-3 py-2 text-sm font-semibold">Copy link</button>
          <button onClick={() => exportTripPDF(trip, items)} className="rounded-full border border-stone-200 bg-white px-3 py-2 text-sm font-semibold">Export PDF</button>
          <Link href="/trip/new" className="rounded-full bg-indigo-600 px-3 py-2 text-sm font-semibold text-white">Plan my own trip →</Link>
        </div>
      </div>

      <div className="hidden sm:fixed sm:top-6 sm:right-6 sm:z-50 sm:flex sm:items-center sm:gap-2">
        <button onClick={handleCopy} className="rounded-full border border-stone-200 bg-white px-3 py-2 text-sm font-semibold">Copy link</button>
        <button onClick={() => exportTripPDF(trip, items)} className="rounded-full border border-stone-200 bg-white px-3 py-2 text-sm font-semibold">Export PDF</button>
        <Link href="/trip/new" className="rounded-full bg-indigo-600 px-3 py-2 text-sm font-semibold text-white">Plan my own trip →</Link>
      </div>

      <footer className="mx-auto max-w-7xl px-4 py-6 text-center text-xs text-stone-400 sm:px-6 lg:px-8">This trip was planned with WanderAI · Trip data is stored in this browser</footer>
    </div>
  )
}
