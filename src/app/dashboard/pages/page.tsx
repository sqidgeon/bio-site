'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Profile, ProfileTab } from '@/lib/types'

const AVAILABLE_PAGES = [
  { id: 'about', label: 'About Me', type: 'about' as const },
  { id: 'gallery', label: 'Gallery', type: 'gallery' as const },
  { id: 'portfolio', label: 'Portfolio', type: 'portfolio' as const },
  { id: 'comments', label: 'Comments', type: 'comments' as const },
  { id: 'inventory', label: 'Inventory', type: 'inventory' as const },
  { id: 'premium', label: 'Premium', type: 'premium' as const },
  { id: 'collectible-cards', label: 'Collectible Cards', type: 'collectible-cards' as const },
]

const TAB_PLACEMENTS = ['Top', 'Left', 'Right', 'Bottom']

export default function PagesPage() {
  const supabase = createClient()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [saving, setSaving] = useState(false)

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
    setProfile({ ...profile, ...updates })
    await fetch('/api/profiles', {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    })
    setSaving(false)
  }

  const toggleTabsEnabled = () => {
    if (!profile) return
    update({ tabs_enabled: !profile.tabs_enabled })
  }

  const setTabsPlacement = (placement: 'top' | 'left' | 'right' | 'bottom') => {
    update({ tabs_placement: placement })
  }

  const togglePage = (pageId: string) => {
    if (!profile) return
    const tabs = [...(profile.profile_tabs || [])]
    const idx = tabs.findIndex(t => t.id === pageId)
    if (idx >= 0) {
      tabs[idx] = { ...tabs[idx], enabled: !tabs[idx].enabled }
    } else {
      const page = AVAILABLE_PAGES.find(p => p.id === pageId)
      if (page) tabs.push({ id: page.id, label: page.label, type: page.type, enabled: true })
    }
    update({ profile_tabs: tabs })
  }

  if (!profile) return <div style={{ padding: '40px', textAlign: 'center', color: 'rgba(255,255,255,0.5)' }}>Loading...</div>

  const tabs = profile.profile_tabs || []
  const activeScreens = tabs.filter(t => t.enabled).length
  const showcaseEnabled = tabs.find(t => t.id === 'collectible-cards')?.enabled ?? false

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '16px', padding: '20px', border: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div style={{ fontSize: '16px', fontWeight: 500 }}>Tabs Settings</div>
          <button onClick={toggleTabsEnabled}
            style={{
              padding: '8px 16px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: 500,
              background: profile.tabs_enabled ? 'rgba(5,223,114,0.15)' : 'rgba(255,255,255,0.06)',
              color: profile.tabs_enabled ? '#05DF72' : 'rgba(255,255,255,0.4)',
            }}>
            {profile.tabs_enabled ? 'Tabs Enabled' : 'Tabs Disabled'}
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <Field label="Tabs Placement">
            <div style={{ display: 'flex', gap: '8px' }}>
              {TAB_PLACEMENTS.map(p => (
                <button key={p} onClick={() => setTabsPlacement(p.toLowerCase() as 'top' | 'left' | 'right' | 'bottom')}
                  style={{
                    padding: '8px 16px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: 500,
                    background: profile.tabs_placement === p.toLowerCase() ? '#4DA6FF' : 'rgba(255,255,255,0.06)',
                    color: profile.tabs_placement === p.toLowerCase() ? '#fff' : 'rgba(255,255,255,0.5)',
                  }}>{p}</button>
              ))}
            </div>
          </Field>
        </div>
      </div>

      <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '16px', padding: '20px', border: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div style={{ fontSize: '16px', fontWeight: 500 }}>Available Pages</div>
          <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)' }}>{activeScreens} / {AVAILABLE_PAGES.length} enabled</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {AVAILABLE_PAGES.map(page => {
            const tab = tabs.find(t => t.id === page.id)
            const enabled = tab ? tab.enabled : false
            return (
              <div key={page.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.04)' }}>
                <div style={{
                  width: '36px', height: '36px', borderRadius: '10px',
                  background: enabled ? 'rgba(77,166,255,0.2)' : 'rgba(255,255,255,0.04)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={enabled ? '#4DA6FF' : 'rgba(255,255,255,0.3)'} strokeWidth="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" />
                  </svg>
                </div>
                <span style={{ flex: 1, fontSize: '14px', fontWeight: 500, color: enabled ? '#fff' : 'rgba(255,255,255,0.3)' }}>{page.label}</span>
                <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)', textTransform: 'capitalize' }}>{page.type.replace(/-/g, ' ')}</span>
                <button onClick={() => togglePage(page.id)}
                  style={{
                    padding: '6px 14px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: 500,
                    background: enabled ? 'rgba(5,223,114,0.15)' : 'rgba(255,255,255,0.06)',
                    color: enabled ? '#05DF72' : 'rgba(255,255,255,0.4)',
                  }}>
                  {enabled ? 'Enabled' : 'Disabled'}
                </button>
              </div>
            )
          })}
        </div>
      </div>

      <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: '1fr 1fr' }}>
        <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '16px', padding: '20px', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <div style={{ fontSize: '14px', fontWeight: 500 }}>Showcase Screens</div>
            <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)' }}>({activeScreens}/5)</div>
          </div>
          <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)', marginBottom: '12px' }}>Manage your showcase screens displayed on your profile.</p>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button style={{ flex: 1, padding: '10px', borderRadius: '10px', border: '1px dashed rgba(255,255,255,0.15)', background: 'transparent', color: '#4DA6FF', cursor: 'pointer', fontSize: '13px' }}>+ Add Screen</button>
            <button style={{ flex: 1, padding: '10px', borderRadius: '10px', border: '1px dashed rgba(255,255,255,0.15)', background: 'transparent', color: '#4DA6FF', cursor: 'pointer', fontSize: '13px' }}>+ Add Showcase Screen</button>
          </div>
        </div>

        <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '16px', padding: '20px', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <div style={{ fontSize: '14px', fontWeight: 500 }}>Inventory Tab</div>
            <button onClick={() => update({ profile_tabs: (profile.profile_tabs || []).map(t => t.id === 'inventory' ? { ...t, enabled: !t.enabled } : t) })}
              style={{
                padding: '6px 14px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: 500,
                background: (tabs.find(t => t.id === 'inventory')?.enabled ?? false) ? 'rgba(5,223,114,0.15)' : 'rgba(255,255,255,0.06)',
                color: (tabs.find(t => t.id === 'inventory')?.enabled ?? false) ? '#05DF72' : 'rgba(255,255,255,0.4)',
              }}>
              {(tabs.find(t => t.id === 'inventory')?.enabled ?? false) ? 'Enabled' : 'Disabled'}
            </button>
          </div>
          <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)' }}>Show your inventory items on your profile page.</p>
        </div>
      </div>

      <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '16px', padding: '20px', border: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ fontSize: '16px', fontWeight: 500, marginBottom: '12px' }}>Collectible Cards</div>
        <div style={{ padding: '32px', textAlign: 'center', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px dashed rgba(255,255,255,0.08)' }}>
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" style={{ marginBottom: '12px' }}>
            <rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" />
          </svg>
          <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.4)' }}>You have no cards enabled for profile display</div>
        </div>
      </div>

      {saving && <div style={{ position: 'fixed', bottom: '24px', right: '24px', padding: '12px 24px', borderRadius: '12px', background: '#4DA6FF', color: '#fff', fontSize: '14px', fontWeight: 500, zIndex: 50 }}>Saving...</div>}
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
