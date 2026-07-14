export default function NotFound() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#0a0a0a', color: '#fff', padding: '16px' }}>
      <h1 style={{ fontSize: '64px', fontWeight: 700, marginBottom: '16px' }}>404</h1>
      <p style={{ color: 'rgba(255,255,255,0.45)', marginBottom: '24px' }}>This profile doesn&apos;t exist.</p>
      <a href="/" style={{ color: '#4DA6FF', fontSize: '14px' }}>Go home</a>
    </div>
  )
}
