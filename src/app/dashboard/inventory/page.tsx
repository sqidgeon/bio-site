'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

type Card = {
  id: string
  name: string
  collection: string
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'
  image_url?: string
  owned: boolean
  quantity: number
}

type InventoryItem = {
  id: string
  item_type: string
  item_data: any
  quantity: number
  enabled: boolean
}

const rarityColors: Record<string, string> = {
  common: '#8a8a8a',
  uncommon: '#05DF72',
  rare: '#4DA6FF',
  epic: '#9B59B6',
  legendary: '#FFD700',
}

const collectionColors: Record<string, string> = {
  'Halloween 2025': '#FF6B35',
  'Winter 2025': '#00BFFF',
  'Christmas 2025': '#FF2D55',
}

function NoisePreview({ name, rarity }: { name: string; rarity: string }) {
  const dots: string[] = []
  for (let i = 0; i < 60; i++) {
    const x = Math.random() * 100
    const y = Math.random() * 100
    const size = Math.random() * 3 + 1
    const opacity = Math.random() * 0.3 + 0.05
    dots.push(`${x}% ${y}% ${size}px ${size}px rgba(255,255,255,${opacity})`)
  }
  const color = rarityColors[rarity] || '#4DA6FF'
  return (
    <div
      style={{
        width: '100%',
        aspectRatio: '1',
        borderRadius: '10px',
        background: `linear-gradient(135deg, ${color}22, ${color}44)`,
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: `inset 0 0 40px ${color}22`,
      }}
    >
      <div style={{ position: 'absolute', inset: 0, opacity: 0.5, background: `radial-gradient(circle at 50% 50%, ${color}11, transparent 70%)` }} />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: dots.map(d => `radial-gradient(circle at ${d})`).join(','),
          opacity: 0.6,
        }}
      />
      <div style={{ position: 'relative', zIndex: 1, fontSize: '24px', fontWeight: 700, color, textShadow: `0 0 20px ${color}44`, textAlign: 'center', lineHeight: 1.2, padding: '8px' }}>
        {name.split(' ').map((w, i) => <div key={i}>{w}</div>)}
      </div>
    </div>
  )
}

export default function InventoryPage() {
  const supabase = createClient()
  const [user, setUser] = useState<any>(null)
  const [cards, setCards] = useState<Card[]>([])
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([])
  const [filter, setFilter] = useState('All Collections')
  const [cardsModalOpen, setCardsModalOpen] = useState(false)
  const [invModalOpen, setInvModalOpen] = useState(false)
  const [loading, setLoading] = useState(true)

  const collections = ['All Collections', 'Halloween 2025', 'Winter 2025', 'Christmas 2025']

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) { setLoading(false); return }
      setUser(user)

      Promise.all([
        supabase.from('collectible_cards').select('*'),
        supabase.from('user_cards').select('*').eq('user_id', user.id),
        supabase.from('inventory_items').select('*').eq('user_id', user.id),
      ]).then(([cardsRes, userCardsRes, invRes]) => {
        const allCards: Card[] = (cardsRes.data || []).map((c: any) => ({
          id: c.id,
          name: c.name,
          collection: c.collection,
          rarity: c.rarity,
          image_url: c.image_url,
          owned: false,
          quantity: 0,
        }))

        const userCardMap = new Map((userCardsRes.data || []).map((uc: any) => [uc.card_id, uc]))
        allCards.forEach(c => {
          const uc = userCardMap.get(c.id)
          if (uc) {
            c.owned = true
            c.quantity = uc.quantity || 1
          }
        })

        setCards(allCards)
        setInventoryItems(invRes.data || [])
        setLoading(false)
      })
    })
  }, [])

  const ownedCount = cards.filter(c => c.owned).length
  const filteredCards = filter === 'All Collections' ? cards : cards.filter(c => c.collection === filter)

  if (!user) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.4)' }}>
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ marginBottom: '16px', opacity: 0.3 }}>
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
        </svg>
        <div style={{ fontSize: '18px', fontWeight: 500, marginBottom: '8px' }}>Sign in to view your inventory</div>
      </div>
    )
  }

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '40px', color: 'rgba(255,255,255,0.4)' }}>Loading inventory...</div>
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '280px' }}>
          <div style={{ background: 'linear-gradient(135deg, rgba(77,166,255,0.1), rgba(0,255,255,0.05))', borderRadius: '20px', padding: '28px', border: '1px solid rgba(77,166,255,0.15)' }}>
            <div style={{ fontSize: '28px', fontWeight: 700, marginBottom: '4px' }}>Inventory</div>
            <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.45)', marginBottom: '20px' }}>Explore your all inventory items.</div>
            <div style={{ display: 'flex', gap: '24px' }}>
              <div>
                <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)', marginBottom: '4px' }}>Total Cards</div>
                <div style={{ fontSize: '32px', fontWeight: 700 }}>24</div>
              </div>
              <div>
                <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)', marginBottom: '4px' }}>Owned</div>
                <div style={{ fontSize: '32px', fontWeight: 700 }}>{ownedCount}</div>
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', minWidth: '180px' }}>
          <button onClick={() => setCardsModalOpen(true)} style={{ padding: '12px 20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.04)', color: '#fff', cursor: 'pointer', fontSize: '14px', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
            All Your Collectible Cards
          </button>
          <button onClick={() => setInvModalOpen(true)} style={{ padding: '12px 20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.04)', color: '#fff', cursor: 'pointer', fontSize: '14px', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
            All Inventory Items
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '24px', marginBottom: '20px' }}>
        {collections.map(col => (
          <button
            key={col}
            onClick={() => setFilter(col)}
            style={{
              padding: '8px 18px',
              borderRadius: '20px',
              border: filter === col ? '1px solid rgba(77,166,255,0.5)' : '1px solid rgba(255,255,255,0.1)',
              background: filter === col ? 'rgba(77,166,255,0.15)' : 'rgba(255,255,255,0.04)',
              color: filter === col ? '#4DA6FF' : 'rgba(255,255,255,0.7)',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: filter === col ? 600 : 400,
              transition: 'all 0.2s',
            }}
          >
            {col}
          </button>
        ))}
        <Link
          href="/dashboard/collectible-cards"
          style={{
            padding: '8px 18px',
            borderRadius: '20px',
            border: '1px solid rgba(255,255,255,0.1)',
            background: 'rgba(255,255,255,0.04)',
            color: 'rgba(255,255,255,0.5)',
            cursor: 'pointer',
            fontSize: '13px',
            textDecoration: 'none',
          }}
        >
          View All Available Cards
        </Link>
        <Link
          href="/dashboard/shop"
          style={{
            padding: '8px 18px',
            borderRadius: '20px',
            border: '1px solid rgba(255,255,255,0.1)',
            background: 'rgba(255,255,255,0.04)',
            color: 'rgba(255,255,255,0.5)',
            cursor: 'pointer',
            fontSize: '13px',
            textDecoration: 'none',
          }}
        >
          the shop
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: '14px', marginBottom: '32px' }}>
        {filteredCards.map(card => (
          <div
            key={card.id}
            style={{
              background: 'rgba(255,255,255,0.03)',
              borderRadius: '14px',
              border: '1px solid rgba(255,255,255,0.06)',
              overflow: 'hidden',
            }}
          >
            <div style={{ position: 'relative' }}>
              <NoisePreview name={card.name} rarity={card.rarity} />
              <div style={{ position: 'absolute', top: '8px', left: '8px', display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '10px', fontWeight: 600, padding: '3px 8px', borderRadius: '6px', background: `${collectionColors[card.collection] || '#555'}33`, color: collectionColors[card.collection] || '#fff', border: `1px solid ${collectionColors[card.collection] || '#555'}44` }}>
                  {card.collection}
                </span>
              </div>
              <div style={{ position: 'absolute', top: '8px', right: '8px' }}>
                <span style={{ fontSize: '10px', fontWeight: 600, padding: '3px 8px', borderRadius: '6px', background: `${rarityColors[card.rarity]}33`, color: rarityColors[card.rarity], border: `1px solid ${rarityColors[card.rarity]}44` }}>
                  {card.rarity}
                </span>
              </div>
              {card.owned && (
                <div style={{ position: 'absolute', bottom: '8px', right: '8px', fontSize: '11px', fontWeight: 600, padding: '3px 8px', borderRadius: '6px', background: '#05DF7233', color: '#05DF72', border: '1px solid #05DF7244' }}>
                  x{card.quantity}
                </div>
              )}
            </div>
            <div style={{ padding: '12px' }}>
              <div style={{ fontSize: '13px', fontWeight: 600, marginBottom: '8px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{card.name}</div>
              <button
                style={{
                  width: '100%',
                  padding: '7px 0',
                  borderRadius: '8px',
                  border: '1px solid rgba(255,255,255,0.1)',
                  background: card.owned ? 'rgba(5,223,114,0.1)' : 'rgba(255,255,255,0.04)',
                  color: card.owned ? '#05DF72' : 'rgba(255,255,255,0.5)',
                  cursor: card.owned ? 'pointer' : 'default',
                  fontSize: '12px',
                  fontWeight: 500,
                }}
              >
                {card.owned ? 'Use Item' : 'Not Owned'}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          background: 'linear-gradient(135deg, rgba(255,107,53,0.08), rgba(255,45,85,0.05))',
          borderRadius: '16px',
          padding: '24px',
          border: '1px solid rgba(255,107,53,0.15)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <div style={{ fontSize: '18px', fontWeight: 600, marginBottom: '4px' }}>Giveaways &amp; Events!</div>
          <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.45)' }}>Participate in giveaways and special events to earn exclusive collectible cards!</div>
        </div>
        <button
          style={{
            padding: '10px 24px',
            borderRadius: '12px',
            border: 'none',
            background: 'linear-gradient(135deg, #FF6B35, #FF2D55)',
            color: '#fff',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 600,
          }}
        >
          View Events
        </button>
      </div>

      {cardsModalOpen && (
        <div
          onClick={() => setCardsModalOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000, padding: '20px' }}
        >
          <div onClick={e => e.stopPropagation()} style={{ background: '#121212', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.08)', width: '100%', maxWidth: '800px', maxHeight: '80vh', overflow: 'auto', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <div style={{ fontSize: '20px', fontWeight: 600 }}>All Your Collectible Cards</div>
                <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.4)' }}>You own {ownedCount} of 24 cards</div>
              </div>
              <button onClick={() => setCardsModalOpen(false)} style={{ width: '32px', height: '32px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: '#fff', cursor: 'pointer', fontSize: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
              {collections.map(col => (
                <button
                  key={col}
                  onClick={() => setFilter(col)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '16px',
                    border: filter === col ? '1px solid rgba(77,166,255,0.5)' : '1px solid rgba(255,255,255,0.1)',
                    background: filter === col ? 'rgba(77,166,255,0.15)' : 'rgba(255,255,255,0.04)',
                    color: filter === col ? '#4DA6FF' : 'rgba(255,255,255,0.7)',
                    cursor: 'pointer',
                    fontSize: '12px',
                  }}
                >
                  {col}
                </button>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '10px' }}>
              {filteredCards.map(card => (
                <div key={card.id} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                  <NoisePreview name={card.name} rarity={card.rarity} />
                  <div style={{ padding: '10px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>{card.name}</div>
                    <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '10px', padding: '2px 6px', borderRadius: '4px', background: `${rarityColors[card.rarity]}33`, color: rarityColors[card.rarity] }}>{card.rarity}</span>
                      {card.owned && <span style={{ fontSize: '10px', padding: '2px 6px', borderRadius: '4px', background: '#05DF7233', color: '#05DF72' }}>x{card.quantity}</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {invModalOpen && (
        <div
          onClick={() => setInvModalOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000, padding: '20px' }}
        >
          <div onClick={e => e.stopPropagation()} style={{ background: '#121212', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.08)', width: '100%', maxWidth: '600px', maxHeight: '80vh', overflow: 'auto', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ fontSize: '20px', fontWeight: 600 }}>All Inventory Items</div>
              <button onClick={() => setInvModalOpen(false)} style={{ width: '32px', height: '32px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: '#fff', cursor: 'pointer', fontSize: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
            </div>
            {inventoryItems.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: 'rgba(255,255,255,0.4)' }}>
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ marginBottom: '12px', opacity: 0.3 }}><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
                <div style={{ fontSize: '16px', fontWeight: 500 }}>No inventory items</div>
                <div style={{ fontSize: '13px', marginTop: '4px' }}>Items you purchase will appear here.</div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {inventoryItems.map(item => (
                  <div key={item.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 500 }}>{item.item_type}</div>
                      <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>x{item.quantity}</div>
                    </div>
                    <button style={{ padding: '6px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(5,223,114,0.1)', color: '#05DF72', cursor: 'pointer', fontSize: '12px', fontWeight: 500 }}>Use</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
