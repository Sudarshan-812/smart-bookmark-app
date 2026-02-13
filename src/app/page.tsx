'use client'

import { createClient } from '@/utils/supabase/client'
import { useEffect, useState } from 'react'
import Dashboard from '@/components/Dashboard'
import Login from '@/components/login'
import Navbar from '@/components/Navbar'

export default function Home() {
  const supabase = createClient()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [isLoggingIn, setIsLoggingIn] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)

  // --- AUTH SESSION MANAGEMENT ---
  useEffect(() => {
    const getUser = async () => {
      // Small artificial delay to ensure the browser is ready for the fade-in
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      setLoading(false)
    }
    getUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  const handleLogin = async () => {
    setAuthError(null)
    setIsLoggingIn(true)
    
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { 
        redirectTo: `${location.origin}/auth/callback`,
        queryParams: {
          access_type: 'offline',
          prompt: 'consent',
        },
      },
    })
    
    if (error) {
      setAuthError(error.message)
      setIsLoggingIn(false)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setUser(null)
  }

  // --- 1. INITIAL LOADING STATE (Invisible) ---
  // Returns a blank white screen to allow the UI to fade in smoothly once ready.
  if (loading) {
    return <div className="min-h-screen bg-white" />
  }

  // --- 2. LOGGED IN STATE ---
  if (user) {
    return (
      <main className="min-h-screen bg-[#FAFAFA] animate-in fade-in duration-700 fill-mode-forwards">
        <Navbar user={user} onLogout={handleLogout} />
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-200 fill-mode-backwards">
          <Dashboard user={user} />
        </div>
      </main>
    )
  }

  // --- 3. LOGGED OUT STATE ---
  return (
    <div className="animate-in fade-in duration-1000 fill-mode-forwards">
      <Login 
        onLogin={handleLogin} 
        isLoading={isLoggingIn} 
        error={authError} 
      />
    </div>
  )
}