export type UserProfile = {
  id: string
  email: string
  full_name: string
  avatar_url: string
}

export type TripStatus = 'planning' | 'confirmed' | 'completed'

export type Trip = {
  id: string
  user_id: string
  title: string
  destination: string
  start_date: string | null
  end_date: string | null
  budget: number | null
  currency: string
  travelers: number
  trip_type?: string | null
  travel_style?: string | null
  interests?: string[]
  extra_notes?: string | null
  days?: number | null
  status: TripStatus
  created_at: string
  updated_at: string
}

export type ItemType = 'activity' | 'meal' | 'transport' | 'accommodation'

export type ItineraryItem = {
  id: string
  trip_id: string
  day_number: number
  order_index: number
  type: ItemType
  title: string
  description: string | null
  location_name: string | null
  lat: number | null
  lng: number | null
  start_time: string | null
  end_time: string | null
  estimated_cost: number | null
  notes: string | null
  created_at: string
}

export type ChatMessage = {
  id: string
  trip_id: string
  role: 'user' | 'assistant'
  content: string
  created_at: string
}

export type WeatherDay = {
  date: string
  temp_max: number
  temp_min: number
  precipitation_probability: number
}

export type ItineraryDay = {
  day: number
  date_label: string
  items: Omit<ItineraryItem, 'id' | 'trip_id' | 'created_at'>[]
}

export type GeneratedItinerary = {
  title: string
  destination: string
  days: ItineraryDay[]
}