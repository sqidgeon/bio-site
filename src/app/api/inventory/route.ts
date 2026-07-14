import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const userId = request.nextUrl.searchParams.get('userId')
    if (!userId) {
      return Response.json({ error: 'Missing userId parameter' }, { status: 400 })
    }

    const { data, error } = await supabase
      .from('inventory_items')
      .select('*')
      .eq('user_id', userId)
      .order('obtained_at', { ascending: false })

    if (error) return Response.json({ error: error.message }, { status: 500 })
    return Response.json(data)
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Failed to fetch inventory' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { item_type, item_data, quantity } = await request.json()
    if (!item_type) {
      return Response.json({ error: 'Missing item_type' }, { status: 400 })
    }

    const { data, error } = await supabase
      .from('inventory_items')
      .insert({
        user_id: user.id,
        item_type,
        item_data: item_data || {},
        quantity: quantity || 1,
        enabled: false,
      })
      .select()
      .single()

    if (error) return Response.json({ error: error.message }, { status: 500 })
    return Response.json(data)
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Failed to add item' }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id, enabled, quantity } = await request.json()
    if (!id) {
      return Response.json({ error: 'Missing item id' }, { status: 400 })
    }

    const updates: Record<string, unknown> = {}
    if (typeof enabled === 'boolean') updates.enabled = enabled
    if (typeof quantity === 'number') updates.quantity = quantity

    if (Object.keys(updates).length === 0) {
      return Response.json({ error: 'No fields to update' }, { status: 400 })
    }

    const { data, error } = await supabase
      .from('inventory_items')
      .update(updates)
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) return Response.json({ error: error.message }, { status: 500 })
    return Response.json(data)
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Failed to update item' }, { status: 500 })
  }
}
