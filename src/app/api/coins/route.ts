import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('coins')
      .eq('id', user.id)
      .single()

    const { data: transactions } = await supabase
      .from('purchases')
      .select('*')
      .eq('user_id', user.id)
      .eq('product_type', 'coins')
      .order('created_at', { ascending: false })
      .limit(50)

    return Response.json({
      balance: profile?.coins || 0,
      transactions: transactions || [],
    })
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Failed to fetch coins' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { amount, reason } = await request.json()
    if (typeof amount !== 'number' || amount === 0) {
      return Response.json({ error: 'Invalid amount' }, { status: 400 })
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('coins')
      .eq('id', user.id)
      .single()

    const newBalance = (profile?.coins || 0) + amount
    if (newBalance < 0) {
      return Response.json({ error: 'Insufficient coins' }, { status: 400 })
    }

    const { error: updateError } = await supabase
      .from('profiles')
      .update({ coins: newBalance })
      .eq('id', user.id)

    if (updateError) return Response.json({ error: updateError.message }, { status: 500 })

    const { error: txError } = await supabase
      .from('purchases')
      .insert({
        user_id: user.id,
        product_id: 'manual',
        product_type: 'coins',
        amount: Math.abs(amount),
        payment_method: amount > 0 ? 'credit' : 'debit',
        status: 'completed',
      })

    if (txError) return Response.json({ error: txError.message }, { status: 500 })

    return Response.json({ balance: newBalance, amount })
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Failed to update coins' }, { status: 500 })
  }
}
