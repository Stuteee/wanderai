import { createClient } from '@/lib/supabase/client'
import type { Trip, ItineraryItem, GeneratedItinerary } from '@/types'

export async function getAuthUser() {
  try {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    return user
  } catch {
    return null
  }
}

export async function getTripData(tripId: string): Promise<{ trip: Trip; items: ItineraryItem[] } | null> {
  try {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (user) {
      const { data: tripData, error } = await supabase
        .from('trips')
        .select('*, itinerary_items(*)')
        .eq('id', tripId)
        .single()

      if (tripData && !error) {
        const items = (tripData.itinerary_items || []).sort(
          (a: any, b: any) => a.day_number - b.day_number || a.order_index - b.order_index
        )
        return {
          trip: tripData as Trip,
          items: items as ItineraryItem[],
        }
      }
    }
  } catch (e) {
    // Ignore error and fallback to localStorage
  }

  // Local fallback
  try {
    const rawTrips = localStorage.getItem('trips')
    const trips = rawTrips ? JSON.parse(rawTrips) : []
    const trip = (trips as Trip[]).find((t) => t.id === tripId)
    if (!trip) return null

    const rawItems = localStorage.getItem(`local_trip_items_${tripId}`)
    if (!rawItems) return { trip, items: [] }

    const parsed = JSON.parse(rawItems)
    let items: ItineraryItem[] = []

    if (Array.isArray(parsed)) {
      items = parsed
    } else if (parsed && parsed.days) {
      const genItinerary = parsed as GeneratedItinerary
      let idCounter = 0
      for (const day of genItinerary.days) {
        let orderIdx = 0
        for (const item of day.items) {
          items.push({
            id: (item as any).id || `temp-${day.day}-${orderIdx}-${idCounter++}`,
            trip_id: tripId,
            day_number: day.day,
            order_index: orderIdx++,
            type: (item.type as any) || 'activity',
            title: item.title,
            description: item.description || null,
            location_name: item.location_name || null,
            lat: (item as any).lat ?? null,
            lng: (item as any).lng ?? null,
            start_time: item.start_time || null,
            end_time: item.end_time || null,
            estimated_cost: item.estimated_cost || null,
            notes: item.notes || null,
            created_at: new Date().toISOString(),
          })
        }
      }
    }

    return { trip, items }
  } catch {
    return null
  }
}

export async function saveTripData(trip: Trip, items: ItineraryItem[] | GeneratedItinerary) {
  let flatItems: ItineraryItem[] = []

  if (Array.isArray(items)) {
    flatItems = items
  } else if (items && items.days) {
    let idCounter = 0
    for (const day of items.days) {
      let orderIdx = 0
      for (const item of day.items) {
        flatItems.push({
          id: (item as any).id || `temp-${day.day}-${orderIdx}-${idCounter++}`,
          trip_id: trip.id,
          day_number: day.day,
          order_index: orderIdx++,
          type: (item.type as any) || 'activity',
          title: item.title,
          description: item.description || null,
          location_name: item.location_name || null,
          lat: (item as any).lat ?? null,
          lng: (item as any).lng ?? null,
          start_time: item.start_time || null,
          end_time: item.end_time || null,
          estimated_cost: item.estimated_cost || null,
          notes: item.notes || null,
          created_at: new Date().toISOString(),
        })
      }
    }
  }

  // Update localStorage first
  try {
    const rawTrips = localStorage.getItem('trips')
    const trips = rawTrips ? JSON.parse(rawTrips) : []
    const index = (trips as Trip[]).findIndex((t) => t.id === trip.id)
    if (index >= 0) {
      trips[index] = trip
    } else {
      trips.unshift(trip)
    }
    localStorage.setItem('trips', JSON.stringify(trips))
    localStorage.setItem(`local_trip_items_${trip.id}`, JSON.stringify(flatItems))
  } catch (e) {
    // Ignore local storage errors
  }

  // Update Supabase if authenticated
  try {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (user) {
      const tripToSave = {
        id: trip.id,
        user_id: user.id,
        title: trip.title,
        destination: trip.destination,
        start_date: trip.start_date,
        end_date: trip.end_date,
        budget: trip.budget,
        currency: trip.currency,
        travelers: trip.travelers,
        trip_type: trip.trip_type,
        travel_style: trip.travel_style,
        interests: trip.interests,
        extra_notes: trip.extra_notes,
        days: trip.days,
        status: trip.status,
      }

      await supabase.from('trips').upsert(tripToSave)

      // Delete old items and insert current ones
      await supabase.from('itinerary_items').delete().eq('trip_id', trip.id)
      
      if (flatItems.length > 0) {
        const itemsToInsert = flatItems.map((item, index) => ({
          trip_id: trip.id,
          day_number: item.day_number,
          order_index: item.order_index ?? index,
          type: item.type || 'activity',
          title: item.title,
          description: item.description,
          location_name: item.location_name,
          lat: item.lat,
          lng: item.lng,
          start_time: item.start_time,
          end_time: item.end_time,
          estimated_cost: item.estimated_cost,
          notes: item.notes,
        }))
        await supabase.from('itinerary_items').insert(itemsToInsert)
      }
    }
  } catch (e) {
    console.error('Failed to sync to Supabase:', e)
  }
}

export async function syncLocalTripsToSupabase() {
  try {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const rawTrips = localStorage.getItem('trips')
    const trips = rawTrips ? (JSON.parse(rawTrips) as Trip[]) : []

    for (const trip of trips) {
      const { trip: fullTrip, items } = (await getTripData(trip.id)) || { trip, items: [] }
      await saveTripData(fullTrip, items)
    }
  } catch (e) {
    console.error('Failed migration:', e)
  }
}
