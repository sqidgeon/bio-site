'use client'

import { useEffect, useRef, useState } from 'react'
import type { Profile } from '@/lib/types'

function SocialIcon({ platform }: { platform: string }) {
  const icons: Record<string, string> = {
    discord: '#5865F2',
    github: '#333',
    youtube: '#FF0000',
    tiktok: '#000',
    twitter: '#1DA1F2',
    instagram: '#E4405F',
    telegram: '#0088CC',
    spotify: '#1DB954',
    soundcloud: '#FF5500',
    twitch: '#9146FF',
    snapchat: '#FFFC00',
    reddit: '#FF4500',
    linkedin: '#0A66C2',
    website: '#666',
  }

  return (
    <div
      className="w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-bold"
      style={{ backgroundColor: icons[platform] || '#666' }}
    >
      {platform.slice(0, 2).toUpperCase()}
    </div>
  )
}

function BadgeIcon({ icon, name }: { icon: string; name: string }) {
  return (
    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white text-xs font-bold" title={name}>
      {icon}
    </div>
  )
}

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
    if (isPlaying) {
      audioRef.current.pause()
    } else {
      audioRef.current.play()
    }
    setIsPlaying(!isPlaying)
  }

  const bgStyle: React.CSSProperties = {}
  if (profile.background_type === 'color') {
    bgStyle.backgroundColor = profile.background_value
  } else if (profile.background_type === 'gradient') {
    bgStyle.backgroundImage = profile.background_value
  } else if (profile.background_type === 'image' && profile.banner_url) {
    bgStyle.backgroundImage = `url(${profile.banner_url})`
    bgStyle.backgroundSize = 'cover'
    bgStyle.backgroundPosition = 'center'
  }

  const fontFamily = profile.font_family || undefined

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden"
      style={{
        ...bgStyle,
        fontFamily,
        color: profile.theme === 'light' ? '#111' : '#fff',
      }}
    >
      {profile.background_type === 'video' && profile.background_value && (
        <video
          autoPlay muted loop playsInline
          className="absolute inset-0 w-full h-full object-cover z-0"
          src={profile.background_value}
        />
      )}

      <div
        className="absolute inset-0 z-[1]"
        style={{
          backgroundColor: profile.theme === 'dark' ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.4)',
        }}
      />

      {profile.cursor_url && mounted && (
        <style>{`* { cursor: url(${profile.cursor_url}), auto !important; }`}</style>
      )}

      <div className="relative z-10 flex flex-col items-center gap-4 w-full max-w-md">
        {profile.avatar_url && (
          <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white/30 shadow-lg">
            <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
          </div>
        )}

        <h1 className="text-2xl font-bold text-center">
          {profile.display_name || profile.username}
        </h1>

        {profile.bio && (
          <p className="text-center text-sm opacity-80 max-w-xs">
            {profile.bio}
          </p>
        )}

        {profile.badges.length > 0 && (
          <div className="flex gap-2 flex-wrap justify-center">
            {profile.badges.map((badge, i) => (
              <BadgeIcon key={i} icon={badge.icon} name={badge.name} />
            ))}
          </div>
        )}

        {profile.social_links.length > 0 && (
          <div className="flex flex-col gap-3 w-full">
            {profile.social_links.map((link, i) => (
              <a
                key={i}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 px-4 py-3 rounded-xl backdrop-blur-md bg-white/10 hover:bg-white/20 transition-all border border-white/10"
              >
                <SocialIcon platform={link.platform} />
                <span className="text-sm font-medium">{link.platform}</span>
              </a>
            ))}
          </div>
        )}

        {profile.music_url && (
          <button
            onClick={toggleMusic}
            className="mt-2 px-6 py-2 rounded-full backdrop-blur-md bg-white/10 hover:bg-white/20 transition-all border border-white/10 text-sm"
          >
            {isPlaying ? '⏸ Pause' : '▶ Play'} {profile.music_name || 'Music'}
          </button>
        )}

        <div className="text-xs opacity-50 mt-4">
          {viewCount.toLocaleString()} views
        </div>
      </div>

      {profile.music_url && (
        <audio ref={audioRef} src={profile.music_url} loop />
      )}
    </div>
  )
}
