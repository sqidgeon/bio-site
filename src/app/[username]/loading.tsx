export default function Loading() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0a0a', color: '#fff' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', opacity: 0.3 }}>
        <div style={{ width: '96px', height: '96px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)' }} />
        <div style={{ width: '128px', height: '24px', borderRadius: '8px', background: 'rgba(255,255,255,0.1)' }} />
        <div style={{ width: '192px', height: '16px', borderRadius: '8px', background: 'rgba(255,255,255,0.1)' }} />
      </div>
    </div>
  )
}
