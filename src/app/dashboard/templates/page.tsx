'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Profile, Template } from '@/lib/types'

const SORT_OPTIONS = ['Most Used', 'My Uploads', 'Newest', 'Oldest', 'Best Rating'] as const

const MOCK_TEMPLATES: Template[] = [
  { id: '1', name: 'Neon Pulse', author_id: '', author_name: 'frozi', preview_url: null, tags: ['neon', 'dark', 'gaming'], visibility: 'public', downloads: 1240, rating: 4.8, data: {}, created_at: '2026-06-01T00:00:00Z', updated_at: '2026-06-01T00:00:00Z' },
  { id: '2', name: 'Minimal Glass', author_id: '', author_name: 'luna', preview_url: null, tags: ['minimal', 'glass', 'light'], visibility: 'public', downloads: 892, rating: 4.5, data: {}, created_at: '2026-05-15T00:00:00Z', updated_at: '2026-05-15T00:00:00Z' },
  { id: '3', name: 'Cyber Grid', author_id: '', author_name: 'nexus', preview_url: null, tags: ['cyber', 'grid', 'dark'], visibility: 'public', downloads: 2103, rating: 4.9, data: {}, created_at: '2026-04-20T00:00:00Z', updated_at: '2026-04-20T00:00:00Z' },
  { id: '4', name: 'Pastel Dream', author_id: '', author_name: 'mochi', preview_url: null, tags: ['pastel', 'cute', 'light'], visibility: 'unlisted', downloads: 456, rating: 4.2, data: {}, created_at: '2026-06-10T00:00:00Z', updated_at: '2026-06-10T00:00:00Z' },
  { id: '5', name: 'Dark Void', author_id: '', author_name: 'shadow', preview_url: null, tags: ['dark', 'void', 'minimal'], visibility: 'public', downloads: 1567, rating: 4.7, data: {}, created_at: '2026-03-05T00:00:00Z', updated_at: '2026-03-05T00:00:00Z' },
]

const MOCK_FAVORITES: Template[] = [
  { id: '6', name: 'Ocean Wave', author_id: '', author_name: 'ari', preview_url: null, tags: ['ocean', 'blue', 'calm'], visibility: 'public', downloads: 678, rating: 4.3, data: {}, created_at: '2026-02-10T00:00:00Z', updated_at: '2026-02-10T00:00:00Z' },
]

export default function TemplatesPage() {
  const supabase = createClient()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [activeSort, setActiveSort] = useState<string>('Most Used')
  const [showCreate, setShowCreate] = useState(false)
  const [templateName, setTemplateName] = useState('')
  const [templateTags, setTemplateTags] = useState('')
  const [templateVisibility, setTemplateVisibility] = useState<'public' | 'private' | 'unlisted'>('public')

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return
      supabase.from('profiles').select('*').eq('id', user.id).single().then(({ data }) => {
        if (data) setProfile(data as Profile)
      })
    })
  }, [])

  if (!profile) return <div style={{ padding: '40px', textAlign: 'center', color: 'rgba(255,255,255,0.5)' }}>Loading...</div>

  const sortedTemplates = [...MOCK_TEMPLATES].sort((a, b) => {
    switch (activeSort) {
      case 'Most Used': return b.downloads - a.downloads
      case 'My Uploads': return a.author_name === profile.username ? -1 : 1
      case 'Newest': return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      case 'Oldest': return new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      case 'Best Rating': return b.rating - a.rating
      default: return 0
    }
  })

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
          {SORT_OPTIONS.map(opt => (
            <button key={opt} onClick={() => setActiveSort(opt)}
              style={{
                padding: '8px 14px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: 500,
                background: activeSort === opt ? 'rgba(77,166,255,0.2)' : 'transparent',
                color: activeSort === opt ? '#4DA6FF' : 'rgba(255,255,255,0.6)',
              }}>{opt}</button>
          ))}
        </div>
        <button onClick={() => setShowCreate(!showCreate)}
          style={{ padding: '10px 20px', borderRadius: '10px', border: 'none', background: '#4DA6FF', color: '#fff', cursor: 'pointer', fontSize: '14px', fontWeight: 500 }}>
          + Create Template
        </button>
      </div>

      {showCreate && (
        <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '16px', padding: '20px', border: '1px solid rgba(255,255,255,0.06)', marginBottom: '16px' }}>
          <div style={{ fontSize: '16px', fontWeight: 500, marginBottom: '16px' }}>Create Template</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '400px' }}>
            <Field label="Template Name">
              <input value={templateName} onChange={e => setTemplateName(e.target.value)} style={inputStyle} placeholder="My Template" />
            </Field>
            <Field label="Preview Image">
              <div style={{ padding: '20px', borderRadius: '10px', border: '2px dashed rgba(255,255,255,0.1)', textAlign: 'center', color: 'rgba(255,255,255,0.4)', fontSize: '13px', cursor: 'pointer' }}>
                Click to upload preview image
              </div>
            </Field>
            <Field label="Tags">
              <input value={templateTags} onChange={e => setTemplateTags(e.target.value)} style={inputStyle} placeholder="dark, minimal, gaming" />
            </Field>
            <Field label="Visibility">
              <div style={{ display: 'flex', gap: '8px' }}>
                {(['public', 'private', 'unlisted'] as const).map(v => (
                  <label key={v} style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '13px', color: 'rgba(255,255,255,0.7)' }}>
                    <input type="radio" name="visibility" value={v} checked={templateVisibility === v} onChange={() => setTemplateVisibility(v)}
                      style={{ accentColor: '#4DA6FF' }} />
                    {v.charAt(0).toUpperCase() + v.slice(1)}
                  </label>
                ))}
              </div>
            </Field>
            <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
              <button onClick={() => setShowCreate(false)} style={{ padding: '10px 20px', borderRadius: '10px', border: 'none', background: 'rgba(255,255,255,0.06)', color: '#fff', cursor: 'pointer', fontSize: '14px' }}>Cancel</button>
              <button style={{ padding: '10px 20px', borderRadius: '10px', border: 'none', background: '#4DA6FF', color: '#fff', cursor: 'pointer', fontSize: '14px' }}>Create</button>
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gap: '12px', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', marginBottom: '24px' }}>
        {sortedTemplates.map(t => (
          <div key={t.id} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.06)', overflow: 'hidden' }}>
            <div style={{ height: '140px', background: 'linear-gradient(135deg, rgba(77,166,255,0.1), rgba(0,255,255,0.1))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.2)', fontSize: '32px' }}>
              {t.name[0]}
            </div>
            <div style={{ padding: '14px' }}>
              <div style={{ fontSize: '15px', fontWeight: 500, marginBottom: '4px' }}>{t.name}</div>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginBottom: '8px' }}>by {t.author_name}</div>
              <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginBottom: '10px' }}>
                {t.tags.map(tag => (
                  <span key={tag} style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '4px', background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.5)' }}>{tag}</span>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                  {t.downloads.toLocaleString()}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#f1a342' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="#f1a342" stroke="#f1a342" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                  {t.rating}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '16px', padding: '20px', border: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ fontSize: '16px', fontWeight: 500, marginBottom: '12px' }}>Favorite Templates</div>
        {MOCK_FAVORITES.length > 0 ? (
          <div style={{ display: 'grid', gap: '12px', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
            {MOCK_FAVORITES.map(t => (
              <div key={t.id} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                <div style={{ height: '100px', background: 'linear-gradient(135deg, rgba(0,255,255,0.1), rgba(77,166,255,0.1))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.2)', fontSize: '24px' }}>
                  {t.name[0]}
                </div>
                <div style={{ padding: '12px' }}>
                  <div style={{ fontSize: '14px', fontWeight: 500, marginBottom: '2px' }}>{t.name}</div>
                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>by {t.author_name}</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ padding: '20px', textAlign: 'center', color: 'rgba(255,255,255,0.4)', fontSize: '14px' }}>No favorite templates yet.</div>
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

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)',
  background: 'rgba(255,255,255,0.04)', color: '#fff', fontSize: '14px', outline: 'none', boxSizing: 'border-box',
}
