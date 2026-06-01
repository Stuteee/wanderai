'use client'

import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

type LocalUser = {
  email: string
  password?: string
  fullName?: string
  createdAt: string
}

type LocalUserMap = Record<string, LocalUser>

const USERS_STORAGE_KEY = 'local_users'
const CURRENT_USER_STORAGE_KEY = 'local_user'
const AUTH_METHOD_STORAGE_KEY = 'auth_method'

function getLocalUsers(): LocalUserMap {
  try {
    return JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || '{}') as LocalUserMap
  } catch {
    return {}
  }
}

function saveLocalUsers(users: LocalUserMap) {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users))
}

function AuthForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [isLocalMode, setIsLocalMode] = useState(false)

  const supabase = createClient()

  useEffect(() => {
    if (searchParams.get('mode') === 'signup') {
      setMode('signup')
    }
  }, [searchParams])

  useEffect(() => {
    // Check if Supabase keys are placeholders
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (!anonKey || anonKey === 'your_supabase_anon_key' || anonKey === 'placeholder-anon-key') {
      setIsLocalMode(true)
    }

    try {
      const existing = localStorage.getItem(CURRENT_USER_STORAGE_KEY)
      if (existing) {
        router.push('/dashboard')
      }
    } catch {
      // Ignore storage access failures
    }
  }, [router])

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const normalizedEmail = email.trim().toLowerCase()
    if (!normalizedEmail || !password) {
      setError('Email and password are required')
      setLoading(false)
      return
    }

    if (mode === 'signup') {
      if (password.length < 6) {
        setError('Password must be at least 6 characters')
        setLoading(false)
        return
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match')
        setLoading(false)
        return
      }
    }

    if (isLocalMode) {
      // Handle local mock auth
      if (mode === 'signup') {
        const users = getLocalUsers()
        if (users[normalizedEmail]) {
          setError('User already exists. Please log in.')
          setLoading(false)
          return
        }
        const newUser: LocalUser = {
          email: normalizedEmail,
          password,
          fullName: fullName.trim() || undefined,
          createdAt: new Date().toISOString(),
        }
        users[normalizedEmail] = newUser
        saveLocalUsers(users)
        localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify({ email: newUser.email, fullName: newUser.fullName }))
        localStorage.setItem(AUTH_METHOD_STORAGE_KEY, 'local')
        router.push('/dashboard')
      } else {
        const users = getLocalUsers()
        const user = users[normalizedEmail]
        if (!user || user.password !== password) {
          setError('Invalid email or password')
          setLoading(false)
          return
        }
        localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify({ email: user.email, fullName: user.fullName }))
        localStorage.setItem(AUTH_METHOD_STORAGE_KEY, 'local')
        router.push('/dashboard')
      }
      setLoading(false)
      return
    }

    // Supabase Auth Mode
    try {
      if (mode === 'signup') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            data: {
              full_name: fullName.trim(),
            },
          },
        })

        if (signUpError) throw signUpError

        if (data.user) {
          localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify({
            email: data.user.email,
            fullName: data.user.user_metadata?.full_name || fullName.trim(),
          }))
          localStorage.setItem(AUTH_METHOD_STORAGE_KEY, 'supabase')
          router.push('/dashboard')
        }
      } else {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        })

        if (signInError) throw signInError

        if (data.user) {
          localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify({
            email: data.user.email,
            fullName: data.user.user_metadata?.full_name || data.user.email?.split('@')[0],
          }))
          localStorage.setItem(AUTH_METHOD_STORAGE_KEY, 'supabase')
          router.push('/dashboard')
        }
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="w-full max-w-md rounded-3xl border border-stone-200/50 bg-white p-8 shadow-[0_24px_80px_-32px_rgba(27,27,27,0.15)]">
      <div className="flex flex-col items-center text-center">
        <div className="flex items-center gap-2">
          <span className="text-3xl font-serif text-stone-800 tracking-tight font-light">wander.ai</span>
        </div>

        <h1 className="mt-8 font-serif text-3xl text-stone-900 tracking-tight">
          {mode === 'login' ? 'Welcome back' : 'Create your account'}
        </h1>
        <p className="mt-2 text-sm text-stone-500">
          {isLocalMode 
            ? 'Local mode: trips are stored in your browser'
            : (mode === 'login' ? 'Log in to sync your trips' : 'Sign up to plan trips on any device')}
        </p>

        {error && (
          <div className="mt-4 rounded-xl bg-red-50 p-3 text-xs text-red-600 border border-red-100 w-full text-left">
            {error}
          </div>
        )}

        <form onSubmit={handleAuth} className="mt-6 w-full">
          <div className="flex flex-col gap-3">
            {mode === 'signup' && (
              <div>
                <label className="block text-left text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1">Full Name</label>
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-4 py-2.5 text-sm outline-stone-800 transition focus:bg-white"
                  type="text"
                  autoComplete="name"
                />
              </div>
            )}

            <div>
              <label className="block text-left text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1">Email address</label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-4 py-2.5 text-sm outline-stone-800 transition focus:bg-white"
                type="email"
                autoComplete="email"
                required
              />
            </div>

            <div>
              <label className="block text-left text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1">Password</label>
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-4 py-2.5 text-sm outline-stone-800 transition focus:bg-white"
                type="password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                required
              />
            </div>

            {mode === 'signup' && (
              <div>
                <label className="block text-left text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1">Confirm Password</label>
                <input
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-4 py-2.5 text-sm outline-stone-800 transition focus:bg-white"
                  type="password"
                  autoComplete="new-password"
                  required
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-4 inline-flex items-center justify-center rounded-xl bg-stone-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-stone-800 active:scale-95 disabled:opacity-50"
            >
              {loading ? 'Processing...' : (mode === 'login' ? 'Sign in' : 'Create account')}
            </button>
          </div>
        </form>

        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-stone-500">
          <span>{mode === 'login' ? "Don't have an account?" : 'Already have an account?'}</span>
          <button
            type="button"
            className="font-semibold text-stone-800 hover:underline"
            onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
          >
            {mode === 'login' ? 'Sign up' : 'Log in'}
          </button>
        </div>
      </div>
    </section>
  )
}

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-50 px-6 py-12">
      <Suspense fallback={<div className="text-stone-500">Loading form...</div>}>
        <AuthForm />
      </Suspense>
    </main>
  )
}
