"use client"

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import ItineraryView from '@/components/itinerary/ItineraryView'
import { getTripData } from '@/lib/sync'
import type { ItineraryItem, Trip } from '@/types'

export default function TripPageClient() {
  const router = useRouter()
  const params = useParams()
  const id = params?.id as string | undefined
  const [trip, setTrip] = useState<Trip | null>(null)
  const [items, setItems] = useState<ItineraryItem[] | null>(null)

  useEffect(() => {
    if (!id) return
    let cancelled = false

    const load = async () => {
      const data = await getTripData(id)
      if (cancelled) return
      if (!data) {
        router.replace('/dashboard')
        return
      }
      setTrip(data.trip)
      if (!data.items || data.items.length === 0) {
        router.replace(`/trip/${id}/chat`)
        return
      }
      setItems(data.items)
    }

    void load()

    return () => {
      cancelled = true
    }
  }, [id, router])

  if (!trip || !items) return null

  return <ItineraryView trip={trip} items={items} />
}