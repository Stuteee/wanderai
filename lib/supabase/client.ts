import { createBrowserClient } from '@supabase/ssr'

function getSupabaseUrl() {
  const value = process.env.NEXT_PUBLIC_SUPABASE_URL
  return value && /^https?:\/\//i.test(value) ? value : 'http://127.0.0.1:54321'
}

function getSupabaseAnonKey() {
  const value = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  return value && value !== 'your_supabase_anon_key' ? value : 'placeholder-anon-key'
}

export function createClient() {
  return createBrowserClient(getSupabaseUrl(), getSupabaseAnonKey())
}