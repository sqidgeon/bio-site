'use client'

import { useEffect, useRef, useState } from 'react'
import type { Profile } from '@/lib/types'

export default function ProfilePageClient({ profile }: { profile: Profile }) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [viewCount, setViewCount] = useState(profile.view_count)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    fetch(`/api/views/${profile.username}`, { method: 'POST' })
      .then(res => res.json())
      .then(data => { if (data.view_count) setViewCount(data.view_count) })
      .catch(() => {})
  }, [profile.username])

  const toggleMusic = () => {
    if (!audioRef.current) return
    if (isPlaying) { audioRef.current.pause() } else { audioRef.current.play() }
    setIsPlaying(!isPlaying)
  }

  const bgStyle: React.CSSProperties = {}
  if (profile.background_type === 'color') { bgStyle.backgroundColor = profile.background_value }
  else if (profile.background_type === 'gradient') { bgStyle.backgroundImage = profile.background_value }
  else if (profile.background_type === 'image' && profile.banner_url) {
    bgStyle.backgroundImage = `url(${profile.banner_url})`
    bgStyle.backgroundSize = 'cover'; bgStyle.backgroundPosition = 'center'
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '16px', position: 'relative', overflow: 'hidden', ...bgStyle, fontFamily: profile.font_family || undefined, color: profile.theme === 'light' ? '#111' : '#fff' }}>
      {profile.background_type === 'video' && profile.background_value && (
        <video autoPlay muted loop playsInline style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 0 }} src={profile.background_value} />
      )}
      <div style={{ position: 'absolute', inset: 0, zIndex: 1, backgroundColor: profile.theme === 'dark' ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.4)' }} />
      {profile.cursor_url && mounted && <style>{`* { cursor: url(${profile.cursor_url}), auto !important; }`}</style>}

      <div style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', width: '100%', maxWidth: '384px' }}>
        {profile.avatar_url && (
          <div style={{ width: '96px', height: '96px', borderRadius: '50%', overflow: 'hidden', border: '4px solid rgba(255,255,255,0.3)', boxShadow: '0 4px 20px rgba(0,0,0,0.3)' }}>
            <img src={profile.avatar_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        )}
        <h1 style={{ fontSize: '24px', fontWeight: 700, textAlign: 'center', textShadow: '0 2px 10px rgba(0,0,0,0.3)' }}>{profile.display_name || profile.username}</h1>
        {profile.bio && <p style={{ textAlign: 'center', fontSize: '14px', opacity: 0.8, maxWidth: '280px' }}>{profile.bio}</p>}

        {profile.badges?.length > 0 && (
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
            {profile.badges.map((badge, i) => (
              <div key={i} style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px' }} title={badge.name}>
                {badge.icon}
              </div>
            ))}
          </div>
        )}

        {profile.social_links?.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%' }}>
            {profile.social_links.map((link, i) => {
              const platformColors: Record<string, string> = { discord: '#5865F2', github: '#333', youtube: '#FF0000', tiktok: '#000', twitter: '#1DA1F2', instagram: '#E4405F', telegram: '#0088CC', spotify: '#1DB954' }
              return (
                <a key={i} href={link.url} target="_blank" rel="noopener noreferrer"
                  style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', borderRadius: '12px', backdropFilter: 'blur(12px)', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.1)', textDecoration: 'none', color: '#fff', transition: 'all 0.2s' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: platformColors[link.platform] || '#666', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 'bold', flexShrink: 0 }}>
                    {link.platform.slice(0, 2).toUpperCase()}
                  </div>
                  <span style={{ fontSize: '14px', fontWeight: 500 }}>{link.platform}</span>
                </a>
              )
            })}
          </div>
        )}

        {profile.music_url && (
          <button onClick={toggleMusic}
            style={{ padding: '10px 24px', borderRadius: '24px', backdropFilter: 'blur(12px)', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', cursor: 'pointer', fontSize: '14px' }}>
            {isPlaying ? '⏸ Pause' : '▶ Play'} {profile.music_name || 'Music'}
          </button>
        )}

        <div style={{ fontSize: '12px', opacity: 0.5, marginTop: '16px' }}>{viewCount.toLocaleString()} views</div>
      </div>

      {profile.music_url && <audio ref={audioRef} src={profile.music_url} loop />}
    </div>
  )
}
