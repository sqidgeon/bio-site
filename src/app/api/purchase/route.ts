import { createClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { product_id, product_type, payment_method, amount } = await request.json()

    if (!product_id || !product_type || !payment_method || typeof amount !== 'number') {
      return Response.json({ error: 'Missing required fields: product_id, product_type, payment_method, amount' }, { status: 400 })
    }

    if (!['stripe', 'crypto'].includes(payment_method)) {
      return Response.json({ error: 'Invalid payment_method' }, { status: 400 })
    }

    const { data: purchase, error: purchaseError } = await supabase
      .from('purchases')
      .insert({
        user_id: user.id,
        product_id,
        product_type,
        amount,
        payment_method,
        status: 'completed',
      })
      .select()
      .single()

    if (purchaseError) return Response.json({ error: purchaseError.message }, { status: 500 })

    switch (product_type) {
      case 'premium': {
        const { error } = await supabase
          .from('profiles')
          .update({ premium: true })
          .eq('id', user.id)
        if (error) return Response.json({ error: error.message }, { status: 500 })
        break
      }
      case 'coins': {
        const { data: profile } = await supabase
          .from('profiles')
          .select('coins')
          .eq('id', user.id)
          .single()
        const newBalance = (profile?.coins || 0) + amount
        const { error } = await supabase
          .from('profiles')
          .update({ coins: newBalance })
          .eq('id', user.id)
        if (error) return Response.json({ error: error.message }, { status: 500 })
        break
      }
      case 'badge': {
        const { data: profile } = await supabase
          .from('profiles')
          .select('badges')
          .eq('id', user.id)
          .single()
        const badges = (profile?.badges as { name: string; icon: string }[]) || []
        badges.push({ name: product_id, icon: 'star' })
        const { error } = await supabase
          .from('profiles')
          .update({ badges })
          .eq('id', user.id)
        if (error) return Response.json({ error: error.message }, { status: 500 })
        break
      }
      case 'alias': {
        const { error } = await supabase
          .from('profiles')
          .update({ display_name: product_id })
          .eq('id', user.id)
        if (error) return Response.json({ error: error.message }, { status: 500 })
        break
      }
      case 'custom-badge': {
        const { data: profile } = await supabase
          .from('profiles')
          .select('badges')
          .eq('id', user.id)
          .single()
        const badges = (profile?.badges as { name: string; icon: string; style?: string }[]) || []
        badges.push({
          name: product_id,
          icon: product_id,
          style: 'custom',
        })
        const { error } = await supabase
          .from('profiles')
          .update({ badges })
          .eq('id', user.id)
        if (error) return Response.json({ error: error.message }, { status: 500 })
        break
      }
      default:
        return Response.json({ error: `Unknown product_type: ${product_type}` }, { status: 400 })
    }

    return Response.json({ success: true, purchase })
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Purchase failed' }, { status: 500 })
  }
}
