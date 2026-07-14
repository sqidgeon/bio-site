'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Profile } from '@/lib/types'

export default function LurkpicsPage() {
  const supabase = createClient()
  const [profile, setProfile] = useState<Profile | null>(null)

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return
      supabase.from('profiles').select('*').eq('id', user.id).single().then(({ data }) => {
        if (data) setProfile(data as Profile)
      })
    })
  }, [])

  if (!profile) return <div style={{ padding: '40px', textAlign: 'center', color: 'rgba(255,255,255,0.5)' }}>Loading...</div>

  return (
    <div style={{ maxWidth: '600px' }}>
      <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '16px', padding: '32px', border: '1px solid rgba(255,255,255,0.06)', textAlign: 'center' }}>
        <div style={{ width: '72px', height: '72px', borderRadius: '20px', background: 'linear-gradient(135deg, #FF6B6B, #FF8E53)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', fontWeight: 'bold', margin: '0 auto 20px' }}>
          L
        </div>
        <h2 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '8px' }}>Secure & Connect Your lurk.pics Account</h2>
        <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.45)', marginBottom: '24px', lineHeight: 1.5 }}>
          Connect your lurk.pics account and receive your badge on frozi.lol.
        </p>

        <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: '12px', padding: '20px', border: '1px solid rgba(255,255,255,0.06)', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FFD700" strokeWidth="2">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
            <span style={{ fontSize: '16px', fontWeight: 600 }}>Get FREE profile badge</span>
          </div>
          <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)', margin: 0 }}>
            Connect your lurk.pics account and receive an exclusive badge on your frozi.lol profile. Show off your lurk.pics presence directly on your bio page.
          </p>
        </div>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '12px', padding: '12px 20px', borderRadius: '12px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)', marginBottom: '24px' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, #667eea, #764ba2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', fontWeight: 'bold', color: '#fff' }}>
            L
          </div>
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontSize: '14px', fontWeight: 500 }}>Lurk User</div>
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>Not connected yet</div>
          </div>
          <div style={{ padding: '4px 10px', borderRadius: '6px', background: 'rgba(255,255,255,0.06)', fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>Badge Preview</div>
        </div>

        <a href="https://lurk.pics" target="_blank" rel="noopener noreferrer"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '14px 32px', borderRadius: '12px', border: 'none', background: 'linear-gradient(135deg, #667eea, #764ba2)', color: '#fff', cursor: 'pointer', fontSize: '15px', fontWeight: 500, textDecoration: 'none' }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
          Go to lurk.pics
        </a>
      </div>

      <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '16px', padding: '20px', border: '1px solid rgba(255,255,255,0.06)', marginTop: '16px' }}>
        <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.4)', lineHeight: 1.6 }}>
          <strong style={{ color: '#fff' }}>How it works:</strong><br />
          1. Click "Go to lurk.pics" to visit the platform<br />
          2. Create or sign in to your lurk.pics account<br />
          3. Connect your frozi.lol profile in your lurk.pics settings<br />
          4. Your badge will automatically appear on your profile
        </div>
      </div>
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  padding: '10px 14px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)',
  background: 'rgba(255,255,255,0.04)', color: '#fff', fontSize: '14px', outline: 'none',
}
