'use client'

import { useEffect, useMemo, useRef, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { saveTripData } from '@/lib/sync'
import type { Trip } from '@/types'

const STEP_NAMES = [
  'Trip Type',
  'Destination & Dates',
  'Group & Budget',
  'Your Interests',
]

const STEP_ICONS = [
  // compass
  <svg key="s0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-4 h-4"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>,
  // map pin
  <svg key="s1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-4 h-4"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>,
  // users
  <svg key="s2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-4 h-4"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  // heart
  <svg key="s3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-4 h-4"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>,
]

const tripTypeCards = [
  {
    key: 'solo',
    label: 'Solo',
    desc: 'Just me, my way',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="w-7 h-7">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
        <circle cx="12" cy="7" r="4"/>
      </svg>
    ),
    gradient: 'from-blue-500 to-indigo-600',
    bg: 'bg-blue-50',
    border: 'border-blue-400',
    ring: 'ring-blue-400/20',
  },
  {
    key: 'couple',
    label: 'Couple',
    desc: 'A trip for two',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="w-7 h-7">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
      </svg>
    ),
    gradient: 'from-rose-500 to-pink-600',
    bg: 'bg-rose-50',
    border: 'border-rose-400',
    ring: 'ring-rose-400/20',
  },
  {
    key: 'family',
    label: 'Family',
    desc: 'Kids and all',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="w-7 h-7">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
        <circle cx="9" cy="7" r="4"/>
        <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
        <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
      </svg>
    ),
    gradient: 'from-amber-500 to-orange-500',
    bg: 'bg-amber-50',
    border: 'border-amber-400',
    ring: 'ring-amber-400/20',
  },
  {
    key: 'group',
    label: 'Group',
    desc: 'Friends or crew',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="w-7 h-7">
        <circle cx="12" cy="8" r="3"/>
        <path d="M6.5 20c0-3 2.5-5 5.5-5s5.5 2 5.5 5"/>
        <circle cx="4" cy="9" r="2.5"/>
        <path d="M1.5 20c0-2.5 1.5-4 3.5-4"/>
        <circle cx="20" cy="9" r="2.5"/>
        <path d="M22.5 20c0-2.5-1.5-4-3.5-4"/>
      </svg>
    ),
    gradient: 'from-emerald-500 to-teal-600',
    bg: 'bg-emerald-50',
    border: 'border-emerald-400',
    ring: 'ring-emerald-400/20',
  },
]

const interestOptions = [
  {
    key: 'history',
    label: 'History & Culture',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className="w-4 h-4 shrink-0">
        <rect x="2" y="7" width="20" height="14" rx="2"/>
        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
      </svg>
    ),
  },
  {
    key: 'food',
    label: 'Food & Dining',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className="w-4 h-4 shrink-0">
        <path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/>
        <line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/>
      </svg>
    ),
  },
  {
    key: 'beach',
    label: 'Beach & Relax',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className="w-4 h-4 shrink-0">
        <path d="M17 18a5 5 0 0 0-10 0"/><line x1="12" y1="9" x2="12" y2="2"/>
        <path d="m4.22 10.22 1.42 1.42"/><path d="M1 15h2"/><path d="m19.78 10.22-1.42 1.42"/>
        <path d="M21 15h2"/><path d="M12 9a3 3 0 0 0 3-3"/>
      </svg>
    ),
  },
  {
    key: 'adventure',
    label: 'Adventure',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className="w-4 h-4 shrink-0">
        <path d="m3 17 2-2 4 4 4-4 4 4 2-2"/><path d="M3 7 12 2l9 5"/>
        <path d="M12 2v20"/>
      </svg>
    ),
  },
  {
    key: 'shopping',
    label: 'Shopping',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className="w-4 h-4 shrink-0">
        <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/>
        <path d="M16 10a4 4 0 0 1-8 0"/>
      </svg>
    ),
  },
  {
    key: 'nightlife',
    label: 'Nightlife',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className="w-4 h-4 shrink-0">
        <path d="M8 2v4"/><path d="M16 2v4"/>
        <rect x="3" y="4" width="18" height="18" rx="2"/>
        <path d="M3 10h18"/>
        <path d="m9 16 2 2 4-4"/>
      </svg>
    ),
  },
  {
    key: 'spiritual',
    label: 'Spiritual',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className="w-4 h-4 shrink-0">
        <circle cx="12" cy="12" r="10"/>
        <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/>
        <path d="M2 12h20"/>
      </svg>
    ),
  },
  {
    key: 'nature',
    label: 'Nature & Scenic',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className="w-4 h-4 shrink-0">
        <path d="M17 8C8 10 5.9 16.17 3.82 21.34L5.71 22l1-2.3A4.49 4.49 0 0 0 8 20c4 0 4-2 8-2s4 2 8 2v-2c-2 0-2-.34-2-1.54C22 9.37 17 8 17 8z"/>
      </svg>
    ),
  },
  {
    key: 'photo',
    label: 'Photography',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className="w-4 h-4 shrink-0">
        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
        <circle cx="12" cy="13" r="4"/>
      </svg>
    ),
  },
  {
    key: 'art',
    label: 'Art & Museums',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className="w-4 h-4 shrink-0">
        <circle cx="12" cy="12" r="10"/>
        <path d="M8 14s1.5 2 4 2 4-2 4-2"/>
        <line x1="9" y1="9" x2="9.01" y2="9"/>
        <line x1="15" y1="9" x2="15.01" y2="9"/>
      </svg>
    ),
  },
  {
    key: 'music',
    label: 'Music & Shows',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className="w-4 h-4 shrink-0">
        <path d="M9 18V5l12-2v13"/>
        <circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>
      </svg>
    ),
  },
  {
    key: 'wellness',
    label: 'Wellness & Spa',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className="w-4 h-4 shrink-0">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
      </svg>
    ),
  },
]

const currencyOptions = [
  { value: 'INR', label: 'INR — Indian Rupee',        symbol: '₹' },
  { value: 'USD', label: 'USD — US Dollar',            symbol: '$' },
  { value: 'EUR', label: 'EUR — Euro',                 symbol: '€' },
  { value: 'GBP', label: 'GBP — British Pound',        symbol: '£' },
  { value: 'JPY', label: 'JPY — Japanese Yen',         symbol: '¥' },
  { value: 'AUD', label: 'AUD — Australian Dollar',    symbol: 'A$' },
  { value: 'SGD', label: 'SGD — Singapore Dollar',     symbol: 'S$' },
  { value: 'AED', label: 'AED — UAE Dirham',           symbol: 'د.إ' },
]

const travelStyleCards = [
  {
    key: 'budget',
    label: 'Budget',
    desc: 'Smart savings',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className="w-5 h-5">
        <path d="M20 12V22H4V12"/><path d="M22 7H2v5h20V7z"/>
        <path d="M12 22V7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/>
        <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>
      </svg>
    ),
  },
  {
    key: 'balanced',
    label: 'Balanced',
    desc: 'Best of both',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className="w-5 h-5">
        <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
      </svg>
    ),
  },
  {
    key: 'luxury',
    label: 'Luxury',
    desc: 'Premium everything',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className="w-5 h-5">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
      </svg>
    ),
  },
]

function formatDateInput(date: Date) {
  return date.toISOString().slice(0, 10)
}

function NewTripWizardContent() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [step, setStep] = useState(0)
  const [transitionKey, setTransitionKey] = useState(0)
  const [animating, setAnimating] = useState(false)

  const [tripType, setTripType] = useState<'solo' | 'couple' | 'family' | 'group' | null>(null)
  const today = useMemo(() => new Date(), [])
  const [destination, setDestination] = useState('')
  const [startDate, setStartDate] = useState<string | null>(null)
  const [endDate, setEndDate] = useState<string | null>(null)
  const [travelers, setTravelers] = useState<number>(1)
  const [budget, setBudget] = useState<number | ''>('')
  const [currency, setCurrency] = useState('USD')
  const [travelStyle, setTravelStyle] = useState<'budget' | 'balanced' | 'luxury'>('balanced')
  const [interests, setInterests] = useState<string[]>([])
  const [extraNotes, setExtraNotes] = useState('')

  useEffect(() => {
    const destParam = searchParams.get('destination')
    const tourParam = searchParams.get('tour')
    const budgetParam = searchParams.get('budget')
    const interestsParam = searchParams.get('interests')

    if (destParam) {
      setDestination(destParam)
      setTripType('solo')
      setStep(1)
    }
    if (budgetParam) {
      const parsed = Number(budgetParam)
      if (!isNaN(parsed)) setBudget(parsed)
    }
    if (interestsParam) {
      setInterests(interestsParam.split(','))
    }
    if (tourParam) {
      setExtraNotes(`Interested in customising the "${tourParam}" preplanned itinerary.`)
    }
  }, [searchParams])

  useEffect(() => {
    if (tripType === 'solo') setTravelers(1)
  }, [tripType])

  const days = useMemo(() => {
    if (!startDate || !endDate) return 0
    try {
      const s = new Date(startDate)
      const e = new Date(endDate)
      const diff = Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) + 1
      return diff > 0 ? diff : 0
    } catch {
      return 0
    }
  }, [startDate, endDate])

  const selectedCurrency = useMemo(() => {
    return currencyOptions.find((c) => c.value === currency) || { symbol: '$' }
  }, [currency])

  const stepValid = useMemo(() => {
    if (step === 0) return tripType !== null
    if (step === 1) return destination.trim() !== '' && !!startDate && !!endDate && days > 0
    if (step === 2) return travelers >= 1 && travelers <= 20
    return true
  }, [step, tripType, destination, startDate, endDate, days, travelers])

  function advance() {
    if (!stepValid || animating) return
    setAnimating(true)
    setTimeout(() => {
      if (step < 3) {
        setStep((s) => s + 1)
        setTransitionKey((k) => k + 1)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      } else {
        void createTripAndNavigate()
      }
      setAnimating(false)
    }, 150)
  }

  function back() {
    if (step === 0) return router.push('/')
    setAnimating(true)
    setTimeout(() => {
      setStep((s) => s - 1)
      setTransitionKey((k) => k + 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      setAnimating(false)
    }, 150)
  }

  function toggleInterest(key: string) {
    setInterests((prev) => prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key])
  }

  function generateUUID() {
    if (typeof crypto !== 'undefined' && (crypto as any).randomUUID) return (crypto as any).randomUUID()
    return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
  }

  async function createTripAndNavigate() {
    const id = generateUUID()
    const trip: Trip = {
      id,
      user_id: '',
      title: `${tripType ? tripType.charAt(0).toUpperCase() + tripType.slice(1) : 'Trip'} trip to ${destination}`,
      destination,
      trip_type: tripType ?? 'solo',
      start_date: startDate!,
      end_date: endDate!,
      days,
      travelers,
      budget: typeof budget === 'number' ? budget : null,
      currency,
      travel_style: travelStyle,
      interests: interests.map((k) => {
        const opt = interestOptions.find((o) => o.key === k)
        return opt ? opt.label : k
      }),
      extra_notes: extraNotes,
      status: 'planning',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    try {
      await saveTripData(trip, [])
      localStorage.setItem(`local_trip_chat_${id}`, JSON.stringify([]))
    } catch {
      // ignore
    }

    router.push(`/trip/${id}/chat`)
  }

  const minDate = formatDateInput(today)
  const selectedCard = tripTypeCards.find((c) => c.key === tripType)

  return (
    <main className="min-h-screen flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-lg">

        {/* Branding */}
        <div className="text-center mb-8">
          <a href="/" className="inline-block font-serif text-2xl font-light text-stone-800 hover:opacity-70 transition mb-1">
            wander.ai
          </a>
          <p className="text-xs text-stone-500 tracking-widest uppercase font-medium">Trip Preference Wizard</p>
        </div>

        {/* Step tracker */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {STEP_NAMES.map((name, i) => {
            const done = i < step
            const active = i === step
            return (
              <div key={i} className="flex items-center gap-2">
                <div className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold border-2 transition-all duration-300 ${
                  done
                    ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-500/25'
                    : active
                    ? 'bg-white border-blue-600 text-blue-600 shadow-lg shadow-blue-500/15'
                    : 'bg-white/50 border-stone-300 text-stone-400'
                }`}>
                  {done ? (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-3.5 h-3.5">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                  ) : (
                    <span className="text-current">{i + 1}</span>
                  )}
                </div>
                {i < 3 && (
                  <div className={`w-8 h-0.5 rounded-full transition-all duration-500 ${i < step ? 'bg-blue-600' : 'bg-stone-200'}`} />
                )}
              </div>
            )
          })}
        </div>

        {/* Main glassmorphic card */}
        <div className="rounded-3xl border border-white/70 bg-white/80 backdrop-blur-xl shadow-2xl shadow-indigo-900/10 overflow-hidden">

          {/* Top accent bar — gradient based on current step */}
          <div className={`h-1.5 w-full bg-gradient-to-r transition-all duration-500 ${
            step === 0 ? 'from-blue-500 to-indigo-600' :
            step === 1 ? 'from-indigo-500 to-violet-600' :
            step === 2 ? 'from-violet-500 to-purple-600' :
            'from-rose-500 to-pink-600'
          }`} style={{ width: `${((step + 1) / 4) * 100}%` }} />

          <div className="px-8 pt-8 pb-4">
            {/* Step label */}
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-stone-400 mb-6">
              <span className={`p-1.5 rounded-lg text-white bg-gradient-to-br ${
                step === 0 ? 'from-blue-500 to-indigo-600' :
                step === 1 ? 'from-indigo-500 to-violet-600' :
                step === 2 ? 'from-violet-500 to-purple-600' :
                'from-rose-500 to-pink-600'
              }`}>
                {STEP_ICONS[step]}
              </span>
              Step {step + 1} of 4 — {STEP_NAMES[step]}
            </div>

            {/* Content */}
            <div
              key={transitionKey}
              className="min-h-[360px] flex flex-col justify-start"
              style={{ animation: 'fadeSlideUp 0.3s ease-out forwards' }}
            >

              {/* STEP 0 — Trip Type */}
              {step === 0 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="font-serif text-2xl font-semibold text-stone-900">What kind of trip is this?</h2>
                    <p className="mt-1 text-sm text-stone-500 font-light">Choose a travel style to get started.</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {tripTypeCards.map((card) => {
                      const selected = tripType === card.key
                      return (
                        <button
                          key={card.key}
                          type="button"
                          onClick={() => setTripType(card.key as any)}
                          className={`relative flex flex-col items-start gap-3 rounded-2xl border-2 p-5 text-left transition-all duration-200 active:scale-[0.98] ${
                            selected
                              ? `${card.border} ${card.bg} ring-4 ${card.ring} shadow-md`
                              : 'border-stone-200 bg-white/60 hover:border-stone-300 hover:bg-white/90 hover:-translate-y-0.5 hover:shadow-sm'
                          }`}
                        >
                          {/* selected checkmark */}
                          {selected && (
                            <div className={`absolute top-3 right-3 h-5 w-5 rounded-full bg-gradient-to-br ${card.gradient} text-white flex items-center justify-center`}>
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-3 h-3">
                                <polyline points="20 6 9 17 4 12"/>
                              </svg>
                            </div>
                          )}
                          <div className={`p-2.5 rounded-xl bg-gradient-to-br ${card.gradient} text-white shadow-sm`}>
                            {card.icon}
                          </div>
                          <div>
                            <div className="text-sm font-bold text-stone-900">{card.label}</div>
                            <div className="text-xs text-stone-500 font-light mt-0.5">{card.desc}</div>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* STEP 1 — Where & When */}
              {step === 1 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="font-serif text-2xl font-semibold text-stone-900">Where and when?</h2>
                    <p className="mt-1 text-sm text-stone-500 font-light">Tell us your dream destination and travel window.</p>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider">Destination</label>
                    <div className="relative">
                      <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-400">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-4 h-4">
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
                        </svg>
                      </div>
                      <input
                        value={destination}
                        onChange={(e) => setDestination(e.target.value)}
                        placeholder="e.g. Tokyo, Amalfi Coast, Paris…"
                        className="w-full rounded-xl border-2 border-stone-200 bg-white/70 pl-11 pr-4 py-3.5 text-sm text-stone-900 placeholder-stone-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: 'Departure', val: startDate, set: setStartDate, min: minDate },
                      { label: 'Return', val: endDate, set: setEndDate, min: startDate ?? minDate },
                    ].map(({ label, val, set, min }) => (
                      <div key={label} className="space-y-2">
                        <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider">{label}</label>
                        <input
                          type="date"
                          min={min}
                          value={val ?? ''}
                          onChange={(e) => set(e.target.value || null)}
                          className="w-full rounded-xl border-2 border-stone-200 bg-white/70 px-4 py-3.5 text-sm text-stone-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                        />
                      </div>
                    ))}
                  </div>

                  {days > 0 && (
                    <div className="flex items-center gap-2 rounded-xl bg-indigo-50 border border-indigo-100 px-4 py-2.5">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-4 h-4 text-indigo-600 shrink-0">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
                      </svg>
                      <span className="text-xs font-bold text-indigo-700">{days}-day trip planned</span>
                    </div>
                  )}
                </div>
              )}

              {/* STEP 2 — Group & Budget */}
              {step === 2 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="font-serif text-2xl font-semibold text-stone-900">Group & budget</h2>
                    <p className="mt-1 text-sm text-stone-500 font-light">Help us tailor costs and accommodation sizes.</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider">Travelers</label>
                      <div className="flex items-center gap-2 rounded-xl border-2 border-stone-200 bg-white/70 px-3 py-2.5">
                        <button
                          type="button"
                          onClick={() => setTravelers((t) => Math.max(1, t - 1))}
                          disabled={tripType === 'solo' || travelers <= 1}
                          className="h-7 w-7 rounded-lg border border-stone-200 bg-white flex items-center justify-center text-stone-600 hover:bg-stone-50 disabled:opacity-30 transition"
                        >
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-3.5 h-3.5"><line x1="5" y1="12" x2="19" y2="12"/></svg>
                        </button>
                        <span className="flex-1 text-center text-sm font-bold text-stone-900">{travelers}</span>
                        <button
                          type="button"
                          onClick={() => setTravelers((t) => Math.min(20, t + 1))}
                          disabled={tripType === 'solo'}
                          className="h-7 w-7 rounded-lg border border-stone-200 bg-white flex items-center justify-center text-stone-600 hover:bg-stone-50 disabled:opacity-30 transition"
                        >
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-3.5 h-3.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                        </button>
                      </div>
                      {tripType === 'solo' && <p className="text-[10px] text-stone-400 font-medium uppercase tracking-wider">Locked for solo</p>}
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider">Total Budget</label>
                      <div className="relative">
                        <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 text-sm font-bold">
                          {selectedCurrency.symbol}
                        </div>
                        <input
                          type="number"
                          placeholder="e.g. 2500"
                          value={budget === '' ? '' : String(budget)}
                          onChange={(e) => setBudget(e.target.value === '' ? '' : Number(e.target.value))}
                          className="w-full rounded-xl border-2 border-stone-200 bg-white/70 pl-12 pr-4 py-3.5 text-sm text-stone-900 placeholder-stone-400 focus:border-violet-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-violet-500/10 transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider">Currency</label>
                    <div className="relative">
                      <select
                        value={currency}
                        onChange={(e) => setCurrency(e.target.value)}
                        className="w-full appearance-none rounded-xl border-2 border-stone-200 bg-white/70 px-4 py-3.5 text-sm text-stone-900 focus:border-violet-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-violet-500/10 transition-all"
                      >
                        {currencyOptions.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                      </select>
                      <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-stone-400">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4"><polyline points="6 9 12 15 18 9"/></svg>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider">Travel Style</label>
                    <div className="grid grid-cols-3 gap-2">
                      {travelStyleCards.map((s) => {
                        const active = travelStyle === s.key
                        return (
                          <button
                            key={s.key}
                            type="button"
                            onClick={() => setTravelStyle(s.key as any)}
                            className={`flex flex-col items-center gap-2 rounded-xl border-2 py-3 px-2 transition-all duration-200 active:scale-95 ${
                              active
                                ? 'border-violet-500 bg-violet-50 shadow-md shadow-violet-500/10'
                                : 'border-stone-200 bg-white/60 hover:border-stone-300 hover:bg-white/90'
                            }`}
                          >
                            <span className={active ? 'text-violet-600' : 'text-stone-400'}>{s.icon}</span>
                            <div>
                              <div className={`text-xs font-bold ${active ? 'text-violet-700' : 'text-stone-700'}`}>{s.label}</div>
                              <div className="text-[10px] text-stone-400">{s.desc}</div>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3 — Interests */}
              {step === 3 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="font-serif text-2xl font-semibold text-stone-900">What do you enjoy?</h2>
                    <p className="mt-1 text-sm text-stone-500 font-light">Pick interests to shape your AI itinerary. Select as many as you like.</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {interestOptions.map((opt) => {
                      const sel = interests.includes(opt.key)
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => toggleInterest(opt.key)}
                          className={`flex items-center gap-2.5 rounded-xl border-2 px-3 py-2.5 text-left text-xs font-semibold transition-all duration-200 active:scale-[0.97] ${
                            sel
                              ? 'border-rose-400 bg-rose-50 text-rose-700 shadow-sm shadow-rose-400/15'
                              : 'border-stone-200 bg-white/60 text-stone-600 hover:border-stone-300 hover:bg-white/90'
                          }`}
                        >
                          <span className={sel ? 'text-rose-500' : 'text-stone-400'}>{opt.icon}</span>
                          {opt.label}
                        </button>
                      )
                    })}
                  </div>

                  {interests.length > 0 && (
                    <div className="flex items-center gap-2 text-xs text-rose-600 font-semibold">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-3.5 h-3.5">
                        <polyline points="20 6 9 17 4 12"/>
                      </svg>
                      {interests.length} interest{interests.length > 1 ? 's' : ''} selected
                    </div>
                  )}

                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider">Anything else?</label>
                    <textarea
                      rows={2}
                      placeholder="Dietary needs, accessibility requirements, must-see spots…"
                      value={extraNotes}
                      onChange={(e) => setExtraNotes(e.target.value)}
                      className="w-full rounded-xl border-2 border-stone-200 bg-white/70 px-4 py-3 text-sm text-stone-900 placeholder-stone-400 focus:border-rose-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-rose-400/10 transition-all resize-none"
                    />
                  </div>
                </div>
              )}

            </div>
          </div>

          {/* Footer actions */}
          <div className="flex items-center justify-between px-8 py-5 border-t border-stone-100/80">
            <button
              type="button"
              onClick={back}
              className="flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-all"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} className="w-3.5 h-3.5">
                <polyline points="15 18 9 12 15 6"/>
              </svg>
              Back
            </button>

            <div className="flex items-center gap-3">
              {/* Dot indicators */}
              <div className="flex gap-1.5">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className={`rounded-full transition-all duration-300 ${
                    i === step ? 'w-5 h-2 bg-blue-600' : i < step ? 'w-2 h-2 bg-blue-300' : 'w-2 h-2 bg-stone-200'
                  }`} />
                ))}
              </div>

              <button
                type="button"
                onClick={advance}
                disabled={!stepValid || animating}
                className={`flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-bold tracking-widest uppercase text-white shadow-lg transition-all duration-200 active:scale-95 ${
                  stepValid
                    ? step === 0 ? 'bg-gradient-to-r from-blue-500 to-indigo-600 hover:shadow-blue-500/30 hover:scale-105' :
                      step === 1 ? 'bg-gradient-to-r from-indigo-500 to-violet-600 hover:shadow-indigo-500/30 hover:scale-105' :
                      step === 2 ? 'bg-gradient-to-r from-violet-500 to-purple-600 hover:shadow-violet-500/30 hover:scale-105' :
                      'bg-gradient-to-r from-rose-500 to-pink-600 hover:shadow-rose-500/30 hover:scale-105'
                    : 'bg-stone-200 text-stone-400 cursor-not-allowed shadow-none'
                }`}
              >
                {step < 3 ? 'Continue' : 'Create Trip'}
                {stepValid && (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} className="w-3.5 h-3.5">
                    <polyline points="9 18 15 12 9 6"/>
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Security note */}
        <p className="text-center text-[11px] text-stone-400 mt-6 font-light tracking-wide">
          No account needed to start planning. Your data is saved locally.
        </p>
      </div>
    </main>
  )
}

export default function NewTripWizard() {
  return (
    <Suspense fallback={
      <main className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
          <p className="text-xs text-stone-400 uppercase tracking-widest font-medium">Loading wizard…</p>
        </div>
      </main>
    }>
      <NewTripWizardContent />
    </Suspense>
  )
}