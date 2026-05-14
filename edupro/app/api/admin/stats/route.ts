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

export async function GET(_req: NextRequest) {
  const { supabase, error } = await checkAdmin()
  if (error || !supabase) {
    return Response.json({ error }, { status: error === 'Neautentificat' ? 401 : 403 })
  }

  try {
    const now = new Date()
    const todayStart = new Date(now)
    todayStart.setHours(0, 0, 0, 0)
    const weekStart = new Date(now)
    weekStart.setDate(now.getDate() - 7)
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)

    // Total users
    const { count: totalUsers } = await supabase
      .from('user_profiles')
      .select('*', { count: 'exact', head: true })

    // New users today
    const { count: newUsersToday } = await supabase
      .from('user_profiles')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', todayStart.toISOString())

    // New users this week
    const { count: newUsersThisWeek } = await supabase
      .from('user_profiles')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', weekStart.toISOString())

    // New users this month
    const { count: newUsersThisMonth } = await supabase
      .from('user_profiles')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', monthStart.toISOString())

    // Active subscriptions
    const { count: premiumSubs } = await supabase
      .from('user_subscriptions')
      .select('*', { count: 'exact', head: true })
      .eq('plan_type', 'PREMIUM')
      .eq('status', 'active')

    const { count: proSubs } = await supabase
      .from('user_subscriptions')
      .select('*', { count: 'exact', head: true })
      .eq('plan_type', 'PRO')
      .eq('status', 'active')

    // AI generations today
    const { count: aiGenerationsToday } = await supabase
      .from('ai_generations')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', todayStart.toISOString())

    // AI generations total
    const { count: aiGenerationsTotal } = await supabase
      .from('ai_generations')
      .select('*', { count: 'exact', head: true })

    // Total documents
    const { count: totalDocuments } = await supabase
      .from('documents')
      .select('*', { count: 'exact', head: true })

    // Total summaries
    const { count: totalSummaries } = await supabase
      .from('summaries')
      .select('*', { count: 'exact', head: true })

    // Total flashcard decks
    const { count: totalFlashcardDecks } = await supabase
      .from('flashcard_decks')
      .select('*', { count: 'exact', head: true })

    // Total quizzes
    const { count: totalQuizzes } = await supabase
      .from('quizzes')
      .select('*', { count: 'exact', head: true })

    // Recent signups (last 10)
    const { data: recentSignups } = await supabase
      .from('user_profiles')
      .select('id, full_name, email, subscription_plan, created_at, avatar_url')
      .order('created_at', { ascending: false })
      .limit(10)

    // AI usage by type this month
    const { data: aiByType } = await supabase
      .from('ai_generations')
      .select('type')
      .gte('created_at', monthStart.toISOString())

    const aiTypeCounts: Record<string, number> = {}
    for (const row of aiByType ?? []) {
      aiTypeCounts[row.type] = (aiTypeCounts[row.type] ?? 0) + 1
    }

    // Estimate revenue (premium = 49 RON/mo, pro = 99 RON/mo)
    const estimatedRevenueMTD =
      (premiumSubs ?? 0) * 49 + (proSubs ?? 0) * 99

    return Response.json({
      success: true,
      data: {
        totalUsers: totalUsers ?? 0,
        newUsersToday: newUsersToday ?? 0,
        newUsersThisWeek: newUsersThisWeek ?? 0,
        newUsersThisMonth: newUsersThisMonth ?? 0,
        premiumSubscribers: premiumSubs ?? 0,
        proSubscribers: proSubs ?? 0,
        totalPaidSubscribers: (premiumSubs ?? 0) + (proSubs ?? 0),
        estimatedRevenueMTD,
        aiGenerationsToday: aiGenerationsToday ?? 0,
        aiGenerationsTotal: aiGenerationsTotal ?? 0,
        totalDocuments: totalDocuments ?? 0,
        totalSummaries: totalSummaries ?? 0,
        totalFlashcardDecks: totalFlashcardDecks ?? 0,
        totalQuizzes: totalQuizzes ?? 0,
        recentSignups: recentSignups ?? [],
        aiByType: aiTypeCounts,
        updatedAt: new Date().toISOString(),
      },
    })
  } catch (err) {
    console.error('[GET /api/admin/stats]', err)
    return Response.json({ error: 'Eroare internă server' }, { status: 500 })
  }
}
