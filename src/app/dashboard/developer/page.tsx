'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Profile, ApiKey } from '@/lib/types'

const MOCK_API_KEYS: ApiKey[] = [
  { id: '1', name: 'Production Key', key: 'fzl_sk_prod_a1b2c3d4e5f6g7h8i9j0', created_at: '2026-06-15T00:00:00Z', last_used: '2026-07-13T00:00:00Z' },
]

const QUICK_ACTIONS = [
  { label: 'Create API Key', icon: 'key' },
  { label: 'View Documentation', icon: 'book' },
  { label: 'Test Endpoint', icon: 'play' },
  { label: 'Webhook Settings', icon: 'webhook' },
]

export default function DeveloperPage() {
  const supabase = createClient()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [apiKeys, setApiKeys] = useState<ApiKey[]>(MOCK_API_KEYS)
  const [pendingRequest, setPendingRequest] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return
      supabase.from('profiles').select('*').eq('id', user.id).single().then(({ data }) => {
        if (data) setProfile(data as Profile)
      })
    })
  }, [])

  const revokeKey = (id: string) => {
    setApiKeys(apiKeys.filter(k => k.id !== id))
  }

  const requestApiKey = () => {
    if (pendingRequest) return
    setPendingRequest(true)
    setTimeout(() => setPendingRequest(false), 3000)
  }

  if (!profile) return <div style={{ padding: '40px', textAlign: 'center', color: 'rgba(255,255,255,0.5)' }}>Loading...</div>

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '16px', padding: '24px', border: '1px solid rgba(255,255,255,0.06)' }}>
        <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px' }}>Developer Platform</h2>
        <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.45)', marginBottom: '16px', lineHeight: 1.5 }}>
          Overview and getting started with the API. Build integrations, create tools, and automate your frozi.lol experience.
        </p>
        <a href="/docs/api" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 20px', borderRadius: '10px', background: 'rgba(77,166,255,0.15)', color: '#4DA6FF', textDecoration: 'none', fontSize: '14px', fontWeight: 500 }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
          Documentation
        </a>
      </div>

      <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '16px', padding: '20px', border: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div style={{ fontSize: '16px', fontWeight: 500 }}>API Keys</div>
          <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)' }}>Total keys: {apiKeys.length} / 3</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
          {apiKeys.map(key => (
            <div key={key.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.04)' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(77,166,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4DA6FF" strokeWidth="2"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '14px', fontWeight: 500 }}>{key.name}</div>
                <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)', fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{key.key}</div>
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.25)', marginTop: '2px' }}>
                  Created {new Date(key.created_at).toLocaleDateString()} · {key.last_used ? `Last used ${new Date(key.last_used).toLocaleDateString()}` : 'Never used'}
                </div>
              </div>
              <button onClick={() => revokeKey(key.id)}
                style={{ padding: '6px 14px', borderRadius: '8px', border: 'none', background: 'rgba(255,68,68,0.15)', color: '#ff4444', cursor: 'pointer', fontSize: '12px', fontWeight: 500 }}>
                Revoke
              </button>
            </div>
          ))}
          {apiKeys.length === 0 && (
            <div style={{ padding: '20px', textAlign: 'center', color: 'rgba(255,255,255,0.4)', fontSize: '14px' }}>No API keys yet.</div>
          )}
        </div>

        <button onClick={requestApiKey} disabled={pendingRequest || apiKeys.length >= 3}
          style={{
            padding: '10px 20px', borderRadius: '10px', border: 'none', cursor: 'pointer', fontSize: '14px', fontWeight: 500,
            background: pendingRequest ? 'rgba(255,255,255,0.1)' : apiKeys.length >= 3 ? 'rgba(255,255,255,0.05)' : '#4DA6FF',
            color: pendingRequest ? '#f1a342' : apiKeys.length >= 3 ? 'rgba(255,255,255,0.3)' : '#fff',
          }}>
          {pendingRequest ? 'Pending...' : apiKeys.length >= 3 ? 'Max Keys Reached' : 'Request API key'}
        </button>
      </div>

      <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '16px', padding: '20px', border: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ fontSize: '16px', fontWeight: 500, marginBottom: '12px' }}>Quick Actions</div>
        <div style={{ display: 'grid', gap: '8px', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))' }}>
          {QUICK_ACTIONS.map(action => (
            <button key={action.label}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 16px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)', color: '#fff', cursor: 'pointer', fontSize: '13px', textAlign: 'left' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4DA6FF" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              {action.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '16px', padding: '20px', border: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ fontSize: '16px', fontWeight: 500, marginBottom: '12px' }}>Getting Started Guide</div>
        <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.45)', lineHeight: 1.7 }}>
          <p style={{ margin: '0 0 8px' }}>1. <strong style={{ color: '#fff' }}>Request an API key</strong> — Get your unique API key to authenticate requests.</p>
          <p style={{ margin: '0 0 8px' }}>2. <strong style={{ color: '#fff' }}>Read the documentation</strong> — Explore endpoints, rate limits, and examples.</p>
          <p style={{ margin: '0 0 8px' }}>3. <strong style={{ color: '#fff' }}>Make your first request</strong> — Use our REST API to manage profiles, links, and more.</p>
          <p style={{ margin: 0 }}>4. <strong style={{ color: '#fff' }}>Build something awesome</strong> — Integrate frozi.lol into your own apps and services.</p>
        </div>
      </div>
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  padding: '10px 14px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)',
  background: 'rgba(255,255,255,0.04)', color: '#fff', fontSize: '14px', outline: 'none',
}
