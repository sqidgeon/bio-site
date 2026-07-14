'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

export default function HomePage() {
  const [profiles, setProfiles] = useState<{ username: string }[]>([])
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch('/api/profiles')
      .then(res => res.json())
      .then(data => setProfiles(data))
      .catch(() => {})
  }, [])

  const filtered = profiles.filter(p =>
    p.username.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col">
      <header className="p-6 flex items-center justify-between border-b border-white/10">
        <h1 className="text-xl font-bold">bio.lol</h1>
        <nav className="flex gap-4">
          <Link href="/dashboard" className="text-sm text-gray-400 hover:text-white transition-colors">
            Dashboard
          </Link>
        </nav>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full text-center mb-8">
          <h2 className="text-4xl font-bold mb-4">Your bio, your way.</h2>
          <p className="text-gray-400 mb-8">
            Customizable profile pages with music, themes, and links.
          </p>
          <Link
            href="/dashboard"
            className="inline-block px-8 py-3 bg-white text-black rounded-xl font-medium hover:bg-gray-200 transition-colors"
          >
            Get Started
          </Link>
        </div>

        <div className="w-full max-w-md">
          <input
            type="text"
            placeholder="Search profiles..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white mb-4"
          />
          <div className="flex flex-col gap-2">
            {filtered.slice(0, 20).map(p => (
              <Link
                key={p.username}
                href={`/${p.username}`}
                className="px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors border border-white/10 text-sm"
              >
                /{p.username}
              </Link>
            ))}
            {filtered.length === 0 && (
              <p className="text-gray-500 text-sm text-center">No profiles found</p>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
