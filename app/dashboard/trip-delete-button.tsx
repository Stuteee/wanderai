'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useToast } from '@/components/ui/Toast'

export default function TripDeleteButton({ tripId }: { tripId: string }) {
  const router = useRouter()
  const { showToast } = useToast()
  const [pending, setPending] = useState(false)

  const handleDelete = async () => {
    if (!window.confirm('Delete this trip?')) {
      return
    }

    setPending(true)
    try {
      const response = await fetch(`/api/trips/${tripId}`, { method: 'DELETE' })
      if (!response.ok) {
        throw new Error('Unable to delete trip.')
      }

      showToast({ message: 'Trip deleted', type: 'success' })
      router.refresh()
    } catch (error) {
      showToast({
        message: error instanceof Error ? error.message : 'Delete failed',
        type: 'error',
      })
    } finally {
      setPending(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={pending}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-slate-600 shadow-sm ring-1 ring-slate-200 transition hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-60"
      aria-label="Delete trip"
      title="Delete trip"
    >
      {pending ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-slate-700" />
      ) : (
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 6h18" />
          <path d="M8 6V4h8v2" />
          <path d="M6 6l1 14h10l1-14" />
          <path d="M10 11v5" />
          <path d="M14 11v5" />
        </svg>
      )}
    </button>
  )
}
