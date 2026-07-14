'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Profile, SocialLink } from '@/lib/types'

export default function LinksPage() {
  const supabase = createClient()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [platform, setPlatform] = useState('')
  const [url, setUrl] = useState('')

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

  const add = () => {
    if (!platform || !url) return
    update([...(profile?.social_links || []), { platform, url, icon: platform.toLowerCase() }])
    setPlatform(''); setUrl('')
  }

  const remove = (i: number) => {
    update((profile?.social_links || []).filter((_, j) => j !== i))
  }

  if (!profile) return <div style={{ padding: '40px', textAlign: 'center', color: 'rgba(255,255,255,0.5)' }}>Loading...</div>

  return (
    <div style={{ maxWidth: '600px' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
        {(profile.social_links || []).map((link, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(77, 166, 255, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 'bold', color: '#4DA6FF', flexShrink: 0 }}>
              {link.platform.slice(0, 2).toUpperCase()}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '14px', fontWeight: 500 }}>{link.platform}</div>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{link.url}</div>
            </div>
            <button onClick={() => remove(i)} style={{ background: 'none', border: 'none', color: '#ff4444', cursor: 'pointer', fontSize: '16px' }}>✕</button>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '8px' }}>
        <input placeholder="Platform" value={platform} onChange={e => setPlatform(e.target.value)}
          style={inputStyle} />
        <input placeholder="URL" value={url} onChange={e => setUrl(e.target.value)}
          style={{ ...inputStyle, flex: 1 }} />
        <button onClick={add} style={{ padding: '10px 20px', borderRadius: '10px', border: 'none', background: '#4DA6FF', color: '#fff', cursor: 'pointer', fontSize: '14px' }}>
          Add
        </button>
      </div>
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  padding: '10px 14px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)',
  background: 'rgba(255,255,255,0.04)', color: '#fff', fontSize: '14px', outline: 'none',
}
