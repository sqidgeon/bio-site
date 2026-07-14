import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { ALLOWED_UPLOAD_TYPES, UPLOAD_SIZE_LIMITS } from '@/lib/r2'

const R2_ENDPOINT = process.env.R2_ENDPOINT || ''
const R2_ACCESS_KEY = process.env.R2_ACCESS_KEY || ''
const R2_SECRET_KEY = process.env.R2_SECRET_KEY || ''
const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME || 'bio-lol'
const R2_PUBLIC_URL = process.env.R2_PUBLIC_URL || ''

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get('file') as File | null
    const category = formData.get('category') as string | null

    if (!file || !category) {
      return Response.json({ error: 'Missing file or category' }, { status: 400 })
    }

    const validCategories = ['avatar', 'background', 'music', 'font', 'cursor', 'badge', 'banner', 'title-image', 'metadata', 'card', 'other']
    if (!validCategories.includes(category)) {
      return Response.json({ error: 'Invalid category' }, { status: 400 })
    }

    const allowedTypes = ALLOWED_UPLOAD_TYPES[category]
    if (allowedTypes && !allowedTypes.includes('*/*') && !allowedTypes.includes(file.type)) {
      return Response.json({ error: `File type ${file.type} not allowed for category ${category}` }, { status: 400 })
    }

    const sizeLimit = UPLOAD_SIZE_LIMITS[category]
    if (file.size > sizeLimit) {
      return Response.json({ error: `File size exceeds ${sizeLimit / 1024 / 1024}MB limit for ${category}` }, { status: 400 })
    }

    const key = `${user.id}/${category}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`
    const buffer = Buffer.from(await file.arrayBuffer())
    const url = `${R2_ENDPOINT}/${R2_BUCKET_NAME}/${key}`
    const date = new Date().toISOString().replace(/[:-]/g, '').slice(0, 8)
    const credential = `${R2_ACCESS_KEY}/${date}/auto/s3/aws4_request`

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

    if (!res.ok) {
      return Response.json({ error: `R2 upload failed: ${res.statusText}` }, { status: 500 })
    }

    const publicUrl = `${R2_PUBLIC_URL}/${key}`

    const { error: dbError } = await supabase
      .from('media_uploads')
      .insert({
        user_id: user.id,
        filename: file.name,
        file_type: file.type,
        file_size: file.size,
        r2_key: key,
        public_url: publicUrl,
        category,
      })

    if (dbError) {
      return Response.json({ error: dbError.message }, { status: 500 })
    }

    return Response.json({ url: publicUrl })
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Upload failed' }, { status: 500 })
  }
}
