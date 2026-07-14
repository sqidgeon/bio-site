'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Profile, SocialLink, Badge } from '@/lib/types'
import Link from 'next/link'

export default function DashboardPage() {
  const supabase = createClient()
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [socialInput, setSocialInput] = useState({ platform: '', url: '', icon: '' })
  const [badgeInput, setBadgeInput] = useState({ name: '', icon: '' })

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return
      setUser(user)
      supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()
        .then(({ data }) => {
          if (data) setProfile(data as Profile)
          setLoading(false)
        })
    })
  }, [])

  const signInWithDiscord = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'discord',
      options: { redirectTo: `${location.origin}/auth/callback` },
    })
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    setUser(null)
    setProfile(null)
  }

  const updateProfile = async (updates: Partial<Profile>) => {
    setSaving(true)
    setSaved(false)
    const res = await fetch('/api/profiles', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    })
    if (res.ok) {
      const data = await res.json()
      setProfile(data)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    }
    setSaving(false)
  }

  const addSocial = () => {
    if (!socialInput.platform || !socialInput.url) return
    const links = [...(profile?.social_links || []), socialInput]
    updateProfile({ social_links: links as SocialLink[] })
    setSocialInput({ platform: '', url: '', icon: '' })
  }

  const removeSocial = (index: number) => {
    const links = (profile?.social_links || []).filter((_, i) => i !== index)
    updateProfile({ social_links: links })
  }

  const addBadge = () => {
    if (!badgeInput.name || !badgeInput.icon) return
    const badges = [...(profile?.badges || []), badgeInput]
    updateProfile({ badges: badges as Badge[] })
    setBadgeInput({ name: '', icon: '' })
  }

  const removeBadge = (index: number) => {
    const badges = (profile?.badges || []).filter((_, i) => i !== index)
    updateProfile({ badges })
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#0a0a0a] text-white p-4">
        <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
        <p className="mb-6 text-gray-400">Sign in to customize your bio page</p>
        <button
          onClick={signInWithDiscord}
          className="px-8 py-3 bg-[#5865F2] rounded-xl font-medium hover:bg-[#4752C4] transition-colors"
        >
          Sign in with Discord
        </button>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a] text-white">
        Loading...
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white p-4 md:p-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <div className="flex items-center gap-4">
            {saved && <span className="text-green-400 text-sm">Saved!</span>}
            <Link href={`/${profile?.username}`} className="text-sm text-blue-400 hover:underline">
              View Profile
            </Link>
            <button onClick={signOut} className="text-sm text-red-400 hover:underline">
              Sign Out
            </button>
          </div>
        </div>

        <div className="grid gap-6">
          <Section title="Profile Info">
            <Field label="Username">
              <input
                type="text"
                value={profile?.username || ''}
                onChange={e => setProfile(p => p ? { ...p, username: e.target.value } : null)}
                onBlur={e => updateProfile({ username: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white"
              />
            </Field>
            <Field label="Display Name">
              <input
                type="text"
                value={profile?.display_name || ''}
                onChange={e => setProfile(p => p ? { ...p, display_name: e.target.value } : null)}
                onBlur={e => updateProfile({ display_name: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white"
              />
            </Field>
            <Field label="Bio">
              <textarea
                value={profile?.bio || ''}
                onChange={e => setProfile(p => p ? { ...p, bio: e.target.value } : null)}
                onBlur={e => updateProfile({ bio: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white"
                rows={3}
              />
            </Field>
            <Field label="Avatar URL">
              <input
                type="text"
                value={profile?.avatar_url || ''}
                onChange={e => setProfile(p => p ? { ...p, avatar_url: e.target.value } : null)}
                onBlur={e => updateProfile({ avatar_url: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white"
              />
            </Field>
          </Section>

          <Section title="Appearance">
            <Field label="Background Type">
              <select
                value={profile?.background_type || 'color'}
                onChange={e => {
                  const val = e.target.value as Profile['background_type']
                  setProfile(p => p ? { ...p, background_type: val } : null)
                  updateProfile({ background_type: val })
                }}
                className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white"
              >
                <option value="color">Solid Color</option>
                <option value="gradient">Gradient</option>
                <option value="image">Image</option>
                <option value="video">Video</option>
              </select>
            </Field>
            <Field label="Background Value (color/gradient/url)">
              <input
                type="text"
                value={profile?.background_value || ''}
                onChange={e => setProfile(p => p ? { ...p, background_value: e.target.value } : null)}
                onBlur={e => updateProfile({ background_value: e.target.value })}
                placeholder="#0a0a0a or linear-gradient(...) or https://..."
                className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white"
              />
            </Field>
            <Field label="Accent Color">
              <input
                type="text"
                value={profile?.accent_color || '#5865F2'}
                onChange={e => setProfile(p => p ? { ...p, accent_color: e.target.value } : null)}
                onBlur={e => updateProfile({ accent_color: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white"
              />
            </Field>
            <Field label="Theme">
              <select
                value={profile?.theme || 'dark'}
                onChange={e => {
                  const val = e.target.value as Profile['theme']
                  setProfile(p => p ? { ...p, theme: val } : null)
                  updateProfile({ theme: val })
                }}
                className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white"
              >
                <option value="dark">Dark</option>
                <option value="light">Light</option>
              </select>
            </Field>
            <Field label="Custom Cursor URL">
              <input
                type="text"
                value={profile?.cursor_url || ''}
                onChange={e => setProfile(p => p ? { ...p, cursor_url: e.target.value } : null)}
                onBlur={e => updateProfile({ cursor_url: e.target.value })}
                placeholder="https://example.com/cursor.png"
                className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white"
              />
            </Field>
            <Field label="Font Family">
              <input
                type="text"
                value={profile?.font_family || ''}
                onChange={e => setProfile(p => p ? { ...p, font_family: e.target.value } : null)}
                onBlur={e => updateProfile({ font_family: e.target.value })}
                placeholder="Arial, sans-serif"
                className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white"
              />
            </Field>
          </Section>

          <Section title="Music">
            <Field label="Music URL">
              <input
                type="text"
                value={profile?.music_url || ''}
                onChange={e => setProfile(p => p ? { ...p, music_url: e.target.value } : null)}
                onBlur={e => updateProfile({ music_url: e.target.value })}
                placeholder="https://example.com/song.mp3"
                className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white"
              />
            </Field>
            <Field label="Music Name">
              <input
                type="text"
                value={profile?.music_name || ''}
                onChange={e => setProfile(p => p ? { ...p, music_name: e.target.value } : null)}
                onBlur={e => updateProfile({ music_name: e.target.value })}
                placeholder="My Song"
                className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white"
              />
            </Field>
          </Section>

          <Section title="Social Links">
            <div className="flex flex-col gap-2">
              {profile?.social_links?.map((link, i) => (
                <div key={i} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5">
                  <span className="text-sm font-medium flex-1">{link.platform}</span>
                  <span className="text-xs text-gray-400 truncate max-w-[200px]">{link.url}</span>
                  <button onClick={() => removeSocial(i)} className="text-red-400 text-sm">✕</button>
                </div>
              ))}
              <div className="flex gap-2 mt-2">
                <input
                  placeholder="Platform"
                  value={socialInput.platform}
                  onChange={e => setSocialInput(s => ({ ...s, platform: e.target.value }))}
                  className="flex-1 px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white text-sm"
                />
                <input
                  placeholder="URL"
                  value={socialInput.url}
                  onChange={e => setSocialInput(s => ({ ...s, url: e.target.value }))}
                  className="flex-[2] px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white text-sm"
                />
                <button onClick={addSocial} className="px-4 py-2 bg-blue-500 rounded-lg text-sm">+</button>
              </div>
            </div>
          </Section>

          <Section title="Badges">
            <div className="flex flex-col gap-2">
              {profile?.badges?.map((badge, i) => (
                <div key={i} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5">
                  <span className="text-sm">{badge.icon}</span>
                  <span className="text-sm flex-1">{badge.name}</span>
                  <button onClick={() => removeBadge(i)} className="text-red-400 text-sm">✕</button>
                </div>
              ))}
              <div className="flex gap-2 mt-2">
                <input
                  placeholder="Name"
                  value={badgeInput.name}
                  onChange={e => setBadgeInput(b => ({ ...b, name: e.target.value }))}
                  className="flex-1 px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white text-sm"
                />
                <input
                  placeholder="Icon (emoji)"
                  value={badgeInput.icon}
                  onChange={e => setBadgeInput(b => ({ ...b, icon: e.target.value }))}
                  className="w-20 px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white text-sm"
                />
                <button onClick={addBadge} className="px-4 py-2 bg-blue-500 rounded-lg text-sm">+</button>
              </div>
            </div>
          </Section>
        </div>
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="p-4 rounded-xl bg-white/5 border border-white/10">
      <h2 className="text-lg font-semibold mb-4">{title}</h2>
      <div className="flex flex-col gap-3">{children}</div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm text-gray-400 mb-1">{label}</label>
      {children}
    </div>
  )
}
