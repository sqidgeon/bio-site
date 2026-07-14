'use client'

export default function InventoryPage() {
  return (
    <div style={{ padding: '40px', textAlign: 'center', color: 'rgba(255,255,255,0.4)' }}>
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ marginBottom: '12px', opacity: 0.3 }}>
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      </svg>
      <div style={{ fontSize: '18px', fontWeight: 500, marginBottom: '8px' }}>Inventory coming soon</div>
      <div style={{ fontSize: '14px' }}>Your purchased items and collectibles will appear here.</div>
    </div>
  )
}
