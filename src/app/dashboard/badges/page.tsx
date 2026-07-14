'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Profile, Badge } from '@/lib/types'

export default function BadgesPage() {
  const supabase = createClient()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [name, setName] = useState('')
  const [icon, setIcon] = useState('')

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return
      supabase.from('profiles').select('*').eq('id', user.id).single().then(({ data }) => {
        if (data) setProfile(data as Profile)
      })
    })
  }, [])

  const update = async (badges: Badge[]) => {
    if (!profile) return
    setProfile({ ...profile, badges })
    await fetch('/api/profiles', {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ badges }),
    })
  }

  const add = () => {
    if (!name || !icon) return
    update([...(profile?.badges || []), { name, icon }])
    setName(''); setIcon('')
  }

  const remove = (i: number) => {
    update((profile?.badges || []).filter((_, j) => j !== i))
  }

  if (!profile) return <div style={{ padding: '40px', textAlign: 'center', color: 'rgba(255,255,255,0.5)' }}>Loading...</div>

  return (
    <div style={{ maxWidth: '600px' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
        {(profile.badges || []).map((badge, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <span style={{ fontSize: '24px' }}>{badge.icon}</span>
            <span style={{ flex: 1, fontSize: '14px' }}>{badge.name}</span>
            <button onClick={() => remove(i)} style={{ background: 'none', border: 'none', color: '#ff4444', cursor: 'pointer', fontSize: '16px' }}>✕</button>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '8px' }}>
        <input placeholder="Badge name" value={name} onChange={e => setName(e.target.value)} style={inputStyle} />
        <input placeholder="Icon (emoji)" value={icon} onChange={e => setIcon(e.target.value)} style={{ ...inputStyle, width: '100px' }} />
        <button onClick={add} style={{ padding: '10px 20px', borderRadius: '10px', border: 'none', background: '#4DA6FF', color: '#fff', cursor: 'pointer' }}>+</button>
      </div>
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  padding: '10px 14px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)',
  background: 'rgba(255,255,255,0.04)', color: '#fff', fontSize: '14px', outline: 'none', flex: 1,
}
