'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Profile } from '@/lib/types'

type LeaderboardEntry = {
  username: string
  display_name: string | null
  avatar_url: string | null
  view_count: number
  coins: number
  badges: { name: string; icon: string }[]
  id: string
  created_at: string
}

export default function LeaderboardPage() {
  const router = useRouter()
  const supabase = createClient()
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => setUser(user))
  }, [])

  useEffect(() => {
    const fetchLeaderboard = async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('username, display_name, avatar_url, view_count, coins, badges, id, created_at')
        .order('view_count', { ascending: false })
        .limit(100)

      if (data) {
        const parsed = data.map((p: any) => ({
          ...p,
          badges: typeof p.badges === 'string' ? JSON.parse(p.badges) : (p.badges || []),
        })) as LeaderboardEntry[]
        setEntries(parsed)
      }
      setLoading(false)
    }
    fetchLeaderboard()
  }, [])

  const navLinkStyle = {
    color: 'rgba(255,255,255,0.6)',
    textDecoration: 'none',
    fontSize: '14px',
    fontWeight: 500,
    cursor: 'pointer',
  }

  const getTrophyEmoji = (rank: number) => {
    if (rank === 1) return '🥇'
    if (rank === 2) return '🥈'
    if (rank === 3) return '🥉'
    return ''
  }

  const getRankColor = (rank: number) => {
    if (rank === 1) return 'linear-gradient(135deg, #FFD700, #FFA500)'
    if (rank === 2) return 'linear-gradient(135deg, #C0C0C0, #A8A8A8)'
    if (rank === 3) return 'linear-gradient(135deg, #CD7F32, #B8860B)'
    return 'rgba(255,255,255,0.1)'
  }

  const formatNumber = (n: number) => {
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M'
    if (n >= 1000) return (n / 1000).toFixed(1) + 'K'
    return n.toLocaleString()
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0a', color: '#fff', display: 'flex', flexDirection: 'column' }}>
      <nav style={{ padding: '16px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.06)', position: 'sticky', top: 0, background: '#0a0a0a', zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }} onClick={() => router.push('/')}>
            <div style={{ width: '32px', height: '32px', borderRadius: '10px', background: 'linear-gradient(135deg, #4DA6FF, #00FFFF)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', fontWeight: 'bold' }}>B</div>
            <span style={{ fontSize: '18px', fontWeight: 700 }}>frozi.lol</span>
          </div>
          <div style={{ display: 'flex', gap: '24px' }}>
            <span style={navLinkStyle} onClick={() => router.push('/')}>Home</span>
            <span style={navLinkStyle} onClick={() => router.push('/shop')}>Shop</span>
            <span style={{ ...navLinkStyle, color: '#4DA6FF' }}>Leaderboard</span>
            <span style={navLinkStyle} onClick={() => router.push('/dashboard')}>Dashboard</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={() => router.push('/dashboard')} style={{ padding: '8px 18px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.15)', background: 'transparent', color: '#fff', cursor: 'pointer', fontSize: '13px' }}>
            Sign In
          </button>
          <button onClick={() => router.push('/dashboard')} style={{ padding: '8px 18px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg, #4DA6FF, #00FFFF)', color: '#000', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>
            Get Started
          </button>
        </div>
      </nav>

      <main style={{ flex: 1, maxWidth: '1000px', margin: '0 auto', padding: '48px 32px', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <h1 style={{ fontSize: '42px', fontWeight: 700, marginBottom: '12px', background: 'linear-gradient(135deg, #4DA6FF, #00FFFF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Leaderboard</h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '16px' }}>
            Top profiles ranked by profile views
          </p>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px', color: 'rgba(255,255,255,0.4)' }}>
            Loading leaderboard...
          </div>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '40px' }}>
              {entries.slice(0, 3).map((entry, i) => {
                const rank = i + 1
                return (
                  <div
                    key={entry.id}
                    onClick={() => router.push(`/${entry.username}`)}
                    style={{
                      background: 'rgba(255,255,255,0.03)', borderRadius: '20px', padding: '28px 20px',
                      border: rank === 1 ? '1px solid rgba(255,215,0,0.3)' : rank === 2 ? '1px solid rgba(192,192,192,0.3)' : '1px solid rgba(205,127,50,0.3)',
                      textAlign: 'center', cursor: 'pointer', position: 'relative', overflow: 'hidden',
                      transition: 'transform 0.2s',
                    }}
                  >
                    <div style={{
                      position: 'absolute', top: 0, left: 0, right: 0, height: '3px',
                      background: getRankColor(rank),
                    }} />

                    <div style={{ fontSize: '36px', marginBottom: '12px' }}>{getTrophyEmoji(rank)}</div>

                    <div style={{
                      width: '64px', height: '64px', borderRadius: '50%', margin: '0 auto 12px',
                      background: entry.avatar_url ? 'transparent' : 'rgba(255,255,255,0.1)',
                      overflow: 'hidden', border: rank === 1 ? '2px solid #FFD700' : '2px solid transparent',
                    }}>
                      {entry.avatar_url ? (
                        <img src={entry.avatar_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', color: 'rgba(255,255,255,0.4)' }}>
                          {entry.username[0]?.toUpperCase() || '?'}
                        </div>
                      )}
                    </div>

                    <div style={{ fontSize: '18px', fontWeight: 600, marginBottom: '4px' }}>
                      {entry.display_name || entry.username}
                    </div>
                    <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)', marginBottom: '12px' }}>
                      @{entry.username}
                    </div>

                    <div style={{ fontSize: '24px', fontWeight: 700, color: rank === 1 ? '#FFD700' : rank === 2 ? '#C0C0C0' : rank === 3 ? '#CD7F32' : '#fff' }}>
                      {formatNumber(entry.view_count)}
                    </div>
                    <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)' }}>views</div>
                  </div>
                )
              })}
            </div>

            <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.06)', overflow: 'hidden' }}>
              <div style={{
                display: 'grid', gridTemplateColumns: '60px 1fr 100px 100px 100px 100px 80px',
                padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)',
                fontSize: '13px', color: 'rgba(255,255,255,0.3)', fontWeight: 600, textTransform: 'uppercase',
                letterSpacing: '0.5px', gap: '12px', alignItems: 'center',
              }}>
                <div style={{ textAlign: 'center' }}>Rank</div>
                <div>User</div>
                <div style={{ textAlign: 'center' }}>Views</div>
                <div style={{ textAlign: 'center' }}>Coins</div>
                <div style={{ textAlign: 'center' }}>Comments</div>
                <div style={{ textAlign: 'center' }}>Followers</div>
                <div style={{ textAlign: 'center' }}>Badges</div>
              </div>

              {entries.slice(3).map((entry, i) => {
                const rank = i + 4
                return (
                  <div
                    key={entry.id}
                    onClick={() => router.push(`/${entry.username}`)}
                    style={{
                      display: 'grid', gridTemplateColumns: '60px 1fr 100px 100px 100px 100px 80px',
                      padding: '12px 20px', borderBottom: i < entries.length - 4 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                      fontSize: '14px', gap: '12px', alignItems: 'center', cursor: 'pointer',
                      transition: 'background 0.15s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <div style={{ textAlign: 'center', fontWeight: 600, color: 'rgba(255,255,255,0.4)' }}>
                      #{rank}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{
                        width: '32px', height: '32px', borderRadius: '50%', flexShrink: 0,
                        background: entry.avatar_url ? 'transparent' : 'rgba(255,255,255,0.08)',
                        overflow: 'hidden',
                      }}>
                        {entry.avatar_url ? (
                          <img src={entry.avatar_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', color: 'rgba(255,255,255,0.4)' }}>
                            {entry.username[0]?.toUpperCase() || '?'}
                          </div>
                        )}
                      </div>
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: 500 }}>{entry.display_name || entry.username}</div>
                        <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.35)' }}>@{entry.username}</div>
                      </div>
                    </div>

                    <div style={{ textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                      </svg>
                      {formatNumber(entry.view_count)}
                    </div>

                    <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.6)' }}>
                      {formatNumber(entry.coins || 0)}
                    </div>

                    <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)' }}>
                      -
                    </div>

                    <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)' }}>
                      -
                    </div>

                    <div style={{ textAlign: 'center' }}>
                      {entry.badges && entry.badges.length > 0 ? (
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '2px' }}>
                          {entry.badges.slice(0, 2).map((b, bi) => (
                            <span key={bi} style={{ fontSize: '16px' }} title={b.name}>{b.icon}</span>
                          ))}
                          {entry.badges.length > 2 && (
                            <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)' }}>+{entry.badges.length - 2}</span>
                          )}
                        </div>
                      ) : (
                        <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '12px' }}>None</span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            {entries.length === 0 && (
              <div style={{ textAlign: 'center', padding: '60px', color: 'rgba(255,255,255,0.3)' }}>
                No profiles found yet. Be the first!
              </div>
            )}
          </>
        )}
      </main>

      <footer style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '48px 32px 24px', marginTop: '48px' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '32px' }}>
          <div>
            <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px' }}>General</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <a href="/shop" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '14px' }}>Pricing & Shop</a>
              <a href="/dashboard" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '14px' }}>Redeem Code</a>
              <a href="/leaderboard" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '14px' }}>Leaderboard</a>
              <a href="https://status.frozi.lol" target="_blank" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '14px' }}>Website Status</a>
              <a href="/partners" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '14px' }}>Partners</a>
            </div>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px' }}>Authentication</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <a href="/auth/login" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '14px' }}>Login</a>
              <a href="/auth/register" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '14px' }}>Register</a>
              <a href="/auth/forgot-password" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '14px' }}>Forgot Password</a>
            </div>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px' }}>Contact</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <a href="mailto:support@frozi.lol" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '14px' }}>support@frozi.lol</a>
              <a href="https://discord.gg/ttURmxuR4T" target="_blank" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '14px' }}>Discord</a>
            </div>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px' }}>Legal</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <a href="/privacy" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '14px' }}>Privacy Policy</a>
              <a href="/terms" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '14px' }}>Terms of Service</a>
              <a href="/support" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '14px' }}>Support Page</a>
            </div>
          </div>
        </div>
        <div style={{ maxWidth: '1000px', margin: '32px auto 0', paddingTop: '24px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.3)' }}>&copy; 2026 frozi.lol - All rights reserved.</div>
          <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.3)' }}>Built with <span style={{ color: '#4DA6FF' }}>&#9829;</span> by Yolo Services</div>
        </div>
      </footer>
    </div>
  )
}
