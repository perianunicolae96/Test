import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

async function checkAdmin() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { supabase: null, user: null, error: 'Neautentificat' }

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('is_admin')
    .eq('id', user.id)
    .single()

  if (!profile?.is_admin) return { supabase: null, user: null, error: 'Acces interzis' }
  return { supabase, user, error: null }
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { supabase, error } = await checkAdmin()
  if (error || !supabase) {
    return Response.json({ error }, { status: error === 'Neautentificat' ? 401 : 403 })
  }

  try {
    const { id } = await params

    const { data, error: dbError } = await supabase
      .from('seo_pages')
      .select('*')
      .eq('id', id)
      .single()

    if (dbError || !data) {
      return Response.json({ error: 'Pagina SEO nu a fost găsită.' }, { status: 404 })
    }

    return Response.json({ success: true, data })
  } catch (err) {
    console.error('[GET /api/admin/seo/[id]]', err)
    return Response.json({ error: 'Eroare internă server' }, { status: 500 })
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { supabase, error } = await checkAdmin()
  if (error || !supabase) {
    return Response.json({ error }, { status: error === 'Neautentificat' ? 401 : 403 })
  }

  try {
    const { id } = await params
    const body = await req.json()

    const allowedFields = [
      'slug',
      'title',
      'meta_description',
      'h1',
      'category',
      'subject',
      'content',
      'keywords',
      'faq',
      'related_pages',
      'is_published',
      'og_title',
      'og_description',
      'og_image',
    ]

    const updateData: Record<string, unknown> = { updated_at: new Date().toISOString() }
    for (const field of allowedFields) {
      if (field in body) {
        updateData[field] = body[field]
      }
    }

    if (body.is_published === true && !body.published_at) {
      updateData['last_updated'] = new Date().toISOString()
    }

    const { data, error: dbError } = await supabase
      .from('seo_pages')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (dbError) {
      if (dbError.code === '23505') {
        return Response.json({ error: 'Slug-ul există deja.' }, { status: 409 })
      }
      throw dbError
    }

    if (!data) {
      return Response.json({ error: 'Pagina SEO nu a fost găsită.' }, { status: 404 })
    }

    return Response.json({ success: true, data })
  } catch (err) {
    console.error('[PUT /api/admin/seo/[id]]', err)
    return Response.json({ error: 'Eroare internă server' }, { status: 500 })
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { supabase, error } = await checkAdmin()
  if (error || !supabase) {
    return Response.json({ error }, { status: error === 'Neautentificat' ? 401 : 403 })
  }

  try {
    const { id } = await params

    const { error: dbError } = await supabase
      .from('seo_pages')
      .delete()
      .eq('id', id)

    if (dbError) throw dbError

    return Response.json({ success: true, message: 'Pagina SEO a fost ștearsă.' })
  } catch (err) {
    console.error('[DELETE /api/admin/seo/[id]]', err)
    return Response.json({ error: 'Eroare internă server' }, { status: 500 })
  }
}
