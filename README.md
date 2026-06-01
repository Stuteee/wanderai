# WanderAI

WanderAI is an AI trip planner built with Next.js, Supabase, and Google Gemini. It helps travelers create and manage trips through conversational planning, itinerary generation, budget tracking, packing support, maps, weather, restaurants, and destination research.

The app is designed to work with either local browser storage or a connected Supabase backend. When Supabase is configured, trip data can sync across authenticated sessions.

## Features

- AI trip planning chat powered by Gemini
- Trip creation and management dashboard
- Day-by-day itinerary views with budget and packing pages
- Map and location workflows for destinations and activities
- Weather, currency, hotel, restaurant, and geocoding API routes
- Local-first fallback for trip data when Supabase is unavailable
- Auth screens for login, signup, and callback handling

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Supabase
- Google Gemini API
- Leaflet and react-leaflet
- Recharts, jsPDF, and dnd-kit

## Prerequisites

- Node.js 18+ recommended
- npm
- Optional: Supabase project
- Optional: Google Gemini API key

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Create a `.env.local` file in the project root with the required values:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
GEMINI_API_KEY=
```

Optional environment variables:

```bash
GEMINI_MODEL=
GEMINI_MODELS=
```

3. Run the development server:

```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

```bash
npm run dev
npm run build
npm run start
```

## Environment Variables

- `NEXT_PUBLIC_SUPABASE_URL`: Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Supabase anonymous key
- `GEMINI_API_KEY`: Google Gemini API key used by the chat planner
- `GEMINI_MODEL`: Optional preferred Gemini model name
- `GEMINI_MODELS`: Optional comma-separated fallback model list

If Supabase variables are missing, the app falls back to local browser storage for trip data.

## Project Structure

- `app/`: Next.js App Router pages and API routes
- `components/`: Shared UI, chat, itinerary, map, and provider components
- `lib/`: API helpers, sync logic, PDF export, Gemini integration, and utilities
- `store/`: Client-side state management
- `types/`: Shared TypeScript types
- `public/`: Static assets

## Notes

- Trip data can be synchronized to Supabase for authenticated users.
- The chat flow can generate structured itinerary data that powers the trip pages.
- The app includes route handlers for planning-related services such as weather, currency, hotels, restaurants, geocoding, packing, and chat.

## Deployment

This project can be deployed on Vercel or any platform that supports Next.js 16. Make sure the production environment includes the required Supabase and Gemini environment variables.
