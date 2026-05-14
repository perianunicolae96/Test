import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(_request: NextRequest) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return Response.json(
        { error: 'Neautentificat. Te rugăm să te autentifici.' },
        { status: 401 }
      )
    }

    const { data: profile, error } = await supabase
      .from('user_profiles')
      .select(
        'id, full_name, avatar_url, bio, school, grade, city, county, subjects, role, subscription_plan, xp_points, level, current_streak, longest_streak, created_at, updated_at'
      )
      .eq('id', user.id)
      .single()

    if (error) {
      console.error('[GET /api/user/profile] DB error:', error)
      return Response.json({ error: 'Profilul nu a putut fi încărcat.' }, { status: 500 })
    }

    return Response.json({
      success: true,
      profile: {
        ...profile,
        email: user.email,
      },
    })
  } catch (error) {
    console.error('[GET /api/user/profile]', error)
    const message =
      error instanceof Error ? error.message : 'Eroare internă. Te rugăm să încerci din nou.'
    return Response.json({ error: message }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return Response.json(
        { error: 'Neautentificat. Te rugăm să te autentifici.' },
        { status: 401 }
      )
    }

    const body = await request.json()

    // Only allow these fields to be updated
    const allowedFields = ['full_name', 'bio', 'school', 'grade', 'city', 'county', 'subjects'] as const
    type AllowedField = (typeof allowedFields)[number]

    const updates: Partial<Record<AllowedField, unknown>> = {}

    for (const field of allowedFields) {
      if (field in body) {
        updates[field] = body[field]
      }
    }

    if (Object.keys(updates).length === 0) {
      return Response.json({ error: 'Nu există câmpuri de actualizat.' }, { status: 400 })
    }

    // Validate specific fields
    if ('full_name' in updates) {
      const name = updates.full_name
      if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 100) {
        return Response.json(
          { error: 'Numele trebuie să aibă între 2 și 100 de caractere.' },
          { status: 400 }
        )
      }
      updates.full_name = name.trim()
    }

    if ('subjects' in updates) {
      if (!Array.isArray(updates.subjects)) {
        return Response.json({ error: 'Subiectele trebuie să fie un array.' }, { status: 400 })
      }
    }

    const { data: updatedProfile, error } = await supabase
      .from('user_profiles')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', user.id)
      .select(
        'id, full_name, avatar_url, bio, school, grade, city, county, subjects, role, subscription_plan, updated_at'
      )
      .single()

    if (error) {
      console.error('[PUT /api/user/profile] DB error:', error)
      return Response.json(
        { error: 'Nu s-a putut actualiza profilul. Te rugăm să încerci din nou.' },
        { status: 500 }
      )
    }

    return Response.json({ success: true, profile: updatedProfile })
  } catch (error) {
    console.error('[PUT /api/user/profile]', error)
    const message =
      error instanceof Error ? error.message : 'Eroare internă. Te rugăm să încerci din nou.'
    return Response.json({ error: message }, { status: 500 })
  }
}
