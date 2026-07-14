# bio.lol

A customizable bio link site inspired by guns.lol, frozi.lol, miwa.lol, feds.lol, and haunt.gg.

Built with Next.js, Supabase, and Tailwind CSS. Deploy on Vercel.

## Features

- Custom profile pages with dynamic username routing (`/username`)
- Background themes (solid color, gradient, image, video)
- Music player with background audio
- Custom cursors
- Social links with platform icons
- Badges
- View counter
- Dark/light theme
- Dashboard for full profile customization
- Discord OAuth authentication

## Setup

### 1. Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Go to SQL Editor and paste + run `supabase-schema.sql`
3. Go to Authentication > Providers > Discord, enable it and add:
   - Client ID + Secret from Discord Developer Portal
   - Redirect URL: `https://your-app.vercel.app/auth/callback`
4. Copy your project URL and anon key from Settings > API

### 2. Local Development

```bash
# Copy env vars
cp .env.example .env.local
# Edit .env.local with your Supabase credentials

npm install
npm run dev
```

### 3. Deploy to Vercel

```bash
# Install Vercel CLI or use GitHub import
vercel --prod
```

Add your environment variables in Vercel project settings:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Customization

Users sign in with Discord, then customize their profile via the dashboard at `/dashboard`. Each profile is publicly accessible at `/{username}`.
