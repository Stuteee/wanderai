'use client'

type StayOption = {
  name: string
  neighborhood: string
  price: string
  description: string
  type: string
  rating: string
}

type ChatMessageProps = {
  role: 'user' | 'assistant'
  content: string
  isStreaming?: boolean
  initials?: string
  onSelectOption?: (optionText: string) => void
}

function parseStays(content: string): { cleanContent: string; stays: StayOption[] } {
  // Extract <stays>...</stays> block
  const staysRegex = /<stays>([\s\S]*?)<\/stays>/
  const match = content.match(staysRegex)
  let cleanContent = content.replace(/<stays>[\s\S]*?<\/stays>/g, '')
  let stays: StayOption[] = []

  if (match) {
    try {
      stays = JSON.parse(match[1].trim())
    } catch (e) {
      console.error('Failed parsing stays from message:', e)
    }
  }

  // Also strip <itinerary>...</itinerary> block from visible chat content
  let lastText = cleanContent
  while (true) {
    const startIdx = lastText.indexOf('<itinerary>')
    if (startIdx === -1) {
      const partialTagIdx = lastText.lastIndexOf('<')
      if (partialTagIdx !== -1 && partialTagIdx >= lastText.length - 12) {
        const potentialTag = lastText.slice(partialTagIdx)
        if ('<itinerary>'.startsWith(potentialTag)) {
          lastText = lastText.slice(0, partialTagIdx)
          break
        }
      }
      break
    }
    const endIdx = lastText.indexOf('</itinerary>', startIdx)
    if (endIdx === -1) {
      lastText = lastText.slice(0, startIdx)
      break
    } else {
      lastText = lastText.slice(0, startIdx) + lastText.slice(endIdx + 12)
    }
  }

  // Also strip any partial <stays tag at the end of the text
  const partialStaysIdx = lastText.lastIndexOf('<')
  if (partialStaysIdx !== -1 && partialStaysIdx >= lastText.length - 8) {
    const potentialStaysTag = lastText.slice(partialStaysIdx)
    if ('<stays>'.startsWith(potentialStaysTag)) {
      lastText = lastText.slice(0, partialStaysIdx)
    }
  }

  return { cleanContent: lastText.trim(), stays }
}

function renderFormattedContent(content: string) {
  const segments = content.split(/(\*\*[^*]+\*\*|\n)/g)

  return segments.map((segment, index) => {
    if (segment === '\n') {
      return <br key={`break-${index}`} />
    }

    if (segment.startsWith('**') && segment.endsWith('**')) {
      return (
        <strong key={`bold-${index}`} className="font-semibold text-inherit">
          {segment.slice(2, -2)}
        </strong>
      )
    }

    return <span key={`text-${index}`}>{segment}</span>
  })
}

export default function ChatMessage({ role, content, isStreaming, initials = 'U', onSelectOption }: ChatMessageProps) {
  const isUser = role === 'user'
  const { cleanContent, stays } = parseStays(content)

  return (
    <div className={`flex flex-col gap-2 ${isUser ? 'items-end' : 'items-start'}`}>
      <div className={`flex items-end gap-3 ${isUser ? 'justify-end' : 'justify-start'} w-full`}>
        {!isUser ? (
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-stone-900 text-white shadow-sm">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4 text-white">
              <polygon points="12 2 2 22 12 17 22 22 12 2"/>
            </svg>
          </div>
        ) : null}

        <div
          className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm sm:max-w-[75%] ${
            isUser
              ? 'rounded-br-sm bg-stone-900 text-white'
              : 'rounded-bl-sm border border-stone-200/60 bg-white text-stone-800'
          }`}
        >
          <div className="whitespace-pre-wrap break-words font-light">
            {renderFormattedContent(cleanContent)}
            {isStreaming && !cleanContent ? (
              <span className="text-stone-400 italic">Thinking...</span>
            ) : null}
          </div>
          {isStreaming ? (
            <span className="ml-1 inline-block h-3.5 w-1.5 animate-pulse rounded-sm bg-current align-middle opacity-70" />
          ) : null}
        </div>

        {isUser ? (
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-stone-200 text-[10px] font-bold text-stone-700 shadow-sm">
            {initials.slice(0, 2).toUpperCase()}
          </div>
        ) : null}
      </div>

      {/* Interactive Stays Carousel */}
      {!isUser && stays.length > 0 ? (
        <div className="ml-11 mt-2 max-w-full w-[calc(100%-44px)]">
          <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-2.5">Suggested Accommodations</p>
          <div className="flex gap-4 overflow-x-auto pb-3 scrollbar-thin scrollbar-thumb-stone-200">
            {stays.map((stay, idx) => (
              <div
                key={idx}
                className="flex w-[260px] flex-shrink-0 flex-col rounded-2xl border border-stone-200 bg-white p-4 shadow-sm hover:shadow-md hover:border-stone-300 transition duration-200"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-lg bg-stone-100 px-2 py-0.5 text-[9px] font-semibold text-stone-600 uppercase tracking-wide">
                    {stay.type}
                  </span>
                  <div className="flex items-center gap-1 text-amber-500 font-bold text-[10px]">
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5 text-amber-500">
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                    </svg>
                    {stay.rating}
                  </div>
                </div>
                <h4 className="mt-2 text-sm font-bold text-stone-900 line-clamp-1">{stay.name}</h4>
                <p className="text-[11px] text-stone-500 font-light mt-0.5 flex items-center gap-1">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-3 h-3 text-stone-400 shrink-0">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
                  </svg>
                  {stay.neighborhood}
                </p>
                <p className="mt-2 text-xs text-stone-600 line-clamp-2 font-light leading-relaxed flex-1">
                  {stay.description}
                </p>
                <div className="mt-4 flex items-center justify-between gap-3 border-t border-stone-100 pt-3">
                  <span className="text-xs font-bold text-stone-900">{stay.price}</span>
                  <button
                    type="button"
                    onClick={() => {
                      if (onSelectOption) {
                        onSelectOption(`I choose the stay option: "${stay.name}" in ${stay.neighborhood}. Please integrate this into my itinerary.`);
                      }
                    }}
                    className="rounded-lg bg-stone-950 px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider text-white hover:bg-stone-850 active:scale-95 transition cursor-pointer"
                  >
                    Choose Stay
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}