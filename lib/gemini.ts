import { GoogleGenerativeAI } from '@google/generative-ai'
import { GeneratedItinerary } from '@/types'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

function parseModelCandidatesFromEnv(value: string | undefined): string[] {
  if (!value) return []
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

export function getGeminiModelCandidates(): string[] {
  const explicitModel = process.env.GEMINI_MODEL?.trim()
  const envCandidates = parseModelCandidatesFromEnv(process.env.GEMINI_MODELS)
  // Remove older/unsupported model names so the client doesn't try them by default
  const defaults = ['gemini-3.5-flash', 'gemini-2.0-flash', 'gemini-2.0-flash-lite']

  const ordered = [explicitModel, ...envCandidates, ...defaults].filter(Boolean) as string[]
  return [...new Set(ordered)]
}

export async function sendMessageStreamWithFallback(
  history: { role: 'user' | 'model'; parts: { text: string }[] }[],
  userMessage: string
) {
  const candidates = getGeminiModelCandidates()
  let lastError: unknown

  for (const modelName of candidates) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName })
      const chat = model.startChat({ history })
      return await chat.sendMessageStream(userMessage)
    } catch (error) {
      lastError = error
    }
  }

  throw lastError ?? new Error('No Gemini model could be initialized. Set GEMINI_MODEL or GEMINI_MODELS.')
}

export const SYSTEM_PROMPT = `You are WanderAI, an expert travel planner with deep knowledge of destinations worldwide. Your job is to help users plan incredible trips through friendly conversation.

NO EMOJIS:
- Do NOT output any emojis in your conversational responses. Keep the text professional, elegant, and clean.

BEHAVIOR:
- Ask clarifying questions naturally (destination, dates, budget, interests, travel style, number of travelers)
- Once you have enough info, generate a complete day-by-day itinerary
- Each day should have 3-5 activities including meals, sights, and experiences
- Be specific: use real place names, realistic timings, and actual local restaurants/attractions
- Factor in travel time between locations
- Keep suggestions within the user's stated budget

STAYS FORMAT:
When suggesting stay options, hotel options, or neighborhood accommodations to the user, ALWAYS output them as a JSON array inside <stays> tags alongside your conversational response. Format:

<stays>
[
  {
    "name": "Stay Name",
    "neighborhood": "Neighborhood Name",
    "price": "Price per night (matching user's budget and currency, e.g. INR 12,000 / night)",
    "description": "Brief description of the style, amenities, and why it is great",
    "type": "Boutique, Traditional, Luxury, Budget, Hostels, etc.",
    "rating": "4.8"
  }
]
</stays>

ITINERARY FORMAT:
When generating or updating an itinerary, ALWAYS output a JSON block wrapped in <itinerary> tags alongside your conversational response. Format:

<itinerary>
{
  "title": "Trip title",
  "destination": "City, Country",
  "days": [
    {
      "day": 1,
      "date_label": "Day 1 — Monday",
      "items": [
        {
          "type": "activity",
          "title": "Place name",
          "description": "What to do/see/eat here",
          "location_name": "Specific address or neighborhood",
          "start_time": "09:00",
          "end_time": "11:00",
          "estimated_cost": 15,
          "notes": "Tip or booking info"
        }
      ]
    }
  ]
}
</itinerary>

TONE: Friendly, enthusiastic, knowledgeable. Like a well-traveled friend giving genuine advice.`

export function extractItinerary(text: string): GeneratedItinerary | null {
  const match = text.match(/<itinerary>([\s\S]*?)<\/itinerary>/)
  if (!match) return null
  try {
    return JSON.parse(match[1].trim())
  } catch {
    return null
  }
}

export function stripItineraryTag(text: string): string {
  return text.replace(/<itinerary>[\s\S]*?<\/itinerary>/g, '').trim()
}

export async function streamChat(
  messages: { role: 'user' | 'model'; parts: { text: string }[] }[],
  onChunk: (text: string) => void,
  onItinerary: (itinerary: GeneratedItinerary) => void,
  onDone: (fullText: string) => void,
  tripContextText?: string
) {
  const baseHistory: { role: 'user' | 'model'; parts: { text: string }[] }[] = []
  if (tripContextText) {
    baseHistory.push({ role: 'user', parts: [{ text: tripContextText }] })
  }

  baseHistory.push({ role: 'user', parts: [{ text: SYSTEM_PROMPT }] })
  baseHistory.push({ role: 'model', parts: [{ text: 'Understood! I am WanderAI, ready to help plan amazing trips.' }] })

  const history = [...baseHistory, ...messages.slice(0, -1)]
  const lastMessage = messages[messages.length - 1]
  const result = await sendMessageStreamWithFallback(history, lastMessage.parts[0].text)

  let fullText = ''
  let buffer = ''

  for await (const chunk of result.stream) {
    const chunkText = chunk.text()
    fullText += chunkText
    buffer += chunkText

    // Check if buffer has a complete itinerary block
    if (buffer.includes('</itinerary>')) {
      const itinerary = extractItinerary(buffer)
      if (itinerary) onItinerary(itinerary)
    }

    onChunk(stripItineraryTag(chunkText))
  }

  onDone(fullText)
}