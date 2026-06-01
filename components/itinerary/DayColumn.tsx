'use client'

import { useEffect, useMemo, useState } from 'react'
import { DndContext, closestCenter, type DragEndEvent } from '@dnd-kit/core'
import { SortableContext, arrayMove, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { createClient } from '@/lib/supabase/client'
import ActivityCard from './ActivityCard'
import type { ItineraryItem } from '@/types'

type DayColumnProps = {
  dayNumber: number
  items: ItineraryItem[]
  tripId: string
  trip: { destination: string; start_date: string | null; end_date: string | null; travelers: number; currency: string }
}

function SortableCard({
  item,
  onEdit,
  onDelete,
  trip,
}: {
  item: ItineraryItem
  trip: { destination: string; start_date: string | null; end_date: string | null; travelers: number; currency: string }
  onEdit: (item: ItineraryItem) => void
  onDelete: (id: string) => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id })

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={isDragging ? 'opacity-70' : ''}
      {...attributes}
      {...listeners}
    >
      <ActivityCard item={item} trip={trip} onEdit={onEdit} onDelete={onDelete} />
    </div>
  )
}

function createBlankItem(dayNumber: number): ItineraryItem {
  return {
    id: `temp-${crypto.randomUUID()}`,
    trip_id: '',
    day_number: dayNumber,
    order_index: 0,
    type: 'activity',
    title: '',
    description: '',
    location_name: '',
    lat: null,
    lng: null,
    start_time: '',
    end_time: '',
    estimated_cost: null,
    notes: '',
    created_at: new Date().toISOString(),
  }
}

export default function DayColumn({ dayNumber, items, tripId, trip }: DayColumnProps) {
  const supabase = useMemo(() => createClient(), [])
  const [localItems, setLocalItems] = useState<ItineraryItem[]>(() => [...items].sort((a, b) => a.order_index - b.order_index))
  const [draftItem, setDraftItem] = useState<ItineraryItem | null>(null)

  useEffect(() => {
    setLocalItems([...items].sort((a, b) => a.order_index - b.order_index))
  }, [items])

  const totalCost = localItems.reduce((sum, item) => sum + (item.estimated_cost ?? 0), 0)

  const persistOrder = async (nextItems: ItineraryItem[]) => {
    setLocalItems(nextItems)
    const isSupabase = localStorage.getItem('auth_method') === 'supabase'

    if (isSupabase) {
      await fetch(`/api/trips/${tripId}/items`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          updates: nextItems.map((item, index) => ({ id: item.id, order_index: index })),
        }),
      })
    } else {
      const raw = localStorage.getItem(`local_trip_items_${tripId}`)
      const allItems = raw ? (JSON.parse(raw) as ItineraryItem[]) : []
      const otherDaysItems = allItems.filter((item) => item.day_number !== dayNumber)
      const updated = [...otherDaysItems, ...nextItems]
      localStorage.setItem(`local_trip_items_${tripId}`, JSON.stringify(updated))
    }
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const oldIndex = localItems.findIndex((item) => item.id === active.id)
    const newIndex = localItems.findIndex((item) => item.id === over.id)

    if (oldIndex < 0 || newIndex < 0) return

    const nextItems = arrayMove(localItems, oldIndex, newIndex).map((item, index) => ({
      ...item,
      order_index: index,
    }))

    void persistOrder(nextItems)
  }

  const handleEdit = async (updatedItem: ItineraryItem) => {
    const isSupabase = localStorage.getItem('auth_method') === 'supabase'

    if (updatedItem.id.startsWith('temp-')) {
      if (isSupabase) {
        const response = await fetch(`/api/trips/${tripId}/items`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            day_number: dayNumber,
            order_index: localItems.length,
            type: updatedItem.type,
            title: updatedItem.title,
            description: updatedItem.description,
            location_name: updatedItem.location_name,
            lat: updatedItem.lat,
            lng: updatedItem.lng,
            start_time: updatedItem.start_time,
            end_time: updatedItem.end_time,
            estimated_cost: updatedItem.estimated_cost,
            notes: updatedItem.notes,
          }),
        })

        if (!response.ok) return

        const createdItem = (await response.json()) as ItineraryItem
        setDraftItem(null)
        setLocalItems((current) => [...current, createdItem])
      } else {
        const createdItem = {
          ...updatedItem,
          id: updatedItem.id.replace('temp-', ''),
          trip_id: tripId,
          order_index: localItems.length,
        }
        const raw = localStorage.getItem(`local_trip_items_${tripId}`)
        const allItems = raw ? (JSON.parse(raw) as ItineraryItem[]) : []
        allItems.push(createdItem)
        localStorage.setItem(`local_trip_items_${tripId}`, JSON.stringify(allItems))

        setDraftItem(null)
        setLocalItems((current) => [...current, createdItem])
      }
      return
    }

    if (isSupabase) {
      const { error } = await supabase
        .from('itinerary_items')
        .update({
          type: updatedItem.type,
          title: updatedItem.title,
          description: updatedItem.description,
          location_name: updatedItem.location_name,
          lat: updatedItem.lat,
          lng: updatedItem.lng,
          start_time: updatedItem.start_time,
          end_time: updatedItem.end_time,
          estimated_cost: updatedItem.estimated_cost,
          notes: updatedItem.notes,
        })
        .eq('id', updatedItem.id)

      if (error) return
    } else {
      const raw = localStorage.getItem(`local_trip_items_${tripId}`)
      const allItems = raw ? (JSON.parse(raw) as ItineraryItem[]) : []
      const updated = allItems.map((item) => (item.id === updatedItem.id ? updatedItem : item))
      localStorage.setItem(`local_trip_items_${tripId}`, JSON.stringify(updated))
    }

    setLocalItems((current) => current.map((item) => (item.id === updatedItem.id ? { ...item, ...updatedItem } : item)))
  }

  const handleDelete = async (id: string) => {
    if (id.startsWith('temp-')) {
      setDraftItem(null)
      return
    }

    const isSupabase = localStorage.getItem('auth_method') === 'supabase'

    if (isSupabase) {
      await fetch(`/api/trips/${tripId}/items?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      })
    } else {
      const raw = localStorage.getItem(`local_trip_items_${tripId}`)
      const allItems = raw ? (JSON.parse(raw) as ItineraryItem[]) : []
      const filtered = allItems.filter((item) => item.id !== id)
      localStorage.setItem(`local_trip_items_${tripId}`, JSON.stringify(filtered))
    }

    setLocalItems((current) => current.filter((item) => item.id !== id))
  }

  const pillClass = ['bg-indigo-600', 'bg-emerald-500', 'bg-amber-500', 'bg-sky-500'][(dayNumber - 1) % 4]

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h3 className="text-xl font-semibold tracking-tight text-slate-900">Day {dayNumber}</h3>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold text-white ${pillClass}`}>Day {dayNumber}</span>
        </div>

        <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-600">
          ${totalCost.toFixed(0)} total
        </span>
      </div>

      <div className="mt-4 space-y-4">
        <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={localItems.map((item) => item.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-4">
              {localItems.map((item) => (
                <SortableCard key={item.id} item={item} trip={trip} onEdit={handleEdit} onDelete={handleDelete} />
              ))}
            </div>
          </SortableContext>
        </DndContext>

        {draftItem ? <ActivityCard item={draftItem} onEdit={handleEdit} onDelete={handleDelete} /> : null}

        <button
          type="button"
          onClick={() => setDraftItem(createBlankItem(dayNumber))}
          className="inline-flex items-center justify-center rounded-full border border-dashed border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 transition hover:border-indigo-400 hover:text-indigo-600"
        >
          Add activity
        </button>
      </div>
    </section>
  )
}
