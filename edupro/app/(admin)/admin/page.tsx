import { createClient } from '@/lib/supabase/server'
import StatsOverview from '@/components/admin/stats-overview'
import {
  Users,
  CreditCard,
  Cpu,
  FileText,
  BookOpen,
  Brain,
  TrendingUp,
  UserPlus,
  Activity,
} from 'lucide-react'
import { formatDate, timeAgo } from '@/lib/utils'

export const metadata = {
  title: 'Prezentare Generală — EduPro Admin',
}

async function getAdminStats() {
  const supabase = await createClient()

  const now = new Date()
  const todayStart = new Date(now)
  todayStart.setHours(0, 0, 0, 0)
  const weekStart = new Date(now)
  weekStart.setDate(now.getDate() - 7)
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0)

  const [
    totalUsersRes,
    newUsersTodayRes,
    newUsersWeekRes,
    newUsersMonthRes,
    newUsersPrevMonthRes,
    premiumRes,
    proRes,
    aiTodayRes,
    aiTotalRes,
    aiMonthRes,
    aiPrevMonthRes,
    docsRes,
    summariesRes,
    flashDecksRes,
    quizzesRes,
    recentSignupsRes,
    aiByTypeRes,
    topUsersRes,
  ] = await Promise.allSettled([
    supabase.from('user_profiles').select('*', { count: 'exact', head: true }),
    supabase.from('user_profiles').select('*', { count: 'exact', head: true }).gte('created_at', todayStart.toISOString()),
    supabase.from('user_profiles').select('*', { count: 'exact', head: true }).gte('created_at', weekStart.toISOString()),
    supabase.from('user_profiles').select('*', { count: 'exact', head: true }).gte('created_at', monthStart.toISOString()),
    supabase.from('user_profiles').select('*', { count: 'exact', head: true }).gte('created_at', prevMonthStart.toISOString()).lte('created_at', prevMonthEnd.toISOString()),
    supabase.from('subscriptions').select('*', { count: 'exact', head: true }).eq('plan', 'premium').eq('status', 'active'),
    supabase.from('subscriptions').select('*', { count: 'exact', head: true }).eq('plan', 'pro').eq('status', 'active'),
    supabase.from('ai_generations').select('*', { count: 'exact', head: true }).gte('created_at', todayStart.toISOString()),
    supabase.from('ai_generations').select('*', { count: 'exact', head: true }),
    supabase.from('ai_generations').select('*', { count: 'exact', head: true }).gte('created_at', monthStart.toISOString()),
    supabase.from('ai_generations').select('*', { count: 'exact', head: true }).gte('created_at', prevMonthStart.toISOString()).lte('created_at', prevMonthEnd.toISOString()),
    supabase.from('uploaded_documents').select('*', { count: 'exact', head: true }),
    supabase.from('summaries').select('*', { count: 'exact', head: true }),
    supabase.from('flashcard_decks').select('*', { count: 'exact', head: true }),
    supabase.from('quizzes').select('*', { count: 'exact', head: true }),
    supabase.from('user_profiles').select('id, full_name, email, subscription_plan, created_at, avatar_url, is_banned').order('created_at', { ascending: false }).limit(10),
    supabase.from('ai_generations').select('generation_type').gte('created_at', monthStart.toISOString()),
    supabase.from('user_profiles').select('id, full_name, email, ai_generations_used, subscription_plan').order('ai_generations_used', { ascending: false }).limit(5),
  ])

  const safe = <T,>(res: PromiseSettledResult<{ count?: number | null; data?: T | null; error?: unknown }>): { count: number; data: T | null } => {
    if (res.status === 'fulfilled') {
      return { count: res.value.count ?? 0, data: res.value.data as T ?? null }
    }
    return { count: 0, data: null }
  }

  const totalUsers = safe(totalUsersRes).count
  const newUsersToday = safe(newUsersTodayRes).count
  const newUsersWeek = safe(newUsersWeekRes).count
  const newUsersMonth = safe(newUsersMonthRes).count
  const newUsersPrevMonth = safe(newUsersPrevMonthRes).count
  const premiumSubs = safe(premiumRes).count
  const proSubs = safe(proRes).count
  const aiToday = safe(aiTodayRes).count
  const aiTotal = safe(aiTotalRes).count
  const aiMonth = safe(aiMonthRes).count
  const aiPrevMonth = safe(aiPrevMonthRes).count
  const totalDocs = safe(docsRes).count
  const totalSummaries = safe(summariesRes).count
  const totalFlashDecks = safe(flashDecksRes).count
  const totalQuizzes = safe(quizzesRes).count

  const recentSignups = recentSignupsRes.status === 'fulfilled' ? (recentSignupsRes.value.data ?? []) : []
  const aiByTypeRaw = aiByTypeRes.status === 'fulfilled' ? (aiByTypeRes.value.data ?? []) : []
  const topUsers = topUsersRes.status === 'fulfilled' ? (topUsersRes.value.data ?? []) : []

  const aiTypeCounts: Record<string, number> = {}
  for (const row of aiByTypeRaw as Array<{ generation_type: string }>) {
    aiTypeCounts[row.generation_type] = (aiTypeCounts[row.generation_type] ?? 0) + 1
  }

  const estimatedRevenueMTD = premiumSubs * 49 + proSubs * 99
  const userGrowthPct = newUsersPrevMonth > 0
    ? Math.round(((newUsersMonth - newUsersPrevMonth) / newUsersPrevMonth) * 100)
    : 0
  const aiGrowthPct = aiPrevMonth > 0
    ? Math.round(((aiMonth - aiPrevMonth) / aiPrevMonth) * 100)
    : 0

  return {
    totalUsers,
    newUsersToday,
    newUsersWeek,
    newUsersMonth,
    premiumSubs,
    proSubs,
    estimatedRevenueMTD,
    aiToday,
    aiTotal,
    aiMonth,
    userGrowthPct,
    aiGrowthPct,
    totalDocs,
    totalSummaries,
    totalFlashDecks,
    totalQuizzes,
    recentSignups,
    aiTypeCounts,
    topUsers,
  }
}

const planLabels: Record<string, string> = {
  summary: 'Rezumate',
  flashcards: 'Flashcard-uri',
  quiz: 'Quiz-uri',
  mock_exam: 'Simulări',
  explanation: 'Explicații',
  study_guide: 'Ghiduri',
}

const planBadgeStyles: Record<string, string> = {
  pro: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
  premium: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  free: 'bg-slate-700/50 text-slate-400 border-slate-700',
}

export default async function AdminOverviewPage() {
  const stats = await getAdminStats()

  const mainStats = [
    {
      title: 'Total Utilizatori',
      value: stats.totalUsers,
      icon: Users,
      change: stats.userGrowthPct,
      changeLabel: `+${stats.newUsersToday} azi · +${stats.newUsersWeek} săptămâna aceasta`,
      iconColor: 'text-blue-400',
      iconBg: 'bg-blue-500/10',
    },
    {
      title: 'Abonamente Active',
      value: stats.premiumSubs + stats.proSubs,
      icon: CreditCard,
      changeLabel: `${stats.premiumSubs} Premium · ${stats.proSubs} Pro`,
      iconColor: 'text-violet-400',
      iconBg: 'bg-violet-500/10',
    },
    {
      title: 'Venit Estimat (luna)',
      value: `${stats.estimatedRevenueMTD.toLocaleString('ro-RO')} RON`,
      icon: TrendingUp,
      changeLabel: 'Premium × 49 + Pro × 99 RON',
      iconColor: 'text-emerald-400',
      iconBg: 'bg-emerald-500/10',
    },
    {
      title: 'Generări AI Azi',
      value: stats.aiToday,
      icon: Cpu,
      change: stats.aiGrowthPct,
      changeLabel: `${stats.aiTotal.toLocaleString('ro-RO')} total · ${stats.aiMonth.toLocaleString('ro-RO')} luna aceasta`,
      iconColor: 'text-orange-400',
      iconBg: 'bg-orange-500/10',
    },
  ]

  const contentStats = [
    {
      title: 'Documente Încărcate',
      value: stats.totalDocs,
      icon: FileText,
      iconColor: 'text-sky-400',
      iconBg: 'bg-sky-500/10',
    },
    {
      title: 'Rezumate Generate',
      value: stats.totalSummaries,
      icon: Activity,
      iconColor: 'text-pink-400',
      iconBg: 'bg-pink-500/10',
    },
    {
      title: 'Pachete Flashcard-uri',
      value: stats.totalFlashDecks,
      icon: BookOpen,
      iconColor: 'text-teal-400',
      iconBg: 'bg-teal-500/10',
    },
    {
      title: 'Quiz-uri Create',
      value: stats.totalQuizzes,
      icon: Brain,
      iconColor: 'text-amber-400',
      iconBg: 'bg-amber-500/10',
    },
  ]

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Page title */}
      <div>
        <h1 className="text-2xl font-bold text-white">Prezentare Generală</h1>
        <p className="text-sm text-slate-400 mt-1">Metrici în timp real ale platformei EduPro</p>
      </div>

      {/* Main KPIs */}
      <StatsOverview stats={mainStats} columns={4} />

      {/* Content stats */}
      <div>
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">
          Conținut Generat
        </h2>
        <StatsOverview stats={contentStats} columns={4} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent signups */}
        <div className="lg:col-span-2 bg-[#111827] border border-slate-800/60 rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800/60">
            <h2 className="font-semibold text-white flex items-center gap-2">
              <UserPlus size={16} className="text-blue-400" />
              Înregistrări Recente
            </h2>
            <a
              href="/admin/utilizatori"
              className="text-xs text-violet-400 hover:text-violet-300 transition-colors"
            >
              Vezi toți →
            </a>
          </div>
          <div className="divide-y divide-slate-800/60">
            {(stats.recentSignups as Array<{
              id: string
              full_name: string | null
              email: string
              subscription_plan: string
              created_at: string
              is_banned: boolean
            }>).map((user) => (
              <div key={user.id} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-800/20 transition-colors">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                  {(user.full_name ?? user.email).charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-200 truncate">
                    {user.full_name ?? '—'}
                  </p>
                  <p className="text-xs text-slate-500 truncate">{user.email}</p>
                </div>
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${planBadgeStyles[user.subscription_plan] ?? planBadgeStyles.free}`}
                >
                  {user.subscription_plan?.toUpperCase()}
                </span>
                <span className="text-xs text-slate-600 whitespace-nowrap">
                  {timeAgo(user.created_at)}
                </span>
              </div>
            ))}
            {stats.recentSignups.length === 0 && (
              <div className="px-5 py-8 text-center text-slate-500 text-sm">
                Nicio înregistrare recentă.
              </div>
            )}
          </div>
        </div>

        {/* AI usage by type + Top users */}
        <div className="space-y-6">
          {/* AI by type */}
          <div className="bg-[#111827] border border-slate-800/60 rounded-2xl p-5">
            <h2 className="font-semibold text-white flex items-center gap-2 mb-4">
              <Cpu size={16} className="text-orange-400" />
              Generări AI (luna aceasta)
            </h2>
            <div className="space-y-3">
              {Object.entries(stats.aiTypeCounts).length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-4">Nicio generare luna aceasta.</p>
              ) : (
                Object.entries(stats.aiTypeCounts)
                  .sort(([, a], [, b]) => b - a)
                  .map(([type, count]) => {
                    const total = Object.values(stats.aiTypeCounts).reduce((s, v) => s + v, 0)
                    const pct = total > 0 ? Math.round((count / total) * 100) : 0
                    return (
                      <div key={type}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-slate-400">{planLabels[type] ?? type}</span>
                          <span className="text-slate-300 font-semibold">
                            {count.toLocaleString('ro-RO')} ({pct}%)
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-orange-500 to-amber-400 rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    )
                  })
              )}
            </div>
          </div>

          {/* Top users by AI */}
          <div className="bg-[#111827] border border-slate-800/60 rounded-2xl p-5">
            <h2 className="font-semibold text-white flex items-center gap-2 mb-4">
              <TrendingUp size={16} className="text-violet-400" />
              Top Utilizatori AI
            </h2>
            <div className="space-y-2">
              {(stats.topUsers as Array<{
                id: string
                full_name: string | null
                email: string
                ai_generations_used: number
                subscription_plan: string
              }>).map((u, i) => (
                <div key={u.id} className="flex items-center gap-3">
                  <span className="text-xs font-bold text-slate-600 w-4">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-slate-300 truncate">
                      {u.full_name ?? u.email}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-violet-300">
                    {u.ai_generations_used.toLocaleString('ro-RO')}
                  </span>
                </div>
              ))}
              {stats.topUsers.length === 0 && (
                <p className="text-sm text-slate-500 text-center py-2">Nicio dată disponibilă.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* New users this week bar */}
      <div className="bg-[#111827] border border-slate-800/60 rounded-2xl p-5">
        <h2 className="font-semibold text-white mb-2">Rezumat Creșteri</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
          {[
            { label: 'Utilizatori noi azi', value: stats.newUsersToday, color: 'text-blue-400' },
            { label: 'Utilizatori noi săptămâna aceasta', value: stats.newUsersWeek, color: 'text-teal-400' },
            { label: 'Utilizatori noi luna aceasta', value: stats.newUsersMonth, color: 'text-violet-400' },
            { label: 'Generări AI luna aceasta', value: stats.aiMonth, color: 'text-orange-400' },
          ].map((item) => (
            <div key={item.label} className="bg-slate-800/40 rounded-xl p-4">
              <p className={`text-2xl font-bold ${item.color}`}>
                {item.value.toLocaleString('ro-RO')}
              </p>
              <p className="text-xs text-slate-500 mt-1">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
