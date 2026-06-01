'use client'

import { useEffect, useRef, useState } from 'react'
import { useToast } from '@/components/ui/Toast'
import { saveTripData } from '@/lib/sync'
import type { GeneratedItinerary, Trip } from '@/types'
import ChatInput from './ChatInput'
import ChatMessage from './ChatMessage'

type ChatEntry = {
  role: 'user' | 'assistant'
  content: string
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
}

type ChatInterfaceProps = {
  tripId: string | null
  tripContext?: LocalTrip | null
  onItineraryUpdate?: (itinerary: GeneratedItinerary) => void
  onTripCreated?: (tripId: string) => void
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

export default function ChatInterface({ tripId, tripContext, onItineraryUpdate, onTripCreated }: ChatInterfaceProps) {
  const { showToast } = useToast()
  const [messages, setMessages] = useState<ChatEntry[]>([])
  const [streamingText, setStreamingText] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [userInitials, setUserInitials] = useState('U')
  const [currentTripId, setCurrentTripId] = useState<string | null>(tripId)
  const messagesEndRef = useRef<HTMLDivElement | null>(null)
  const initialTripIdRef = useRef<string | null>(tripId)
  const loadedTripIdRef = useRef<string | null>(null)

  useEffect(() => {
    setCurrentTripId(tripId)
  }, [tripId])

  useEffect(() => {
    try {
      const raw = localStorage.getItem('local_user')
      if (!raw) return
      const user = JSON.parse(raw) as { fullName?: string; email?: string }
      const label = user.fullName || (user.email ? user.email.split('@')[0] : '') || 'You'
      setUserInitials(getInitials(label))
    } catch {
      setUserInitials('U')
    }
  }, [])

  useEffect(() => {
    if (!tripId || loadedTripIdRef.current === tripId || tripId !== initialTripIdRef.current) {
      return
    }

    let cancelled = false

    const loadTrip = () => {
      const chatKey = `local_trip_chat_${tripId}`
      const raw = localStorage.getItem(chatKey)
      if (!raw || cancelled) return
      const chatMessages = JSON.parse(raw) as { role: 'user' | 'assistant'; content: string }[]
      setMessages(
        chatMessages.map((message: { role: 'user' | 'assistant'; content: string }) => ({
          role: message.role,
          content: message.content,
        }))
      )
      loadedTripIdRef.current = tripId
    }

    loadTrip()

    return () => {
      cancelled = true
    }
  }, [tripId])

  // Inject first assistant greeting if no existing messages and tripContext present
  useEffect(() => {
    if (!tripContext) return
    if (messages.length > 0) return

    const days = tripContext.days ?? (tripContext.start_date && tripContext.end_date ? Math.max(1, Math.round((new Date(tripContext.end_date).getTime() - new Date(tripContext.start_date).getTime()) / (1000 * 60 * 60 * 24)) + 1) : 0)

    const greeting = `Welcome! I have all of your trip preferences parsed and ready. Here is what we are working with:

* **Destination**: **${tripContext.destination ?? 'your destination'}**
* **Duration & Dates**: ${days}-day ${tripContext.trip_type ?? 'trip'} (${tripContext.start_date ?? '—'} to ${tripContext.end_date ?? '—'})
* **Travelers**: ${tripContext.travelers ?? 1} traveler(s)
* **Budget & Style**: ${tripContext.currency ?? ''} ${tripContext.budget ?? 'N/A'} (${tripContext.travel_style ?? 'balanced'} style)
* **Interests**: ${(tripContext.interests ?? []).join(', ')}
${tripContext.extra_notes ? `* **Custom Notes**: ${tripContext.extra_notes}` : ''}

I am ready to build a complete day-by-day travel itinerary for you. First, let's select a great neighborhood and accommodation for your stay!

**Do you have a specific neighborhood in ${tripContext.destination ?? 'the destination'} you'd like to stay in, or would you like me to recommend some highly-rated local stay options for you?**`

    const assistantMessage: ChatEntry = { role: 'assistant', content: greeting }
    setMessages([assistantMessage])

    // persist
    if (tripContext.id) {
      localStorage.setItem(`local_trip_chat_${tripContext.id}`, JSON.stringify([assistantMessage]))
    }
  }, [tripContext])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, streamingText])

  const createTrip = () => {
    const id = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
    const newTrip = {
      id,
      title: 'New trip',
      destination: 'TBD',
      travelers: 1,
      status: 'planning',
      currency: 'USD',
      budget: null,
      start_date: null,
      end_date: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    const rawTrips = localStorage.getItem('trips')
    const trips = rawTrips ? (JSON.parse(rawTrips) as any[]) : []
    localStorage.setItem('trips', JSON.stringify([newTrip, ...trips]))
    return newTrip
  }

  const handleSend = async (message: string) => {
    if (isLoading) return

    const content = message.trim()
    if (!content) return

    setIsLoading(true)
    setStreamingText('')

    const userMessage: ChatEntry = { role: 'user', content }
    const nextMessages = [...messages, userMessage]
    setMessages(nextMessages)

    let activeTripId = currentTripId

    try {
      if (!activeTripId) {
        const newTrip = createTrip()
        activeTripId = newTrip.id as string
        setCurrentTripId(activeTripId)
        onTripCreated?.(activeTripId)
      }

      if (activeTripId) {
        localStorage.setItem(`local_trip_chat_${activeTripId}`, JSON.stringify(nextMessages))
      }

      const body: any = { messages: nextMessages, tripId: activeTripId }
      if (tripContext) body.tripContext = tripContext

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      if (!response.ok || !response.body) {
        throw new Error('Unable to stream a response right now.')
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let assistantBuffer = ''

      while (true) {
        const { value, done } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const events = buffer.split('\n\n')
        buffer = events.pop() ?? ''

        for (const event of events) {
          const line = event
            .split('\n')
            .map((part) => part.trim())
            .find((part) => part.startsWith('data:'))

          if (!line) continue

          const payloadText = line.slice(5).trim()
          if (!payloadText) continue

          const payload = JSON.parse(payloadText) as
            | { type: 'text'; content: string }
            | { type: 'itinerary'; content: GeneratedItinerary }
            | { type: 'done' }
            | { type: 'error'; content: string }

          if (payload.type === 'text') {
            assistantBuffer += payload.content
            setStreamingText(assistantBuffer)
            continue
          }

          if (payload.type === 'itinerary') {
            onItineraryUpdate?.(payload.content)
            try {
              if (activeTripId && tripContext) {
                await saveTripData(tripContext as Trip, payload.content)
              } else if (activeTripId) {
                localStorage.setItem(`local_trip_items_${activeTripId}`, JSON.stringify(payload.content))
              }
            } catch (e) {
              console.error('Failed syncing itinerary payload:', e)
            }
            continue
          }

          if (payload.type === 'error') {
            throw new Error(payload.content || 'Something went wrong while generating your trip.')
          }

          if (payload.type === 'done') {
            continue
          }
        }
      }

      if (assistantBuffer) {
        setMessages((previous) => {
          const updated: ChatEntry[] = [...previous, { role: 'assistant', content: assistantBuffer }]
          if (activeTripId) {
            localStorage.setItem(`local_trip_chat_${activeTripId}`, JSON.stringify(updated))
          }
          return updated
        })
      }

      setStreamingText('')
    } catch (error) {
      showToast({
        message: error instanceof Error ? error.message : 'Something went wrong.',
        type: 'error',
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="relative flex h-full min-h-0 flex-col bg-stone-50/40">
      <div className="flex-1 min-h-0 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-5xl flex-col gap-4">
          {messages.map((message, index) => (
            <ChatMessage key={`${message.role}-${index}-${message.content.slice(0, 12)}`} role={message.role} content={message.content} initials={userInitials} onSelectOption={handleSend} />
          ))}

          {streamingText ? <ChatMessage role="assistant" content={streamingText} isStreaming onSelectOption={handleSend} /> : null}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <ChatInput onSend={handleSend} disabled={isLoading} />

    </div>
  )
}