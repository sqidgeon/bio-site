import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params
    const supabase = await createClient()

    const { data: profile } = await supabase
      .from('profiles')
      .select('id, view_count')
      .eq('username', username)
      .single()

    if (!profile) {
      return Response.json({ error: 'Profile not found' }, { status: 404 })
    }

    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
    const { count: last24hViews } = await supabase
      .from('profile_views')
      .select('*', { count: 'exact', head: true })
      .eq('profile_id', profile.id)
      .gte('viewed_at', twentyFourHoursAgo)

    return Response.json({ view_count: profile.view_count, last_24h_views: last24hViews || 0 })
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Failed to get views' }, { status: 500 })
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params
    const supabase = await createClient()

    const { data: profile } = await supabase
      .from('profiles')
      .select('id, view_count')
      .eq('username', username)
      .single()

    if (!profile) {
      return Response.json({ error: 'Profile not found' }, { status: 404 })
    }

    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
      || request.headers.get('x-real-ip')
      || 'unknown'

    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
    const { data: existingView } = await supabase
      .from('profile_views')
      .select('id')
      .eq('profile_id', profile.id)
      .eq('ip_address', ip)
      .gte('viewed_at', twentyFourHoursAgo)
      .maybeSingle()

    if (existingView) {
      return Response.json({ view_count: profile.view_count, unique: false })
    }

    await supabase
      .from('profile_views')
      .insert({ profile_id: profile.id, ip_address: ip })

    const newCount = (profile.view_count || 0) + 1
    await supabase
      .from('profiles')
      .update({ view_count: newCount })
      .eq('id', profile.id)

    return Response.json({ view_count: newCount, unique: true })
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Failed to record view' }, { status: 500 })
  }
}
