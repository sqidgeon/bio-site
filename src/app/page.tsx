'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const features = [
  { title: 'Avatars & Backgrounds', desc: 'Customize your profile with unique avatars and backgrounds.', icon: '🖼️' },
  { title: 'Basic Customization', desc: 'Change colors, fonts, and layout to match your style.', icon: '🎨' },
  { title: 'Basic Effects', desc: 'Add subtle animations and effects to your profile.', icon: '✨' },
  { title: 'Colors/Fonts/Cursors', desc: 'Full control over your profile appearance.', icon: '🖌️' },
  { title: 'Custom Domains', desc: 'Use your own domain for your profile page.', icon: '🌐' },
  { title: 'Default Profile Layout', desc: 'Start with a clean, professional layout.', icon: '📐' },
  { title: 'Description Tags', desc: 'Add tags to describe yourself.', icon: '🏷️' },
  { title: 'Discord Presence', desc: 'Show your Discord activity on your profile.', icon: '💬' },
  { title: 'Free Domains', desc: 'Get a free frozi.lol subdomain.', icon: '🔗' },
  { title: 'Image Hosting', desc: 'Host your images directly on frozi.lol.', icon: '📷' },
  { title: 'Metadata Customization', desc: 'Customize how your profile appears when shared.', icon: '📋' },
  { title: 'Multi-line Description', desc: 'Write detailed descriptions about yourself.', icon: '📝' },
  { title: 'Portfolio Page', desc: 'Showcase your work with a portfolio section.', icon: '💼' },
  { title: 'Special Profile Effects', desc: 'Stand out with unique profile effects.', icon: '🌟' },
  { title: 'Widgets', desc: 'Add widgets like music player, social feeds, and more.', icon: '🧩' },
]

const faqs = [
  {
    q: 'What is frozi.lol?',
    a: 'frozi.lol is a modern bio-page platform that allows you to create a fully customizable profile page to share with others. You can add links, music, themes, effects, and much more!',
  },
  {
    q: 'Is frozi.lol free to use?',
    a: 'Yes! frozi.lol offers a free plan with many features. For advanced customization options, effects, and priority support, you can upgrade to our Premium plan.',
  },
  {
    q: 'How do I get started?',
    a: 'Simply click the "Claim Now" button, choose your username, and start customizing your profile. You can sign in with Discord to get started quickly.',
  },
  {
    q: 'Can I use my own domain?',
    a: 'Yes! Premium users can connect their own custom domain to their frozi.lol profile page.',
  },
  {
    q: 'What payment methods do you accept?',
    a: 'We accept payments via Stripe (credit/debit cards). Crypto payments are coming soon!',
  },
  {
    q: 'Can I gift products to others?',
    a: 'Yes! You can gift Premium subscriptions to other users. When you gift a product, you can earn an exclusive gifter badge!',
  },
  {
    q: 'How do I contact support?',
    a: 'You can reach us via email at support@frozi.lol or join our Discord server for quick support.',
  },
]

export default function LandingPage() {
  const router = useRouter()
  const supabase = createClient()
  const [username, setUsername] = useState('')
  const [ctaUsername, setCtaUsername] = useState('')
  const [featuredUsers, setFeaturedUsers] = useState<{ username: string; avatar_url: string | null; view_count: number }[]>([])
  const [userCount, setUserCount] = useState(84032)
  const carouselRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    supabase.from('profiles').select('username, avatar_url, view_count').order('view_count', { ascending: false }).limit(10).then(({ data }) => {
      if (data) setFeaturedUsers(data)
    })
    supabase.from('profiles').select('id', { count: 'exact', head: true }).then(({ count }) => {
      if (count && count > 1000) setUserCount(count)
    })
  }, [])

  const handleClaim = (name: string) => {
    if (!name.trim()) return
    router.push(`/dashboard?username=${encodeURIComponent(name.trim())}`)
  }

  const [openFaq, setOpenFaq] = useState<number | null>(null)

  const navLinkStyle = {
    color: 'rgba(255,255,255,0.6)',
    textDecoration: 'none',
    fontSize: '14px',
    fontWeight: 500,
    cursor: 'pointer',
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0a', color: '#fff', display: 'flex', flexDirection: 'column' }}>
      <nav style={{ padding: '16px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.06)', position: 'sticky', top: 0, background: '#0a0a0a', zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '10px', background: 'linear-gradient(135deg, #4DA6FF, #00FFFF)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', fontWeight: 'bold' }}>B</div>
            <span style={{ fontSize: '18px', fontWeight: 700 }}>frozi.lol</span>
          </div>
          <div style={{ display: 'flex', gap: '24px' }}>
            <span style={{ ...navLinkStyle, color: '#4DA6FF' }}>Home</span>
            <span style={navLinkStyle} onClick={() => router.push('/shop')}>Shop</span>
            <span style={navLinkStyle} onClick={() => router.push('/leaderboard')}>Leaderboard</span>
            <span style={navLinkStyle} onClick={() => router.push('/dashboard')}>Dashboard</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <a href="https://status.frozi.lol" target="_blank" style={{ padding: '8px 18px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.15)', background: 'transparent', color: '#fff', cursor: 'pointer', fontSize: '13px', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#05DF72', display: 'inline-block' }} />
            Service Status
          </a>
          <button onClick={() => router.push('/dashboard')} style={{ padding: '8px 18px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg, #4DA6FF, #00FFFF)', color: '#000', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>
            Get Started
          </button>
        </div>
      </nav>

      <section style={{ padding: '100px 32px 80px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-50%', left: '50%', transform: 'translateX(-50%)', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(77,166,255,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ maxWidth: '720px', margin: '0 auto', position: 'relative' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 16px', borderRadius: '100px', background: 'rgba(77,166,255,0.1)', border: '1px solid rgba(77,166,255,0.2)', fontSize: '13px', color: '#4DA6FF', marginBottom: '24px' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            The #1 Bio Page Platform
          </div>
          <h1 style={{ fontSize: '56px', fontWeight: 800, lineHeight: 1.1, marginBottom: '20px', letterSpacing: '-0.5px' }}>
            Create your own modern<br />
            <span style={{ background: 'linear-gradient(135deg, #4DA6FF, #00FFFF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>bio-page in minutes!</span>
          </h1>
          <p style={{ fontSize: '18px', color: 'rgba(255,255,255,0.5)', maxWidth: '500px', margin: '0 auto 32px', lineHeight: 1.6 }}>
            Customize your profile with themes, music, effects, widgets, and more. Share your unique link with the world.
          </p>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.04)', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.1)', padding: '4px', paddingLeft: '16px' }}>
              <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '15px', whiteSpace: 'nowrap' }}>frozi.lol/</span>
              <input
                placeholder="username"
                maxLength={20}
                value={username}
                onChange={e => setUsername(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') handleClaim(username) }}
                style={{ background: 'none', border: 'none', color: '#fff', fontSize: '15px', outline: 'none', padding: '12px 8px', minWidth: '160px' }}
              />
              <button
                onClick={() => handleClaim(username)}
                style={{ padding: '10px 24px', borderRadius: '12px', border: 'none', background: 'linear-gradient(135deg, #4DA6FF, #00FFFF)', color: '#000', cursor: 'pointer', fontSize: '15px', fontWeight: 600, marginLeft: '4px' }}
              >
                Claim Now
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '14px', color: 'rgba(255,255,255,0.4)' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#05DF72" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            Over {userCount.toLocaleString()} people use frozi.lol
          </div>
        </div>
      </section>

      {featuredUsers.length > 0 && (
        <section style={{ padding: '40px 32px' }}>
          <div style={{ display: 'flex', gap: '16px', overflow: 'hidden', position: 'relative' }} ref={carouselRef}>
            {[...featuredUsers, ...featuredUsers].map((user, i) => (
              <div
                key={`${user.username}-${i}`}
                onClick={() => router.push(`/${user.username}`)}
                style={{
                  flexShrink: 0, width: '200px', padding: '16px', borderRadius: '16px',
                  background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
                  cursor: 'pointer', textAlign: 'center',
                }}
              >
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', margin: '0 auto 8px', background: user.avatar_url ? 'transparent' : 'rgba(255,255,255,0.1)', overflow: 'hidden' }}>
                  {user.avatar_url ? <img src={user.avatar_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', color: 'rgba(255,255,255,0.4)' }}>{user.username[0]?.toUpperCase()}</div>}
                </div>
                <div style={{ fontSize: '14px', fontWeight: 500 }}>{user.username}</div>
                <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)', marginTop: '2px' }}>{user.view_count.toLocaleString()} views</div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section style={{ padding: '80px 32px', maxWidth: '1100px', margin: '0 auto', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <h2 style={{ fontSize: '36px', fontWeight: 700, marginBottom: '12px' }}>Meet our Simple & Intuitive features!</h2>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '16px' }}>Everything you need to create the perfect bio page</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '16px' }}>
          {features.map(f => (
            <div
              key={f.title}
              style={{
                padding: '24px', borderRadius: '16px', background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.06)', transition: 'transform 0.2s, border-color 0.2s',
              }}
            >
              <div style={{ fontSize: '32px', marginBottom: '12px' }}>{f.icon}</div>
              <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '6px' }}>{f.title}</h3>
              <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.45)', lineHeight: 1.5 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section style={{ padding: '80px 32px', maxWidth: '900px', margin: '0 auto', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <h2 style={{ fontSize: '36px', fontWeight: 700, marginBottom: '12px' }}>Choose Your Plan</h2>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '16px' }}>Start free, upgrade when you need more</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px' }}>
          <div style={{
            padding: '32px', borderRadius: '20px', background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column',
          }}>
            <div style={{ fontSize: '20px', fontWeight: 600, marginBottom: '8px' }}>Free</div>
            <div style={{ fontSize: '36px', fontWeight: 700, marginBottom: '8px' }}>$0</div>
            <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.4)', marginBottom: '20px' }}>Forever free</div>
            <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', marginBottom: '20px' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1, marginBottom: '24px' }}>
              {['Basic profile customization', 'Social links', 'Default themes', 'Basic widgets', 'Community support'].map(f => (
                <div key={f} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: 'rgba(255,255,255,0.6)' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#05DF72" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                  {f}
                </div>
              ))}
            </div>
            <button
              onClick={() => router.push('/dashboard')}
              style={{ width: '100%', padding: '14px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.15)', background: 'transparent', color: '#fff', fontSize: '15px', fontWeight: 600, cursor: 'pointer' }}
            >
              Get Started
            </button>
          </div>

          <div style={{
            padding: '32px', borderRadius: '20px',
            background: 'linear-gradient(135deg, rgba(77,166,255,0.05), rgba(0,255,255,0.05))',
            border: '1px solid rgba(77,166,255,0.25)', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden',
          }}>
            <div style={{ position: 'absolute', top: '16px', right: '-30px', background: 'linear-gradient(135deg, #4DA6FF, #00FFFF)', color: '#000', fontSize: '11px', fontWeight: 700, padding: '4px 36px', transform: 'rotate(45deg)', textTransform: 'uppercase' }}>
              Popular
            </div>
            <div style={{ fontSize: '20px', fontWeight: 600, marginBottom: '8px' }}>Premium</div>
            <div style={{ fontSize: '36px', fontWeight: 700, marginBottom: '4px' }}>$5.99</div>
            <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.4)', marginBottom: '20px' }}>Lifetime access</div>
            <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', marginBottom: '20px' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1, marginBottom: '24px' }}>
              {['Everything in Free', 'Custom CSS/JS', 'Profile effects', 'Custom domains', 'Discord rich presence', 'Priority support', 'Early access', 'No watermark'].map(f => (
                <div key={f} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: 'rgba(255,255,255,0.6)' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4DA6FF" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                  {f}
                </div>
              ))}
            </div>
            <button
              onClick={() => router.push('/shop')}
              style={{ width: '100%', padding: '14px', borderRadius: '14px', border: 'none', background: 'linear-gradient(135deg, #4DA6FF, #00FFFF)', color: '#000', fontSize: '15px', fontWeight: 600, cursor: 'pointer' }}
            >
              Get Premium
            </button>
          </div>
        </div>
      </section>

      <section style={{ padding: '80px 32px', maxWidth: '700px', margin: '0 auto', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <h2 style={{ fontSize: '36px', fontWeight: 700, marginBottom: '12px' }}>Frequently Asked Questions</h2>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '16px' }}>Got questions? We've got answers.</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {faqs.map((faq, i) => (
            <div
              key={i}
              style={{
                borderRadius: '14px', border: '1px solid rgba(255,255,255,0.06)',
                background: 'rgba(255,255,255,0.02)', overflow: 'hidden',
              }}
            >
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                style={{
                  width: '100%', padding: '18px 20px', background: 'none', border: 'none',
                  color: '#fff', fontSize: '15px', fontWeight: 500, cursor: 'pointer',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center', textAlign: 'left',
                }}
              >
                {faq.q}
                <svg
                  width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2"
                  style={{ transform: openFaq === i ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s', flexShrink: 0, marginLeft: '12px' }}
                >
                  <polyline points="6 9 12 15 18 9"/>
                </svg>
              </button>
              {openFaq === i && (
                <div style={{ padding: '0 20px 18px', fontSize: '14px', color: 'rgba(255,255,255,0.5)', lineHeight: 1.7 }}>
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <section style={{ padding: '80px 32px 100px', textAlign: 'center' }}>
        <div style={{ maxWidth: '600px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '40px', fontWeight: 700, marginBottom: '12px' }}>Everything you want in one place.</h2>
          <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.5)', marginBottom: '32px' }}>
            Join thousands of users and create your perfect bio page today.
          </p>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.04)', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.1)', padding: '4px', paddingLeft: '16px' }}>
              <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '15px', whiteSpace: 'nowrap' }}>frozi.lol/</span>
              <input
                placeholder="username"
                maxLength={20}
                value={ctaUsername}
                onChange={e => setCtaUsername(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') handleClaim(ctaUsername) }}
                style={{ background: 'none', border: 'none', color: '#fff', fontSize: '15px', outline: 'none', padding: '12px 8px', minWidth: '160px' }}
              />
              <button
                onClick={() => handleClaim(ctaUsername)}
                style={{ padding: '10px 24px', borderRadius: '12px', border: 'none', background: 'linear-gradient(135deg, #4DA6FF, #00FFFF)', color: '#000', cursor: 'pointer', fontSize: '15px', fontWeight: 600, marginLeft: '4px' }}
              >
                Claim Now
              </button>
            </div>
          </div>
        </div>
      </section>

      <footer style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '48px 32px 24px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '32px' }}>
          <div>
            <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px' }}>General</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <a href="/shop" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '14px' }}>Pricing & Shop</a>
              <a href="/dashboard" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '14px' }}>Redeem Code</a>
              <a href="/leaderboard" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '14px' }}>Leaderboard</a>
              <a href="https://status.frozi.lol" target="_blank" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '14px' }}>Website Status</a>
              <a href="/partners" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '14px' }}>Partners</a>
            </div>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px' }}>Authentication</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <a href="/auth/login" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '14px' }}>Login</a>
              <a href="/auth/register" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '14px' }}>Register</a>
              <a href="/auth/forgot-password" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '14px' }}>Forgot Password</a>
            </div>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px' }}>Contact</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <a href="mailto:support@frozi.lol" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '14px' }}>support@frozi.lol</a>
              <a href="https://discord.gg/ttURmxuR4T" target="_blank" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '14px' }}>Discord</a>
            </div>
          </div>
          <div>
            <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px' }}>Legal</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <a href="/privacy" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '14px' }}>Privacy Policy</a>
              <a href="/terms" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '14px' }}>Terms of Service</a>
              <a href="/support" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '14px' }}>Support Page</a>
            </div>
          </div>
        </div>
        <div style={{ maxWidth: '1100px', margin: '32px auto 0', paddingTop: '24px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.3)' }}>&copy; 2026 frozi.lol - All rights reserved.</div>
          <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.3)' }}>Built with <span style={{ color: '#4DA6FF' }}>&#9829;</span> by Yolo Services</div>
        </div>
      </footer>
    </div>
  )
}
