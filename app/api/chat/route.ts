import { NextRequest } from 'next/server'
import { extractItinerary, stripItineraryTag, SYSTEM_PROMPT, sendMessageStreamWithFallback } from '@/lib/gemini'

export async function POST(req: NextRequest) {
  const { messages, tripContext } = await req.json()
  const lastMessage = messages[messages.length - 1]

  // Build exact JSON-formatted trip context block if provided
  let tripContextText = ''
  if (tripContext) {
    const json = JSON.stringify(tripContext, null, 2)
    tripContextText = `TRIP CONTEXT:\n${json}\n`
  }

  const encoder = new TextEncoder()
  const stream = new ReadableStream({
    async start(controller) {
      try {
        const history = messages.slice(0, -1).map((m: any) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }],
        }))

        const baseHistory = [] as any[]
        if (tripContextText) {
          baseHistory.push({ role: 'user', parts: [{ text: tripContextText }] })
        }

        // Prepend system prompt and a friendly model starter message
        baseHistory.push({ role: 'user', parts: [{ text: SYSTEM_PROMPT }] })
        baseHistory.push({ role: 'model', parts: [{ text: 'Got it! I have the trip details. Ready to plan.' }] })

        const result = await sendMessageStreamWithFallback([...baseHistory, ...history], lastMessage.content)

        let fullText = ''
        let buffer = ''
        let itinerarySent = false

        for await (const chunk of result.stream) {
          const text = chunk.text()
          fullText += text
          buffer += text

          const displayText = stripItineraryTag(text)
          if (displayText) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'text', content: displayText })}\n\n`))
          }

          if (!itinerarySent && buffer.includes('</itinerary>')) {
            const itinerary = extractItinerary(buffer)
            if (itinerary) {
              itinerarySent = true
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'itinerary', content: itinerary })}\n\n`))

            }
          }
        }

        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'done' })}\n\n`))
        controller.close()
      } catch (err: any) {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'error', content: err.message })}\n\n`))
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' },
  })
}