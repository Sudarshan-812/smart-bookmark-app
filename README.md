# Smart Bookmark App – Abstrabit Micro-Challenge

**Live:** https://smart-bookmark-app-orcin.vercel.app/  
**Repo:** https://github.com/Sudarshan-812/smart-bookmark-app/

Built this in ~2–3 days using exactly the stack they asked for:  
Next.js (App Router), Supabase (Auth + DB + Realtime), Tailwind CSS.

Wanted to make something clean and fast that actually feels useful — minimal design, instant sync across tabs, and zero nonsense.

## Features I Implemented
- Google login only (no email/password fields)
- Add bookmark (title + URL) with optimistic UI so it feels instant
- Delete with confirmation popup (didn't want accidental deletes)
- Bookmarks are 100% private per user (RLS on Supabase)
- Real-time sync: add something in one tab → shows up immediately in another
- Quick search by title or URL
- Relative timestamps ("Just now", "5m ago", etc.)
- Clean empty state + no-results message
- Dark theme + subtle grid background + blob accent (wanted it to look like a dev tool)

## Tech Stack
- Next.js 14 (App Router + Server Actions)
- Supabase (Auth with Google OAuth, PostgreSQL table, Realtime subscriptions)
- Tailwind CSS (all styling, hover effects, responsive)
- Framer Motion (smooth expand/collapse animations)
- Lucide icons

## Problems I Ran Into & How I Fixed Them

1. **Realtime wasn't syncing across tabs at first**  
   Kept refreshing manually to see updates. Realized the subscription wasn't filtering by user_id properly.  
   Fixed by adding `filter: user_id=eq.${user.id}` in the channel. Also enabled replication on the bookmarks table in Supabase dashboard. Added a 30-second polling fallback just in case the websocket drops on Vercel.

2. **Google kept logging me in with the same account after logout**  
   Super annoying for testing different users in one browser.  
   It's normal Google behavior — they keep the session alive. Added `prompt: 'select_account'` to force the account picker. For real testing I used two incognito windows or Chrome + Firefox.

3. **Session sometimes disappeared on page refresh in production**  
   Classic Vercel + Supabase App Router gotcha with cookies.  
   Switched to `@supabase/ssr` for proper server/client client creation — fixed the cookie handling completely.

4. **Worried about cross-user data leak**  
   Wanted to be extra sure User A can't see User B's stuff.  
   Set RLS policy `auth.uid() = user_id` on the table + always insert with `user_id: user.id` + realtime filter on user_id. Tested with two different Google accounts — no overlap.



1. Clone the repo
2. `npm install`
3. Create `.env.local` with your Supabase keys:
