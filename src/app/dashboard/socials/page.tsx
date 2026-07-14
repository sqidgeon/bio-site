'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Profile, SocialLink } from '@/lib/types'

const PLATFORMS = [
  'Apple Music', 'Battle.net', 'Behance', 'Bitcoin', 'Buy Me a Coffee',
  'Cash App', 'Crypto', 'Custom URL', 'Deezer', 'Discord', 'Dogecoin',
  'Dribbble', 'Email', 'Ethereum', 'Facebook', 'Figma', 'GitHub',
  'Instagram', 'Kick', 'Ko-fi', 'LinkedIn', 'Litecoin', 'Medium',
  'Monero', 'NameMC', 'OnlyFans', 'Patreon', 'PayPal', 'Pinterest',
  'Reddit', 'Roblox', 'Signal', 'Snapchat', 'Solana', 'SoundCloud',
  'Spotify', 'Steam', 'Supercell', 'Telegram', 'Threads', 'Tidal',
  'TikTok', 'Tipply', 'Twitch', 'Twitter/X', 'Vinted', 'WhatsApp', 'Xbox', 'YouTube',
]

const DOMAINS = ['feds.lol', 'guns.lol', 'miwa.lol', 'noko.lol', 'frozi.lol']

export default function SocialsPage() {
  const supabase = createClient()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [showPicker, setShowPicker] = useState(false)
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editUrl, setEditUrl] = useState('')
  const [editDomain, setEditDomain] = useState('frozi.lol')
  const [editEnabled, setEditEnabled] = useState(true)

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return
      supabase.from('profiles').select('*').eq('id', user.id).single().then(({ data }) => {
        if (data) setProfile(data as Profile)
      })
    })
  }, [])

  const update = async (social_links: SocialLink[]) => {
    if (!profile) return
    setProfile({ ...profile, social_links })
    await fetch('/api/profiles', {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ social_links }),
    })
  }

  const addSocial = (platform: string) => {
    if (!profile) return
    const links = profile.social_links || []
    if (links.find(l => l.platform === platform)) return
    update([...links, { platform, url: '', icon: platform.toLowerCase().replace(/\s/g, ''), title: platform, enabled: true, domain: 'frozi.lol' }])
    setShowPicker(false)
  }

  const remove = (i: number) => {
    update((profile?.social_links || []).filter((_, j) => j !== i))
  }

  const startEdit = (i: number) => {
    const link = profile?.social_links[i]
    if (!link) return
    setEditingIndex(i)
    setEditTitle(link.title || link.platform)
    setEditUrl(link.url || '')
    setEditDomain(link.domain || 'frozi.lol')
    setEditEnabled(link.enabled ?? true)
  }

  const saveEdit = () => {
    if (editingIndex === null || !profile) return
    const links = [...profile.social_links]
    links[editingIndex] = { ...links[editingIndex], title: editTitle, url: editUrl, domain: editDomain, enabled: editEnabled }
    update(links)
    setEditingIndex(null)
  }

  const toggleEnabled = (i: number) => {
    if (!profile) return
    const links = [...profile.social_links]
    links[i] = { ...links[i], enabled: !(links[i].enabled ?? true) }
    update(links)
  }

  if (!profile) return <div style={{ padding: '40px', textAlign: 'center', color: 'rgba(255,255,255,0.5)' }}>Loading...</div>

  const links = profile.social_links || []

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div style={{ fontSize: '16px', color: 'rgba(255,255,255,0.5)' }}>{links.length} social link{links.length !== 1 ? 's' : ''}</div>
        <div style={{ position: 'relative' }}>
          <button onClick={() => setShowPicker(!showPicker)}
            style={{ padding: '10px 20px', borderRadius: '10px', border: 'none', background: '#4DA6FF', color: '#fff', cursor: 'pointer', fontSize: '14px', fontWeight: 500 }}>
            + Add Social
          </button>
          {showPicker && (
            <div style={{ position: 'absolute', top: '100%', right: 0, marginTop: '8px', width: '320px', maxHeight: '400px', overflow: 'auto', background: '#1a1a1a', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)', padding: '8px', zIndex: 50 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                {PLATFORMS.map(p => {
                  const exists = links.find(l => l.platform === p)
                  return (
                    <button key={p} onClick={() => addSocial(p)} disabled={!!exists}
                      style={{
                        padding: '6px 10px', borderRadius: '8px', border: 'none', cursor: exists ? 'not-allowed' : 'pointer',
                        fontSize: '12px', background: exists ? 'rgba(255,255,255,0.05)' : 'rgba(77,166,255,0.15)',
                        color: exists ? 'rgba(255,255,255,0.3)' : '#4DA6FF', opacity: exists ? 0.5 : 1,
                      }}>{p}</button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {links.map((link, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(77, 166, 255, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 'bold', color: '#4DA6FF', flexShrink: 0 }}>
              {link.platform.slice(0, 2).toUpperCase()}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '14px', fontWeight: 500, color: (link.enabled ?? true) ? '#fff' : 'rgba(255,255,255,0.3)' }}>{link.title || link.platform}</span>
                {link.domain && link.domain !== 'frozi.lol' && (
                  <span style={{ fontSize: '11px', padding: '2px 6px', borderRadius: '4px', background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.4)' }}>{link.domain}</span>
                )}
              </div>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{link.url || 'No URL set'}</div>
            </div>
            <button onClick={() => toggleEnabled(i)}
              style={{
                padding: '6px 12px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: 500,
                background: (link.enabled ?? true) ? 'rgba(5,223,114,0.15)' : 'rgba(255,255,255,0.06)',
                color: (link.enabled ?? true) ? '#05DF72' : 'rgba(255,255,255,0.4)',
              }}>
              {(link.enabled ?? true) ? 'Enabled' : 'Disabled'}
            </button>
            <button onClick={() => startEdit(i)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', fontSize: '14px' }}>Edit</button>
            <button onClick={() => remove(i)} style={{ background: 'none', border: 'none', color: '#ff4444', cursor: 'pointer', fontSize: '16px' }}>✕</button>
          </div>
        ))}
        {links.length === 0 && (
          <div style={{ padding: '40px', textAlign: 'center', color: 'rgba(255,255,255,0.4)', background: 'rgba(255,255,255,0.03)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ fontSize: '14px' }}>No social links yet. Click "+ Add Social" to get started.</div>
          </div>
        )}
      </div>

      {editingIndex !== null && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div style={{ background: '#1a1a1a', borderRadius: '16px', padding: '24px', width: '400px', maxWidth: '90vw', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px' }}>Edit {links[editingIndex]?.platform}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '16px' }}>
              <Field label="Link Title">
                <input value={editTitle} onChange={e => setEditTitle(e.target.value)} style={inputStyle} />
              </Field>
              <Field label="URL">
                <input value={editUrl} onChange={e => setEditUrl(e.target.value)} style={inputStyle} placeholder="https://" />
              </Field>
              <Field label="Domain">
                <select value={editDomain} onChange={e => setEditDomain(e.target.value)} style={inputStyle}>
                  {DOMAINS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </Field>
              <Field label="Enabled">
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button onClick={() => setEditEnabled(true)}
                    style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '13px', background: editEnabled ? '#4DA6FF' : 'rgba(255,255,255,0.06)', color: editEnabled ? '#fff' : 'rgba(255,255,255,0.5)' }}>Enabled</button>
                  <button onClick={() => setEditEnabled(false)}
                    style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '13px', background: !editEnabled ? '#ff4444' : 'rgba(255,255,255,0.06)', color: !editEnabled ? '#fff' : 'rgba(255,255,255,0.5)' }}>Disabled</button>
                </div>
              </Field>
            </div>
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
              <button onClick={() => setEditingIndex(null)} style={{ padding: '10px 20px', borderRadius: '10px', border: 'none', background: 'rgba(255,255,255,0.06)', color: '#fff', cursor: 'pointer', fontSize: '14px' }}>Cancel</button>
              <button onClick={saveEdit} style={{ padding: '10px 20px', borderRadius: '10px', border: 'none', background: '#4DA6FF', color: '#fff', cursor: 'pointer', fontSize: '14px' }}>Save</button>
            </div>
          </div>
        </div>
      )}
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

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)',
  background: 'rgba(255,255,255,0.04)', color: '#fff', fontSize: '14px', outline: 'none', boxSizing: 'border-box',
}
