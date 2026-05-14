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
    const plan = searchParams.get('plan') ?? ''
    const status = searchParams.get('status') ?? ''

    const from = (page - 1) * pageSize
    const to = from + pageSize - 1

    let query = supabase
      .from('user_profiles')
      .select(
        'id, email, full_name, avatar_url, subscription_plan, is_banned, is_admin, created_at, updated_at, last_activity_date, ai_generations_used, current_streak',
        { count: 'exact' }
      )
      .order('created_at', { ascending: false })
      .range(from, to)

    if (search) {
      query = query.or(`email.ilike.%${search}%,full_name.ilike.%${search}%`)
    }

    if (plan && plan !== 'all') {
      query = query.eq('subscription_plan', plan)
    }

    if (status === 'banned') {
      query = query.eq('is_banned', true)
    } else if (status === 'active') {
      query = query.eq('is_banned', false)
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
    console.error('[GET /api/admin/users]', err)
    return Response.json({ error: 'Eroare internă server' }, { status: 500 })
  }
}
