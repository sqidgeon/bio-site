export type SocialLink = {
  platform: string
  url: string
  icon: string
}

export type Badge = {
  name: string
  icon: string
}

export type Profile = {
  id: string
  username: string
  display_name: string | null
  bio: string | null
  avatar_url: string | null
  banner_url: string | null
  background_type: 'color' | 'video' | 'image' | 'gradient'
  background_value: string
  accent_color: string
  font_family: string
  cursor_url: string | null
  music_url: string | null
  music_name: string | null
  social_links: SocialLink[]
  badges: Badge[]
  view_count: number
  theme: 'dark' | 'light'
  created_at: string
  updated_at: string
}
