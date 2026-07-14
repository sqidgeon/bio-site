'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Profile } from '@/lib/types'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const MOCK_WEEKLY_VIEWS = [120, 200, 150, 310, 280, 420, 390]
const MOCK_WEEKLY_CLICKS = [45, 78, 63, 112, 98, 156, 134]

const MOCK_LINK_BREAKDOWN = [
  { platform: 'Discord', clicks: 245 },
  { platform: 'YouTube', clicks: 189 },
  { platform: 'Twitter/X', clicks: 156 },
  { platform: 'Instagram', clicks: 134 },
  { platform: 'GitHub', clicks: 98 },
  { platform: 'Twitch', clicks: 72 },
  { platform: 'Spotify', clicks: 45 },
]

export default function AnalyticsPage() {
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

  const maxViews = Math.max(...MOCK_WEEKLY_VIEWS, 1)
  const maxClicks = Math.max(...MOCK_WEEKLY_CLICKS, 1)
  const avgDuration = '2m 34s'
  const totalViews = profile.view_count || 0
  const totalClicks = profile.link_clicks || 0

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
        {[
          { label: 'Total Profile Views', value: totalViews.toLocaleString(), icon: 'eye' },
          { label: 'Total Link Clicks', value: totalClicks.toLocaleString(), icon: 'mouse' },
          { label: 'Avg View Duration', value: avgDuration, icon: 'clock' },
          { label: 'This Week Views', value: MOCK_WEEKLY_VIEWS.reduce((a, b) => a + b, 0).toLocaleString(), icon: 'trending' },
        ].map(card => (
          <div key={card.label} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '16px', padding: '20px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.5)' }}>{card.label}</div>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
              </svg>
            </div>
            <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', marginBottom: '12px' }} />
            <div style={{ fontSize: '28px', fontWeight: 600 }}>{card.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: '1fr 1fr' }}>
        <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '16px', padding: '20px', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ fontSize: '16px', fontWeight: 500, marginBottom: '16px' }}>Profile Views (This Week)</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '160px' }}>
            {MOCK_WEEKLY_VIEWS.map((v, i) => (
              <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)' }}>{v}</div>
                <div style={{
                  width: '100%', borderRadius: '6px 6px 0 0',
                  background: 'linear-gradient(180deg, #4DA6FF, rgba(77,166,255,0.3))',
                  height: `${(v / maxViews) * 140}px`,
                  transition: 'height 0.5s ease',
                  minHeight: '4px',
                }} />
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>{WEEKDAYS[i]}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '16px', padding: '20px', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ fontSize: '16px', fontWeight: 500, marginBottom: '16px' }}>Link Clicks (This Week)</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '160px' }}>
            {MOCK_WEEKLY_CLICKS.map((v, i) => (
              <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)' }}>{v}</div>
                <div style={{
                  width: '100%', borderRadius: '6px 6px 0 0',
                  background: 'linear-gradient(180deg, #05DF72, rgba(5,223,114,0.3))',
                  height: `${(v / maxClicks) * 140}px`,
                  transition: 'height 0.5s ease',
                  minHeight: '4px',
                }} />
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>{WEEKDAYS[i]}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '16px', padding: '20px', border: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ fontSize: '16px', fontWeight: 500, marginBottom: '16px' }}>Link Click Breakdown by Platform</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {MOCK_LINK_BREAKDOWN.map(item => {
            const pct = totalClicks > 0 ? (item.clicks / totalClicks) * 100 : 0
            return (
              <div key={item.platform} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '100px', fontSize: '13px', color: 'rgba(255,255,255,0.7)' }}>{item.platform}</div>
                <div style={{ flex: 1, height: '24px', background: 'rgba(255,255,255,0.06)', borderRadius: '6px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${Math.min(pct, 100)}%`, background: 'linear-gradient(90deg, #4DA6FF, #00FFFF)', borderRadius: '6px', transition: 'width 0.5s ease' }} />
                </div>
                <div style={{ width: '60px', textAlign: 'right', fontSize: '13px', color: 'rgba(255,255,255,0.5)' }}>{item.clicks.toLocaleString()}</div>
              </div>
            )
          })}
          {MOCK_LINK_BREAKDOWN.length === 0 && (
            <div style={{ padding: '20px', textAlign: 'center', color: 'rgba(255,255,255,0.4)', fontSize: '14px' }}>No click data yet.</div>
          )}
        </div>
      </div>
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  padding: '10px 14px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)',
  background: 'rgba(255,255,255,0.04)', color: '#fff', fontSize: '14px', outline: 'none',
}
