import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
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

  const { error } = await supabase
    .from('profiles')
    .update({ view_count: (profile.view_count || 0) + 1 })
    .eq('username', username)

  if (error) {
    return Response.json({ error: error.message }, { status: 500 })
  }

  return Response.json({ view_count: profile.view_count + 1 })
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  const { username } = await params
  const supabase = await createClient()

  const { data: profile } = await supabase
    .from('profiles')
    .select('view_count')
    .eq('username', username)
    .single()

  if (!profile) {
    return Response.json({ error: 'Profile not found' }, { status: 404 })
  }

  return Response.json({ view_count: profile.view_count })
}
