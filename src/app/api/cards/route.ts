import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const userId = request.nextUrl.searchParams.get('userId')

    const { data: cards, error } = await supabase
      .from('collectible_cards')
      .select('*')
      .order('created_at', { ascending: true })

    if (error) {
      return Response.json({ error: error.message }, { status: 500 })
    }

    if (!userId) {
      return Response.json(cards.map(c => ({ ...c, owned: false, quantity: 0 })))
    }

    const { data: userCards } = await supabase
      .from('user_cards')
      .select('card_id, quantity, enabled')
      .eq('user_id', userId)

    const ownedMap = new Map(userCards?.map(uc => [uc.card_id, { quantity: uc.quantity, enabled: uc.enabled }]) || [])

    return Response.json(cards.map(c => ({
      ...c,
      owned: ownedMap.has(c.id),
      quantity: ownedMap.get(c.id)?.quantity || 0,
      enabled: ownedMap.get(c.id)?.enabled || false,
    })))
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Failed to fetch cards' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { card_id } = await request.json()
    if (!card_id) {
      return Response.json({ error: 'Missing card_id' }, { status: 400 })
    }

    const { data: existing } = await supabase
      .from('user_cards')
      .select('id, quantity')
      .eq('user_id', user.id)
      .eq('card_id', card_id)
      .maybeSingle()

    if (existing) {
      const { error } = await supabase
        .from('user_cards')
        .update({ quantity: existing.quantity + 1 })
        .eq('id', existing.id)

      if (error) return Response.json({ error: error.message }, { status: 500 })
      return Response.json({ success: true, quantity: existing.quantity + 1 })
    }

    const { error } = await supabase
      .from('user_cards')
      .insert({ user_id: user.id, card_id, quantity: 1, enabled: false })

    if (error) return Response.json({ error: error.message }, { status: 500 })
    return Response.json({ success: true, quantity: 1 })
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Failed to add card' }, { status: 500 })
  }
}
