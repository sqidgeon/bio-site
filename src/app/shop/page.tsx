'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

type Product = {
  id: string
  name: string
  description: string
  price: string
  lifetime: boolean
  type: 'premium' | 'badge' | 'coins' | 'alias' | 'custom-badge'
  badge?: string
  coins?: number
  features?: string[]
  popular?: boolean
  bestValue?: boolean
  savings?: string
  icon?: string
}

const products: Product[] = [
  {
    id: 'premium',
    name: 'Premium',
    description: 'Unlock all premium features',
    price: '$5.99',
    lifetime: true,
    type: 'premium',
    popular: true,
    icon: '⭐',
    features: [
      'Custom profile backgrounds',
      'Advanced customization options',
      'Priority support',
      'Custom CSS/JS',
      'Discord rich presence',
      'Custom domains',
      'Profile effects',
      'No watermark',
      'Analytics dashboard',
      'Early access to new features',
    ],
  },
  {
    id: 'verified-badge',
    name: 'Verified Badge',
    description: 'Stand out with an official verified badge',
    price: '$2.99',
    lifetime: true,
    type: 'badge',
    badge: 'Verified',
    icon: '✅',
  },
  {
    id: 'donator-badge',
    name: 'Donator Badge',
    description: 'Support frozi.lol and get an exclusive badge',
    price: '$10.99',
    lifetime: true,
    type: 'badge',
    badge: 'Donator',
    icon: '❤️',
  },
  {
    id: 'rich-badge',
    name: 'Rich Badge',
    description: 'Show off your wealth with the Rich Badge',
    price: '$50.99',
    lifetime: true,
    type: 'badge',
    badge: 'Rich',
    icon: '💰',
  },
  {
    id: 'gold-badge',
    name: 'Gold Badge',
    description: 'The ultimate gold badge for top supporters',
    price: '$100.99',
    lifetime: true,
    type: 'badge',
    badge: 'Gold',
    icon: '🏆',
  },
  {
    id: 'custom-badge',
    name: 'Custom Badge',
    description: 'Create your own custom badge',
    price: '$6.99',
    lifetime: true,
    type: 'custom-badge',
    icon: '🎨',
  },
  {
    id: 'alias-token',
    name: 'Alias Token',
    description: 'Change your username with an alias token',
    price: '$15.99',
    lifetime: true,
    type: 'alias',
    icon: '📝',
  },
  {
    id: 'small-pack',
    name: 'Small+ Pack',
    description: '150 Frozi Coins',
    price: '$2.99',
    lifetime: true,
    type: 'coins',
    coins: 150,
    savings: '55%',
    icon: '🪙',
  },
  {
    id: 'big-pack',
    name: 'Big Pack',
    description: '600 Frozi Coins',
    price: '$6.99',
    lifetime: true,
    type: 'coins',
    coins: 600,
    bestValue: true,
    savings: '46%',
    icon: '💎',
  },
  {
    id: 'mega-pack',
    name: 'Mega+ Pack',
    description: '1,500 Frozi Coins',
    price: '$10.99',
    lifetime: true,
    type: 'coins',
    coins: 1500,
    savings: '49%',
    icon: '🚀',
  },
]

export default function ShopPage() {
  const router = useRouter()
  const supabase = createClient()
  const [user, setUser] = useState<any>(null)
  const [showPayment, setShowPayment] = useState<Product | null>(null)
  const [showGift, setShowGift] = useState<Product | null>(null)
  const [paymentMethod, setPaymentMethod] = useState<'stripe' | 'crypto'>('stripe')
  const [giftSentTo, setGiftSentTo] = useState('')
  const [giftMessage, setGiftMessage] = useState('')
  const [giftPaymentMethod, setGiftPaymentMethod] = useState<'stripe' | 'crypto'>('stripe')
  const [partnerCode, setPartnerCode] = useState('')
  const [giftPartnerCode, setGiftPartnerCode] = useState('')
  const [searchResults, setSearchResults] = useState<{ username: string; avatar_url: string | null }[]>([])
  const [searching, setSearching] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => setUser(user))
  }, [])

  useEffect(() => {
    if (!giftSentTo || giftSentTo.length < 1) { setSearchResults([]); return }
    setSearching(true)
    const timer = setTimeout(async () => {
      const { data } = await supabase
        .from('profiles')
        .select('username, avatar_url')
        .ilike('username', `%${giftSentTo}%`)
        .limit(5)
      if (data) setSearchResults(data)
      setSearching(false)
    }, 300)
    return () => clearTimeout(timer)
  }, [giftSentTo])

  const navLinkStyle = {
    color: 'rgba(255,255,255,0.6)',
    textDecoration: 'none',
    fontSize: '14px',
    fontWeight: 500,
    transition: 'color 0.2s',
    cursor: 'pointer',
  }

  const modalOverlayStyle: React.CSSProperties = {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 1000, padding: '20px',
  }

  const modalContentStyle: React.CSSProperties = {
    background: '#111', borderRadius: '20px', padding: '28px',
    maxWidth: '460px', width: '100%', border: '1px solid rgba(255,255,255,0.08)',
    maxHeight: '90vh', overflowY: 'auto',
  }

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '12px 14px', borderRadius: '12px',
    border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.04)',
    color: '#fff', fontSize: '14px', outline: 'none',
  }

  const PurchaseModal = () => {
    if (!showPayment) return null
    return (
      <div style={modalOverlayStyle} onClick={() => setShowPayment(null)}>
        <div style={modalContentStyle} onClick={e => e.stopPropagation()}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '20px', fontWeight: 600 }}>Payment Methods</h3>
            <button onClick={() => setShowPayment(null)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: '20px' }}>✕</button>
          </div>

          <div style={{ display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '20px' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '14px', border: '2px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px' }}>
              {showPayment.icon || '🛒'}
            </div>
            <div>
              <div style={{ fontSize: '18px', fontWeight: 600 }}>{showPayment.name}</div>
              <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.4)' }}>
                {showPayment.lifetime ? 'Lifetime' : 'One time'} &middot; {showPayment.price}
              </div>
            </div>
          </div>

          <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', marginBottom: '16px' }} />

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
            <button
              onClick={() => setPaymentMethod('stripe')}
              style={{
                padding: '14px 20px', borderRadius: '14px', border: paymentMethod === 'stripe' ? '2px solid #4DA6FF' : '2px solid rgba(255,255,255,0.08)',
                background: paymentMethod === 'stripe' ? 'rgba(77,166,255,0.1)' : 'rgba(255,255,255,0.03)',
                color: '#fff', cursor: 'pointer', fontSize: '15px', fontWeight: 500,
                display: 'flex', alignItems: 'center', gap: '12px', transition: 'all 0.2s',
              }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
              <span style={{ flex: 1, textAlign: 'left' }}>Stripe</span>
              <span style={{ fontSize: '12px', color: '#4DA6FF' }}>Active</span>
            </button>
            <button
              onClick={() => setPaymentMethod('crypto')}
              style={{
                padding: '14px 20px', borderRadius: '14px', border: '2px solid rgba(255,255,255,0.08)',
                background: 'rgba(255,255,255,0.03)',
                color: 'rgba(255,255,255,0.4)', cursor: 'pointer', fontSize: '15px', fontWeight: 500,
                display: 'flex', alignItems: 'center', gap: '12px', opacity: 0.6, transition: 'all 0.2s',
              }}
              disabled
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v12M9 9h6M9 15h6"/></svg>
              <span style={{ flex: 1, textAlign: 'left' }}>Crypto</span>
              <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)' }}>Disabled</span>
            </button>
          </div>

          <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)', textAlign: 'center', marginBottom: '16px' }}>
            If you have any questions or want to use other payment methods, please contact us on <a href="https://discord.gg/ttURmxuR4T" target="_blank" style={{ color: '#4DA6FF', textDecoration: 'none' }}>Discord</a>
          </div>

          <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', marginBottom: '16px' }} />

          <div style={{ marginBottom: '16px' }}>
            <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)', marginBottom: '6px' }}>Partner Code (optional)</div>
            <input
              placeholder="Type your partner code here"
              maxLength={20}
              value={partnerCode}
              onChange={e => setPartnerCode(e.target.value)}
              style={inputStyle}
            />
          </div>

          <button
            onClick={() => { if (!user) { router.push('/dashboard'); return } }}
            style={{
              width: '100%', padding: '14px', borderRadius: '14px', border: 'none',
              background: 'linear-gradient(135deg, #f472b6, #ec4899)', color: '#fff',
              fontSize: '16px', fontWeight: 600, cursor: 'pointer',
            }}
          >
            Purchase
          </button>
        </div>
      </div>
    )
  }

  const GiftModal = () => {
    if (!showGift) return null
    return (
      <div style={modalOverlayStyle} onClick={() => setShowGift(null)}>
        <div style={modalContentStyle} onClick={e => e.stopPropagation()}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '20px', fontWeight: 600 }}>Gift {showGift.name}</h3>
            <button onClick={() => setShowGift(null)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: '20px' }}>✕</button>
          </div>

          <div style={{ display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '20px' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '14px', border: '2px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px' }}>
              {showGift.icon || '🎁'}
            </div>
            <div>
              <div style={{ fontSize: '18px', fontWeight: 600 }}>{showGift.name}</div>
              <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.4)' }}>
                {showGift.lifetime ? 'Lifetime' : 'One time'} &middot; {showGift.price}
              </div>
            </div>
          </div>

          <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', marginBottom: '16px' }} />

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
            <button
              onClick={() => setGiftPaymentMethod('stripe')}
              style={{
                padding: '14px 20px', borderRadius: '14px', border: giftPaymentMethod === 'stripe' ? '2px solid #4DA6FF' : '2px solid rgba(255,255,255,0.08)',
                background: giftPaymentMethod === 'stripe' ? 'rgba(77,166,255,0.1)' : 'rgba(255,255,255,0.03)',
                color: '#fff', cursor: 'pointer', fontSize: '15px', fontWeight: 500,
                display: 'flex', alignItems: 'center', gap: '12px',
              }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
              <span style={{ flex: 1, textAlign: 'left' }}>Stripe</span>
              <span style={{ fontSize: '12px', color: '#4DA6FF' }}>Active</span>
            </button>
            <button
              onClick={() => setGiftPaymentMethod('crypto')}
              style={{
                padding: '14px 20px', borderRadius: '14px', border: '2px solid rgba(255,255,255,0.08)',
                background: 'rgba(255,255,255,0.03)',
                color: 'rgba(255,255,255,0.4)', cursor: 'pointer', fontSize: '15px', fontWeight: 500,
                display: 'flex', alignItems: 'center', gap: '12px', opacity: 0.6,
              }}
              disabled
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v12M9 9h6M9 15h6"/></svg>
              <span style={{ flex: 1, textAlign: 'left' }}>Crypto</span>
              <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)' }}>Disabled</span>
            </button>
          </div>

          <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)', textAlign: 'center', marginBottom: '16px' }}>
            If you have any questions or want to use other payment methods, please contact us on <a href="https://discord.gg/ttURmxuR4T" target="_blank" style={{ color: '#4DA6FF', textDecoration: 'none' }}>Discord</a>
          </div>

          <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', marginBottom: '16px' }} />

          <div style={{ marginBottom: '14px' }}>
            <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)', marginBottom: '6px' }}>Sent To</div>
            <div style={{ position: 'relative' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', ...inputStyle }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                <input
                  placeholder="Search username"
                  maxLength={20}
                  value={giftSentTo}
                  onChange={e => setGiftSentTo(e.target.value)}
                  style={{ background: 'none', border: 'none', color: '#fff', fontSize: '14px', outline: 'none', flex: 1 }}
                />
                {searching && <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)' }}>Searching...</span>}
              </div>
              {searchResults.length > 0 && (
                <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: '#1a1a1a', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)', marginTop: '4px', zIndex: 10, overflow: 'hidden' }}>
                  {searchResults.map(r => (
                    <div
                      key={r.username}
                      onClick={() => { setGiftSentTo(r.username); setSearchResults([]) }}
                      style={{ padding: '10px 14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', color: '#fff' }}
                    >
                      <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', overflow: 'hidden' }}>
                        {r.avatar_url ? <img src={r.avatar_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
                      </div>
                      @{r.username}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div style={{ marginBottom: '14px' }}>
            <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)', marginBottom: '6px' }}>Gift Message (optional)</div>
            <textarea
              placeholder="Here you go! Enjoy this product ✨"
              maxLength={150}
              value={giftMessage}
              onChange={e => setGiftMessage(e.target.value)}
              style={{ ...inputStyle, minHeight: '80px', resize: 'vertical', fontFamily: 'inherit' }}
            />
            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', textAlign: 'right', marginTop: '4px' }}>{giftMessage.length}/150</div>
          </div>

          <div style={{ marginBottom: '14px' }}>
            <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)', marginBottom: '6px' }}>Partner Code (optional)</div>
            <input
              placeholder="Type your partner code here"
              maxLength={20}
              value={giftPartnerCode}
              onChange={e => setGiftPartnerCode(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', marginBottom: '12px' }} />

          <div style={{ fontSize: '13px', color: '#05DF72', marginBottom: '16px', textAlign: 'center' }}>
            By gifting this product you can earn exclusive gifter badge!
          </div>

          <button
            onClick={() => { if (!user) { router.push('/dashboard'); return } }}
            style={{
              width: '100%', padding: '14px', borderRadius: '14px', border: 'none',
              background: 'linear-gradient(135deg, #4DA6FF, #00FFFF)', color: '#000',
              fontSize: '16px', fontWeight: 600, cursor: 'pointer',
            }}
          >
            Purchase & Gift
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0a', color: '#fff', display: 'flex', flexDirection: 'column' }}>
      <nav style={{ padding: '16px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.06)', position: 'sticky', top: 0, background: '#0a0a0a', zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }} onClick={() => router.push('/')}>
            <div style={{ width: '32px', height: '32px', borderRadius: '10px', background: 'linear-gradient(135deg, #4DA6FF, #00FFFF)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', fontWeight: 'bold' }}>B</div>
            <span style={{ fontSize: '18px', fontWeight: 700 }}>frozi.lol</span>
          </div>
          <div style={{ display: 'flex', gap: '24px' }}>
            <span style={navLinkStyle} onClick={() => router.push('/')}>Home</span>
            <span style={{ ...navLinkStyle, color: '#4DA6FF' }}>Shop</span>
            <span style={navLinkStyle} onClick={() => router.push('/leaderboard')}>Leaderboard</span>
            <span style={navLinkStyle} onClick={() => router.push('/dashboard')}>Dashboard</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={() => router.push('/dashboard')} style={{ padding: '8px 18px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.15)', background: 'transparent', color: '#fff', cursor: 'pointer', fontSize: '13px' }}>
            Sign In
          </button>
          <button onClick={() => router.push('/dashboard')} style={{ padding: '8px 18px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg, #4DA6FF, #00FFFF)', color: '#000', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>
            Get Started
          </button>
        </div>
      </nav>

      <main style={{ flex: 1, maxWidth: '1200px', margin: '0 auto', padding: '48px 32px', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <h1 style={{ fontSize: '42px', fontWeight: 700, marginBottom: '12px', background: 'linear-gradient(135deg, #4DA6FF, #00FFFF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Shop</h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '16px' }}>Discover exclusive badges, features, and more!</p>
        </div>

        <div style={{ marginBottom: '48px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 600 }}>Featured Products</h2>
            <div style={{ height: '1px', flex: 1, background: 'rgba(255,255,255,0.06)' }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
            {products.map(product => (
              <div
                key={product.id}
                style={{
                  background: 'rgba(255,255,255,0.03)', borderRadius: '20px', padding: '24px',
                  border: product.popular ? '1px solid rgba(77,166,255,0.3)' : '1px solid rgba(255,255,255,0.06)',
                  position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column',
                }}
              >
                {(product.popular || product.bestValue) && (
                  <div style={{
                    position: 'absolute', top: '16px', right: '-32px',
                    background: product.popular ? 'linear-gradient(135deg, #4DA6FF, #00FFFF)' : 'linear-gradient(135deg, #f472b6, #ec4899)',
                    color: '#000', fontSize: '11px', fontWeight: 700, padding: '4px 40px',
                    transform: 'rotate(45deg)', textTransform: 'uppercase',
                  }}>
                    {product.popular ? 'Popular' : 'Best Value'}
                  </div>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '16px' }}>
                  <div style={{ fontSize: '36px' }}>{product.icon || '🛒'}</div>
                  <div>
                    <h3 style={{ fontSize: '20px', fontWeight: 600 }}>{product.name}</h3>
                    <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.4)' }}>{product.description}</p>
                  </div>
                </div>

                <div style={{ fontSize: '28px', fontWeight: 700, marginBottom: product.savings ? '4px' : '16px' }}>
                  {product.price}
                  {product.lifetime && <span style={{ fontSize: '14px', fontWeight: 400, color: 'rgba(255,255,255,0.4)', marginLeft: '8px' }}>Lifetime</span>}
                </div>

                {product.savings && (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', borderRadius: '8px', background: 'rgba(5,223,114,0.1)', color: '#05DF72', fontSize: '13px', fontWeight: 500, marginBottom: '16px', alignSelf: 'flex-start' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                    Save {product.savings}
                  </div>
                )}

                {product.coins && (
                  <div style={{ fontSize: '15px', color: 'rgba(255,255,255,0.5)', marginBottom: '16px' }}>
                    {product.coins.toLocaleString()} Frozi Coins
                  </div>
                )}

                {product.features && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px', flex: 1 }}>
                    {product.features.map(f => (
                      <div key={f} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'rgba(255,255,255,0.6)' }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#05DF72" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                        {f}
                      </div>
                    ))}
                  </div>
                )}

                <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
                  <button
                    onClick={() => setShowPayment(product)}
                    style={{
                      flex: 1, padding: '12px', borderRadius: '12px', border: 'none',
                      background: product.popular ? 'linear-gradient(135deg, #4DA6FF, #00FFFF)' : 'rgba(255,255,255,0.08)',
                      color: product.popular ? '#000' : '#fff',
                      fontSize: '14px', fontWeight: 600, cursor: 'pointer',
                    }}
                  >
                    Purchase
                  </button>
                  {product.id === 'premium' && (
                    <button
                      onClick={() => setShowGift(product)}
                      style={{
                        padding: '12px 16px', borderRadius: '12px',
                        border: '1px solid rgba(255,255,255,0.15)', background: 'transparent',
                        color: '#fff', fontSize: '14px', fontWeight: 500, cursor: 'pointer',
                        display: 'flex', alignItems: 'center', gap: '6px',
                      }}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/></svg>
                      Buy as a Gift
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 600 }}>Coins Packages</h2>
            <div style={{ height: '1px', flex: 1, background: 'rgba(255,255,255,0.06)' }} />
          </div>

          <div style={{ background: 'linear-gradient(135deg, rgba(77,166,255,0.05), rgba(0,255,255,0.05))', borderRadius: '20px', padding: '32px', border: '1px solid rgba(77,166,255,0.15)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#FFD700" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
              <div>
                <div style={{ fontSize: '18px', fontWeight: 600 }}>Frozi Coins</div>
                <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.4)' }}>Use coins to purchase decorations, rewards, and more in the dashboard!</div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '48px 32px 24px', marginTop: '48px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '32px' }}>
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
        <div style={{ maxWidth: '1200px', margin: '32px auto 0', paddingTop: '24px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.3)' }}>&copy; 2026 frozi.lol - All rights reserved.</div>
          <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.3)' }}>Built with <span style={{ color: '#4DA6FF' }}>&#9829;</span> by Yolo Services</div>
        </div>
      </footer>

      {showPayment && <PurchaseModal />}
      {showGift && <GiftModal />}
    </div>
  )
}
