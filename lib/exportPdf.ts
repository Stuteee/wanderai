import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import type { Trip, ItineraryItem } from '@/types'

export function exportTripPDF(trip: Trip, items: ItineraryItem[]) {
  const doc = new jsPDF()

  doc.setFontSize(24)
  doc.setTextColor(79, 70, 229)
  doc.text('✈ WanderAI Trip Plan', 14, 20)

  doc.setFontSize(16)
  doc.setTextColor(0)
  doc.text(trip.title || trip.destination, 14, 35)
  doc.setFontSize(11)
  doc.setTextColor(100)
  if (trip.start_date) doc.text(`${trip.start_date} → ${trip.end_date}`, 14, 43)
  doc.text(`${trip.travelers} traveler(s) · Budget: ${trip.currency} ${trip.budget}`, 14, 50)

  const days = [...new Set(items.map((item) => item.day_number))].sort((a, b) => a - b)
  let yOffset = 60

  days.forEach((day) => {
    const dayItems = items.filter((item) => item.day_number === day).sort((a, b) => a.order_index - b.order_index)
    doc.setFontSize(13)
    doc.setTextColor(79, 70, 229)
    doc.text(`Day ${day}`, 14, yOffset)
    yOffset += 6

    autoTable(doc, {
      startY: yOffset,
      head: [['Time', 'Activity', 'Location', 'Cost']],
      body: dayItems.map((item) => [
        item.start_time ? `${item.start_time}–${item.end_time || ''}` : '—',
        `${item.title}\n${item.description || ''}`,
        item.location_name || '—',
        item.estimated_cost != null ? `${trip.currency} ${item.estimated_cost}` : '—',
      ]),
      styles: { fontSize: 9 },
      headStyles: { fillColor: [79, 70, 229] },
      margin: { left: 14, right: 14 },
    })

    yOffset = ((doc as any).lastAutoTable?.finalY ?? yOffset) + 10
  })

  doc.save(`${trip.destination || 'wanderai-trip'}-itinerary.pdf`)
}
