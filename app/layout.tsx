import type { Metadata } from 'next'
import { Playfair_Display, Plus_Jakarta_Sans } from 'next/font/google'
import './globals.css'
import AppProviders from '@/components/providers/AppProviders'

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
})

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'WanderAI — AI Trip Planner',
  description: 'Plan your perfect trip with AI. Personalized itineraries, authentic local stays, and curated world tours — instantly.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`h-full antialiased ${playfair.variable} ${jakarta.variable}`}>
      <body className="flex min-h-full flex-col bg-[#EEF2FF] text-stone-900 font-sans">
        {/* Global ambient glow blobs — visible on ALL pages */}
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
          {/* Top-left electric blue */}
          <div
            className="absolute -top-32 -left-32 w-[600px] h-[600px] rounded-full"
            style={{
              background: 'radial-gradient(circle, rgba(59,130,246,0.35) 0%, transparent 70%)',
              filter: 'blur(80px)',
            }}
          />
          {/* Bottom-right rose/coral */}
          <div
            className="absolute -bottom-32 -right-20 w-[550px] h-[550px] rounded-full"
            style={{
              background: 'radial-gradient(circle, rgba(244,63,94,0.22) 0%, transparent 70%)',
              filter: 'blur(90px)',
            }}
          />
          {/* Center violet accent */}
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] rounded-full"
            style={{
              background: 'radial-gradient(ellipse, rgba(139,92,246,0.12) 0%, transparent 65%)',
              filter: 'blur(100px)',
            }}
          />
          {/* Top-right warm amber */}
          <div
            className="absolute -top-16 right-0 w-[380px] h-[380px] rounded-full"
            style={{
              background: 'radial-gradient(circle, rgba(245,158,11,0.18) 0%, transparent 70%)',
              filter: 'blur(80px)',
            }}
          />
        </div>

        {/* App content sits above the blobs */}
        <div className="relative z-10 flex min-h-full flex-col">
          <AppProviders>{children}</AppProviders>
        </div>
      </body>
    </html>
  )
}
