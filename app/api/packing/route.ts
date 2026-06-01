import { NextRequest, NextResponse } from 'next/server'
import { SYSTEM_PROMPT, sendMessageStreamWithFallback } from '@/lib/gemini'

export async function POST(req: NextRequest) {
  try {
    const { trip } = await req.json()
    if (!trip) return NextResponse.json({ error: 'trip required' }, { status: 400 })

    const message = `Generate a packing list for this trip. Respond ONLY with a JSON object (no markdown, no explanation) in this exact format:\n{\n  "categories": [\n    {\n      "name": "Documents & Money",\n      "items": ["Passport", "Travel insurance", "Local currency"]\n    }\n  ]\n}\n\nTrip details:\n- Destination: ${trip.destination}\n- Dates: ${trip.start_date} to ${trip.end_date} (${trip.days} days)\n- Trip type: ${trip.trip_type}\n- Travel style: ${trip.travel_style}\n- Interests: ${((trip.interests||[]) as string[]).join(', ')}\n- Notes: ${trip.extra_notes || ''}`

    const baseHistory: any[] = []
    baseHistory.push({ role: 'user', parts: [{ text: SYSTEM_PROMPT }] })
    baseHistory.push({ role: 'model', parts: [{ text: 'Ready to generate packing list.' }] })

    const result = await sendMessageStreamWithFallback(baseHistory, message)

    let fullText = ''
    for await (const chunk of result.stream) {
      fullText += chunk.text()
    }

    // Attempt to extract JSON object from response
    const first = fullText.indexOf('{')
    const last = fullText.lastIndexOf('}')
    if (first === -1 || last === -1) {
      return NextResponse.json({ error: 'Invalid response from AI', raw: fullText }, { status: 500 })
    }
    const jsonText = fullText.slice(first, last + 1)
    try {
      const parsed = JSON.parse(jsonText)
      return NextResponse.json({ packing: parsed })
    } catch (e) {
      return NextResponse.json({ error: 'Failed to parse AI JSON', raw: jsonText }, { status: 500 })
    }
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || String(err) }, { status: 500 })
  }
}
