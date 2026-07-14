'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Profile } from '@/lib/types'

const tabs = ['General', 'Background', 'Font', 'Cursor', 'Music', 'Badges']

export default function CustomizePage() {
  const supabase = createClient()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [activeTab, setActiveTab] = useState('General')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return
      supabase.from('profiles').select('*').eq('id', user.id).single().then(({ data }) => {
        if (data) setProfile(data as Profile)
      })
    })
  }, [])

  const update = async (updates: Partial<Profile>) => {
    if (!profile) return
    setSaving(true)
    setSaved(false)
    setProfile({ ...profile, ...updates })
    const res = await fetch('/api/profiles', {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    })
    if (res.ok) { setSaved(true); setTimeout(() => setSaved(false), 2000) }
    setSaving(false)
  }

  if (!profile) return <div style={{ padding: '40px', textAlign: 'center', color: 'rgba(255,255,255,0.5)' }}>Loading...</div>

  return (
    <div>
      <div style={{ display: 'flex', gap: '4px', marginBottom: '24px', flexWrap: 'wrap' }}>
        {tabs.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            style={{
              padding: '8px 16px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: 500,
              background: activeTab === tab ? 'rgba(77, 166, 255, 0.2)' : 'transparent',
              color: activeTab === tab ? '#4DA6FF' : 'rgba(255,255,255,0.6)',
            }}
          >{tab}</button>
        ))}
        <div style={{ flex: 1 }} />
        {saved && <span style={{ fontSize: '13px', color: '#05DF72' }}>Saved!</span>}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '600px' }}>
        {activeTab === 'General' && (
          <>
            <Field label="Display Name">
              <input value={profile.display_name || ''} onChange={e => setProfile({ ...profile, display_name: e.target.value })}
                onBlur={e => update({ display_name: e.target.value })}
                style={inputStyle} />
            </Field>
            <Field label="Username">
              <input value={profile.username || ''} onChange={e => setProfile({ ...profile, username: e.target.value })}
                onBlur={e => update({ username: e.target.value })}
                style={inputStyle} />
            </Field>
            <Field label="Bio">
              <textarea value={profile.bio || ''} onChange={e => setProfile({ ...profile, bio: e.target.value })}
                onBlur={e => update({ bio: e.target.value })}
                style={{ ...inputStyle, minHeight: '80px', resize: 'vertical' }} />
            </Field>
            <Field label="Avatar URL">
              <input value={profile.avatar_url || ''} onChange={e => setProfile({ ...profile, avatar_url: e.target.value })}
                onBlur={e => update({ avatar_url: e.target.value })}
                style={inputStyle} placeholder="https://example.com/avatar.png" />
            </Field>
            <Field label="Theme">
              <select value={profile.theme || 'dark'} onChange={e => update({ theme: e.target.value as Profile['theme'] })}
                style={inputStyle}>
                <option value="dark">Dark</option>
                <option value="light">Light</option>
              </select>
            </Field>
          </>
        )}

        {activeTab === 'Background' && (
          <>
            <Field label="Background Type">
              <select value={profile.background_type || 'color'} onChange={e => update({ background_type: e.target.value as Profile['background_type'] })}
                style={inputStyle}>
                <option value="color">Solid Color</option>
                <option value="gradient">Gradient</option>
                <option value="image">Image URL</option>
                <option value="video">Video URL</option>
              </select>
            </Field>
            <Field label="Background Value">
              <input value={profile.background_value || '#0a0a0a'}
                onChange={e => setProfile({ ...profile, background_value: e.target.value })}
                onBlur={e => update({ background_value: e.target.value })}
                style={inputStyle}
                placeholder="#0a0a0a or linear-gradient(...) or https://..." />
            </Field>
            <Field label="Banner URL">
              <input value={profile.banner_url || ''}
                onChange={e => setProfile({ ...profile, banner_url: e.target.value })}
                onBlur={e => update({ banner_url: e.target.value })}
                style={inputStyle} placeholder="https://example.com/banner.png" />
            </Field>
          </>
        )}

        {activeTab === 'Font' && (
          <Field label="Font Family">
            <input value={profile.font_family || ''} onChange={e => setProfile({ ...profile, font_family: e.target.value })}
              onBlur={e => update({ font_family: e.target.value })}
              style={inputStyle} placeholder="Arial, sans-serif" />
          </Field>
        )}

        {activeTab === 'Cursor' && (
          <Field label="Custom Cursor URL">
            <input value={profile.cursor_url || ''} onChange={e => setProfile({ ...profile, cursor_url: e.target.value })}
              onBlur={e => update({ cursor_url: e.target.value })}
              style={inputStyle} placeholder="https://example.com/cursor.png" />
          </Field>
        )}

        {activeTab === 'Music' && (
          <>
            <Field label="Music URL">
              <input value={profile.music_url || ''} onChange={e => setProfile({ ...profile, music_url: e.target.value })}
                onBlur={e => update({ music_url: e.target.value })}
                style={inputStyle} placeholder="https://example.com/song.mp3" />
            </Field>
            <Field label="Music Name">
              <input value={profile.music_name || ''} onChange={e => setProfile({ ...profile, music_name: e.target.value })}
                onBlur={e => update({ music_name: e.target.value })}
                style={inputStyle} placeholder="My Song" />
            </Field>
          </>
        )}

        {activeTab === 'Badges' && (
          <div>
            {(profile.badges || []).map((badge, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', marginBottom: '8px', border: '1px solid rgba(255,255,255,0.06)' }}>
                <span style={{ fontSize: '20px' }}>{badge.icon}</span>
                <span style={{ flex: 1, fontSize: '14px' }}>{badge.name}</span>
                <button onClick={() => update({ badges: profile.badges.filter((_, j) => j !== i) })}
                  style={{ background: 'none', border: 'none', color: '#ff4444', cursor: 'pointer', fontSize: '16px' }}>✕</button>
              </div>
            ))}
            <AddForm
              placeholderName="Badge name"
              placeholderIcon="Icon (emoji)"
              onAdd={(name, icon) => update({ badges: [...(profile.badges || []), { name, icon }] })}
            />
          </div>
        )}
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: '13px', color: 'rgba(255,255,255,0.45)', marginBottom: '6px' }}>{label}</label>
      {children}
    </div>
  )
}

function AddForm({ placeholderName, placeholderIcon, onAdd }: { placeholderName: string; placeholderIcon: string; onAdd: (name: string, icon: string) => void }) {
  const [name, setName] = useState('')
  const [icon, setIcon] = useState('')
  return (
    <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
      <input placeholder={placeholderName} value={name} onChange={e => setName(e.target.value)} style={{ ...inputStyle, flex: 1 }} />
      <input placeholder={placeholderIcon} value={icon} onChange={e => setIcon(e.target.value)} style={{ ...inputStyle, width: '80px' }} />
      <button onClick={() => { if (name && icon) { onAdd(name, icon); setName(''); setIcon('') } }}
        style={{ padding: '8px 16px', borderRadius: '10px', border: 'none', background: '#4DA6FF', color: '#fff', cursor: 'pointer', fontSize: '16px' }}>+</button>
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)',
  background: 'rgba(255,255,255,0.04)', color: '#fff', fontSize: '14px', outline: 'none', boxSizing: 'border-box',
}
