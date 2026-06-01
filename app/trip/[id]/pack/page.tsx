"use client"

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { getTripData } from '@/lib/sync'
import { useToast } from '@/components/ui/Toast'
import type { ItineraryItem, Trip } from '@/types'

function Skeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="animate-pulse rounded-2xl bg-white p-4">
          <div className="h-4 w-1/3 bg-stone-200" />
          <div className="mt-3 space-y-2">
            {Array.from({ length: 5 }).map((__, j) => (
              <div key={j} className="h-3 w-full bg-stone-200" />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

export default function PackPage() {
  const params = useParams()
  const id = params?.id as string
  const router = useRouter()
  const { showToast } = useToast()

  const [trip, setTrip] = useState<Trip | null>(null)
  const [items, setItems] = useState<ItineraryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [categories, setCategories] = useState<{ name: string; items: string[] }[]>([])
  const [checked, setChecked] = useState<Set<string>>(new Set())
  const [adding, setAdding] = useState<Record<string,string>>({})

  useEffect(() => {
    let mounted = true
    if (!id) return
    void (async () => {
      setLoading(true)
      const data = await getTripData(id)
      if (!mounted) return
      if (!data) {
        setTrip(null)
        setItems([])
        setLoading(false)
        return
      }
      setTrip(data.trip)
      setItems(data.items)

      // load checked state
      try {
        const raw = localStorage.getItem(`local_pack_${id}`)
        if (raw) setChecked(new Set(JSON.parse(raw)))
      } catch {}

      // call packing API
      try {
        const res = await fetch('/api/packing', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ trip: data.trip }) })
        const json = await res.json()
        if (json.packing && Array.isArray(json.packing.categories)) {
          setCategories(json.packing.categories)
        }
      } catch (e) {
        console.error(e)
      }

      setLoading(false)
    })()
    return () => { mounted = false }
  }, [id])

  const totalItems = categories.reduce((s, c) => s + c.items.length, 0)
  const packedCount = Array.from(checked).length

  const toggle = (label: string) => {
    const next = new Set(checked)
    if (next.has(label)) next.delete(label)
    else next.add(label)
    setChecked(next)
    try { localStorage.setItem(`local_pack_${id}`, JSON.stringify(Array.from(next))) } catch {}
  }

  const addItem = (categoryName: string) => {
    const text = adding[categoryName]?.trim()
    if (!text) return
    setCategories(prev => prev.map(c => c.name === categoryName ? { ...c, items: [...c.items, text] } : c))
    setAdding(prev => ({ ...prev, [categoryName]: '' }))
  }

  if (loading) return <div className="p-6"><Skeleton /></div>
  if (!trip) return <div className="p-6">Trip not found.</div>

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 lg:px-8">
        <Link href={`/trip/${id}`} className="text-sm text-stone-500">← Back</Link>
        <div className="mt-4 flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Packing list</h1>
          <div className="text-sm text-stone-500">{trip.destination} · {trip.start_date ?? 'TBD'}</div>
        </div>

        <div className="mt-4 rounded-2xl bg-white p-4 shadow-sm">
          <div className="mb-3 text-sm">Progress: {packedCount} of {totalItems} items packed</div>
          <div className="w-full bg-stone-100 h-2 rounded-full overflow-hidden"><div style={{ width: `${totalItems? (packedCount/totalItems*100):0}%` }} className="h-2 bg-indigo-600" /></div>
        </div>

        <div className="mt-6 space-y-4">
          {categories.map((cat) => (
            <section key={cat.name} className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="text-xs font-semibold uppercase text-stone-400">{cat.name}</div>
              <div className="mt-3 space-y-2">
                {cat.items.map((it) => (
                  <label key={it} className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <input type="checkbox" checked={checked.has(it)} onChange={() => toggle(it)} />
                      <span className={checked.has(it) ? 'line-through text-stone-400' : ''}>{it}</span>
                    </div>
                  </label>
                ))}
              </div>
              <div className="mt-3 flex items-center gap-2">
                <input placeholder="Add item" value={adding[cat.name] || ''} onChange={(e)=>setAdding(prev=>({...prev,[cat.name]:e.target.value}))} onKeyDown={(e)=>{ if(e.key==='Enter'){ e.preventDefault(); addItem(cat.name) } }} className="flex-1 rounded-2xl border border-stone-200 px-3 py-2 text-sm" />
                <button onClick={()=>addItem(cat.name)} className="rounded-full bg-indigo-600 px-3 py-2 text-sm font-semibold text-white">Add</button>
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
