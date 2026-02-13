'use client'
import { LayoutGrid, LogOut, User, Github } from 'lucide-react'

interface NavbarProps {
  user?: any
  onLogout?: () => void
}

export default function Navbar({ user, onLogout }: NavbarProps) {
  const initials = user?.email?.[0]?.toUpperCase() || 'U'

  return (
    <nav className="fixed top-0 z-50 w-full bg-white/90 backdrop-blur-md border-b border-gray-200 shadow-sm transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          
          {/* --- LEFT: LOGO BRANDING --- */}
          <div className="flex items-center gap-2 group cursor-default">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-black text-white shadow-lg shadow-black/20 transition-all duration-300 group-hover:scale-105 group-hover:rotate-3">
              <LayoutGrid size={20} />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-500 rounded-full border-2 border-white animate-pulse"></div>
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold tracking-tight text-gray-900 leading-none group-hover:text-black transition-colors">
                SmartMarks
              </span>
              <span className="text-[10px] font-medium text-gray-400 uppercase tracking-widest leading-none mt-1">
                {user ? 'Workspace' : 'Welcome'}
              </span>
            </div>
          </div>

          {/* --- RIGHT: ACTIONS --- */}
          <div className="flex items-center gap-3 md:gap-4">
            
            {/* GitHub Link with Text and Icon */}
            <a 
              href="https://github.com/Sudarshan-812/smart-bookmark-app" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-3 py-1.5 text-gray-500 hover:text-black hover:bg-gray-100 rounded-full transition-all border border-transparent hover:border-gray-200"
              title="View GitHub Repository"
            >
              <Github size={18} />
              <span className="text-sm font-semibold hidden sm:inline">Github Repo</span>
            </a>

            {user && onLogout ? (
              <>
                <div className="h-6 w-px bg-gray-200 hidden md:block"></div>
                
                {/* User "Pill" Container */}
                <div className="flex items-center gap-3 bg-gray-50 hover:bg-gray-100 border border-gray-200 pl-1 pr-4 py-1 rounded-full transition-colors cursor-default">
                  {user?.user_metadata?.avatar_url ? (
                    <img 
                      src={user?.user_metadata?.avatar_url} 
                      alt="Profile" 
                      className="h-8 w-8 rounded-full bg-white border border-gray-200" 
                    />
                  ) : (
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white border border-gray-200 text-black font-bold text-xs shadow-sm">
                      {initials}
                    </div>
                  )}
                  
                  <div className="hidden md:flex flex-col">
                    <span className="text-xs font-bold text-gray-900 leading-none">
                      {user?.user_metadata?.full_name?.split(' ')[0] || 'User'}
                    </span>
                    <span className="text-[10px] text-gray-500 font-medium leading-none mt-0.5">
                      
                    </span>
                  </div>
                </div>

                {/* Logout Button */}
                <button 
                  onClick={onLogout}
                  className="group relative flex items-center justify-center p-2 rounded-xl text-gray-500 hover:text-red-600 hover:bg-red-50 transition-all duration-200"
                  title="Sign Out"
                >
                  <LogOut size={20} className="transition-transform group-hover:-translate-x-0.5" />
                </button>
              </>
            ) : null}
          </div>

        </div>
      </div>
    </nav>
  )
}