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

export async function GET(req: NextRequest) {
  const { supabase, error } = await checkAdmin()
  if (error || !supabase) {
    return Response.json({ error }, { status: error === 'Neautentificat' ? 401 : 403 })
  }

  try {
    const { searchParams } = new URL(req.url)
    const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'))
    const pageSize = Math.min(100, parseInt(searchParams.get('pageSize') ?? '20'))
    const search = searchParams.get('search') ?? ''
    const category = searchParams.get('category') ?? ''
    const published = searchParams.get('published') ?? ''

    const from = (page - 1) * pageSize
    const to = from + pageSize - 1

    let query = supabase
      .from('seo_pages')
      .select(
        'id, slug, title, meta_description, category, subject, is_published, view_count, created_at, updated_at, keywords, is_ai_generated',
        { count: 'exact' }
      )
      .order('created_at', { ascending: false })
      .range(from, to)

    if (search) {
      query = query.or(`title.ilike.%${search}%,slug.ilike.%${search}%`)
    }

    if (category && category !== 'all') {
      query = query.eq('category', category)
    }

    if (published === 'true') {
      query = query.eq('is_published', true)
    } else if (published === 'false') {
      query = query.eq('is_published', false)
    }

    const { data, count, error: dbError } = await query

    if (dbError) throw dbError

    return Response.json({
      success: true,
      data: data ?? [],
      pagination: {
        page,
        pageSize,
        total: count ?? 0,
        totalPages: Math.ceil((count ?? 0) / pageSize),
        hasNextPage: to < (count ?? 0) - 1,
        hasPreviousPage: page > 1,
      },
    })
  } catch (err) {
    console.error('[GET /api/admin/seo]', err)
    return Response.json({ error: 'Eroare internă server' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const { supabase, error } = await checkAdmin()
  if (error || !supabase) {
    return Response.json({ error }, { status: error === 'Neautentificat' ? 401 : 403 })
  }

  try {
    const body = await req.json()

    const {
      slug,
      title,
      meta_description,
      h1,
      category,
      subject,
      content,
      keywords,
      faq,
      related_pages,
      is_published,
      og_title,
      og_description,
      og_image,
    } = body

    if (!slug || !title || !h1 || !category || !content) {
      return Response.json(
        { error: 'Câmpurile obligatorii lipsesc: slug, title, h1, category, content' },
        { status: 400 }
      )
    }

    const { data, error: dbError } = await supabase
      .from('seo_pages')
      .insert({
        slug,
        title,
        meta_description: meta_description ?? '',
        h1,
        category,
        subject: subject ?? null,
        content,
        keywords: keywords ?? [],
        faq: faq ?? [],
        related_pages: related_pages ?? [],
        is_published: is_published ?? false,
        og_title: og_title ?? title,
        og_description: og_description ?? meta_description ?? '',
        og_image: og_image ?? null,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (dbError) {
      if (dbError.code === '23505') {
        return Response.json({ error: 'Slug-ul există deja. Alege un alt slug.' }, { status: 409 })
      }
      throw dbError
    }

    return Response.json({ success: true, data }, { status: 201 })
  } catch (err) {
    console.error('[POST /api/admin/seo]', err)
    return Response.json({ error: 'Eroare internă server' }, { status: 500 })
  }
}
