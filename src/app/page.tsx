'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export default function HomePage() {
  const [profiles, setProfiles] = useState<{ username: string }[]>([])
  const [search, setSearch] = useState('')
  const router = useRouter()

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
    <div style={{ minHeight: '100vh', background: '#0a0a0a', color: '#fff', display: 'flex', flexDirection: 'column' }}>
      <header style={{ padding: '20px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'linear-gradient(135deg, #4DA6FF, #00FFFF)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 'bold' }}>B</div>
          <h1 style={{ fontSize: '20px', fontWeight: 600 }}>bio.lol</h1>
        </div>
        <button onClick={() => router.push('/dashboard')} style={{ padding: '8px 16px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.15)', background: 'transparent', color: '#fff', cursor: 'pointer', fontSize: '13px' }}>
          Dashboard
        </button>
      </header>

      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px' }}>
        <div style={{ maxWidth: '480px', width: '100%', textAlign: 'center', marginBottom: '40px' }}>
          <h2 style={{ fontSize: '40px', fontWeight: 700, marginBottom: '16px', background: 'linear-gradient(135deg, #4DA6FF, #00FFFF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Your bio, your way.
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.5)', marginBottom: '32px', fontSize: '16px', lineHeight: '1.6' }}>
            Customizable profile pages with music, themes, and links.
          </p>
          <button onClick={() => router.push('/dashboard')} style={{ padding: '12px 32px', borderRadius: '12px', border: 'none', background: '#fff', color: '#000', cursor: 'pointer', fontSize: '15px', fontWeight: 600 }}>
            Get Started
          </button>
        </div>

        <div style={{ width: '100%', maxWidth: '480px' }}>
          <input placeholder="Search profiles..." value={search} onChange={e => setSearch(e.target.value)}
            style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.04)', color: '#fff', fontSize: '14px', outline: 'none', marginBottom: '12px' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {filtered.slice(0, 20).map(p => (
              <div key={p.username} onClick={() => router.push(`/${p.username}`)}
                style={{ padding: '12px 16px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', cursor: 'pointer', fontSize: '14px' }}>
                /{p.username}
              </div>
            ))}
            {filtered.length === 0 && search && (
              <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: '14px', padding: '20px' }}>No profiles found</div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
