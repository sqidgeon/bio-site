'use client'

export default function AnalyticsPage() {
  return (
    <div style={{ padding: '40px', textAlign: 'center', color: 'rgba(255,255,255,0.4)' }}>
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ marginBottom: '12px', opacity: 0.3 }}>
        <line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" />
      </svg>
      <div style={{ fontSize: '18px', fontWeight: 500, marginBottom: '8px' }}>Analytics coming soon</div>
      <div style={{ fontSize: '14px' }}>Profile view tracking and link click statistics will appear here.</div>
    </div>
  )
}
