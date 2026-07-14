'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Profile, Widget, WidgetType } from '@/lib/types'

const WIDGET_DEFS: { type: WidgetType; label: string; description: string; example?: string; icon: string }[] = [
  { type: 'time-weather', label: 'Time & Weather', description: 'Display local city time and optional weather.', example: 'Newcastle upon Tyne, United Kingdom · Partly cloudy · 17C (62F) · Tue 14 Jul, 20:29:11 (GMT+1)', icon: '⛅' },
  { type: 'audio-player', label: 'Audio Player', description: 'Display currently playing audio.', icon: '🎵' },
  { type: 'discord', label: 'Discord', description: 'Display your Discord server card.', example: '167 Members, 32 Online', icon: '💬' },
  { type: 'github', label: 'GitHub', description: 'Display your GitHub profile.', example: '25 Repos, 0 Followers', icon: '🐙' },
  { type: 'instagram', label: 'Instagram', description: 'Display your Instagram profile.', icon: '📷' },
  { type: 'roblox', label: 'Roblox', description: 'Display your Roblox profile.', icon: '🎮' },
  { type: 'simple-image', label: 'Simple Image', description: 'Display a simple image.', icon: '🖼️' },
  { type: 'spotify', label: 'Spotify', description: 'Display Spotify artist, track, playlist etc.', icon: '🎧' },
  { type: 'tiktok', label: 'TikTok', description: 'Display your TikTok profile.', icon: '🎵' },
  { type: 'twitch', label: 'Twitch', description: 'Display your Twitch channel profile.', icon: '📺' },
  { type: 'twitter', label: 'Twitter/X', description: 'Display your Twitter (X) profile.', icon: '🐦' },
  { type: 'youtube', label: 'YouTube', description: 'Display your YouTube channel profile.', icon: '▶️' },
  { type: 'youtube-video', label: 'YouTube Video', description: 'Display your chosen YouTube video.', icon: '🎬' },
  { type: 'apple-music', label: 'Apple Music', description: 'Music widget', icon: '🍎' },
  { type: 'badges', label: 'Badges', description: 'Display your badges', icon: '🏅' },
  { type: 'comments', label: 'Comments', description: 'Display comments', icon: '💭' },
  { type: 'about-me', label: 'About Me', description: 'Custom widget for About Me page', icon: '👤' },
]

const WIDGET_ICONS: Record<string, string> = {
  'time-weather': '⛅', 'audio-player': '🎵', 'discord': '💬', 'github': '🐙',
  'instagram': '📷', 'roblox': '🎮', 'simple-image': '🖼️', 'spotify': '🎧',
  'tiktok': '🎵', 'twitch': '📺', 'twitter': '🐦', 'youtube': '▶️',
  'youtube-video': '🎬', 'apple-music': '🍎', 'badges': '🏅', 'comments': '💭', 'about-me': '👤',
}

let _widgetIdCounter = Date.now()
function genId() { return 'w_' + (++_widgetIdCounter).toString(36) }

export default function WidgetsPage() {
  const supabase = createClient()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [saving, setSaving] = useState(false)
  const [showPicker, setShowPicker] = useState(false)
  const [cols, setCols] = useState<1 | 2>(2)
  const [hideWatermarks, setHideWatermarks] = useState(false)
  const [aboutMeWidgets, setAboutMeWidgets] = useState<string[]>([])
  const [aboutMeOpen, setAboutMeOpen] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return
      supabase.from('profiles').select('*').eq('id', user.id).single().then(({ data }) => {
        if (data) {
          const p = data as Profile
          setProfile(p)
          if (Array.isArray(p.widgets)) {
            setAboutMeWidgets(p.widgets.filter(x => x.type === 'about-me').map(x => x.id))
          }
        }
      })
    })
  }, [])

  const widgetList: Widget[] = Array.isArray(profile?.widgets) ? profile.widgets : []

  const update = async (updates: Partial<Profile>) => {
    if (!profile) return
    setSaving(true)
    const res = await fetch('/api/profiles', {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    })
    if (res.ok) {
      const data = await res.json()
      setProfile(data)
      if (updates.widgets && Array.isArray(data.widgets)) {
        setAboutMeWidgets(data.widgets.filter((x: Widget) => x.type === 'about-me').map((x: Widget) => x.id))
      }
    }
    setSaving(false)
  }

  const setWidgets = (list: Widget[]) => {
    update({ widgets: list })
  }

  const addWidget = (type: WidgetType) => {
    const def = WIDGET_DEFS.find(d => d.type === type)
    const w: Widget = { id: genId(), type, title: def?.label || type, enabled: true, data: {} }
    setWidgets([...widgetList, w])
    setShowPicker(false)
  }

  const removeWidget = (id: string) => {
    setWidgets(widgetList.filter(w => w.id !== id))
  }

  const toggleEnabled = (id: string) => {
    setWidgets(widgetList.map(w => w.id === id ? { ...w, enabled: !w.enabled } : w))
  }

  const editWidget = (id: string) => {
    const w = widgetList.find(x => x.id === id)
    if (!w) return
    const settings = WIDGET_SETTINGS[w.type]
    if (settings) settings(w)
  }

  const selectAllWidgets = () => {
    setWidgets(widgetList.map(w => ({ ...w, enabled: true })))
  }

  const selectNoneWidgets = () => {
    setWidgets(widgetList.map(w => ({ ...w, enabled: false })))
  }

  const toggleAboutMeWidget = (wid: string) => {
    const next = aboutMeWidgets.includes(wid) ? aboutMeWidgets.filter(x => x !== wid) : [...aboutMeWidgets, wid]
    setAboutMeWidgets(next)
  }

  const addedTypes = new Set(widgetList.map(w => w.type))

  if (!profile) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: 'rgba(255,255,255,0.5)' }}>
        Loading...
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', padding: '6px 12px', border: '1px solid rgba(255,255,255,0.06)' }}>
          <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)' }}>Columns</span>
          <button onClick={() => setCols(1)}
            style={{
              padding: '4px 12px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: 500,
              background: cols === 1 ? '#4DA6FF' : 'rgba(255,255,255,0.06)', color: cols === 1 ? '#fff' : 'rgba(255,255,255,0.5)',
            }}>1</button>
          <button onClick={() => setCols(2)}
            style={{
              padding: '4px 12px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: 500,
              background: cols === 2 ? '#4DA6FF' : 'rgba(255,255,255,0.06)', color: cols === 2 ? '#fff' : 'rgba(255,255,255,0.5)',
            }}>2</button>
        </div>

        <button onClick={() => setHideWatermarks(!hideWatermarks)}
          style={{
            display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)',
            background: 'rgba(255,255,255,0.03)', color: '#fff', cursor: 'pointer', fontSize: '13px', lineHeight: '1',
          }}>
          <div style={{
            width: '18px', height: '18px', borderRadius: '4px', border: '2px solid rgba(255,255,255,0.2)',
            background: hideWatermarks ? '#4DA6FF' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.15s',
          }}>
            {hideWatermarks && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3"><polyline points="20 6 9 17 4 12" /></svg>}
          </div>
          Hide widget watermarks
        </button>

        <button onClick={() => setAboutMeOpen(!aboutMeOpen)}
          style={{
            display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)',
            background: 'rgba(255,255,255,0.03)', color: '#fff', cursor: 'pointer', fontSize: '13px', lineHeight: '1',
          }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
          </svg>
          Select widgets shown in 'About Me' page
        </button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
        <button onClick={selectAllWidgets}
          style={{ padding: '6px 14px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: 500, background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.6)' }}>
          Select all
        </button>
        <button onClick={selectNoneWidgets}
          style={{ padding: '6px 14px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: 500, background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.6)' }}>
          Select none
        </button>
        <button onClick={() => setShowPicker(true)}
          style={{
            padding: '8px 20px', borderRadius: '10px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: 600,
            background: 'linear-gradient(135deg, #4DA6FF, #7B61FF)', color: '#fff', marginLeft: 'auto',
          }}>
          Open widget picker ({widgetList.length} selected)
        </button>
      </div>

      {aboutMeOpen && (
        <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '16px', padding: '20px', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ fontSize: '16px', fontWeight: 500, marginBottom: '12px' }}>About Me Widget Selection</div>
          <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)', marginBottom: '16px' }}>
            Choose which widgets appear on your About Me page.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {widgetList.filter(w => w.type !== 'about-me').map(w => {
              const selected = aboutMeWidgets.includes(w.id)
              return (
                <label key={w.id}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 14px',
                    borderRadius: '10px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)',
                    cursor: 'pointer', fontSize: '14px',
                  }}>
                  <div style={{
                    width: '20px', height: '20px', borderRadius: '4px', border: '2px solid rgba(255,255,255,0.2)',
                    background: selected ? '#4DA6FF' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0, transition: 'all 0.15s',
                  }}>
                    {selected && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3"><polyline points="20 6 9 17 4 12" /></svg>}
                  </div>
                  <span style={{ fontSize: '16px' }}>{WIDGET_ICONS[w.type] || '📦'}</span>
                  <span style={{ flex: 1, color: selected ? '#fff' : 'rgba(255,255,255,0.5)', fontWeight: selected ? 500 : 400 }}>{w.title}</span>
                  <input type="checkbox" checked={selected} onChange={() => toggleAboutMeWidget(w.id)}
                    style={{ display: 'none' }} />
                </label>
              )
            })}
            {widgetList.filter(w => w.type !== 'about-me').length === 0 && (
              <div style={{ padding: '24px', textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: '13px' }}>
                No widgets yet. Add some widgets first.
              </div>
            )}
          </div>
        </div>
      )}

      <div style={{ fontSize: '18px', fontWeight: 600, marginTop: '8px' }}>Your Widgets</div>

      {widgetList.length === 0 ? (
        <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '16px', padding: '48px 24px', textAlign: 'center', border: '1px dashed rgba(255,255,255,0.08)' }}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" style={{ marginBottom: '16px' }}>
            <rect x="3" y="3" width="8" height="8" rx="1" /><rect x="13" y="3" width="8" height="4" rx="1" /><rect x="13" y="11" width="8" height="10" rx="1" /><rect x="3" y="15" width="8" height="6" rx="1" />
          </svg>
          <div style={{ fontSize: '15px', color: 'rgba(255,255,255,0.4)', marginBottom: '4px' }}>No widgets added yet</div>
          <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.25)', marginBottom: '20px' }}>Click "Open widget picker" to add your first widget.</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: cols === 2 ? '1fr 1fr' : '1fr', gap: '10px' }}>
          {widgetList.map(w => {
            const def = WIDGET_DEFS.find(d => d.type === w.type)
            return (
              <div key={w.id}
                style={{
                  display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 16px',
                  borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
                  opacity: w.enabled ? 1 : 0.4,
                }}>
                <div style={{
                  width: '38px', height: '38px', borderRadius: '10px',
                  background: w.enabled ? 'rgba(77,166,255,0.15)' : 'rgba(255,255,255,0.04)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', flexShrink: 0,
                }}>
                  {WIDGET_ICONS[w.type] || '📦'}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '14px', fontWeight: 500, color: w.enabled ? '#fff' : 'rgba(255,255,255,0.4)' }}>
                    {w.title}
                  </div>
                  <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', textTransform: 'capitalize' }}>
                    {w.type.replace(/-/g, ' ')}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <button onClick={() => toggleEnabled(w.id)}
                    style={{
                      padding: '6px 12px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontSize: '11px', fontWeight: 500,
                      background: w.enabled ? 'rgba(5,223,114,0.15)' : 'rgba(255,255,255,0.06)',
                      color: w.enabled ? '#05DF72' : 'rgba(255,255,255,0.4)',
                    }}>
                    {w.enabled ? 'Enabled' : 'Disabled'}
                  </button>
                  <button onClick={() => editWidget(w.id)}
                    style={{
                      padding: '6px 12px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontSize: '11px', fontWeight: 500,
                      background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.6)',
                    }}>
                    Edit
                  </button>
                  <button onClick={() => removeWidget(w.id)}
                    style={{
                      padding: '6px 10px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontSize: '13px',
                      background: 'rgba(255,68,68,0.1)', color: '#ff4444', lineHeight: '1',
                    }}>
                    ✕
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div style={{ fontSize: '18px', fontWeight: 600, marginTop: '16px' }}>Widget Picker</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>
        {WIDGET_DEFS.map(def => {
          const added = addedTypes.has(def.type)
          return (
            <div key={def.type}
              style={{
                background: 'rgba(255,255,255,0.03)', borderRadius: '16px', padding: '20px',
                border: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column', gap: '10px',
                opacity: added ? 0.5 : 1,
              }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{
                  width: '40px', height: '40px', borderRadius: '12px',
                  background: added ? 'rgba(255,255,255,0.04)' : 'rgba(77,166,255,0.12)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', flexShrink: 0,
                }}>
                  {def.icon}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '15px', fontWeight: 600 }}>{def.label}</div>
                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', lineHeight: '1.4' }}>{def.description}</div>
                </div>
              </div>
              {def.example && (
                <div style={{
                  fontSize: '11px', color: 'rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.03)',
                  padding: '8px 10px', borderRadius: '8px', lineHeight: '1.4',
                }}>
                  {def.example}
                </div>
              )}
              <button onClick={() => addWidget(def.type)} disabled={added}
                style={{
                  padding: '8px 16px', borderRadius: '8px', border: 'none', cursor: added ? 'default' : 'pointer',
                  fontSize: '12px', fontWeight: 600, width: '100%', marginTop: '4px',
                  background: added ? 'rgba(255,255,255,0.04)' : 'linear-gradient(135deg, #4DA6FF, #7B61FF)',
                  color: added ? 'rgba(255,255,255,0.3)' : '#fff',
                }}>
                {added ? 'Added' : '+ Add Widget'}
              </button>
            </div>
          )
        })}
      </div>

      {saving && (
        <div style={{ position: 'fixed', bottom: '24px', right: '24px', padding: '12px 24px', borderRadius: '12px', background: '#4DA6FF', color: '#fff', fontSize: '14px', fontWeight: 500, zIndex: 50 }}>
          Saving...
        </div>
      )}
    </div>
  )
}

const WIDGET_SETTINGS: Record<string, (w: Widget) => void> = {
  'time-weather': (w) => alert('Time & Weather settings'),
  'audio-player': (w) => alert('Audio Player settings'),
  'discord': (w) => alert('Discord settings'),
  'github': (w) => alert('GitHub settings'),
  'instagram': (w) => alert('Instagram settings'),
  'roblox': (w) => alert('Roblox settings'),
  'simple-image': (w) => alert('Simple Image settings'),
  'spotify': (w) => alert('Spotify settings'),
  'tiktok': (w) => alert('TikTok settings'),
  'twitch': (w) => alert('Twitch settings'),
  'twitter': (w) => alert('Twitter/X settings'),
  'youtube': (w) => alert('YouTube settings'),
  'youtube-video': (w) => alert('YouTube Video settings'),
  'apple-music': (w) => alert('Apple Music settings'),
  'badges': (w) => alert('Badges settings'),
  'comments': (w) => alert('Comments settings'),
  'about-me': (w) => alert('About Me settings'),
}
