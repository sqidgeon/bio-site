import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import type { Profile } from '@/lib/types'
import ProfilePageClient from './ProfilePageClient'

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params
  const supabase = await createClient()
  const { data: profile } = await supabase
    .from('profiles')
    .select('username, display_name, bio')
    .eq('username', username)
    .single()

  if (!profile) return { title: 'Not Found' }

  return {
    title: `${profile.display_name || profile.username} | Bio`,
    description: profile.bio || `${profile.username}'s profile page`,
    openGraph: {
      title: `${profile.display_name || profile.username} | Bio`,
      description: profile.bio || undefined,
    },
  }
}

export default async function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params
  const supabase = await createClient()

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('username', username)
    .single()

  if (!profile) notFound()

  return <ProfilePageClient profile={profile as Profile} />
}
