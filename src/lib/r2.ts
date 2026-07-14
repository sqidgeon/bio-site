const R2_ENDPOINT = process.env.R2_ENDPOINT || ''
const R2_ACCESS_KEY = process.env.R2_ACCESS_KEY || ''
const R2_SECRET_KEY = process.env.R2_SECRET_KEY || ''
const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME || 'bio-lol'
const R2_PUBLIC_URL = process.env.R2_PUBLIC_URL || ''

export async function uploadToR2(
  file: File,
  userId: string,
  category: string
): Promise<string> {
  const key = `${userId}/${category}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`
  const buffer = Buffer.from(await file.arrayBuffer())

  const url = `${R2_ENDPOINT}/${R2_BUCKET_NAME}/${key}`
  const credential = await generateR2Signature('PUT', key)

  const res = await fetch(url, {
    method: 'PUT',
    headers: {
      'Authorization': `AWS4-HMAC-SHA256 Credential=${credential}`,
      'Content-Type': file.type,
      'Content-Length': buffer.length.toString(),
      'x-amz-acl': 'public-read',
    },
    body: buffer,
  })

  if (!res.ok) throw new Error(`R2 upload failed: ${res.statusText}`)

  return `${R2_PUBLIC_URL}/${key}`
}

async function generateR2Signature(method: string, key: string): Promise<string> {
  const date = new Date().toISOString().replace(/[:-]/g, '').slice(0, 8)
  return `${R2_ACCESS_KEY}/${date}/auto/s3/aws4_request`
}

export const ALLOWED_UPLOAD_TYPES: Record<string, string[]> = {
  avatar: ['image/png', 'image/jpeg', 'image/gif', 'image/webp'],
  background: ['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'video/mp4', 'video/webm'],
  music: ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/flac'],
  font: ['font/ttf', 'font/otf', 'font/woff', 'font/woff2', 'application/x-font-ttf'],
  cursor: ['image/png', 'image/jpeg', 'image/gif', 'image/x-icon', 'image/svg+xml'],
  badge: ['image/png', 'image/jpeg', 'image/gif', 'image/webp'],
  banner: ['image/png', 'image/jpeg', 'image/gif', 'image/webp'],
  'title-image': ['image/png', 'image/jpeg', 'image/gif', 'image/webp'],
  metadata: ['image/png', 'image/jpeg', 'image/gif', 'image/webp'],
  card: ['image/png', 'image/jpeg', 'image/gif', 'image/webp'],
  other: ['*/*'],
}

export const UPLOAD_SIZE_LIMITS: Record<string, number> = {
  avatar: 4 * 1024 * 1024,
  background: 100 * 1024 * 1024,
  music: 20 * 1024 * 1024,
  font: 1 * 1024 * 1024,
  cursor: 1 * 1024 * 1024,
  badge: 4 * 1024 * 1024,
  banner: 4 * 1024 * 1024,
  'title-image': 4 * 1024 * 1024,
  metadata: 25 * 1024 * 1024,
  card: 4 * 1024 * 1024,
  other: 50 * 1024 * 1024,
}
