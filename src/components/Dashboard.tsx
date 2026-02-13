'use client'
import { createClient } from '@/utils/supabase/client'
import { useEffect, useState, useRef } from 'react'
import { Plus, ExternalLink, Trash2, Search, LogOut, Loader2, Link as LinkIcon, Clock, Check, Bookmark, Github, Mail, Linkedin, Twitter } from 'lucide-react'

const supabase = createClient()

type Bookmark = {
  id: string
  title: string
  url: string
  user_id: string
  created_at?: string
}

export default function Dashboard({ user }: { user: any }) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([])
  const [newTitle, setNewTitle] = useState('')
  const [newUrl, setNewUrl] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [isAdding, setIsAdding] = useState(false)
  const [justAdded, setJustAdded] = useState<string | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const [signOutConfirm, setSignOutConfirm] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const fetchBookmarks = async () => {
    const { data } = await supabase
      .from('bookmarks')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (data) {
      setBookmarks(prev => {
        if (JSON.stringify(prev) !== JSON.stringify(data)) {
          return data
        }
        return prev
      })
    }
  }

  useEffect(() => {
    fetchBookmarks()

    // Realtime subscription for instant cross-tab sync
    const channel = supabase
      .channel('bookmarks-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookmarks',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setBookmarks(prev => {
              // Avoid duplicate if optimistic update already added it
              if (prev.some(b => b.id === payload.new.id)) return prev
              return [payload.new as Bookmark, ...prev]
            })
            setJustAdded(payload.new.id)
            setTimeout(() => setJustAdded(null), 2000)
          } else if (payload.eventType === 'DELETE') {
            setBookmarks(prev => prev.filter(b => b.id !== payload.old.id))
          } else if (payload.eventType === 'UPDATE') {
            setBookmarks(prev => prev.map(b => 
              b.id === payload.new.id ? payload.new as Bookmark : b
            ))
          }
        }
      )
      .subscribe()

    // Fallback polling every 30s (in case Realtime connection drops)
    const interval = setInterval(() => {
      fetchBookmarks()
    }, 30000)

    return () => {
      supabase.removeChannel(channel)
      clearInterval(interval)
    }
  }, [user.id])

  const addBookmark = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle || !newUrl) return

    setIsAdding(true)
    const tempId = Math.random().toString()
    const newBookmark = { id: tempId, title: newTitle, url: newUrl, user_id: user.id }
    setBookmarks(prev => [newBookmark, ...prev])

    const { data, error } = await supabase.from('bookmarks').insert({ 
      title: newTitle, 
      url: newUrl, 
      user_id: user.id 
    }).select().single()

    if (error) {
      console.error(error)
      fetchBookmarks()
    } else if (data) {
      setJustAdded(data.id)
      setTimeout(() => setJustAdded(null), 2000)
    }

    setNewTitle('')
    setNewUrl('')
    setIsAdding(false)
    inputRef.current?.focus()
  }

  const deleteBookmark = async (id: string) => {
    setBookmarks(prev => prev.filter(b => b.id !== id))
    await supabase.from('bookmarks').delete().eq('id', id)
    setDeleteConfirm(null)
  }

  const handleDeleteClick = (id: string) => {
    setDeleteConfirm(id)
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    window.location.reload()
  }

  const handleSignOutClick = () => {
    setSignOutConfirm(true)
  }

  const filteredBookmarks = bookmarks.filter(b => 
    b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.url.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const getDomain = (url: string) => {
    try {
      return new URL(url).hostname.replace('www.', '')
    } catch {
      return url
    }
  }

  const getRelativeTime = (date?: string) => {
    if (!date) return 'Just now'
    const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000)
    if (seconds < 60) return 'Just now'
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
    return `${Math.floor(seconds / 86400)}d ago`
  }

  return (
    <div className="min-h-screen bg-white text-black selection:bg-black selection:text-white flex flex-col relative overflow-hidden">
      
      {/* Background */}
      <div className="absolute inset-0 h-full w-full bg-white bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
      <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-blue-400 opacity-10 blur-[100px]"></div>

      <main className="relative flex-1 z-10 pt-24 pb-20 px-4">
        <div className="max-w-4xl mx-auto">
          
          {/* Header */}
          <div className="mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex items-center justify-between mb-2">
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
                Your Library
              </h1>
              <button
                onClick={handleSignOutClick}
                className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 hover:text-black hover:bg-gray-100 rounded-full transition-all"
              >
                <LogOut size={16} />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </div>
            <p className="text-gray-500">
              {bookmarks.length} {bookmarks.length === 1 ? 'bookmark' : 'bookmarks'} saved
            </p>
          </div>

          {/* Add Form */}
          <div className="mb-8 animate-in fade-in slide-in-from-bottom-6 duration-700 delay-100">
            <form onSubmit={addBookmark} className="bg-white border-2 border-black rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex flex-col gap-3">
                <div className="relative">
                  <input
                    ref={inputRef}
                    type="text"
                    placeholder="Title"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border-2 border-black/20 rounded-xl text-black placeholder:text-gray-400 focus:outline-none focus:ring-0.5 focus:ring-black focus:bg-white focus:border-black transition-all"
                    disabled={isAdding}
                  />
                </div>
                <div className="relative">
                  <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="url"
                    placeholder="https://example.com"
                    value={newUrl}
                    onChange={(e) => setNewUrl(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-gray-50 border-2 border-black/20 rounded-xl text-black placeholder:text-gray-400 focus:outline-none focus:ring-0.5 focus:ring-black focus:bg-white focus:border-black transition-all"
                    disabled={isAdding}
                  />
                </div>
                <button
                  type="submit"
                  disabled={isAdding || !newTitle || !newUrl}
                  className="flex items-center justify-center gap-2 bg-black text-white px-6 py-3 rounded-xl font-medium hover:bg-gray-900 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                  {isAdding ? (
                    <Loader2 className="animate-spin" size={18} />
                  ) : (
                    <>
                      <Bookmark size={18} />
                      <span>Add Bookmark</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Search */}
          {bookmarks.length > 0 && (
            <div className="mb-6 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Search bookmarks..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-white border-2 border-black/20 rounded-xl text-black placeholder:text-gray-400 focus:outline-none focus:ring-0.5 focus:ring-black focus:border-black transition-all"
                />
              </div>
            </div>
          )}

          {/* Bookmarks Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredBookmarks.length === 0 && searchQuery && (
              <div className="col-span-full text-center py-12 text-gray-400">
                No bookmarks found matching "{searchQuery}"
              </div>
            )}
            
            {filteredBookmarks.length === 0 && !searchQuery && bookmarks.length === 0 && (
              <div className="col-span-full text-center py-16 animate-in fade-in duration-1000">
                <div className="mb-4 inline-flex p-4 bg-gray-100 rounded-2xl">
                  <LinkIcon size={32} className="text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No bookmarks yet</h3>
                <p className="text-gray-500">Add your first bookmark to get started</p>
              </div>
            )}

            {filteredBookmarks.map((bookmark, index) => (
              <div
                key={bookmark.id}
                className={`group relative bg-white border-2 border-black/20 rounded-xl p-5 hover:border-black hover:shadow-lg hover:-translate-y-1 transition-all duration-200 animate-in fade-in slide-in-from-bottom-4 flex flex-col ${
                  justAdded === bookmark.id ? 'ring-2 ring-green-500 border-green-500' : ''
                }`}
                style={{ animationDelay: `${index * 50}ms`, animationFillMode: 'backwards' }}
              >
                {/* Delete Button - Top Right */}
                <button
                  onClick={() => handleDeleteClick(bookmark.id)}
                  className="absolute top-3 right-3 p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                  aria-label="Delete bookmark"
                >
                  <Trash2 size={16} />
                </button>

                {/* Content */}
                <div className="flex-1 pr-8">
                  <div className="flex items-start gap-2 mb-2">
                    <h3 className="font-semibold text-gray-900 line-clamp-2 leading-snug">
                      {bookmark.title}
                    </h3>
                    {justAdded === bookmark.id && (
                      <span className="flex-shrink-0 flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
                        <Check size={10} />
                      </span>
                    )}
                  </div>
                  
                  <a
                    href={bookmark.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-blue-600 transition-colors group/link mb-3"
                  >
                    <span className="truncate">{getDomain(bookmark.url)}</span>
                    <ExternalLink size={12} className="flex-shrink-0 opacity-0 group-hover/link:opacity-100 transition-opacity" />
                  </a>
                </div>

                {/* Footer  */}
                {bookmark.created_at && (
                  <div className="flex items-center gap-1.5 text-xs text-gray-400 pt-3 border-t border-gray-100">
                    <Clock size={11} />
                    <span>{getRelativeTime(bookmark.created_at)}</span>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Footer Stats */}
          {bookmarks.length > 0 && (
            <div className="mt-12 pt-8 border-t border-gray-200 text-center text-sm text-gray-400">
              Showing {filteredBookmarks.length} of {bookmarks.length} bookmarks
            </div>
          )}
        </div>
      </main>

      {/* Delete Confirmation Dialog */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl border-2 border-black p-6 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-red-50 rounded-xl">
                <Trash2 size={24} className="text-red-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">Delete Bookmark?</h3>
                <p className="text-sm text-gray-500">This action cannot be undone</p>
              </div>
            </div>
            <div className="mb-6">
              <p className="text-gray-600">
                Are you sure you want to delete this bookmark?
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-900 rounded-xl font-medium transition-all"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteBookmark(deleteConfirm)}
                className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-medium transition-all"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sign Out Confirmation Dialog */}
      {signOutConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl border-2 border-black p-6 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-gray-100 rounded-xl">
                <LogOut size={24} className="text-gray-900" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">Sign Out?</h3>
                <p className="text-sm text-gray-500">You'll need to log in again</p>
              </div>
            </div>
            <div className="mb-6">
              <p className="text-gray-600">
                Are you sure you want to sign out of your account?
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setSignOutConfirm(false)}
                className="flex-1 px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-900 rounded-xl font-medium transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleSignOut}
                className="flex-1 px-4 py-3 bg-black hover:bg-gray-900 text-white rounded-xl font-medium transition-all"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="relative z-10 border-t-2 border-black/10 bg-white/80 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-gray-500">
              © 2026 Smart Bookmark App. Built with ❤️
            </p>
            <div className="flex items-center gap-4">
              <a
                href="https://github.com/Sudarshan-812"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-gray-600 hover:text-black hover:bg-gray-100 rounded-lg transition-all"
                aria-label="GitHub"
              >
                <Github size={20} />
              </a>
              <a
                href="https://www.linkedin.com/in/sudarshan-kulkarni-3815b83a0/"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-gray-600 hover:text-black hover:bg-gray-100 rounded-lg transition-all"
                aria-label="LinkedIn"
              >
                <Linkedin size={20} />
              </a>
              <a
                href="https://x.com/Sudarshan_dev8"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-gray-600 hover:text-black hover:bg-gray-100 rounded-lg transition-all"
                aria-label="Twitter"
              >
                <Twitter size={20} />
              </a>
              <a
                href="mailto:sudarshan.dev8@gmail.com"
                className="p-2 text-gray-600 hover:text-black hover:bg-gray-100 rounded-lg transition-all"
                aria-label="Email"
              >
                <Mail size={20} />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
