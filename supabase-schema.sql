-- Frozi.lol Complete Schema

-- Extend profiles with all frozi.lol fields
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS link_clicks INTEGER DEFAULT 0;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS coins INTEGER DEFAULT 0;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS premium BOOLEAN DEFAULT FALSE;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS nsfw BOOLEAN DEFAULT FALSE;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS page_title TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS page_description TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS tags JSONB DEFAULT '[]'::jsonb;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS welcome_text TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS welcome_background TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS tabs_enabled BOOLEAN DEFAULT FALSE;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS tabs_placement TEXT DEFAULT 'top';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS profile_tabs JSONB DEFAULT '[]'::jsonb;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS widgets JSONB DEFAULT '[]'::jsonb;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS layout JSONB DEFAULT '{}'::jsonb;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS effects JSONB DEFAULT '{}'::jsonb;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}'::jsonb;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS music_settings JSONB DEFAULT '{}'::jsonb;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS info_plates JSONB DEFAULT '{}'::jsonb;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS fonts JSONB DEFAULT '[]'::jsonb;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS backgrounds JSONB DEFAULT '[]'::jsonb;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS avatar_size INTEGER DEFAULT 96;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS avatar_roundness INTEGER DEFAULT 50;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS use_discord_avatar BOOLEAN DEFAULT FALSE;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS use_discord_avatar_decoration BOOLEAN DEFAULT FALSE;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS avatar_border BOOLEAN DEFAULT FALSE;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS main_text_color TEXT DEFAULT '#ffffff';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS secondary_text_color TEXT DEFAULT 'rgba(255,255,255,0.7)';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS font_color TEXT DEFAULT '#ffffff';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS container_bg_opacity INTEGER DEFAULT 20;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS use_custom_colors BOOLEAN DEFAULT FALSE;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS link_icons_color TEXT DEFAULT '#ffffff';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS left_title_image TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS right_title_image TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS sync_title_images BOOLEAN DEFAULT FALSE;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS title_image_size INTEGER DEFAULT 24;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS badge_size INTEGER DEFAULT 32;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS badges_style TEXT DEFAULT 'circle';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS apply_style_custom_badges BOOLEAN DEFAULT FALSE;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS background_opacity INTEGER DEFAULT 100;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS background_blur INTEGER DEFAULT 0;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS background_effect TEXT DEFAULT 'none';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS shuffle_backgrounds BOOLEAN DEFAULT FALSE;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS image_duration INTEGER DEFAULT 10;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS loop_backgrounds BOOLEAN DEFAULT TRUE;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS discord_presence BOOLEAN DEFAULT FALSE;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS display_tag BOOLEAN DEFAULT TRUE;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS show_follow BOOLEAN DEFAULT TRUE;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS show_followers BOOLEAN DEFAULT TRUE;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS default_volume INTEGER DEFAULT 50;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS volume_control BOOLEAN DEFAULT TRUE;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS shuffle_audio BOOLEAN DEFAULT FALSE;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS loop_audio BOOLEAN DEFAULT TRUE;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS music_cover TEXT;

-- Profile views with IP tracking (24h cooldown)
CREATE TABLE IF NOT EXISTS profile_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  ip_address TEXT NOT NULL,
  viewed_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profile_views_profile_ip ON profile_views(profile_id, ip_address);
CREATE INDEX IF NOT EXISTS idx_profile_views_viewed_at ON profile_views(viewed_at);

-- Collectible cards
CREATE TABLE IF NOT EXISTS collectible_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  collection TEXT NOT NULL,
  rarity TEXT NOT NULL CHECK (rarity IN ('common','uncommon','rare','epic','legendary')),
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- User's owned cards
CREATE TABLE IF NOT EXISTS user_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  card_id UUID NOT NULL REFERENCES collectible_cards(id) ON DELETE CASCADE,
  quantity INTEGER DEFAULT 1,
  enabled BOOLEAN DEFAULT FALSE,
  obtained_at TIMESTAMPTZ DEFAULT NOW()
);

-- Inventory items
CREATE TABLE IF NOT EXISTS inventory_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL,
  item_data JSONB DEFAULT '{}'::jsonb,
  quantity INTEGER DEFAULT 1,
  enabled BOOLEAN DEFAULT FALSE,
  obtained_at TIMESTAMPTZ DEFAULT NOW()
);

-- API keys
CREATE TABLE IF NOT EXISTS api_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  key_value TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_used_at TIMESTAMPTZ,
  revoked BOOLEAN DEFAULT FALSE
);

-- Templates
CREATE TABLE IF NOT EXISTS templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  preview_url TEXT,
  tags TEXT[] DEFAULT '{}',
  visibility TEXT DEFAULT 'public' CHECK (visibility IN ('public','private','unlisted')),
  profile_data JSONB NOT NULL,
  downloads INTEGER DEFAULT 0,
  rating REAL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Template favorites
CREATE TABLE IF NOT EXISTS template_favorites (
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  template_id UUID NOT NULL REFERENCES templates(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, template_id)
);

-- Comments
CREATE TABLE IF NOT EXISTS profile_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  author_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  author_username TEXT,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- R2 media storage
CREATE TABLE IF NOT EXISTS media_uploads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  r2_key TEXT NOT NULL,
  public_url TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('avatar','background','music','font','cursor','badge','banner','title-image','metadata','card','other')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Shop purchases
CREATE TABLE IF NOT EXISTS purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL,
  product_type TEXT NOT NULL,
  amount REAL NOT NULL,
  payment_method TEXT NOT NULL,
  status TEXT DEFAULT 'completed',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS policies for new tables
ALTER TABLE profile_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_uploads ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE collectible_cards ENABLE ROW LEVEL SECURITY;

-- Profile views: insert allowed for all, select for profile owner
CREATE POLICY "Anyone can insert profile views" ON profile_views FOR INSERT WITH CHECK (true);
CREATE POLICY "Profile owner can view their views" ON profile_views FOR SELECT USING (auth.uid() = profile_id);

-- User cards: owner only
CREATE POLICY "Users manage their own cards" ON user_cards FOR ALL USING (auth.uid() = user_id);

-- Inventory: owner only
CREATE POLICY "Users manage their own inventory" ON inventory_items FOR ALL USING (auth.uid() = user_id);

-- API keys: owner only
CREATE POLICY "Users manage their own API keys" ON api_keys FOR ALL USING (auth.uid() = user_id);

-- Templates: public read, owner manage
CREATE POLICY "Anyone can read public templates" ON templates FOR SELECT USING (visibility = 'public' OR auth.uid() = user_id);
CREATE POLICY "Users manage their own templates" ON templates FOR ALL USING (auth.uid() = user_id);

-- Comments: public can read and insert
CREATE POLICY "Anyone can read comments" ON profile_comments FOR SELECT USING (true);
CREATE POLICY "Authenticated users can comment" ON profile_comments FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Media: owner only
CREATE POLICY "Users manage their own media" ON media_uploads FOR ALL USING (auth.uid() = user_id);

-- Purchases: owner only select
CREATE POLICY "Users view their own purchases" ON purchases FOR SELECT USING (auth.uid() = user_id);

-- Collectible cards: public read
CREATE POLICY "Anyone can view collectible cards" ON collectible_cards FOR SELECT USING (true);

-- Update trigger for templates
CREATE TRIGGER templates_updated_at
  BEFORE UPDATE ON templates
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Seed collectible cards
INSERT INTO collectible_cards (name, collection, rarity) VALUES
  ('Black Cat', 'Halloween 2025', 'rare'),
  ('Candy Corn', 'Halloween 2025', 'common'),
  ('Cursed Mirror', 'Halloween 2025', 'epic'),
  ('Grim Reaper', 'Halloween 2025', 'legendary'),
  ('Haunted Mansion', 'Halloween 2025', 'rare'),
  ('Haunted Tree', 'Halloween 2025', 'uncommon'),
  ('Phantom Rider', 'Halloween 2025', 'epic'),
  ('Pumpkin Ghost', 'Halloween 2025', 'common'),
  ('Skeleton Warrior', 'Halloween 2025', 'rare'),
  ('Vampire Bat', 'Halloween 2025', 'common'),
  ('Werewolf', 'Halloween 2025', 'epic'),
  ('Witch''s Broom', 'Halloween 2025', 'uncommon'),
  ('Witch''s Cauldron', 'Halloween 2025', 'common'),
  ('Cloud', 'Winter 2025', 'common'),
  ('Frost King', 'Winter 2025', 'legendary'),
  ('Ice Cream', 'Winter 2025', 'uncommon'),
  ('Ice Cube', 'Winter 2025', 'common'),
  ('Penguin', 'Winter 2025', 'rare'),
  ('Polar Bear', 'Winter 2025', 'epic'),
  ('Snowflake', 'Winter 2025', 'common'),
  ('Snowman', 'Winter 2025', 'uncommon'),
  ('Thermometer', 'Winter 2025', 'common'),
  ('Wind', 'Winter 2025', 'uncommon'),
  ('Winter Hat', 'Winter 2025', 'rare')
ON CONFLICT DO NOTHING;
