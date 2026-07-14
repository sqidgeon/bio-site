export type SocialLink = {
  platform: string
  url: string
  icon: string
  title?: string
  enabled?: boolean
  domain?: string
}

export type Template = {
  id: string
  name: string
  author_id: string
  author_name: string
  preview_url: string | null
  tags: string[]
  visibility: 'public' | 'private' | 'unlisted'
  downloads: number
  rating: number
  data: Record<string, any>
  created_at: string
  updated_at: string
}

export type ApiKey = {
  id: string
  name: string
  key: string
  created_at: string
  last_used: string | null
}

export type LinkClick = {
  platform: string
  clicks: number
  date: string
}

export type Badge = {
  name: string
  icon: string
  obtained?: string
  style?: string
}

export type WidgetType =
  | 'time-weather' | 'audio-player' | 'discord' | 'github' | 'instagram'
  | 'roblox' | 'simple-image' | 'spotify' | 'tiktok' | 'twitch'
  | 'twitter' | 'youtube' | 'youtube-video' | 'apple-music' | 'badges'
  | 'comments' | 'about-me'

export type Widget = {
  id: string
  type: WidgetType
  title: string
  enabled: boolean
  data?: Record<string, any>
}

export type ProfileTab = {
  id: string
  label: string
  type: 'about' | 'gallery' | 'portfolio' | 'comments' | 'inventory' | 'premium' | 'collectible-cards'
  enabled: boolean
}

export type LayoutSettings = {
  profileWidth: number
  profileWidthMode: 'fixed' | 'floating'
  profileAlign: 'left' | 'center' | 'right'
  layoutTheme: string
  useCardStyle: boolean
  iconsSize: number
  linkIconsAlign: 'left' | 'center' | 'right'
  linksStyle: string
  insideProfileGap: number
  cardFadeInDelay: number
  compact: boolean
  gallery: boolean
  comments: boolean
}

export type EffectSettings = {
  profileEnter: 'none' | 'slide-up' | 'zoom-in' | 'zoom-out'
  profileOverlay: 'none' | 'bare' | 'bubble' | 'cool' | 'flashing' | 'glitch' | 'horizontal-lines' | 'neon' | 'night-vision' | 'particles' | 'rainbow' | 'shadow-dance' | 'snowflake' | 'typewriter' | 'wobble'
  usernameEffect: string
  titleEffect: string
  cursorEffect: 'none' | 'bubble' | 'flashing' | 'glitch' | 'neon' | 'rainbow' | 'smooth-follow' | 'trailing' | 'typewriter'
  glowEffect: boolean
  glowIntensity: number
}

export type MetadataSettings = {
  pageTitle: string
  pageDescription: string
  syncDescription: boolean
  syncFavicon: boolean
  syncBackground: boolean
  customMetadataBackground?: string
  customMetadataFavicon?: string
}

export type MusicSettings = {
  url?: string
  name?: string
  cover?: string
  defaultVolume: number
  volumeControl: boolean
  shuffle: boolean
  loop: boolean
}

export type InfoPlateSettings = {
  showLocation: boolean
  showJoinedDate: boolean
  joinedDateFormat: 'long' | 'relative' | 'short'
}

export type FontSettings = {
  name: string
  size: number
  url?: string
}

export type BackgroundItem = {
  id: string
  type: 'color' | 'gradient' | 'image' | 'video'
  value: string
  enabled: boolean
}

export type CollectibleCard = {
  id: string
  name: string
  collection: string
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'
  image_url?: string
  owned: boolean
  quantity: number
}

export type InventoryItem = {
  id: string
  name: string
  type: string
  quantity: number
  enabled: boolean
}

export type ShopProduct = {
  id: string
  name: string
  description: string
  price: number
  type: 'premium' | 'badge' | 'coins' | 'alias' | 'custom-badge'
  badge_name?: string
  coins?: number
  features?: string[]
  popular?: boolean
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
  music_cover: string | null
  social_links: SocialLink[]
  badges: Badge[]
  view_count: number
  link_clicks: number
  theme: 'dark' | 'light'
  coins: number
  premium: boolean
  nsfw: boolean
  page_title: string | null
  page_description: string | null
  tags: string[]
  welcome_text: string | null
  welcome_background: string | null
  tabs_enabled: boolean
  tabs_placement: 'top' | 'left' | 'right' | 'bottom'
  profile_tabs: ProfileTab[]
  widgets: Widget[]
  layout: LayoutSettings
  effects: EffectSettings
  metadata: MetadataSettings
  music_settings: MusicSettings
  info_plates: InfoPlateSettings
  fonts: FontSettings[]
  backgrounds: BackgroundItem[]
  avatar_size: number
  avatar_roundness: number
  use_discord_avatar: boolean
  use_discord_avatar_decoration: boolean
  avatar_border: boolean
  main_text_color: string
  secondary_text_color: string
  font_color: string
  container_bg_opacity: number
  use_custom_colors: boolean
  link_icons_color: string
  left_title_image: string | null
  right_title_image: string | null
  sync_title_images: boolean
  title_image_size: number
  badge_size: number
  badges_style: string
  apply_style_custom_badges: boolean
  background_opacity: number
  background_blur: number
  background_effect: string
  shuffle_backgrounds: boolean
  image_duration: number
  loop_backgrounds: boolean
  discord_presence: boolean
  display_tag: boolean
  show_follow: boolean
  show_followers: boolean
  default_volume: number
  volume_control: boolean
  shuffle_audio: boolean
  loop_audio: boolean
  created_at: string
  updated_at: string
}

export type ProfileView = {
  id: string
  profile_id: string
  ip_address: string
  viewed_at: string
}
