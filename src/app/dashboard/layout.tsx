'use client'

import React, { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Profile } from '@/lib/types'

const navItems: { category: string; color: string; items: { label: string; href: string; icon: string; badge?: string }[] }[] = [
  {
    category: 'General',
    color: '#4DA6FF',
    items: [
      { label: 'Overview', href: '/dashboard', icon: 'grid' },
      { label: 'Analytics', href: '/dashboard/analytics', icon: 'chart' },
      { label: 'Socials', href: '/dashboard/socials', icon: 'heart' },
    ],
  },
  {
    category: 'Customization',
    color: '#00FFFF',
    items: [
      { label: 'Customize', href: '/dashboard/customize', icon: 'palette' },
      { label: 'Links', href: '/dashboard/links', icon: 'link' },
      { label: 'Layout', href: '/dashboard/layout', icon: 'layout' },
      { label: 'Templates', href: '/dashboard/templates', icon: 'templates' },
    ],
  },
  {
    category: 'Content',
    color: '#05DF72',
    items: [
      { label: 'Pages', href: '/dashboard/pages', icon: 'file' },
      { label: 'Widgets', href: '/dashboard/widgets', icon: 'widgets' },
      { label: 'Inventory', href: '/dashboard/inventory', icon: 'box' },
      { label: 'Collectible Cards', href: '/dashboard/collectible-cards', icon: 'cards' },
      { label: 'Badges', href: '/dashboard/badges', icon: 'medal' },
    ],
  },
  {
    category: 'Other',
    color: '#FF0000',
    items: [
      { label: 'lurk.pics', href: '/dashboard/lurkpics', icon: 'image', badge: 'New' },
      { label: 'Shop', href: '/shop', icon: 'shop' },
    ],
  },
  {
    category: 'Developer Platform',
    color: '#FFF000',
    items: [
      { label: 'Developer', href: '/dashboard/developer', icon: 'code', badge: 'New' },
    ],
  },
]

function NavIcon({ icon, color }: { icon: string; color: string }) {
  const icons: Record<string, React.ReactNode> = {
    grid: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" />
      </svg>
    ),
    chart: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" />
      </svg>
    ),
    heart: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
      </svg>
    ),
    palette: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="13.5" cy="6.5" r=".5" /><circle cx="17.5" cy="10.5" r=".5" /><circle cx="8.5" cy="7.5" r=".5" /><circle cx="6.5" cy="12.5" r=".5" /><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.5-.67 1.5-1.5 0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-1 0-.83.67-1.5 1.5-1.5H16c2.76 0 5-2.24 5-5 0-5.5-4.5-10-10-10Z" />
      </svg>
    ),
    link: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
      </svg>
    ),
    layout: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><line x1="3" y1="9" x2="21" y2="9" /><line x1="9" y1="21" x2="9" y2="9" />
      </svg>
    ),
    templates: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />
      </svg>
    ),
    file: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" />
      </svg>
    ),
    widgets: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="8" height="8" rx="1" /><rect x="13" y="3" width="8" height="4" rx="1" /><rect x="13" y="11" width="8" height="10" rx="1" /><rect x="3" y="15" width="8" height="6" rx="1" />
      </svg>
    ),
    box: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      </svg>
    ),
    cards: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="7" width="18" height="14" rx="2" /><path d="M16 3H8a5 5 0 0 0-5 5v1h18V8a5 5 0 0 0-5-5z" />
      </svg>
    ),
    medal: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="8" r="7" /><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
      </svg>
    ),
    image: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" />
      </svg>
    ),
    shop: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" /><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
      </svg>
    ),
    code: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" />
      </svg>
    ),
  }
  return (
    <div className="flex items-center justify-center rounded-[12px] transition-all duration-300" style={{ color }}>
      {icons[icon] || icons.grid}
    </div>
  )
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) { router.push('/dashboard'); return }
      setUser(user)
      supabase.from('profiles').select('*').eq('id', user.id).single().then(({ data }) => {
        if (data) setProfile(data as Profile)
      })
    })
  }, [])

  const signOut = async () => {
    await supabase.auth.signOut()
    setUser(null)
    setProfile(null)
    router.push('/dashboard')
    window.location.reload()
  }

  const uid = profile?.username?.split('').reduce((a, c) => a + c.charCodeAt(0), 0).toString().slice(0, 4) || '0000'
  const title = navItems.flatMap(g => g.items).find(i => i.href === pathname)?.label || 'Dashboard'
  const subtitle = pathname === '/dashboard' ? 'Get a quick overview of your profile.' : `Manage your ${title.toLowerCase()}.`

  return (
    <div className="dashboard-container" style={{ display: 'grid', gridTemplateColumns: '300px 1fr', minHeight: '100vh', background: '#0a0a0a', color: '#fff' }}>
      <aside className="sidebar-mobile" style={{ background: '#0e0e0e', borderRight: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column', height: '100vh', position: 'sticky', top: 0, transform: sidebarOpen ? 'translateX(0)' : 'none', zIndex: 100 }}>
        <div style={{ padding: '16px', borderBottom: '2px solid rgba(255,255,255,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'linear-gradient(135deg, #4DA6FF, #00FFFF)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 'bold' }}>B</div>
            <h1 style={{ fontSize: '20px', fontWeight: 600 }}>bio.lol</h1>
          </div>
        </div>

        <nav style={{ flex: 1, overflow: 'auto', padding: '8px 12px' }}>
          {navItems.map((group) => (
            <div key={group.category} style={{ marginBottom: '12px' }}>
              <div style={{ padding: '8px 12px 4px', fontSize: '12px', color: 'rgba(255,255,255,0.35)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                <span>{group.category}</span>
              </div>
              {group.items.map((item) => {
                const active = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={(e) => { e.preventDefault(); router.push(item.href); setSidebarOpen(false) }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px',
                      borderRadius: '12px', marginBottom: '2px', cursor: 'pointer',
                      background: active ? 'rgba(255,255,255,0.06)' : 'transparent',
                      color: active ? '#fff' : 'rgba(255,255,255,0.6)',
                      textDecoration: 'none', fontSize: '14px', fontWeight: active ? 500 : 400,
                      transition: 'all 0.2s',
                    }}
                  >
                    <NavIcon icon={item.icon} color={group.color} />
                    <span style={{ flex: 1 }}>{item.label}</span>
                    {item.badge && (
                      <span style={{ fontSize: '11px', fontWeight: 600, padding: '3px 6px', borderRadius: '4px', background: '#4DA6FF', color: '#fff', lineHeight: '1' }}>
                        {item.badge}
                      </span>
                    )}
                  </a>
                )
              })}
            </div>
          ))}
        </nav>

        <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '12px' }}>
          <a
            href={`/${profile?.username || ''}`}
            onClick={(e) => { e.preventDefault(); if (profile?.username) router.push(`/${profile.username}`) }}
            style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: '12px', cursor: 'pointer', color: '#fff', textDecoration: 'none', fontSize: '14px', fontWeight: 500, background: 'rgba(77,166,255,0.1)', border: '1px solid rgba(77,166,255,0.2)', marginBottom: '8px' }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4DA6FF" strokeWidth="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            Open my Page
          </a>
          <button
            onClick={() => { if (profile?.username) navigator.clipboard?.writeText(`${window.location.origin}/${profile.username}`) }}
            style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: '12px', width: '100%', border: 'none', background: 'rgba(255,255,255,0.04)', color: 'rgba(255,255,255,0.8)', cursor: 'pointer', fontSize: '14px', fontWeight: 500, marginBottom: '8px' }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>
            Share Your Profile
          </button>
          <a href="/support" style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: '12px', cursor: 'pointer', color: 'rgba(255,255,255,0.6)', textDecoration: 'none', fontSize: '14px', fontWeight: 400, marginBottom: '4px' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
            Support Page
          </a>
          <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', padding: '4px 12px' }}>Have a question or need support?</div>
        </div>

        <div style={{ padding: '12px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '6px 8px', borderRadius: '12px', background: 'rgba(255,255,255,0.04)', width: '100%', border: 'none', color: '#fff', cursor: 'pointer' }}
            >
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, #4DA6FF, #7B61FF)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 'bold', flexShrink: 0 }}>
                {profile?.display_name?.[0] || profile?.username?.[0] || '?'}
              </div>
              <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                <div style={{ fontSize: '14px', fontWeight: 500, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{profile?.display_name || profile?.username || 'User'}</div>
                <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.35)' }}>UID {uid}</div>
              </div>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: 'rgba(255,255,255,0.4)' }}><polyline points="6 9 12 15 18 9" /></svg>
            </button>
            {menuOpen && (
              <div style={{ position: 'absolute', bottom: '100%', left: 0, right: 0, marginBottom: '4px', background: '#1a1a1a', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)', padding: '8px', zIndex: 50 }}>
                {[
                  { label: 'Manage Accounts', action: () => router.push('/dashboard/accounts') },
                  { label: 'Share Your Profile', action: () => { if (profile?.username) navigator.clipboard?.writeText(`${window.location.origin}/${profile.username}`); setMenuOpen(false) } },
                  { label: 'Account Settings', action: () => router.push('/dashboard/settings') },
                ].map((item) => (
                  <button key={item.label} onClick={() => { item.action(); setMenuOpen(false) }} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 10px', borderRadius: '8px', width: '100%', border: 'none', background: 'transparent', color: '#fff', cursor: 'pointer', fontSize: '13px' }}>
                    <span>{item.label}</span>
                  </button>
                ))}
                <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', margin: '4px 0' }} />
                <button onClick={() => { signOut(); setMenuOpen(false) }} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 10px', borderRadius: '8px', width: '100%', border: 'none', background: 'transparent', color: '#ff4444', cursor: 'pointer', fontSize: '13px' }}>
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      <main style={{ overflow: 'auto', height: '100vh', padding: '24px 32px' }}>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          style={{ display: 'none', padding: '8px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: '#fff', cursor: 'pointer', marginBottom: '16px' }}
          className="md-hide"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" /></svg>
        </button>

        {sidebarOpen && (
          <div onClick={() => setSidebarOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 99 }} className="sidebar-overlay" />
        )}

        <header style={{ marginBottom: '24px' }}>
          <div style={{ fontSize: '22px', fontWeight: 600, marginBottom: '4px' }}>{title}</div>
          <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.45)', fontWeight: 500 }}>{subtitle}</div>
        </header>

        {children}
      </main>

      <style jsx>{`
        @media (max-width: 768px) {
          .dashboard-container { grid-template-columns: 1fr !important; }
          .sidebar-mobile {
            position: fixed !important;
            left: 0; top: 0; bottom: 0;
            transform: translateX(-100%);
            transition: transform 0.3s ease;
            width: 280px !important;
          }
          .md-hide { display: block !important; }
        }
      `}</style>
    </div>
  )
}
