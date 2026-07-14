'use client'

import { useEffect, useState, useRef, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Profile, BackgroundItem, Badge, FontSettings } from '@/lib/types'

const tabs = ['General', 'Background', 'Colors & Fonts', 'Effects', 'Music & Welcome', 'Metadata & Info', 'Profile Elements', 'Badges']

const colorPresets = ['#0a0a0a', '#1a1a2e', '#16213e', '#0f3460', '#533483', '#2d3436', '#636e72', '#b2bec3', '#dfe6e9']

const textColorPresets: Record<string, string> = {
  Amber: '#F59E0B', Cyan: '#06B6D4', Mint: '#10B981', 'Neko Cat': '#FF9FF3',
  Rose: '#F43F5E', Slate: '#64748B', Snowflake: '#E2E8F0', Violet: '#8B5CF6', Warm: '#F97316',
}

const overlayEffects = ['None', 'Bare as hell', 'Bubble', 'Cool', 'Flashing', 'Glitch', 'Horizontal Lines', 'Neon', 'Night Vision', 'Particles', 'Rainbow', 'Shadow Dance', 'Snowflake', 'Typewriter', 'Wobble']
const enterEffects = ['None', 'Simple Slide Up', 'Zoom In', 'Zoom Out']
const cursorEffects = ['None', 'Bubble', 'Flashing', 'Glitch', 'Neon', 'Rainbow', 'Smooth Follow', 'Trailing', 'Typewriter']

function useDebounce(fn: (...args: any[]) => void, ms: number) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  return useCallback((...args: any[]) => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => fn(...args), ms)
  }, [fn, ms])
}

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: '13px', color: 'rgba(255,255,255,0.45)', marginBottom: '6px' }}>{label}</label>
      {children}
      {hint && <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', marginTop: '4px', display: 'block' }}>{hint}</span>}
    </div>
  )
}

function Toggle({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '13px', color: 'rgba(255,255,255,0.7)' }}>
      <div onClick={() => onChange(!value)} style={{
        width: '36px', height: '20px', borderRadius: '10px', background: value ? '#4DA6FF' : 'rgba(255,255,255,0.1)',
        position: 'relative', transition: 'background 0.2s', cursor: 'pointer', flexShrink: 0,
      }}>
        <div style={{
          width: '16px', height: '16px', borderRadius: '50%', background: '#fff',
          position: 'absolute', top: '2px', left: value ? '18px' : '2px', transition: 'left 0.2s',
        }} />
      </div>
      {label}
    </label>
  )
}

function ColorPicker({ value, onChange, presets }: { value: string; onChange: (v: string) => void; presets?: string[] | Record<string, string> }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <input type="color" value={value} onChange={e => onChange(e.target.value)}
          style={{ width: '40px', height: '40px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)', padding: '2px', background: 'transparent', cursor: 'pointer' }} />
        <input value={value} onChange={e => onChange(e.target.value)}
          style={{ ...inputStyle, width: '120px' }} />
      </div>
      {presets && (
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {(Array.isArray(presets) ? presets : Object.values(presets)).map((c, i) => (
            <div key={i} onClick={() => onChange(c)} style={{
              width: '28px', height: '28px', borderRadius: '8px', background: c, cursor: 'pointer',
              border: value === c ? '2px solid #4DA6FF' : '2px solid transparent',
              outline: value === c ? '2px solid rgba(77,166,255,0.3)' : 'none',
              transition: 'border 0.15s',
            }} />
          ))}
        </div>
      )}
      {!Array.isArray(presets) && presets && (
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {Object.entries(presets).map(([name, c]) => (
            <button key={name} onClick={() => onChange(c)} style={{
              padding: '4px 10px', borderRadius: '8px', border: value === c ? '1px solid #4DA6FF' : '1px solid rgba(255,255,255,0.1)',
              background: value === c ? 'rgba(77,166,255,0.15)' : 'transparent', color: '#fff', fontSize: '12px', cursor: 'pointer',
            }}>{name}</button>
          ))}
        </div>
      )}
    </div>
  )
}

function Slider({ value, min, max, step, onChange, onChangeEnd, label }: {
  value: number; min: number; max: number; step?: number; onChange: (v: number) => void; onChangeEnd?: (v: number) => void; label?: string;
}) {
  const [local, setLocal] = useState(value)
  useEffect(() => setLocal(value), [value])

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
      {label && <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', minWidth: '30px' }}>{label}</span>}
      <input type="range" min={min} max={max} step={step || 1} value={local}
        onChange={e => { const v = Number(e.target.value); setLocal(v); onChange(v) }}
        onMouseUp={() => onChangeEnd?.(local)} onTouchEnd={() => onChangeEnd?.(local)}
        style={{ flex: 1, accentColor: '#4DA6FF', height: '4px', cursor: 'pointer' }} />
      <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)', minWidth: '28px', textAlign: 'right' }}>{local}</span>
    </div>
  )
}

export default function CustomizePage() {
  const supabase = createClient()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [activeTab, setActiveTab] = useState('General')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const [newBadgeName, setNewBadgeName] = useState('')
  const [newBadgeIcon, setNewBadgeIcon] = useState('')

  const [newFontName, setNewFontName] = useState('')
  const [newFontSize, setNewFontSize] = useState('16')

  const [bgType, setBgType] = useState<'color' | 'gradient' | 'image' | 'video'>('color')
  const [bgValue, setBgValue] = useState('')

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return
      supabase.from('profiles').select('*').eq('id', user.id).single().then(({ data }) => {
        if (data) setProfile(data as Profile)
      })
    })
  }, [supabase])

  const update = async (updates: Partial<Profile>) => {
    if (!profile) return
    setSaving(true)
    setSaved(false)
    setProfile({ ...profile, ...updates })
    try {
      const res = await fetch('/api/profiles', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })
      if (res.ok) { setSaved(true); setTimeout(() => setSaved(false), 2000) }
    } catch { }
    setSaving(false)
  }

  const debouncedUpdate = useDebounce(update, 500)

  const upd = (partial: Partial<Profile>) => {
    setProfile(prev => prev ? { ...prev, ...partial } : prev)
    update(partial)
  }

  const debouncedUpd = (partial: Partial<Profile>) => {
    setProfile(prev => prev ? { ...prev, ...partial } : prev)
    debouncedUpdate(partial)
  }

  const addBackground = () => {
    if (!profile || !bgValue) return
    const newBg: BackgroundItem = { id: Date.now().toString(), type: bgType, value: bgValue, enabled: true }
    const bgs = [...(profile.backgrounds || []), newBg]
    upd({ backgrounds: bgs })
    setBgValue('')
  }

  const toggleBackground = (id: string) => {
    if (!profile) return
    const bgs = (profile.backgrounds || []).map(b => b.id === id ? { ...b, enabled: !b.enabled } : b)
    upd({ backgrounds: bgs })
  }

  const removeBackground = (id: string) => {
    if (!profile) return
    const bgs = (profile.backgrounds || []).filter(b => b.id !== id)
    upd({ backgrounds: bgs })
  }

  const addBadge = () => {
    if (!profile || !newBadgeName || !newBadgeIcon) return
    const badges = [...(profile.badges || []), { name: newBadgeName, icon: newBadgeIcon }]
    upd({ badges })
    setNewBadgeName('')
    setNewBadgeIcon('')
  }

  const removeBadge = (i: number) => {
    if (!profile) return
    const badges = (profile.badges || []).filter((_, j) => j !== i)
    upd({ badges })
  }

  const addFont = () => {
    if (!profile || !newFontName) return
    const fonts = [...(profile.fonts || []), { name: newFontName, size: Number(newFontSize) || 16 }]
    upd({ fonts })
    setNewFontName('')
    setNewFontSize('16')
  }

  const removeFont = (i: number) => {
    if (!profile) return
    const fonts = (profile.fonts || []).filter((_, j) => j !== i)
    upd({ fonts })
  }

  if (!profile) return <div style={{ padding: '40px', textAlign: 'center', color: 'rgba(255,255,255,0.5)' }}>Loading...</div>

  return (
    <div>
      <div style={{ display: 'flex', gap: '4px', marginBottom: '24px', flexWrap: 'wrap', alignItems: 'center' }}>
        {tabs.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            style={{
              padding: '8px 16px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: 500,
              background: activeTab === tab ? 'rgba(77, 166, 255, 0.2)' : 'transparent',
              color: activeTab === tab ? '#4DA6FF' : 'rgba(255,255,255,0.6)',
              transition: 'all 0.15s',
            }}>{tab}</button>
        ))}
        <div style={{ flex: 1 }} />
        {saving && <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)' }}>Saving...</span>}
        {saved && <span style={{ fontSize: '13px', color: '#05DF72' }}>Saved!</span>}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '600px' }}>

        {activeTab === 'General' && (
          <>
            <Section title="Display">
              <Field label="Display Name">
                <input value={profile.display_name || ''} onChange={e => setProfile({ ...profile, display_name: e.target.value })}
                  onBlur={e => upd({ display_name: e.target.value })}
                  style={inputStyle} />
              </Field>
              <Field label="Username" hint="Max 20 characters">
                <input value={profile.username || ''} onChange={e => setProfile({ ...profile, username: e.target.value })}
                  onBlur={e => upd({ username: e.target.value })} maxLength={20}
                  style={inputStyle} />
              </Field>
              <Field label="Bio">
                <textarea value={profile.bio || ''} onChange={e => setProfile({ ...profile, bio: e.target.value })}
                  onBlur={e => upd({ bio: e.target.value })}
                  style={{ ...inputStyle, minHeight: '80px', resize: 'vertical' }} />
              </Field>
              <Field label="Tags" hint="Comma separated">
                <input value={(profile.tags || []).join(', ')} onChange={e => setProfile({ ...profile, tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean) })}
                  onBlur={e => upd({ tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean) })}
                  style={inputStyle} placeholder="gaming, art, music" />
              </Field>
            </Section>

            <Section title="Page Info">
              <Field label="Page Title">
                <input value={profile.page_title || ''} onChange={e => setProfile({ ...profile, page_title: e.target.value })}
                  onBlur={e => upd({ page_title: e.target.value })}
                  style={inputStyle} />
              </Field>
              <Field label="Page Description">
                <textarea value={profile.page_description || ''} onChange={e => setProfile({ ...profile, page_description: e.target.value })}
                  onBlur={e => upd({ page_description: e.target.value })}
                  style={{ ...inputStyle, minHeight: '60px', resize: 'vertical' }} />
              </Field>
            </Section>

            <Section title="Content Settings">
              <Toggle value={profile.nsfw} onChange={v => upd({ nsfw: v })} label="NSFW (+18)" />
            </Section>

            <Section title="Avatar">
              <Field label="Avatar URL">
                <input value={profile.avatar_url || ''} onChange={e => setProfile({ ...profile, avatar_url: e.target.value })}
                  onBlur={e => upd({ avatar_url: e.target.value })}
                  style={inputStyle} placeholder="https://example.com/avatar.png" />
              </Field>
              <Toggle value={profile.use_discord_avatar} onChange={v => upd({ use_discord_avatar: v })} label="Use Discord Avatar" />
              <Toggle value={profile.use_discord_avatar_decoration} onChange={v => upd({ use_discord_avatar_decoration: v })} label="Use Discord Avatar Decoration" />
              <Toggle value={profile.avatar_border} onChange={v => upd({ avatar_border: v })} label="Enable Avatar Border" />
              <Field label="Avatar Size">
                <Slider value={profile.avatar_size || 64} min={32} max={128}
                  onChange={v => setProfile({ ...profile, avatar_size: v })}
                  onChangeEnd={v => debouncedUpd({ avatar_size: v })} />
              </Field>
              <Field label="Avatar Roundness">
                <Slider value={profile.avatar_roundness || 50} min={0} max={50}
                  onChange={v => setProfile({ ...profile, avatar_roundness: v })}
                  onChangeEnd={v => debouncedUpd({ avatar_roundness: v })} />
              </Field>
            </Section>

            <Section title="Theme">
              <select value={profile.theme || 'dark'} onChange={e => upd({ theme: e.target.value as Profile['theme'] })}
                style={inputStyle}>
                <option value="dark">Dark</option>
                <option value="light">Light</option>
              </select>
            </Section>

            <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
              <button onClick={() => update(profile)} style={{
                padding: '10px 24px', borderRadius: '10px', border: 'none', background: '#4DA6FF', color: '#fff',
                fontSize: '14px', fontWeight: 500, cursor: 'pointer',
              }}>Save</button>
              <button onClick={() => { supabase.from('profiles').select('*').eq('id', profile.id).single().then(({ data }) => { if (data) setProfile(data as Profile) }) }}
                style={{
                  padding: '10px 24px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: '#fff',
                  fontSize: '14px', cursor: 'pointer',
                }}>Reset</button>
              <button onClick={() => window.history.back()} style={{
                padding: '10px 24px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: 'rgba(255,255,255,0.5)',
                fontSize: '14px', cursor: 'pointer',
              }}>Cancel</button>
            </div>
          </>
        )}

        {activeTab === 'Background' && (
          <>
            <Section title="Backgrounds">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {(profile.backgrounds || []).map(bg => (
                  <div key={bg.id} style={{
                    display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px',
                    background: 'rgba(255,255,255,0.03)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)',
                  }}>
                    <div style={{
                      width: '36px', height: '36px', borderRadius: '8px', flexShrink: 0,
                      background: bg.type === 'color' ? bg.value : bg.type === 'gradient' ? bg.value : 'rgba(255,255,255,0.1)',
                      backgroundSize: 'cover', backgroundPosition: 'center',
                    }} />
                    <span style={{ flex: 1, fontSize: '13px', color: 'rgba(255,255,255,0.6)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {bg.type} — {bg.value.slice(0, 30)}...
                    </span>
                    <Toggle value={bg.enabled} onChange={() => toggleBackground(bg.id)} />
                    <button onClick={() => removeBackground(bg.id)}
                      style={{ background: 'none', border: 'none', color: '#ff4444', cursor: 'pointer', fontSize: '16px', padding: '2px 6px' }}>✕</button>
                  </div>
                ))}
              </div>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.35)', marginTop: '4px' }}>
                Backgrounds: {(profile.backgrounds || []).length}/3
              </div>
            </Section>

            <Section title="Add Background">
              <Field label="Background Type">
                <select value={bgType} onChange={e => setBgType(e.target.value as any)} style={inputStyle}>
                  <option value="color">Color</option>
                  <option value="gradient">Gradient</option>
                  <option value="image">Image</option>
                  <option value="video">Video</option>
                </select>
              </Field>
              <Field label="Background Value">
                <input value={bgValue} onChange={e => setBgValue(e.target.value)}
                  style={inputStyle} placeholder={bgType === 'color' ? '#0a0a0a' : 'URL or gradient'} />
              </Field>
              {bgType === 'color' && (
                <ColorPicker value={bgValue || '#0a0a0a'} onChange={setBgValue} presets={colorPresets} />
              )}
              <button onClick={addBackground} disabled={(profile.backgrounds || []).length >= 3}
                style={{
                  padding: '10px 20px', borderRadius: '10px', border: 'none', background: (profile.backgrounds || []).length >= 3 ? 'rgba(255,255,255,0.1)' : '#4DA6FF',
                  color: '#fff', fontSize: '14px', cursor: (profile.backgrounds || []).length >= 3 ? 'not-allowed' : 'pointer', marginTop: '8px',
                }}>Upload Background (max 100MB)</button>
              <div style={{ marginTop: '8px' }}>
                <Field label="Import from YouTube">
                  <input placeholder="YouTube URL" style={inputStyle} />
                </Field>
              </div>
            </Section>

            <Section title="Background Settings">
              <Field label="Background Opacity">
                <Slider value={profile.background_opacity ?? 100} min={0} max={100}
                  onChange={v => setProfile({ ...profile, background_opacity: v })}
                  onChangeEnd={v => debouncedUpd({ background_opacity: v })} />
              </Field>
              <Field label="Background Blur">
                <Slider value={profile.background_blur ?? 0} min={0} max={20}
                  onChange={v => setProfile({ ...profile, background_blur: v })}
                  onChangeEnd={v => debouncedUpd({ background_blur: v })} />
              </Field>
              <Field label="Background Effect">
                <select value={profile.background_effect || 'none'} onChange={e => upd({ background_effect: e.target.value })}
                  style={inputStyle}>
                  <option value="none">None</option>
                  <option value="blurred">Blurred Background</option>
                  <option value="night-blurred">Night+Blurred</option>
                  <option value="monochrome">Monochrome</option>
                  <option value="high-contrast">High contrast</option>
                </select>
              </Field>
              <Toggle value={profile.shuffle_backgrounds} onChange={v => upd({ shuffle_backgrounds: v })} label="Shuffle" />
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.35)' }}>
                When enabled, backgrounds will randomly shuffle every N seconds
              </div>
              <Field label="Image Duration (seconds)">
                <input type="number" min={1} value={profile.image_duration || 10}
                  onChange={e => setProfile({ ...profile, image_duration: Number(e.target.value) })}
                  onBlur={e => upd({ image_duration: Number(e.target.value) })}
                  style={inputStyle} />
              </Field>
              <Toggle value={profile.loop_backgrounds} onChange={v => upd({ loop_backgrounds: v })} label="Loop" />
            </Section>

            <Section title="Presets">
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button onClick={() => upd({ background_effect: 'night-blurred', background_blur: 8, background_opacity: 60 })}
                  style={presetBtnStyle}>Night+Blurred</button>
                <button onClick={() => upd({ background_effect: 'monochrome' })}
                  style={presetBtnStyle}>Monochrome</button>
                <button onClick={() => upd({ background_effect: 'high-contrast' })}
                  style={presetBtnStyle}>High Contrast</button>
              </div>
            </Section>
          </>
        )}

        {activeTab === 'Colors & Fonts' && (
          <>
            <Section title="Text Colors">
              <Toggle value={profile.use_custom_colors} onChange={v => upd({ use_custom_colors: v })} label="Use custom text colors" />
              {profile.use_custom_colors && (
                <>
                  <Field label="Main Text Color">
                    <ColorPicker value={profile.main_text_color || '#ffffff'} onChange={v => upd({ main_text_color: v })} presets={textColorPresets} />
                  </Field>
                  <Field label="Secondary Text Color">
                    <ColorPicker value={profile.secondary_text_color || 'rgba(255,255,255,0.6)'} onChange={v => upd({ secondary_text_color: v })} />
                  </Field>
                  <Field label="Font Color">
                    <ColorPicker value={profile.font_color || '#ffffff'} onChange={v => upd({ font_color: v })} />
                  </Field>
                </>
              )}
              <Field label="Container Background Opacity">
                <Slider value={profile.container_bg_opacity ?? 100} min={0} max={100}
                  onChange={v => setProfile({ ...profile, container_bg_opacity: v })}
                  onChangeEnd={v => debouncedUpd({ container_bg_opacity: v })} />
              </Field>
            </Section>

            <Section title="Fonts">
              <Field label="Font Family">
                <input value={profile.font_family || ''} onChange={e => setProfile({ ...profile, font_family: e.target.value })}
                  onBlur={e => upd({ font_family: e.target.value })}
                  style={inputStyle} placeholder="Arial, sans-serif" />
              </Field>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {(profile.fonts || []).map((f, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px',
                    background: 'rgba(255,255,255,0.03)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)',
                  }}>
                    <span style={{ flex: 1, fontSize: '14px', fontFamily: f.name }}>{f.name}</span>
                    <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>{f.size}px</span>
                    <button onClick={() => removeFont(i)}
                      style={{ background: 'none', border: 'none', color: '#ff4444', cursor: 'pointer', fontSize: '16px' }}>✕</button>
                  </div>
                ))}
              </div>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.35)', marginTop: '4px' }}>
                Fonts: {(profile.fonts || []).length}/4
              </div>
              <div style={{ display: 'flex', gap: '8px', marginTop: '8px', alignItems: 'flex-end' }}>
                <div style={{ flex: 1 }}>
                  <Field label="Font Name">
                    <input value={newFontName} onChange={e => setNewFontName(e.target.value)}
                      style={inputStyle} placeholder="Font name" />
                  </Field>
                </div>
                <div style={{ width: '80px' }}>
                  <Field label="Size">
                    <input type="number" min={8} max={72} value={newFontSize} onChange={e => setNewFontSize(e.target.value)}
                      style={inputStyle} />
                  </Field>
                </div>
                <button onClick={addFont} disabled={!newFontName || (profile.fonts || []).length >= 4}
                  style={{
                    padding: '10px 16px', borderRadius: '10px', border: 'none',
                    background: !newFontName || (profile.fonts || []).length >= 4 ? 'rgba(255,255,255,0.1)' : '#4DA6FF',
                    color: '#fff', fontSize: '14px', cursor: !newFontName || (profile.fonts || []).length >= 4 ? 'not-allowed' : 'pointer',
                  }}>Add</button>
              </div>
              <button style={{
                padding: '10px 20px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)',
                background: 'transparent', color: '#fff', fontSize: '14px', cursor: 'pointer', marginTop: '8px',
              }}>Upload Font File (max 1MB)</button>
              <button style={{
                padding: '10px 20px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)',
                background: 'transparent', color: '#fff', fontSize: '14px', cursor: 'pointer', marginTop: '8px',
              }}>Open Font Manager Menu</button>
            </Section>
          </>
        )}

        {activeTab === 'Effects' && (
          <>
            <Section title="Profile Effects">
              <Field label="Profile Enter Effect">
                <select value={profile.effects?.profileEnter || 'none'} onChange={e => {
                  const effects = { ...profile.effects, profileEnter: e.target.value as any }
                  upd({ effects })
                }} style={inputStyle}>
                  {enterEffects.map(e => <option key={e} value={e === 'None' ? 'none' : e.toLowerCase().replace(/\s+/g, '-')}>{e}</option>)}
                </select>
              </Field>
              <Field label="Profile Overlay Effect">
                <select value={profile.effects?.profileOverlay || 'none'} onChange={e => {
                  const effects = { ...profile.effects, profileOverlay: e.target.value as any }
                  upd({ effects })
                }} style={inputStyle}>
                  {overlayEffects.map(e => <option key={e} value={e === 'None' ? 'none' : e.toLowerCase().replace(/[\s+]+/g, '-').replace(/\+/g, 'plus')}>{e}</option>)}
                </select>
              </Field>
            </Section>

            <Section title="Text Effects">
              <Field label="Username Effect">
                <select value={profile.effects?.usernameEffect || 'none'} onChange={e => {
                  const effects = { ...profile.effects, usernameEffect: e.target.value }
                  upd({ effects })
                }} style={inputStyle}>
                  <option value="none">None</option>
                  {overlayEffects.filter(e => e !== 'None').map(e => <option key={e} value={e.toLowerCase().replace(/[\s+]+/g, '-').replace(/\+/g, 'plus')}>{e}</option>)}
                </select>
              </Field>
              <Field label="Title Effect">
                <select value={profile.effects?.titleEffect || 'none'} onChange={e => {
                  const effects = { ...profile.effects, titleEffect: e.target.value }
                  upd({ effects })
                }} style={inputStyle}>
                  <option value="none">None</option>
                  {overlayEffects.filter(e => e !== 'None').map(e => <option key={e} value={e.toLowerCase().replace(/[\s+]+/g, '-').replace(/\+/g, 'plus')}>{e}</option>)}
                </select>
              </Field>
            </Section>

            <Section title="Cursor">
              <Field label="Cursor Effect">
                <select value={profile.effects?.cursorEffect || 'none'} onChange={e => {
                  const effects = { ...profile.effects, cursorEffect: e.target.value as any }
                  upd({ effects })
                }} style={inputStyle}>
                  {cursorEffects.map(e => <option key={e} value={e === 'None' ? 'none' : e.toLowerCase().replace(/\s+/g, '-')}>{e}</option>)}
                </select>
              </Field>
              <Field label="Custom Cursor URL">
                <input value={profile.cursor_url || ''} onChange={e => setProfile({ ...profile, cursor_url: e.target.value })}
                  onBlur={e => upd({ cursor_url: e.target.value })}
                  style={inputStyle} placeholder="https://example.com/cursor.png" />
              </Field>
              <button style={{
                padding: '10px 20px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)',
                background: 'transparent', color: '#fff', fontSize: '14px', cursor: 'pointer', marginTop: '8px',
              }}>Upload Custom Cursor</button>
            </Section>

            <Section title="Glow">
              <Toggle value={profile.effects?.glowEffect || false} onChange={v => {
                const effects = { ...profile.effects, glowEffect: v }
                upd({ effects })
              }} label="Glow Effect" />
              <Field label="Glow Intensity">
                <Slider value={profile.effects?.glowIntensity ?? 50} min={0} max={100}
                  onChange={v => setProfile({ ...profile, effects: { ...profile.effects, glowIntensity: v } })}
                  onChangeEnd={v => debouncedUpd({ effects: { ...profile.effects, glowIntensity: v } })} />
              </Field>
            </Section>
          </>
        )}

        {activeTab === 'Music & Welcome' && (
          <>
            <Section title="Audio">
              <Field label="Audio Title">
                <input value={profile.music_name || ''} onChange={e => setProfile({ ...profile, music_name: e.target.value })}
                  onBlur={e => upd({ music_name: e.target.value })}
                  style={inputStyle} placeholder="My Song" />
              </Field>
              <Field label="Audio URL">
                <input value={profile.music_url || ''} onChange={e => setProfile({ ...profile, music_url: e.target.value })}
                  onBlur={e => upd({ music_url: e.target.value })}
                  style={inputStyle} placeholder="https://example.com/song.mp3" />
              </Field>
              <button style={{
                padding: '10px 20px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)',
                background: 'transparent', color: '#fff', fontSize: '14px', cursor: 'pointer',
              }}>Upload Audio File (max 20MB)</button>
              <div style={{ marginTop: '8px' }}>
                <Field label="Audio Cover URL">
                  <input value={profile.music_cover || ''} onChange={e => setProfile({ ...profile, music_cover: e.target.value })}
                    onBlur={e => upd({ music_cover: e.target.value })}
                    style={inputStyle} placeholder="https://example.com/cover.jpg" />
                </Field>
              </div>
              <button style={{
                padding: '10px 20px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)',
                background: 'transparent', color: '#fff', fontSize: '14px', cursor: 'pointer',
              }}>Upload Audio Cover (max 4MB)</button>
              <Field label="Default Volume">
                <Slider value={profile.default_volume ?? 50} min={0} max={100}
                  onChange={v => setProfile({ ...profile, default_volume: v })}
                  onChangeEnd={v => debouncedUpd({ default_volume: v })} />
              </Field>
              <Toggle value={profile.volume_control} onChange={v => upd({ volume_control: v })} label="Volume Control" />
              <Toggle value={profile.shuffle_audio} onChange={v => upd({ shuffle_audio: v })} label="Shuffle Audio" />
              <Toggle value={profile.loop_audio} onChange={v => upd({ loop_audio: v })} label="Loop" />
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.35)', marginTop: '4px' }}>
                Audios: 1/4
              </div>
              <button style={{
                padding: '10px 20px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)',
                background: 'transparent', color: '#fff', fontSize: '14px', cursor: 'pointer', marginTop: '8px',
              }}>Open Audio Manager Menu</button>
            </Section>

            <Section title="Welcome">
              <Field label="Welcome Text">
                <input value={profile.welcome_text || ''} onChange={e => setProfile({ ...profile, welcome_text: e.target.value })}
                  onBlur={e => upd({ welcome_text: e.target.value })}
                  style={inputStyle} placeholder="Welcome to my profile!" />
              </Field>
              <Field label="Welcome Background">
                <input value={profile.welcome_background || ''} onChange={e => setProfile({ ...profile, welcome_background: e.target.value })}
                  onBlur={e => upd({ welcome_background: e.target.value })}
                  style={inputStyle} placeholder="https://example.com/welcome.mp4" />
              </Field>
              <button style={{
                padding: '10px 20px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)',
                background: 'transparent', color: '#fff', fontSize: '14px', cursor: 'pointer',
              }}>Upload Welcome Background / Media</button>
            </Section>
          </>
        )}

        {activeTab === 'Metadata & Info' && (
          <>
            <Section title="Page Metadata">
              <Field label="Page Title">
                <input value={profile.metadata?.pageTitle || profile.page_title || ''}
                  onChange={e => setProfile({ ...profile, metadata: { ...profile.metadata, pageTitle: e.target.value } })}
                  onBlur={e => upd({ metadata: { ...profile.metadata, pageTitle: e.target.value } })}
                  style={inputStyle} />
              </Field>
              <Field label="Page Description">
                <textarea value={profile.metadata?.pageDescription || profile.page_description || ''}
                  onChange={e => setProfile({ ...profile, metadata: { ...profile.metadata, pageDescription: e.target.value } })}
                  onBlur={e => upd({ metadata: { ...profile.metadata, pageDescription: e.target.value } })}
                  style={{ ...inputStyle, minHeight: '60px', resize: 'vertical' }} />
              </Field>
              <Toggle value={profile.metadata?.syncDescription ?? true} onChange={v => upd({ metadata: { ...profile.metadata, syncDescription: v } })}
                label="Sync with profile description" />
              <Toggle value={profile.metadata?.syncFavicon ?? true} onChange={v => upd({ metadata: { ...profile.metadata, syncFavicon: v } })}
                label="Sync favicon with profile avatar" />
              <Toggle value={profile.metadata?.syncBackground ?? true} onChange={v => upd({ metadata: { ...profile.metadata, syncBackground: v } })}
                label="Sync background with profile background" />
              <Field label="Custom Metadata Background (max 25MB)">
                <input value={profile.metadata?.customMetadataBackground || ''}
                  onChange={e => setProfile({ ...profile, metadata: { ...profile.metadata, customMetadataBackground: e.target.value } })}
                  onBlur={e => upd({ metadata: { ...profile.metadata, customMetadataBackground: e.target.value } })}
                  style={inputStyle} placeholder="https://example.com/og-image.jpg" />
              </Field>
              <button style={{
                padding: '10px 20px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)',
                background: 'transparent', color: '#fff', fontSize: '14px', cursor: 'pointer',
              }}>Upload Metadata Background</button>
              <Field label="Custom Metadata Favicon (max 1MB)">
                <input value={profile.metadata?.customMetadataFavicon || ''}
                  onChange={e => setProfile({ ...profile, metadata: { ...profile.metadata, customMetadataFavicon: e.target.value } })}
                  onBlur={e => upd({ metadata: { ...profile.metadata, customMetadataFavicon: e.target.value } })}
                  style={inputStyle} placeholder="https://example.com/favicon.ico" />
              </Field>
              <button style={{
                padding: '10px 20px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)',
                background: 'transparent', color: '#fff', fontSize: '14px', cursor: 'pointer',
              }}>Upload Metadata Favicon</button>
            </Section>

            <Section title="Metadata Preview">
              <div style={{
                padding: '20px', borderRadius: '16px', background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.06)', textAlign: 'center',
              }}>
                <div style={{ fontSize: '16px', fontWeight: 600, color: '#fff', marginBottom: '4px' }}>
                  {profile.metadata?.pageTitle || profile.page_title || profile.display_name || profile.username}
                </div>
                <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)' }}>
                  {profile.metadata?.pageDescription || profile.page_description || profile.bio || ''}
                </div>
                <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)', marginTop: '8px' }}>
                  {profile.username || 'username'} @ frozi.lol
                </div>
              </div>
              <div style={{ marginTop: '8px' }}>
                <a href="https://discord.com/developers/docs/resources/channel#embed-object" target="_blank" rel="noopener noreferrer"
                  style={{ color: '#4DA6FF', fontSize: '13px', textDecoration: 'none' }}>
                  Discord Embed Debugger →
                </a>
              </div>
            </Section>

            <Section title="Info Plate Settings">
              <Toggle value={profile.info_plates?.showLocation ?? false} onChange={v => upd({ info_plates: { ...profile.info_plates, showLocation: v } })}
                label="Location" />
              <Toggle value={profile.info_plates?.showJoinedDate ?? true} onChange={v => upd({ info_plates: { ...profile.info_plates, showJoinedDate: v } })}
                label="Joined Date" />
              {profile.info_plates?.showJoinedDate && (
                <Field label="Joined Date Type">
                  <select value={profile.info_plates?.joinedDateFormat || 'long'} onChange={e => upd({ info_plates: { ...profile.info_plates, joinedDateFormat: e.target.value as any } })}
                    style={inputStyle}>
                    <option value="long">Long (January 1, 2025)</option>
                    <option value="relative">Relative (2 months ago)</option>
                    <option value="short">Short (1.1.2025)</option>
                  </select>
                </Field>
              )}
            </Section>
          </>
        )}

        {activeTab === 'Profile Elements' && (
          <>
            <Section title="Badges">
              <Field label="Badge Size">
                <select value={String(profile.badge_size || 16)} onChange={e => upd({ badge_size: Number(e.target.value) })}
                  style={inputStyle}>
                  <option value="12">12px</option>
                  <option value="14">14px</option>
                  <option value="16">16px</option>
                  <option value="18">18px</option>
                  <option value="20">20px</option>
                  <option value="24">24px</option>
                </select>
              </Field>
              <Field label="Badges Style">
                <select value={profile.badges_style || 'default'} onChange={e => upd({ badges_style: e.target.value })}
                  style={inputStyle}>
                  <option value="default">Default</option>
                  <option value="rounded">Rounded</option>
                  <option value="pill">Pill</option>
                  <option value="square">Square</option>
                  <option value="glow">Glow</option>
                </select>
              </Field>
              <Toggle value={profile.apply_style_custom_badges ?? false} onChange={v => upd({ apply_style_custom_badges: v })}
                label="Apply styles to custom badges" />
            </Section>

            <Section title="Tabs">
              <Toggle value={profile.tabs_enabled ?? true} onChange={v => upd({ tabs_enabled: v })} label="Tabs Enabled?" />
              <Field label="Tabs Placement">
                <select value={profile.tabs_placement || 'top'} onChange={e => upd({ tabs_placement: e.target.value as Profile['tabs_placement'] })}
                  style={inputStyle}>
                  <option value="top">Top</option>
                  <option value="left">Left</option>
                  <option value="right">Right</option>
                  <option value="bottom">Bottom</option>
                </select>
              </Field>
            </Section>

            <Section title="Title Images">
              <Field label="Left Title Image">
                <input value={profile.left_title_image || ''} onChange={e => setProfile({ ...profile, left_title_image: e.target.value })}
                  onBlur={e => upd({ left_title_image: e.target.value })}
                  style={inputStyle} placeholder="URL (max 4MB)" />
              </Field>
              <button style={{
                padding: '10px 20px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)',
                background: 'transparent', color: '#fff', fontSize: '14px', cursor: 'pointer',
              }}>Upload Left Title Image</button>
              <Field label="Right Title Image">
                <input value={profile.right_title_image || ''} onChange={e => setProfile({ ...profile, right_title_image: e.target.value })}
                  onBlur={e => upd({ right_title_image: e.target.value })}
                  style={inputStyle} placeholder="URL (max 4MB)" />
              </Field>
              <button style={{
                padding: '10px 20px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)',
                background: 'transparent', color: '#fff', fontSize: '14px', cursor: 'pointer',
              }}>Upload Right Title Image</button>
              <Toggle value={profile.sync_title_images ?? false} onChange={v => upd({ sync_title_images: v })} label="Sync left & right image" />
              <Field label="Image Size">
                <select value={String(profile.title_image_size || 24)} onChange={e => upd({ title_image_size: Number(e.target.value) })}
                  style={inputStyle}>
                  <option value="16">16px</option>
                  <option value="20">20px</option>
                  <option value="24">24px</option>
                  <option value="32">32px</option>
                  <option value="40">40px</option>
                </select>
              </Field>
            </Section>

            <Section title="Links">
              <Field label="Link Icons Color">
                <ColorPicker value={profile.link_icons_color || '#ffffff'} onChange={v => upd({ link_icons_color: v })} />
              </Field>
              <Field label="Link Icons Align">
                <div style={{ display: 'flex', gap: '8px' }}>
                  {(['left', 'center', 'right'] as const).map(a => (
                    <button key={a} onClick={() => upd({ layout: { ...profile.layout, linkIconsAlign: a } })}
                      style={{
                        padding: '8px 16px', borderRadius: '8px', border: (profile.layout?.linkIconsAlign || 'center') === a ? '1px solid #4DA6FF' : '1px solid rgba(255,255,255,0.1)',
                        background: (profile.layout?.linkIconsAlign || 'center') === a ? 'rgba(77,166,255,0.15)' : 'transparent',
                        color: '#fff', fontSize: '13px', cursor: 'pointer', textTransform: 'capitalize',
                      }}>{a}</button>
                  ))}
                </div>
              </Field>
            </Section>

            <Section title="Social / Display">
              <Toggle value={profile.discord_presence ?? false} onChange={v => upd({ discord_presence: v })} label="Discord Presence" />
              <Toggle value={profile.display_tag ?? true} onChange={v => upd({ display_tag: v })} label="Display Profile TAG" />
              <Toggle value={profile.show_follow ?? true} onChange={v => upd({ show_follow: v })} label="Follow" />
              <Toggle value={profile.show_followers ?? true} onChange={v => upd({ show_followers: v })} label="Followers" />
            </Section>

            <Section title="Help">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <a href="#" style={{ color: '#4DA6FF', fontSize: '13px', textDecoration: 'none' }}>Profile Disclaimers →</a>
                <a href="#" style={{ color: '#4DA6FF', fontSize: '13px', textDecoration: 'none' }}>Description Tags →</a>
                <a href="#" style={{ color: '#4DA6FF', fontSize: '13px', textDecoration: 'none' }}>Multi-line Description →</a>
              </div>
            </Section>
          </>
        )}

        {activeTab === 'Badges' && (
          <>
            <Section title="Your Badges">
              {(profile.badges || []).length === 0 && (
                <div style={{ padding: '20px', textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: '13px' }}>
                  No badges yet. Add one below.
                </div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {(profile.badges || []).map((badge, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px',
                    background: 'rgba(255,255,255,0.03)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)',
                  }}>
                    <span style={{ fontSize: '22px', width: '32px', textAlign: 'center' }}>{badge.icon}</span>
                    <span style={{ flex: 1, fontSize: '14px', color: 'rgba(255,255,255,0.8)' }}>{badge.name}</span>
                    <button onClick={() => removeBadge(i)}
                      style={{ background: 'none', border: 'none', color: '#ff4444', cursor: 'pointer', fontSize: '16px', padding: '2px 6px' }}>✕</button>
                  </div>
                ))}
              </div>
            </Section>

            <Section title="Add Badge">
              <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end' }}>
                <div style={{ flex: 1 }}>
                  <Field label="Name">
                    <input value={newBadgeName} onChange={e => setNewBadgeName(e.target.value)}
                      style={inputStyle} placeholder="Badge name" />
                  </Field>
                </div>
                <div style={{ width: '80px' }}>
                  <Field label="Icon">
                    <input value={newBadgeIcon} onChange={e => setNewBadgeIcon(e.target.value)}
                      style={{ ...inputStyle, textAlign: 'center' }} placeholder="⭐" />
                  </Field>
                </div>
                <button onClick={addBadge} disabled={!newBadgeName || !newBadgeIcon}
                  style={{
                    padding: '10px 16px', borderRadius: '10px', border: 'none',
                    background: !newBadgeName || !newBadgeIcon ? 'rgba(255,255,255,0.1)' : '#4DA6FF',
                    color: '#fff', fontSize: '14px', cursor: !newBadgeName || !newBadgeIcon ? 'not-allowed' : 'pointer',
                  }}>Add</button>
              </div>
              <button style={{
                padding: '10px 20px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)',
                background: 'transparent', color: '#fff', fontSize: '14px', cursor: 'pointer', marginTop: '8px',
              }}>Upload Badge Icon</button>
            </Section>

            <Section title="Preview">
              <div style={{
                display: 'flex', gap: '12px', flexWrap: 'wrap', padding: '16px',
                background: 'rgba(255,255,255,0.03)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.06)',
              }}>
                {(profile.badges || []).length > 0 ? (
                  (profile.badges || []).map((badge, i) => (
                    <div key={i} style={{
                      display: 'flex', alignItems: 'center', gap: '6px', padding: '4px 10px',
                      borderRadius: '8px', background: 'rgba(255,255,255,0.05)',
                    }}>
                      <span style={{ fontSize: '16px' }}>{badge.icon}</span>
                      <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)' }}>{badge.name}</span>
                    </div>
                  ))
                ) : (
                  <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.3)' }}>Add badges to see preview</div>
                )}
              </div>
              <div style={{ marginTop: '8px' }}>
                <span style={{ fontSize: '13px', color: '#4DA6FF', cursor: 'pointer' }}>Preview Custom Badge →</span>
              </div>
            </Section>
          </>
        )}

      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{
      padding: '20px', borderRadius: '16px', background: 'rgba(255,255,255,0.03)',
      border: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column', gap: '14px',
    }}>
      <div style={{ fontSize: '15px', fontWeight: 600, color: 'rgba(255,255,255,0.8)', letterSpacing: '0.3px' }}>{title}</div>
      {children}
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)',
  background: 'rgba(255,255,255,0.04)', color: '#fff', fontSize: '14px', outline: 'none', boxSizing: 'border-box',
  fontFamily: 'inherit',
}

const presetBtnStyle: React.CSSProperties = {
  padding: '8px 16px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)',
  background: 'rgba(255,255,255,0.04)', color: '#fff', fontSize: '13px', cursor: 'pointer',
}
