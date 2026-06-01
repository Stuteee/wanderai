'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import ChatInterface from './ChatInterface'
import type { GeneratedItinerary } from '@/types'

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
}

type TripWorkspaceProps = {
  initialTripId: string | null
}

const dayPalette = [
  'from-indigo-600 to-violet-600',
  'from-cyan-500 to-blue-600',
  'from-rose-500 to-pink-500',
  'from-amber-500 to-orange-500',
]

function PreviewPanel({
  tripId,
  previewItinerary,
  animatePreview,
}: {
  tripId: string | null
  previewItinerary: GeneratedItinerary | null
  animatePreview: boolean
}) {
  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#597E52]">Live preview</p>
          <h2 className="mt-1 font-serif text-2xl font-light text-stone-900">Your itinerary</h2>
        </div>

        {tripId ? (
          <Link
            href={`/trip/${tripId}`}
            className="inline-flex items-center justify-center rounded-full bg-stone-900 px-4 py-2 text-xs font-semibold text-white tracking-wider uppercase hover:bg-stone-800 transition"
          >
            Full view →
          </Link>
        ) : null}
      </div>

      <div className="mt-6 flex-1 overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm flex flex-col">
        {previewItinerary ? (
          <div className="h-full overflow-y-auto p-5 sm:p-6 space-y-5">
            <div className="rounded-2xl bg-stone-900 p-5 text-white shadow-md">
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#9CE490]">AI Itinerary</p>
              <h3 className="mt-2 font-serif text-xl font-light">{previewItinerary.title}</h3>
              <p className="mt-1 text-xs font-light text-stone-300 uppercase tracking-widest">{previewItinerary.destination}</p>
            </div>

            <div className="space-y-4">
              {previewItinerary.days.map((day, dayIndex) => (
                <section
                  key={`${day.day}-${day.date_label}`}
                  className={`overflow-hidden rounded-2xl border border-stone-200 bg-stone-50/50 transition-all duration-500 ${animatePreview ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'}`}
                  style={{ transitionDelay: `${dayIndex * 120}ms` }}
                >
                  <div className={`bg-gradient-to-r ${dayPalette[dayIndex % dayPalette.length]} px-4 py-2.5 text-white`}>
                    <p className="text-[9px] font-bold uppercase tracking-[0.18em] opacity-80">Day {day.day}</p>
                    <h4 className="font-serif text-sm font-light mt-0.5">{day.date_label}</h4>
                  </div>

                  <div className="space-y-2.5 px-4 py-4">
                    {day.items.map((item, itemIndex) => (
                      <div
                        key={`${day.day}-${itemIndex}-${item.title}`}
                        className={`rounded-xl border border-stone-200/65 bg-white px-4 py-3 shadow-sm transition-all duration-500 ${animatePreview ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'}`}
                        style={{ transitionDelay: `${dayIndex * 120 + itemIndex * 80}ms` }}
                      >
                        <p className="text-xs font-bold text-stone-900 uppercase tracking-wider">{item.title}</p>
                        {item.description ? <p className="mt-1 text-xs leading-relaxed text-stone-600 font-light">{item.description}</p> : null}
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex h-full min-h-[24rem] items-center justify-center p-8 text-center">
            <div className="max-w-sm rounded-3xl border border-dashed border-stone-300 bg-stone-50/50 px-8 py-10">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 shadow-inner">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-8 h-8">
                  <path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3V6z"/>
                  <path d="M9 3v15"/>
                  <path d="M15 6v15"/>
                </svg>
              </div>
              <h3 className="mt-5 font-serif text-lg text-stone-900">Your plan will appear here...</h3>
              <p className="mt-2 text-xs font-light leading-relaxed text-stone-500">
                Ask for destinations, budgets, or interests and WanderAI will write your plans live.
              </p>
            </div>
          </div>
        )}
      </div>
    </>
  )
}

export default function TripWorkspace({ initialTripId }: TripWorkspaceProps) {
  const [tripId, setTripId] = useState<string | null>(initialTripId)
  const [tripContext, setTripContext] = useState<LocalTrip | null>(null)
  const [previewItinerary, setPreviewItinerary] = useState<GeneratedItinerary | null>(null)
  const [animatePreview, setAnimatePreview] = useState(false)
  const [showMobilePreview, setShowMobilePreview] = useState(false)

  useEffect(() => {
    setTripId(initialTripId)
  }, [initialTripId])

  useEffect(() => {
    if (!initialTripId) return
    try {
      const raw = localStorage.getItem('trips')
      if (!raw) return
      const trips = JSON.parse(raw) as any[]
      const found = trips.find((t) => t.id === initialTripId)
      if (found) setTripContext(found as LocalTrip)
    } catch {
      // ignore
    }
  }, [initialTripId])

  useEffect(() => {
    if (!previewItinerary) return

    setAnimatePreview(false)
    const frame = window.requestAnimationFrame(() => setAnimatePreview(true))
    return () => window.cancelAnimationFrame(frame)
  }, [previewItinerary])

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <div className="flex min-h-screen flex-col lg:grid lg:grid-cols-[3fr_2fr]">
        <section className="flex min-h-screen flex-col border-r border-stone-200/60 bg-white">
          <div className="border-b border-stone-200/60 px-6 py-4 sm:px-8">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <Link href="/dashboard" className="text-xs font-semibold uppercase tracking-widest text-stone-500 hover:text-stone-900 transition">
                  ← Back
                </Link>
                <div className="border-l border-stone-200 pl-4 py-1">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-stone-400">wander.ai workspace</p>
                  <h1 className="mt-0.5 font-serif text-xl font-light text-stone-900">Plan your trip</h1>
                </div>
              </div>

              <div className="hidden sm:flex sm:items-center sm:gap-6">
                <div className="text-xs text-right">
                  <div className="font-semibold text-stone-900 uppercase tracking-wider">{tripContext?.destination ?? '—'}</div>
                  <div className="text-[10px] text-stone-500 font-light mt-0.5 uppercase tracking-wide">
                    {tripContext?.start_date && tripContext?.end_date
                      ? `${new Date(tripContext.start_date).toLocaleDateString(undefined, { day: '2-digit', month: 'short' })} – ${new Date(
                          tripContext.end_date
                        ).toLocaleDateString(undefined, { day: '2-digit', month: 'short' })} (${tripContext.days ?? '0'} days)`
                      : 'Dates not set'}
                  </div>
                </div>

                <div className="text-xs font-semibold text-stone-600 bg-stone-50 border border-stone-200/50 rounded-lg px-2.5 py-1.5 uppercase tracking-wider flex items-center gap-1.5">
                  {tripContext?.trip_type === 'solo' || tripContext?.travelers === 1 ? (
                    <>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-3.5 h-3.5 text-stone-500">
                        <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                        <circle cx="12" cy="7" r="4"/>
                      </svg>
                      Solo
                    </>
                  ) : (
                    <>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-3.5 h-3.5 text-stone-500">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                        <circle cx="9" cy="7" r="4"/>
                        <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                        <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                      </svg>
                      {tripContext?.travelers ?? 0} travelers
                    </>
                  )}
                </div>

                <div className="text-xs font-semibold text-stone-600 bg-stone-50 border border-stone-200/50 rounded-lg px-2.5 py-1.5 uppercase tracking-wider flex items-center gap-1.5">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-3.5 h-3.5 text-stone-500">
                    <rect x="2" y="4" width="20" height="16" rx="2"/>
                    <line x1="12" y1="4" x2="12" y2="20"/>
                  </svg>
                  {tripContext?.budget ? `${tripContext.currency ?? ''} ${Intl.NumberFormat().format(tripContext.budget)}` : 'Budget N/A'}
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 min-h-0">
            <ChatInterface tripId={tripId} tripContext={tripContext} onItineraryUpdate={setPreviewItinerary} onTripCreated={setTripId} />
          </div>
        </section>

        <div className="border-t border-stone-200 bg-stone-50 px-4 py-4 lg:hidden">
          <button
            type="button"
            onClick={() => setShowMobilePreview((current) => !current)}
            className="flex w-full items-center justify-between rounded-xl bg-white px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-stone-850 shadow-sm border border-stone-200"
          >
            <span>Itinerary Preview</span>
            <span className="text-stone-500">{showMobilePreview ? 'Hide' : 'Show'}</span>
          </button>

          {showMobilePreview ? <div className="mt-4"> <PreviewPanel tripId={tripId} previewItinerary={previewItinerary} animatePreview={animatePreview} /> </div> : null}
        </div>

        <aside className="hidden min-h-screen flex-col bg-stone-50 px-6 py-6 lg:flex sm:px-8">
          <PreviewPanel tripId={tripId} previewItinerary={previewItinerary} animatePreview={animatePreview} />
        </aside>
      </div>
    </div>
  )
}