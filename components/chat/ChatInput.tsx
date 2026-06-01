'use client'

import { useEffect, useRef, useState } from 'react'

type ChatInputProps = {
  onSend: (message: string) => void
  disabled: boolean
}

export default function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [value, setValue] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)

  const resizeTextarea = () => {
    const textarea = textareaRef.current
    if (!textarea) return
    textarea.style.height = 'auto'
    textarea.style.height = `${Math.min(textarea.scrollHeight, 160)}px`
  }

  useEffect(() => {
    resizeTextarea()
  }, [value])

  const submit = () => {
    const message = value.trim()
    if (!message || disabled) return
    onSend(message)
    setValue('')
    window.requestAnimationFrame(() => resizeTextarea())
  }

  return (
    <div className="sticky bottom-0 border-t border-stone-200/60 bg-white/95 px-4 py-4 backdrop-blur-md sm:px-6">
      <div className="mx-auto flex max-w-5xl items-end gap-3 rounded-2xl border border-stone-200 bg-white p-3 shadow-sm transition focus-within:border-stone-400 focus-within:shadow-md">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault()
              submit()
            }
          }}
          rows={1}
          disabled={disabled}
          placeholder="Tell me about your dream trip..."
          className="min-h-[2.75rem] flex-1 resize-none bg-transparent px-2 py-1.5 text-sm leading-relaxed text-stone-900 outline-none placeholder:text-stone-400 disabled:cursor-not-allowed"
        />

        <button
          type="button"
          onClick={submit}
          disabled={disabled || !value.trim()}
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-stone-900 text-white transition hover:bg-stone-800 active:scale-95 disabled:cursor-not-allowed disabled:bg-stone-300"
          aria-label="Send message"
          title="Send message"
        >
          {disabled ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          ) : (
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M22 2L11 13" />
              <path d="M22 2l-7 20-4-9-9-4 20-7z" />
            </svg>
          )}
        </button>
      </div>

      <p className="mt-2 text-center text-[10px] font-light text-stone-400 tracking-wide uppercase">
        Press Enter to send · Shift+Enter for new line
      </p>
    </div>
  )
}