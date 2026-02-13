'use client'
import { ArrowRight, Loader2, Zap, Shield, Smartphone } from 'lucide-react'
import Navbar from './Navbar' // Ensure you are using the shared Navbar component

interface LoginProps {
  onLogin: () => void
  isLoading: boolean
  error: string | null
}

export default function Login({ onLogin, isLoading, error }: LoginProps) {
  return (
    <div className="min-h-screen bg-white text-black selection:bg-black selection:text-white flex flex-col relative overflow-hidden">
      
      {/* Background Gradients */}
      <div className="absolute inset-0 h-full w-full bg-white bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-size-[24px_24px]"></div>
      <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-blue-400 opacity-10 blur-[100px] animate-pulse"></div>
      
      {/* 1. Shared Navbar */}
      <Navbar />

      <main className="relative flex-1 flex flex-col items-center z-10 pt-32 px-4">
        
        {/* Hero Section Container - Forces vertical center for text/button */}
        <div className="flex-1 flex flex-col items-center justify-center w-full max-w-4xl">
          
          <h1 className="text-5xl md:text-8xl font-bold tracking-tighter text-black animate-in fade-in slide-in-from-bottom-10 duration-1000 fill-mode-backwards delay-100 text-center">
            Capture the web.
          </h1>

          <h1 className="text-5xl md:text-8xl font-bold tracking-tighter text-gray-400 mb-6 animate-in fade-in slide-in-from-bottom-10 duration-1000 fill-mode-backwards delay-300 text-center">
            Instantly.
          </h1>

          <p className="text-lg md:text-xl text-gray-500 max-w-xl mb-10 leading-relaxed animate-in fade-in slide-in-from-bottom-8 duration-1000 fill-mode-backwards delay-500 text-center">
            The minimal bookmark manager for developers. <br/>
            Real-time sync. Keyboard first. Zero clutter.
          </p>

          <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000 fill-mode-backwards delay-700 w-full max-w-xs flex flex-col items-center">
            {error && (
              <p className="mb-3 px-4 py-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg text-center">
                {error}
              </p>
            )}
            <button
              onClick={onLogin}
              disabled={isLoading}
              className="group relative w-full flex items-center justify-center gap-3 bg-black text-white px-8 py-4 rounded-full font-medium text-lg hover:bg-gray-900 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-xl shadow-black/10 disabled:opacity-80"
            >
              {isLoading ? <Loader2 className="animate-spin" size={20} /> : (
                <>
                  <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-5 h-5" alt="G" />
                  <span>Login with Google</span>
                  <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-white group-hover:translate-x-1 transition-all" />
                </>
              )}
            </button>
            
            <p className="mt-4 text-xs text-gray-400 animate-in fade-in duration-1000 fill-mode-backwards delay-1000 text-center">
              No credit card required. Secure by default.
            </p>
          </div>
        </div>

        {/* --- FEATURE GRID --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 md:mt-24 max-w-5xl w-full pb-20">
          
          {/* Feature 1 */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left p-6 rounded-2xl border border-transparent hover:border-gray-200 hover:bg-gray-50/50 transition-all duration-300 animate-in fade-in slide-in-from-bottom-12 fill-mode-backwards delay-1200">
            <div className="mb-4 p-3 bg-gray-100 rounded-xl text-gray-900"><Zap size={20} /></div>
            <h3 className="font-bold text-lg text-gray-900 mb-2">Lightning Fast</h3>
            <p className="text-sm text-gray-500">Optimized for speed. Adds links instantly without page reloads.</p>
          </div>

          {/* Feature 2 */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left p-6 rounded-2xl border border-transparent hover:border-gray-200 hover:bg-gray-50/50 transition-all duration-300 animate-in fade-in slide-in-from-bottom-12 fill-mode-backwards delay-1400">
            <div className="mb-4 p-3 bg-gray-100 rounded-xl text-gray-900"><Smartphone size={20} /></div>
            <h3 className="font-bold text-lg text-gray-900 mb-2">Syncs Everywhere</h3>
            <p className="text-sm text-gray-500">Open a tab on your phone, see it on your desktop in milliseconds.</p>
          </div>

          {/* Feature 3 */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left p-6 rounded-2xl border border-transparent hover:border-gray-200 hover:bg-gray-50/50 transition-all duration-300 animate-in fade-in slide-in-from-bottom-12 fill-mode-backwards delay-1600">
            <div className="mb-4 p-3 bg-gray-100 rounded-xl text-gray-900"><Shield size={20} /></div>
            <h3 className="font-bold text-lg text-gray-900 mb-2">Private Data</h3>
            <p className="text-sm text-gray-500">Your data is yours. Protected by Row Level Security (RLS).</p>
          </div>

        </div>
      </main>
    </div>
  )
}