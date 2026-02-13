'use client'
import { createClient } from '@/utils/supabase/client'
import { useEffect, useState } from 'react'

const supabase = createClient()

type Bookmark = {
  id: string
  title: string
  url: string
  user_id: string
}

export default function Dashboard({ user }: { user: any }) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([])
  const [newTitle, setNewTitle] = useState('')
  const [newUrl, setNewUrl] = useState('')

  // Function to fetch data
  const fetchBookmarks = async () => {
    const { data } = await supabase
      .from('bookmarks')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (data) {
      // JSON.stringify comparison prevents unnecessary re-renders
      setBookmarks(prev => {
        if (JSON.stringify(prev) !== JSON.stringify(data)) {
          return data
        }
        return prev
      })
    }
  }

  useEffect(() => {
    // 1. Initial Fetch
    fetchBookmarks()

    // 2. THE FALLBACK: Poll every 2 seconds
    // This guarantees updates even if Realtime is blocked by your network
    const interval = setInterval(() => {
      fetchBookmarks()
    }, 2000)

    return () => clearInterval(interval)
  }, []) 

  const addBookmark = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle || !newUrl) return

    // Optimistic Update (Show it immediately before DB confirms)
    const tempId = Math.random().toString()
    const newBookmark = { id: tempId, title: newTitle, url: newUrl, user_id: user.id }
    setBookmarks(prev => [newBookmark, ...prev])
    setNewTitle('')
    setNewUrl('')

    // Send to DB
    const { error } = await supabase.from('bookmarks').insert({ 
      title: newTitle, 
      url: newUrl, 
      user_id: user.id 
    })

    // If error, revert the change (optional, but good practice)
    if (error) {
      console.error(error)
      fetchBookmarks() // Re-sync with server
    }
  }

  const deleteBookmark = async (id: string) => {
    // Optimistic Delete (Hide it immediately)
    setBookmarks(prev => prev.filter(b => b.id !== id))
    
    await supabase.from('bookmarks').delete().eq('id', id)
  }

  return (
    <div className="w-full max-w-2xl mx-auto mt-10 p-4">
      {/* Input Form */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-xl font-bold mb-4 text-gray-800">Add New Bookmark</h2>
        <form onSubmit={addBookmark} className="flex flex-col gap-4">
          <input
            type="text"
            placeholder="Title"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="border p-3 rounded text-black"
          />
          <input
            type="url"
            placeholder="URL"
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
            className="border p-3 rounded text-black"
          />
          <button type="submit" className="bg-blue-600 text-white p-3 rounded font-bold hover:bg-blue-700">
            Add Bookmark
          </button>
        </form>
      </div>

      {/* List */}
      <div className="space-y-3">
        {bookmarks.map((bookmark) => (
          <div key={bookmark.id} className="bg-white p-4 rounded shadow flex justify-between items-center">
            <div>
              <h3 className="font-bold text-gray-900">{bookmark.title}</h3>
              <a href={bookmark.url} target="_blank" className="text-blue-500 text-sm hover:underline">{bookmark.url}</a>
            </div>
            <button onClick={() => deleteBookmark(bookmark.id)} className="text-red-500 hover:bg-red-50 px-3 py-1 rounded">
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}