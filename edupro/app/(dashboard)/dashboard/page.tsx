import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import StatsCard from '@/components/dashboard/stats-card'
import ProgressRing from '@/components/dashboard/progress-ring'
import {
  FileText,
  BookOpen,
  Brain,
  GraduationCap,
  Flame,
  Zap,
  Star,
  Plus,
  Clock,
  ChevronRight,
  TrendingUp,
  Calendar,
} from 'lucide-react'

export const metadata = {
  title: 'Dashboard — EduPro',
}

async function getDashboardData(userId: string) {
  const supabase = await createClient()

  const [profileRes, summariesRes, quizzesRes, flashDecksRes, statsRes] =
    await Promise.allSettled([
      supabase
        .from('user_profiles')
        .select('full_name, xp_points, level, current_streak, subscription_plan')
        .eq('id', userId)
        .single(),
      supabase
        .from('summaries')
        .select('id, title, subject, created_at, key_ideas')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(5),
      supabase
        .from('quizzes')
        .select('id, title, subject, total_questions, created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(4),
      supabase
        .from('flashcard_decks')
        .select('id, title, total_cards, mastered_cards, last_studied_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(4),
      supabase
        .from('user_stats')
        .select('*')
        .eq('user_id', userId)
        .single(),
    ])

  const profile = profileRes.status === 'fulfilled' ? profileRes.value.data : null
  const summaries = summariesRes.status === 'fulfilled' ? summariesRes.value.data ?? [] : []
  const quizzes = quizzesRes.status === 'fulfilled' ? quizzesRes.value.data ?? [] : []
  const flashDecks = flashDecksRes.status === 'fulfilled' ? flashDecksRes.value.data ?? [] : []
  const stats = statsRes.status === 'fulfilled' ? statsRes.value.data : null

  return { profile, summaries, quizzes, flashDecks, stats }
}

function WeeklyActivity({ data }: { data: number[] }) {
  const days = ['Lu', 'Ma', 'Mi', 'Jo', 'Vi', 'Sâ', 'Du']
  const max = Math.max(...data, 1)
  return (
    <div className="flex items-end gap-2 h-20">
      {data.map((val, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <div
            className="w-full rounded-t-md bg-gradient-to-t from-blue-600 to-violet-500 opacity-80 hover:opacity-100 transition-opacity cursor-default"
            style={{ height: `${(val / max) * 64}px`, minHeight: val > 0 ? 4 : 0 }}
            title={`${val} sesiuni`}
          />
          <span className="text-[10px] text-slate-500 dark:text-slate-400">{days[i]}</span>
        </div>
      ))}
    </div>
  )
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/autentificare')

  const { profile, summaries, quizzes, flashDecks, stats } = await getDashboardData(user.id)

  const userName = profile?.full_name ?? user.email?.split('@')[0] ?? 'Utilizator'
  const xp = profile?.xp_points ?? 0
  const level = profile?.level ?? 1
  const streak = profile?.current_streak ?? 0

  // Fake weekly data for display until real sessions table exists
  const weeklyActivity = [3, 5, 2, 7, 4, 1, 6]

  const today = new Date()
  const hour = today.getHours()
  const greeting =
    hour < 12 ? 'Bună dimineața' : hour < 18 ? 'Bună ziua' : 'Bună seara'

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Welcome banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-blue-700 to-violet-700 p-6 md:p-8 text-white shadow-xl shadow-blue-500/20">
        <div className="relative z-10">
          <p className="text-blue-200 text-sm font-medium mb-1">{greeting},</p>
          <h1 className="text-2xl md:text-3xl font-bold mb-2">{userName}! 👋</h1>
          <p className="text-blue-100 text-sm max-w-md">
            {streak > 0
              ? `Ai ${streak} zile consecutive de studiu. Continuă tot așa!`
              : 'Începe să studiezi azi pentru a-ți menține streak-ul!'}
          </p>
          <div className="flex flex-wrap gap-3 mt-4">
            <Link
              href="/dashboard/rezumate/nou"
              className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all backdrop-blur-sm border border-white/20"
            >
              <Plus size={16} /> Rezumat Nou
            </Link>
            <Link
              href="/dashboard/quiz/nou"
              className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all backdrop-blur-sm border border-white/20"
            >
              <Plus size={16} /> Quiz Nou
            </Link>
            <Link
              href="/dashboard/flashcards/nou"
              className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all backdrop-blur-sm border border-white/20"
            >
              <Plus size={16} /> Flashcard Nou
            </Link>
          </div>
        </div>
        {/* Decorative circles */}
        <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full bg-white/5" />
        <div className="absolute -right-4 -bottom-12 w-56 h-56 rounded-full bg-white/5" />
        <div className="absolute right-24 top-4 w-20 h-20 rounded-full bg-white/5" />
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Generări azi"
          value={stats?.quizzes_count ?? 0}
          icon={Zap}
          iconColor="text-blue-600"
          iconBg="bg-blue-50 dark:bg-blue-900/20"
          change={12}
          changeLabel="față de ieri"
        />
        <StatsCard
          title="Streak curent"
          value={streak}
          icon={Flame}
          suffix="zile"
          iconColor="text-orange-500"
          iconBg="bg-orange-50 dark:bg-orange-900/20"
          change={streak > 0 ? streak : 0}
          changeLabel="zile consecutive"
        />
        <StatsCard
          title="XP Total"
          value={xp}
          icon={Star}
          iconColor="text-yellow-500"
          iconBg="bg-yellow-50 dark:bg-yellow-900/20"
          changeLabel={`Nivel ${level}`}
        />
        <StatsCard
          title="Quiz-uri completate"
          value={stats?.quiz_attempts_count ?? 0}
          icon={Brain}
          iconColor="text-violet-600"
          iconBg="bg-violet-50 dark:bg-violet-900/20"
          change={8}
          changeLabel="față de săptămâna trecută"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent summaries */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FileText size={18} className="text-blue-500" />
              Rezumate Recente
            </h2>
            <Link
              href="/dashboard/rezumate"
              className="text-xs text-blue-600 dark:text-blue-400 font-medium hover:underline flex items-center gap-1"
            >
              Vezi toate <ChevronRight size={14} />
            </Link>
          </div>
          {summaries.length === 0 ? (
            <div className="text-center py-8">
              <FileText size={36} className="mx-auto mb-3 text-slate-300 dark:text-slate-600" />
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Nu ai niciun rezumat încă.
              </p>
              <Link
                href="/dashboard/rezumate/nou"
                className="mt-3 inline-flex items-center gap-1 text-sm text-blue-600 dark:text-blue-400 font-semibold hover:underline"
              >
                <Plus size={14} /> Generează primul rezumat
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {summaries.map((s: any) => (
                <Link
                  key={s.id}
                  href={`/dashboard/rezumate/${s.id}`}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group"
                >
                  <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center flex-shrink-0">
                    <FileText size={16} className="text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">
                      {s.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {s.subject} · {new Date(s.created_at).toLocaleDateString('ro-RO')}
                    </p>
                  </div>
                  <ChevronRight
                    size={16}
                    className="text-slate-300 dark:text-slate-600 group-hover:text-blue-500 transition-colors flex-shrink-0"
                  />
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Progress ring & level */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col items-center justify-center gap-4">
          <h2 className="font-bold text-slate-900 dark:text-white self-start flex items-center gap-2">
            <TrendingUp size={18} className="text-green-500" />
            Progres Nivel
          </h2>
          <ProgressRing
            value={Math.min(100, (xp % ((level + 1) * (level + 1) * 50)) / ((level + 1) * (level + 1) * 0.5))}
            size={120}
            strokeWidth={10}
            label={`Niv. ${level}`}
            sublabel={`${xp} XP`}
          />
          <div className="w-full space-y-2 text-sm">
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>Rezumate</span>
              <span className="font-semibold">{stats?.summaries_count ?? summaries.length}</span>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>Flashcard-uri</span>
              <span className="font-semibold">{stats?.flashcards_count ?? 0}</span>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>Quiz-uri</span>
              <span className="font-semibold">{stats?.quizzes_count ?? quizzes.length}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly activity chart */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Calendar size={18} className="text-violet-500" />
              Activitate Săptămânală
            </h2>
          </div>
          <WeeklyActivity data={weeklyActivity} />
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-3 text-center">
            Sesiuni de studiu în această săptămână
          </p>
        </div>

        {/* Recent quizzes */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Brain size={18} className="text-violet-500" />
              Quiz-uri Recente
            </h2>
            <Link
              href="/dashboard/quiz"
              className="text-xs text-blue-600 dark:text-blue-400 font-medium hover:underline flex items-center gap-1"
            >
              Vezi toate <ChevronRight size={14} />
            </Link>
          </div>
          {quizzes.length === 0 ? (
            <div className="text-center py-8">
              <Brain size={36} className="mx-auto mb-3 text-slate-300 dark:text-slate-600" />
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Nu ai niciun quiz încă.
              </p>
              <Link
                href="/dashboard/quiz/nou"
                className="mt-3 inline-flex items-center gap-1 text-sm text-blue-600 dark:text-blue-400 font-semibold hover:underline"
              >
                <Plus size={14} /> Generează primul quiz
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {quizzes.map((q: any) => (
                <Link
                  key={q.id}
                  href={`/dashboard/quiz/${q.id}`}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group"
                >
                  <div className="w-9 h-9 rounded-xl bg-violet-50 dark:bg-violet-900/20 flex items-center justify-center flex-shrink-0">
                    <Brain size={16} className="text-violet-600 dark:text-violet-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">
                      {q.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {q.total_questions} întrebări · {q.subject}
                    </p>
                  </div>
                  <ChevronRight
                    size={16}
                    className="text-slate-300 dark:text-slate-600 group-hover:text-violet-500 transition-colors flex-shrink-0"
                  />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Flashcard decks upcoming review */}
      {flashDecks.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen size={18} className="text-green-500" />
              Flashcard-uri de Recapitulat
            </h2>
            <Link
              href="/dashboard/flashcards"
              className="text-xs text-blue-600 dark:text-blue-400 font-medium hover:underline flex items-center gap-1"
            >
              Vezi toate <ChevronRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {flashDecks.map((deck: any) => {
              const progress =
                deck.total_cards > 0
                  ? Math.round((deck.mastered_cards / deck.total_cards) * 100)
                  : 0
              return (
                <Link
                  key={deck.id}
                  href={`/dashboard/flashcards/${deck.id}`}
                  className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-600 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all group"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <BookOpen size={15} className="text-green-500 flex-shrink-0" />
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">
                      {deck.title}
                    </p>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                    <span>{deck.total_cards} carduri</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-green-500 to-emerald-400 rounded-full transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      )}

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            href: '/dashboard/rezumate/nou',
            icon: FileText,
            label: 'Rezumat Nou',
            desc: 'Generează un rezumat din text sau fișier',
            color: 'from-blue-500 to-blue-600',
            shadow: 'shadow-blue-500/25',
          },
          {
            href: '/dashboard/quiz/nou',
            icon: Brain,
            label: 'Quiz Nou',
            desc: 'Creează un quiz cu întrebări AI',
            color: 'from-violet-500 to-violet-600',
            shadow: 'shadow-violet-500/25',
          },
          {
            href: '/dashboard/flashcards/nou',
            icon: BookOpen,
            label: 'Flashcards Noi',
            desc: 'Generează un set de flashcard-uri',
            color: 'from-green-500 to-emerald-600',
            shadow: 'shadow-green-500/25',
          },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-r ${item.color} text-white shadow-lg ${item.shadow} hover:scale-[1.02] hover:shadow-xl transition-all duration-200`}
          >
            <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
              <item.icon size={22} />
            </div>
            <div>
              <p className="font-bold text-sm">{item.label}</p>
              <p className="text-xs text-white/75 mt-0.5">{item.desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
