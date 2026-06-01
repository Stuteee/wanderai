 'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'

type LocalUser = {
  email: string
  fullName?: string
}

type LocalTrip = {
  id: string
  title?: string
  destination?: string
  start_date?: string | null
  end_date?: string | null
  days?: number
  travelers?: number
  budget?: number | null
  currency?: string
  trip_type?: string
  travel_style?: string
  interests?: string[]
  extra_notes?: string
  status?: 'planning' | 'ready' | 'completed' | string
}

function getCurrentLocalUser(): LocalUser | null {
  try {
    const raw = localStorage.getItem('local_user')
    if (!raw) return null
    return JSON.parse(raw) as LocalUser
  } catch {
    return null
  }
}

function getLocalTrips(): LocalTrip[] {
  try {
    const raw = localStorage.getItem('trips')
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as LocalTrip[]) : []
  } catch {
    return []
  }
}

function getUserLabel(user: LocalUser | null) {
  if (!user) return 'Traveler'
  if (user.fullName) return user.fullName
  if (user.email) return user.email.split('@')[0]
  return 'Traveler'
}

function getInitials(label: string) {
  return (
    label
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || 'U'
  )
}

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

const styleEmoji: Record<string, string> = {
  budget: '🎒',
  balanced: '⚖️',
  luxury: '💎',
}

export default function DashboardPage() {
  
  const [user, setUser] = useState<LocalUser | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [trips, setTrips] = useState<LocalTrip[]>([])

  useEffect(() => {
    const current = getCurrentLocalUser()
    if (!current) {
      window.location.assign('/auth/login')
      return
    }

    setUser(current)
    setTrips(getLocalTrips())
    setLoaded(true)
  }, [])

  const userLabel = useMemo(() => getUserLabel(user), [user])
  const initials = useMemo(() => getInitials(userLabel), [userLabel])

  const totalTrips = trips.length
  const destinations = useMemo(
    () => new Set(trips.map((t) => (t.destination || '').split(',')[0]?.trim()).filter(Boolean)).size,
    [trips]
  )
  const daysPlanned = useMemo(() => trips.reduce((s, t) => s + (t.days || 0), 0), [trips])
  const interestsExplored = useMemo(() => new Set(trips.flatMap((t) => t.interests || [])).size, [trips])

  const handleDelete = (id: string) => {
    const ok = confirm('Delete this trip?')
    if (!ok) return
    const remaining = trips.filter((t) => t.id !== id)
    setTrips(remaining)
    localStorage.setItem('trips', JSON.stringify(remaining))
    // remove local keys
    localStorage.removeItem(`local_trip_items_${id}`)
    localStorage.removeItem(`local_trip_chat_${id}`)
  }

  if (!loaded) {
    return <div className="p-8 text-sm text-slate-600">Loading dashboard...</div>
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div>
            <h2 className="text-lg font-semibold">Welcome back, {userLabel} 👋</h2>
            <p className="mt-1 text-sm text-slate-600">Where to next?</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex sm:gap-4">
              <Link href="/trip/new" className="inline-flex items-center justify-center rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700">
                New trip
              </Link>
            </div>

            <div className="flex items-center gap-3 rounded-full border border-slate-200 bg-white px-3 py-2 shadow-sm">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white">{initials}</div>
              <div className="hidden sm:block text-sm font-medium text-slate-700">{userLabel}</div>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <section className="grid gap-4 sm:grid-cols-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">Total trips</p>
            <p className="mt-2 text-3xl font-semibold text-slate-900">{totalTrips}</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">Destinations</p>
            <p className="mt-2 text-3xl font-semibold text-slate-900">{destinations}</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">Days planned</p>
            <p className="mt-2 text-3xl font-semibold text-slate-900">{daysPlanned}</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">Interests explored</p>
            <p className="mt-2 text-3xl font-semibold text-slate-900">{interestsExplored}</p>
          </div>
        </section>

        <section className="mt-8">
          {trips.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-6 rounded-3xl border border-dashed border-slate-300 bg-white px-8 py-16 text-center shadow-sm">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-indigo-50 text-4xl">✈️</div>
              <h3 className="text-2xl font-semibold">No trips yet</h3>
              <p className="text-sm text-slate-600">Start planning your first adventure</p>
              <Link href="/trip/new" className="mt-3 inline-flex items-center gap-2 rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm">Plan a trip →</Link>
            </div>
          ) : (
            <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {trips.map((trip) => {
                const stripGradient =
                  trip.trip_type === 'solo'
                    ? 'from-indigo-500 to-violet-500'
                    : trip.trip_type === 'couple'
                    ? 'from-rose-400 to-pink-500'
                    : trip.trip_type === 'family'
                    ? 'from-amber-400 to-orange-500'
                    : trip.trip_type === 'group'
                    ? 'from-emerald-400 to-teal-500'
                    : 'from-stone-400 to-stone-500'

                const start = trip.start_date ? new Date(trip.start_date) : null
                const end = trip.end_date ? new Date(trip.end_date) : null
                const dateLabel = start && end ? `${start.toLocaleDateString(undefined, { day: '2-digit', month: 'short' })} – ${end.toLocaleDateString(undefined, { day: '2-digit', month: 'short' })}` : 'Dates not set'
                const days = trip.days ?? (start && end ? Math.max(1, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1) : 0)
                const interests = Array.isArray(trip.interests) ? trip.interests : []

                const styleLabel = trip.travel_style ? trip.travel_style.charAt(0).toUpperCase() + trip.travel_style.slice(1) : ''
                const styleIcon = trip.travel_style ? (styleEmoji[trip.travel_style] ?? '') : ''

                return (
                  <Link
                    key={trip.id}
                    href={`/trip/${trip.id}/chat`}
                    className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white transition hover:shadow-lg"
                  >
                    <div className={`h-3 w-full bg-gradient-to-r ${stripGradient}`} />

                    <div className="px-5 py-5">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-serif text-xl font-light text-stone-900">{trip.destination ?? 'Untitled'}</h3>
                        </div>
                        <div className="ml-4">
                          <div className={`px-3 py-1 text-xs font-semibold rounded-full ${trip.status === 'planning' ? 'bg-yellow-100 text-yellow-800' : trip.status === 'ready' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'}`}>
                            {trip.status ? (trip.status.charAt(0).toUpperCase() + trip.status.slice(1)) : 'Planning'}
                          </div>
                        </div>
                      </div>

                      <div className="mt-2 text-sm text-stone-500">{typeEmoji[trip.trip_type ?? ''] ?? '🧭'} {trip.trip_type ? trip.trip_type.charAt(0).toUpperCase() + trip.trip_type.slice(1) : ''}</div>

                      <div className="mt-3 text-xs text-stone-500">📅 {dateLabel} · {days} days</div>

                      <div className="mt-3 flex items-center gap-3 text-sm text-stone-700">
                        <div>{trip.trip_type === 'solo' || trip.travelers === 1 ? '👤 Solo' : `👤 ${trip.travelers ?? 1} traveler(s)`}</div>
                        <div className="text-sm text-stone-500">·</div>
                        <div className="flex items-center gap-2 text-sm">
                          <div className="text-sm">{styleIcon}</div>
                          <div className="text-sm text-stone-700">{styleLabel}</div>
                        </div>
                      </div>

                      <div className="mt-4 text-xs font-semibold text-stone-700">💰 {trip.currency ?? ''} {trip.budget ? Intl.NumberFormat().format(trip.budget) : '—'}</div>

                      <div className="mt-4 flex items-center justify-between">
                        <div className="flex flex-wrap items-center gap-2">
                          {interests.slice(0, 3).map((it, i) => (
                            <div key={i} className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] text-stone-600">{it}</div>
                          ))}
                          {interests.length > 3 ? <div className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] text-stone-600">+{interests.length - 3} more</div> : null}
                        </div>

                        <div className="opacity-0 group-hover:opacity-100">
                          <button
                            onClick={(e) => { e.preventDefault(); e.stopPropagation(); if (confirm('Delete this trip?')) { handleDelete(trip.id) } }}
                            className="text-rose-600"
                            aria-label="Delete trip"
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </section>
      </main>

      {/* Floating mobile button */}
      <div className="fixed bottom-6 right-6 sm:hidden">
        <Link href="/trip/new" className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-indigo-600 text-2xl text-white shadow-lg">+</Link>
      </div>
    </div>
  )
}
