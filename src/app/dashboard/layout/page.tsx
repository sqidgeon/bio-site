'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Profile } from '@/lib/types'

const fullWidthModes = ['Fixed Width', 'Floating']
const alignments = ['Left', 'Center', 'Right']
const layoutThemes = ['Default', 'Minimal', 'Compact', 'Card', 'Glass', 'Bordered']
const iconSizes = [16, 20, 25, 30, 35, 40]
const linksStyles = ['Default', 'Rounded', 'Pill', 'Minimal', 'Bordered', 'Glass']
const fadeDelays = [
  { label: 'None', value: 0 },
  { label: '1 second', value: 1000 },
  { label: '2.5 seconds', value: 2500 },
  { label: '4 seconds', value: 4000 },
]

export default function LayoutPage() {
  const supabase = createClient()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [original, setOriginal] = useState<Profile | null>(null)
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return
      supabase.from('profiles').select('*').eq('id', user.id).single().then(({ data }) => {
        if (data) { setProfile(data as Profile); setOriginal(JSON.parse(JSON.stringify(data))) }
      })
    })
  }, [])

  const update = (updates: Partial<Profile>) => {
    if (!profile) return
    setProfile({ ...profile, ...updates })
    setDirty(true)
  }

  const save = async () => {
    if (!profile || !original) return
    setSaving(true)
    setMessage('')
    const changed: Record<string, any> = {}
    for (const key of Object.keys(profile) as (keyof Profile)[]) {
      if (JSON.stringify(profile[key]) !== JSON.stringify(original[key])) changed[key] = profile[key]
    }
    const res = await fetch('/api/profiles', {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(changed),
    })
    if (res.ok) { setMessage('Saved!'); setOriginal(JSON.parse(JSON.stringify(profile))); setDirty(false); setTimeout(() => setMessage(''), 2000) }
    else setMessage('Error saving')
    setSaving(false)
  }

  const cancel = () => {
    if (original) { setProfile(JSON.parse(JSON.stringify(original))); setDirty(false) }
  }

  const reset = () => {
    const defaults: Partial<Profile> = {}
    update(defaults)
  }

  if (!profile) return <div style={{ padding: '40px', textAlign: 'center', color: 'rgba(255,255,255,0.5)' }}>Loading...</div>

  return (
    <div>
      {dirty && (
        <div style={{ padding: '12px 16px', background: 'rgba(255, 193, 7, 0.1)', border: '1px solid rgba(255, 193, 7, 0.3)', borderRadius: '12px', marginBottom: '16px', fontSize: '13px', color: '#FFC107' }}>
          ⚠ You have unsaved changes!
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '700px' }}>
        <Section title="Profile Width">
          <div style={{ display: 'flex', gap: '8px' }}>
            {fullWidthModes.map(mode => (
              <button key={mode} onClick={() => update({})}
                style={{
                  padding: '8px 16px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer',
                  background: 'transparent', color: '#fff', fontSize: '13px',
                  opacity: mode === 'Fixed Width' ? 1 : 0.5,
                }}
              >{mode}</button>
            ))}
          </div>
          <div style={{ marginTop: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}>
              <span>Width: 500px</span>
            </div>
            <input type="range" min="200" max="800" value="500" onChange={() => {}}
              style={{ width: '100%', accentColor: '#4DA6FF' }} />
          </div>
        </Section>

        <Section title="Profile Alignment">
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {alignments.map(align => (
              <button key={align} onClick={() => update({})}
                style={{
                  padding: '8px 20px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer',
                  background: align === 'Center' ? 'rgba(77, 166, 255, 0.2)' : 'transparent',
                  color: align === 'Center' ? '#4DA6FF' : '#fff', fontSize: '13px',
                }}
              >{align}</button>
            ))}
          </div>
        </Section>

        <Section title="Layout Theme">
          <select value="Default" onChange={() => {}} style={inputStyle}>
            {layoutThemes.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <div style={{ marginTop: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '14px' }}>
              <input type="checkbox" checked={false} onChange={() => {}} style={{ accentColor: '#4DA6FF' }} />
              Use Card Style
            </label>
          </div>
        </Section>

        <Section title="Profile Links Settings">
          <Field label="Icons Size">
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {iconSizes.map(size => (
                <button key={size} onClick={() => update({})}
                  style={{
                    padding: '6px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer',
                    background: size === 25 ? 'rgba(77, 166, 255, 0.2)' : 'transparent',
                    color: size === 25 ? '#4DA6FF' : '#fff', fontSize: '12px',
                  }}
                >{size}px</button>
              ))}
            </div>
          </Field>
          <Field label="Link Icons Align">
            <div style={{ display: 'flex', gap: '8px' }}>
              {['Left', 'Center', 'Right'].map(a => (
                <button key={a} onClick={() => update({})}
                  style={{
                    padding: '8px 16px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer',
                    background: a === 'Center' ? 'rgba(77, 166, 255, 0.2)' : 'transparent',
                    color: a === 'Center' ? '#4DA6FF' : '#fff', fontSize: '13px',
                  }}
                >{a}</button>
              ))}
            </div>
          </Field>
          <Field label="Links Style">
            <select value="Default" onChange={() => {}} style={inputStyle}>
              {linksStyles.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </Field>
        </Section>

        <Section title="Spacing & Timing">
          <Field label="Inside Profile Gap">
            <input type="range" min="0" max="40" value="16" onChange={() => {}}
              style={{ width: '100%', accentColor: '#4DA6FF' }} />
          </Field>
          <Field label="Card Fade In Delay">
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {fadeDelays.map(d => (
                <button key={d.value} onClick={() => update({})}
                  style={{
                    padding: '8px 14px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer',
                    background: d.value === 0 ? 'rgba(77, 166, 255, 0.2)' : 'transparent',
                    color: d.value === 0 ? '#4DA6FF' : '#fff', fontSize: '13px',
                  }}
                >{d.label}</button>
              ))}
            </div>
          </Field>
        </Section>

        <Section title="Layout Mode">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[
              { label: 'Compact', desc: 'Compact profile layout' },
              { label: 'Gallery', desc: 'Gallery layout for images' },
              { label: 'Comments', desc: 'Show comments section' },
            ].map(mode => (
              <label key={mode.label} style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '14px' }}>
                <input type="checkbox" checked={false} onChange={() => {}} style={{ accentColor: '#4DA6FF' }} />
                <div>
                  <div style={{ fontWeight: 500 }}>{mode.label}</div>
                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>{mode.desc}</div>
                </div>
              </label>
            ))}
          </div>
        </Section>

        <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
          <button onClick={save} disabled={saving || !dirty}
            style={{
              padding: '10px 24px', borderRadius: '12px', border: 'none', cursor: 'pointer',
              background: dirty ? '#4DA6FF' : 'rgba(255,255,255,0.1)', color: '#fff', fontSize: '14px', fontWeight: 500,
              opacity: saving ? 0.6 : 1,
            }}>
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
          <button onClick={cancel} disabled={!dirty}
            style={{
              padding: '10px 24px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer',
              background: 'transparent', color: '#fff', fontSize: '14px', opacity: dirty ? 1 : 0.4,
            }}>
            Cancel
          </button>
          <button onClick={reset}
            style={{
              padding: '10px 24px', borderRadius: '12px', border: '1px solid rgba(255,50,50,0.3)', cursor: 'pointer',
              background: 'transparent', color: '#ff4444', fontSize: '14px',
            }}>
            Reset
          </button>
          {message && <span style={{ fontSize: '13px', color: message === 'Saved!' ? '#05DF72' : '#ff4444', alignSelf: 'center' }}>{message}</span>}
        </div>
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '16px', padding: '20px', border: '1px solid rgba(255,255,255,0.06)' }}>
      <div style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>{title}</div>
      {children}
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: '12px' }}>
      <label style={{ display: 'block', fontSize: '13px', color: 'rgba(255,255,255,0.45)', marginBottom: '6px' }}>{label}</label>
      {children}
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)',
  background: 'rgba(255,255,255,0.04)', color: '#fff', fontSize: '14px', outline: 'none', boxSizing: 'border-box',
}
