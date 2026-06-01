'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useToast } from '@/components/ui/Toast'
import { getTripData, saveTripData } from '@/lib/sync'
import type { ItineraryItem, Trip } from '@/types'

type LoadedTrip = Trip & { itinerary_items?: ItineraryItem[] }

type BudgetRow = {
  id: string
  day_number: number
  type: ItineraryItem['type']
  title: string
  location_name: string | null
  start_time: string | null
  end_time: string | null
  estimated_cost: number | null
}

const categoryColors: Record<ItineraryItem['type'], string> = {
  accommodation: '#0ea5e9',
  meal: '#10b981',
  activity: '#4f46e5',
  transport: '#f59e0b',
}

const categoryLabels: Record<ItineraryItem['type'], string> = {
  accommodation: 'Accommodation',
  meal: 'Food & Dining',
  activity: 'Activities',
  transport: 'Transport',
}

function formatCurrency(currency: string, amount: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD',
    maximumFractionDigits: 0,
  }).format(amount)
}

function typeIcon(type: ItineraryItem['type']) {
  switch (type) {
    case 'accommodation':
      return '🏨'
    case 'meal':
      return '🍽️'
    case 'transport':
      return '🚗'
    case 'activity':
    default:
      return '🎯'
  }
}

export default function BudgetPage() {
  const params = useParams<{ id: string }>()
  const tripId = params?.id
  const { showToast } = useToast()
  const [trip, setTrip] = useState<LoadedTrip | null>(null)
  const [items, setItems] = useState<BudgetRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [editingCostId, setEditingCostId] = useState<string | null>(null)
  const [draftCost, setDraftCost] = useState('')
  const [mealChoice, setMealChoice] = useState<'budget' | 'balanced' | 'luxury'>('balanced')
  const [accChoice, setAccChoice] = useState<'budget' | 'balanced' | 'luxury'>('balanced')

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
          throw new Error('Unable to load budget data.')
        }

        setTrip(data.trip)
        setItems(
          (data.items || [])
            .slice()
            .sort((a, b) => a.day_number - b.day_number || a.order_index - b.order_index) as BudgetRow[]
        )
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

  const totalBudget = trip?.budget ?? 0
  const estimatedSpend = items.reduce((sum, item) => sum + (item.estimated_cost ?? 0), 0)
  const remaining = totalBudget - estimatedSpend
  const days = useMemo(() => new Set(items.map((item) => item.day_number)).size, [items])

  const categoryData = useMemo(() => {
    const grouped = (['accommodation', 'meal', 'activity', 'transport'] as const).map((type) => {
      const value = items.filter((item) => item.type === type).reduce((sum, item) => sum + (item.estimated_cost ?? 0), 0)
      return { name: categoryLabels[type], value, type }
    })

    return grouped
  }, [items])

  const dailySpend = useMemo(() => {
    const maxDay = items.reduce((max, item) => Math.max(max, item.day_number), 0)
    return Array.from({ length: maxDay }, (_, index) => {
      const day = index + 1
      const spend = items.filter((item) => item.day_number === day).reduce((sum, item) => sum + (item.estimated_cost ?? 0), 0)
      return { day: `Day ${day}`, spend, dayNumber: day }
    })
  }, [items])

  const activeCurrency = trip?.currency || 'USD'

  const saveCost = async (itemId: string, value: string) => {
    const parsed = value.trim() === '' ? null : Number(value)
    if (parsed !== null && Number.isNaN(parsed)) return

    try {
      const updatedItems = items.map((item) =>
        item.id === itemId ? { ...item, estimated_cost: parsed } : item
      ) as ItineraryItem[]

      if (trip) {
        await saveTripData(trip, updatedItems)
        setItems(updatedItems as BudgetRow[])
        showToast({ message: 'Cost updated', type: 'success' })
      }
    } catch (error) {
      showToast({
        message: error instanceof Error ? error.message : 'Unable to save cost',
        type: 'error',
      })
    }
  }

  const applyPresets = async () => {
    if (!trip) return

    const mealDefaults: Record<string, number> = { budget: 15, balanced: 30, luxury: 60 }
    const accDefaults: Record<string, number> = { budget: 50, balanced: 120, luxury: 300 }

    const travelers = trip.travelers || 1

    const updated = items.map((item) => {
      if (item.type === 'meal') {
        return { ...item, estimated_cost: mealDefaults[mealChoice] }
      }
      if (item.type === 'accommodation') {
        // assume per-night cost multiplied by travelers
        return { ...item, estimated_cost: accDefaults[accChoice] * travelers }
      }
      return item
    }) as BudgetRow[]

    try {
      await saveTripData(trip, updated)
      setItems(updated)
      showToast({ message: 'Applied presets to meal and accommodation costs', type: 'success' })
    } catch (err) {
      showToast({ message: err instanceof Error ? err.message : 'Unable to apply presets', type: 'error' })
    }
  }

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-600">Loading budget...</div>
  }

  if (error || !trip) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6 text-center text-slate-600">
        {error ?? 'Trip not found.'}
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <Link href={`/trip/${trip.id}`} className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
              ← Back to itinerary
            </Link>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">Budget</h1>
            <p className="mt-1 text-sm text-slate-600">{trip.title}</p>
          </div>
        </div>

        <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total budget</p>
            <p className="mt-2 text-3xl font-semibold text-slate-900">{formatCurrency(activeCurrency, totalBudget)}</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Estimated spend</p>
            <p className="mt-2 text-3xl font-semibold text-slate-900">{formatCurrency(activeCurrency, estimatedSpend)}</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Remaining</p>
            <p className={`mt-2 text-3xl font-semibold ${remaining >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
              {formatCurrency(activeCurrency, remaining)}
            </p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Number of days</p>
            <p className="mt-2 text-3xl font-semibold text-slate-900">{days}</p>
          </div>
        </section>

        <section className="mt-6 grid gap-6 xl:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Adjust costs quickly</h2>
            <p className="mt-1 text-sm text-slate-500">Choose presets for Food & Dining and Accommodation to update item costs.</p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <div className="flex flex-col">
                <label className="text-xs text-slate-500">Food & Dining</label>
                <select value={mealChoice} onChange={(e) => setMealChoice(e.target.value as any)} className="mt-1 rounded-md border border-slate-200 px-3 py-2 text-sm">
                  <option value="budget">🎒 Budget</option>
                  <option value="balanced">⚖️ Balanced</option>
                  <option value="luxury">💎 Luxury</option>
                </select>
              </div>

              <div className="flex flex-col">
                <label className="text-xs text-slate-500">Accommodation</label>
                <select value={accChoice} onChange={(e) => setAccChoice(e.target.value as any)} className="mt-1 rounded-md border border-slate-200 px-3 py-2 text-sm">
                  <option value="budget">🎒 Budget</option>
                  <option value="balanced">⚖️ Balanced</option>
                  <option value="luxury">💎 Luxury</option>
                </select>
              </div>

              <div className="ml-auto">
                <button onClick={applyPresets} className="rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">Apply</button>
              </div>
            </div>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Spend by category</h2>
            <div className="mt-4 h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryData} dataKey="value" nameKey="name" innerRadius={70} outerRadius={110} paddingAngle={3}>
                    {categoryData.map((entry) => (
                      <Cell key={entry.name} fill={categoryColors[entry.type]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={((value: unknown) => formatCurrency(activeCurrency, Number(value) || 0)) as any} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {categoryData.map((entry) => {
                const percentage = estimatedSpend > 0 ? Math.round((entry.value / estimatedSpend) * 100) : 0
                return (
                  <div key={entry.name} className="flex items-start gap-3 rounded-2xl bg-slate-50 p-3">
                    <span className="mt-1 h-3 w-3 rounded-full" style={{ backgroundColor: categoryColors[entry.type] }} />
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{entry.name}</p>
                      <p className="text-sm text-slate-600">
                        {formatCurrency(activeCurrency, entry.value)} · {percentage}%
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Daily spend</h2>
            <div className="mt-4 h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailySpend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis tickFormatter={(value) => formatCurrency(activeCurrency, value as number)} />
                  <Tooltip formatter={((value: unknown) => formatCurrency(activeCurrency, Number(value) || 0)) as any} />
                  <Bar dataKey="spend" fill="#4f46e5" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Itinerary items</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="text-slate-500">
                <tr>
                  <th className="px-3 py-3 font-medium">Day</th>
                  <th className="px-3 py-3 font-medium">Type</th>
                  <th className="px-3 py-3 font-medium">Title</th>
                  <th className="px-3 py-3 font-medium">Time</th>
                  <th className="px-3 py-3 font-medium">Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item) => (
                  <tr key={item.id} className="align-top">
                    <td className="px-3 py-4 font-medium text-slate-900">Day {item.day_number}</td>
                    <td className="px-3 py-4 text-xl">{typeIcon(item.type)}</td>
                    <td className="px-3 py-4 text-slate-800">{item.title}</td>
                    <td className="px-3 py-4 text-slate-600">{item.start_time ? `${item.start_time} – ${item.end_time || ''}` : '—'}</td>
                    <td className="px-3 py-4">
                      {editingCostId === item.id ? (
                        <input
                          autoFocus
                          value={draftCost}
                          onChange={(event) => setDraftCost(event.target.value)}
                          onBlur={async () => {
                            setEditingCostId(null)
                            await saveCost(item.id, draftCost)
                          }}
                          className="w-28 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCostId(item.id)
                            setDraftCost(item.estimated_cost != null ? String(item.estimated_cost) : '')
                          }}
                          className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700 hover:bg-slate-200"
                        >
                          {item.estimated_cost != null ? formatCurrency(activeCurrency, item.estimated_cost) : 'Set cost'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <CurrencyConverter baseCurrency={trip?.currency || 'USD'} amount={estimatedSpend} />
      </div>
    </div>
  )
}

function CurrencyConverter({ baseCurrency, amount }: { baseCurrency: string; amount: number }) {
  const [rates, setRates] = useState<Record<string, number>>({})
  const [targetCurrency, setTargetCurrency] = useState('INR')
  const [customAmount, setCustomAmount] = useState(amount)
  const [loading, setLoading] = useState(true)

  const currencies = ['INR', 'USD', 'EUR', 'GBP', 'JPY', 'AUD', 'SGD', 'AED', 'THB', 'MYR', 'IDR']

  useEffect(() => {
    setLoading(true)
    fetch(`/api/currency?base=${baseCurrency}`)
      .then(r => r.json())
      .then(data => {
        setRates(data.rates || {})
        setLoading(false)
        setTargetCurrency(baseCurrency === 'INR' ? 'USD' : 'INR')
      })
      .catch(() => setLoading(false))
  }, [baseCurrency])

  useEffect(() => {
    setCustomAmount(amount)
  }, [amount])

  const converted = rates[targetCurrency] ? (customAmount * rates[targetCurrency]).toFixed(0) : null

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mt-6 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
        <p className="text-[10px] font-bold uppercase tracking-widest text-stone-400">Currency converter</p>
        <h3 className="mt-1 font-serif text-xl font-light text-stone-900">Convert your trip budget</h3>

        {loading ? (
          <div className="mt-4 h-10 animate-pulse rounded-xl bg-stone-100" />
        ) : (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2">
              <span className="text-xs font-semibold text-stone-500">{baseCurrency}</span>
              <input
                type="number"
                value={customAmount}
                onChange={e => setCustomAmount(Number(e.target.value))}
                className="w-28 bg-transparent text-sm font-semibold text-stone-800 outline-none"
              />
            </div>
            <span className="text-stone-400 font-light text-lg">=</span>
            <div className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2">
              <select
                value={targetCurrency}
                onChange={e => setTargetCurrency(e.target.value)}
                className="bg-transparent text-xs font-semibold text-indigo-700 outline-none"
              >
                {currencies.filter(c => c !== baseCurrency).map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <span className="text-sm font-semibold text-indigo-700">
                {converted ? Number(converted).toLocaleString() : '—'}
              </span>
            </div>
          </div>
        )}

        {!loading && rates[targetCurrency] && (
          <p className="mt-2 text-xs text-stone-400">
            1 {baseCurrency} = {rates[targetCurrency].toFixed(4)} {targetCurrency} · via Frankfurter.app
          </p>
        )}
      </div>
    </div>
  )
}
