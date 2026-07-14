'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type Card = {
  id: string
  name: string
  collection: string
  rarity: string
  image_url: string | null
}

type UserCard = {
  card_id: string
  quantity: number
  enabled: boolean
}

const collections = ['All Collections', 'Halloween 2025', 'Winter 2025', 'Christmas 2025']
const rarityColors: Record<string, string> = {
  common: '#9CA3AF',
  uncommon: '#4ADE80',
  rare: '#60A5FA',
  epic: '#A78BFA',
  legendary: '#FBBF24',
}

export default function CollectibleCardsPage() {
  const supabase = createClient()
  const [cards, setCards] = useState<Card[]>([])
  const [userCards, setUserCards] = useState<Record<string, UserCard>>({})
  const [activeCollection, setActiveCollection] = useState('All Collections')
  const [showModal, setShowModal] = useState(false)
  const [userId, setUserId] = useState<string | null>(null)

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return
      setUserId(user.id)
      supabase.from('collectible_cards').select('*').then(({ data }) => {
        if (data) setCards(data as Card[])
      })
      supabase.from('user_cards').select('*').eq('user_id', user.id).then(({ data }) => {
        if (data) {
          const map: Record<string, UserCard> = {}
          data.forEach((uc: any) => { map[uc.card_id] = uc })
          setUserCards(map)
        }
      })
    })
  }, [])

  const toggleCard = async (cardId: string) => {
    if (!userId) return
    const existing = userCards[cardId]
    if (existing) {
      const newEnabled = !existing.enabled
      await supabase.from('user_cards').update({ enabled: newEnabled }).eq('user_id', userId).eq('card_id', cardId)
      setUserCards(prev => ({ ...prev, [cardId]: { ...prev[cardId], enabled: newEnabled } }))
    } else {
      await supabase.from('user_cards').insert({ user_id: userId, card_id: cardId, quantity: 1, enabled: true })
      setUserCards(prev => ({ ...prev, [cardId]: { card_id: cardId, quantity: 1, enabled: true } }))
    }
  }

  const filtered = activeCollection === 'All Collections'
    ? cards
    : cards.filter(c => c.collection === activeCollection)

  const totalOwned = Object.keys(userCards).length

  return (
    <div>
      <div style={{ marginBottom: '16px' }}>
        <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.5)' }}>
          Total Cards: {cards.length} | Owned: {totalOwned}
        </div>
        <div style={{ display: 'flex', gap: '8px', marginTop: '12px', flexWrap: 'wrap' }}>
          {collections.map(col => (
            <button key={col} onClick={() => setActiveCollection(col)}
              style={{
                padding: '8px 16px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer',
                background: activeCollection === col ? 'rgba(77, 166, 255, 0.2)' : 'transparent',
                color: activeCollection === col ? '#4DA6FF' : 'rgba(255,255,255,0.7)', fontSize: '13px',
              }}
            >{col}</button>
          ))}
          <button onClick={() => setShowModal(true)}
            style={{
              padding: '8px 16px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer',
              background: 'transparent', color: '#4DA6FF', fontSize: '13px', marginLeft: 'auto',
            }}
          >View All Available Cards</button>
        </div>
      </div>

      <div style={{ display: 'grid', gap: '12px', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))' }}>
        {cards.map(card => {
          const owned = userCards[card.id]
          return (
            <div key={card.id}
              style={{
                background: 'rgba(255,255,255,0.03)', borderRadius: '16px', padding: '16px',
                border: `1px solid ${owned?.enabled ? rarityColors[card.rarity] : 'rgba(255,255,255,0.06)'}`,
                position: 'relative', overflow: 'hidden',
              }}>
              <div style={{
                width: '100%', aspectRatio: '1', borderRadius: '12px', marginBottom: '10px',
                background: `linear-gradient(135deg, rgba(255,255,255,0.05), rgba(255,255,255,0.02))`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px',
                position: 'relative',
              }}>
                🃏
                {owned && (
                  <div style={{ position: 'absolute', top: '6px', right: '6px', background: '#4DA6FF', borderRadius: '50%', width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 'bold' }}>
                    x{owned.quantity}
                  </div>
                )}
              </div>
              <div style={{ fontSize: '14px', fontWeight: 600, marginBottom: '4px' }}>{card.name}</div>
              <div style={{ display: 'flex', gap: '6px', marginBottom: '10px' }}>
                <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '4px', background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.6)' }}>
                  {card.collection}
                </span>
                <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '4px', background: `${rarityColors[card.rarity]}22`, color: rarityColors[card.rarity] }}>
                  {card.rarity}
                </span>
              </div>
              <button onClick={() => toggleCard(card.id)}
                style={{
                  width: '100%', padding: '8px', borderRadius: '10px', border: 'none', cursor: 'pointer',
                  background: owned?.enabled ? '#05DF72' : 'rgba(255,255,255,0.1)',
                  color: owned?.enabled ? '#000' : '#fff', fontSize: '13px', fontWeight: 500,
                }}
              >{owned?.enabled ? '✓ Enabled' : owned ? 'Use Item' : 'Not Owned'}</button>
            </div>
          )
        })}
      </div>

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}
          onClick={() => setShowModal(false)}>
          <div style={{ background: '#1a1a1a', borderRadius: '20px', padding: '24px', maxWidth: '700px', width: '100%', maxHeight: '80vh', overflow: 'auto' }}
            onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 600 }}>All Your Collectible Cards</h2>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '20px' }}>✕</button>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
              {collections.map(col => (
                <button key={col} onClick={() => setActiveCollection(col)}
                  style={{
                    padding: '6px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer',
                    background: activeCollection === col ? 'rgba(77, 166, 255, 0.2)' : 'transparent',
                    color: activeCollection === col ? '#4DA6FF' : 'rgba(255,255,255,0.7)', fontSize: '12px',
                  }}
                >{col}</button>
              ))}
            </div>

            <div style={{ display: 'grid', gap: '12px', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))' }}>
              {filtered.map(card => {
                const owned = userCards[card.id]
                return (
                  <div key={card.id}
                    style={{
                      background: 'rgba(255,255,255,0.03)', borderRadius: '12px', padding: '12px',
                      border: `1px solid ${owned ? rarityColors[card.rarity] : 'rgba(255,255,255,0.06)'}`,
                    }}>
                    <div style={{ fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>{card.name}</div>
                    <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '10px', padding: '2px 6px', borderRadius: '4px', background: `${rarityColors[card.rarity]}22`, color: rarityColors[card.rarity] }}>
                        {card.rarity}
                      </span>
                      {owned && <span style={{ fontSize: '10px', color: '#05DF72' }}>x{owned.quantity}</span>}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
