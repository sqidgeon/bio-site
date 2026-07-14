'use client'

export default function TemplatesPage() {
  return (
    <div style={{ padding: '40px', textAlign: 'center', color: 'rgba(255,255,255,0.4)' }}>
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ marginBottom: '12px', opacity: 0.3 }}>
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><line x1="3" y1="9" x2="21" y2="9" /><line x1="9" y1="21" x2="9" y2="9" />
      </svg>
      <div style={{ fontSize: '18px', fontWeight: 500, marginBottom: '8px' }}>Templates coming soon</div>
      <div style={{ fontSize: '14px' }}>Pre-made profile templates will be available here.</div>
    </div>
  )
}
