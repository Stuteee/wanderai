import { create } from 'zustand'
import { Trip, ItineraryItem, ChatMessage, GeneratedItinerary } from '@/types'

type TripStore = {
  // Current trip
  currentTrip: Trip | null
  setCurrentTrip: (trip: Trip | null) => void

  // Itinerary
  itineraryItems: ItineraryItem[]
  setItineraryItems: (items: ItineraryItem[]) => void
  addItineraryItems: (items: ItineraryItem[]) => void
  updateItineraryItem: (id: string, updates: Partial<ItineraryItem>) => void
  removeItineraryItem: (id: string) => void

  // Chat
  chatMessages: ChatMessage[]
  setChatMessages: (messages: ChatMessage[]) => void
  addChatMessage: (message: ChatMessage) => void

  // UI state
  activeDay: number
  setActiveDay: (day: number) => void
  isGenerating: boolean
  setIsGenerating: (v: boolean) => void

  // Live itinerary preview (during streaming)
  previewItinerary: GeneratedItinerary | null
  setPreviewItinerary: (itinerary: GeneratedItinerary | null) => void
}

export const useTripStore = create<TripStore>((set) => ({
  currentTrip: null,
  setCurrentTrip: (trip) => set({ currentTrip: trip }),

  itineraryItems: [],
  setItineraryItems: (items) => set({ itineraryItems: items }),
  addItineraryItems: (items) => set((s) => ({ itineraryItems: [...s.itineraryItems, ...items] })),
  updateItineraryItem: (id, updates) => set((s) => ({
    itineraryItems: s.itineraryItems.map(item => item.id === id ? { ...item, ...updates } : item)
  })),
  removeItineraryItem: (id) => set((s) => ({
    itineraryItems: s.itineraryItems.filter(item => item.id !== id)
  })),

  chatMessages: [],
  setChatMessages: (messages) => set({ chatMessages: messages }),
  addChatMessage: (message) => set((s) => ({ chatMessages: [...s.chatMessages, message] })),

  activeDay: 1,
  setActiveDay: (day) => set({ activeDay: day }),
  isGenerating: false,
  setIsGenerating: (v) => set({ isGenerating: v }),

  previewItinerary: null,
  setPreviewItinerary: (itinerary) => set({ previewItinerary: itinerary }),
}))