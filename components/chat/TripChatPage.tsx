'use client'

import ChatInterface from './ChatInterface'

export default function TripChatPage({ tripId }: { tripId: string }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-4 rounded-3xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-600">Trip chat</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">Continue planning with AI</h1>
        </div>
      </div>
      <div className="min-h-[calc(100vh-8rem)]">
        <ChatInterface tripId={tripId} onItineraryUpdate={() => {}} />
      </div>
    </div>
  )
}
