"use client"

import { useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import TripWorkspace from '@/components/chat/TripWorkspace'

export default function ChatPageClient() {
  const router = useRouter()
  const params = useParams()
  const id = params?.id as string | undefined

  useEffect(() => {
    if (!id) return
    try {
      const raw = localStorage.getItem('trips')
      const trips = raw ? JSON.parse(raw) : []
      const found = (trips as any[]).find((t) => t.id === id)
      if (!found) {
        router.replace('/dashboard')
      }
    } catch {
      router.replace('/dashboard')
    }
  }, [id, router])

  if (!id) return null

  return <TripWorkspace initialTripId={id} />
}
