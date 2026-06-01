'use client'

import { useEffect, useMemo, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { MapContainer, Marker, Popup, Polyline, TileLayer, useMap } from 'react-leaflet'
import type { ItineraryItem } from '@/types'

delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: '/marker-icon-2x.png',
  iconUrl: '/marker-icon.png',
  shadowUrl: '/marker-shadow.png',
})

type TripMapProps = {
  items: ItineraryItem[]
  activeDay: number | null
  hoveredId?: string | null
}

const typeMeta: Record<ItineraryItem['type'], { color: string; icon: string }> = {
  activity: { color: '#4f46e5', icon: '🎯' },
  meal: { color: '#10b981', icon: '🍽️' },
  transport: { color: '#f59e0b', icon: '🚗' },
  accommodation: { color: '#0ea5e9', icon: '🏨' },
}

function formatTimeRange(item: ItineraryItem) {
  if (item.start_time && item.end_time) return `${item.start_time} – ${item.end_time}`
  return item.start_time || item.end_time || 'Any time'
}

function MapBounds({ positions }: { positions: [number, number][] }) {
  const map = useMap()

  useEffect(() => {
    if (positions.length === 0) return

    const bounds = L.latLngBounds(positions)
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [48, 48] })
    }
  }, [map, positions])

  return null
}

export default function TripMap({ items, activeDay, hoveredId }: TripMapProps) {
  const visibleItems = useMemo(() => {
    const filtered = activeDay == null ? items : items.filter((item) => item.day_number === activeDay)
    return [...filtered]
      .filter((item) => typeof item.lat === 'number' && typeof item.lng === 'number')
      .sort((a, b) => a.order_index - b.order_index)
  }, [activeDay, items])

  const positions = useMemo(() => visibleItems.map((item) => [item.lat as number, item.lng as number] as [number, number]), [visibleItems])

  const defaultCenter: [number, number] = positions[0] ?? [20, 0]

  return (
    <MapContainer center={defaultCenter} zoom={positions.length > 0 ? 12 : 2} className="h-full w-full">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapBounds positions={positions} />

      {visibleItems.map((item, index) => {
        const meta = typeMeta[item.type] ?? typeMeta.activity
        const isHovered = hoveredId === item.id
        const marker = L.divIcon({
          className: 'wander-marker',
          html: `
            <div style="
              width:${isHovered ? 34 : 28}px;
              height:${isHovered ? 34 : 28}px;
              border-radius:9999px;
              background:${meta.color};
              color:white;
              display:flex;
              align-items:center;
              justify-content:center;
              font-size:${isHovered ? 13 : 12}px;
              font-weight:700;
              box-shadow:0 10px 20px rgba(15, 23, 42, 0.24);
              border:2px solid rgba(255,255,255,0.95);
              transform: translate(-50%, -50%);
            ">${index + 1}</div>
          `,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
          popupAnchor: [0, -14],
        })

        return (
          <Marker key={item.id} position={[item.lat as number, item.lng as number]} icon={marker}>
            <Popup>
              <div className="min-w-[180px] space-y-1 text-slate-800">
                <div className="text-sm font-semibold">{meta.icon} {item.title}</div>
                <div className="text-xs text-slate-500">{formatTimeRange(item)}</div>
                {item.estimated_cost != null ? <div className="text-xs font-medium text-emerald-600">${item.estimated_cost}</div> : null}
              </div>
            </Popup>
          </Marker>
        )
      })}

      {positions.length > 1 ? <Polyline positions={positions} pathOptions={{ color: '#6366f1', weight: 4, opacity: 0.85 }} /> : null}
    </MapContainer>
  )
}