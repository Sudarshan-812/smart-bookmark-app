'use client'
import { createClient } from '@/utils/supabase/client'
import { useEffect, useState } from 'react'
import Dashboard from '@/components/Dashboard' // Import the new component

export default function Home() {
  const supabase = createClient()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check active session
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      setLoading(false)
    }
    getUser()

    // Listen for login/logout
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  const handleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${location.origin}/auth/callback` },
    })
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setUser(null)
  }

  if (loading) return <div className="p-10 text-center">Loading...</div>

  return (
    <main className="min-h-screen bg-gray-100 p-4">
      {/* Header */}
      <nav className="flex justify-between items-center max-w-4xl mx-auto py-4 border-b border-gray-300 mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Smart Bookmarks</h1>
        {user ? (
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600 hidden sm:block">{user.email}</span>
            <button onClick={handleLogout} className="text-red-600 font-semibold hover:underline">
              Sign Out
            </button>
          </div>
        ) : null}
      </nav>

      {/* Main Content */}
      {user ? (
        <Dashboard user={user} />
      ) : (
        <div className="flex flex-col items-center justify-center mt-20">
          <h2 className="text-3xl font-bold mb-4 text-gray-800">Welcome Back</h2>
          <p className="text-gray-600 mb-8">Login to manage your private bookmarks.</p>
          <button
            onClick={handleLogin}
            className="bg-white text-gray-800 font-bold py-3 px-6 rounded shadow border hover:bg-gray-50 flex items-center gap-2"
          >
            <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-5 h-5" alt="G" />
            Sign in with Google
          </button>
        </div>
      )}
    </main>
  )
}