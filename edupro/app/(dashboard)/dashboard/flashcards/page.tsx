import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import {
  BookOpen,
  Plus,
  ChevronRight,
  Flame,
  Calendar,
  Layers,
  CheckCircle2,
} from 'lucide-react'

export const metadata = {
  title: 'Flashcards — EduPro',
}

const subjectColors: Record<string, string> = {
  matematica: 'bg-blue-500',
  fizica: 'bg-cyan-500',
  chimie: 'bg-green-500',
  biologie: 'bg-emerald-500',
  romana: 'bg-rose-500',
  engleza: 'bg-sky-500',
  istorie: 'bg-amber-500',
  geografie: 'bg-teal-500',
  informatica: 'bg-violet-500',
}

function getSubjectColor(subject?: string) {
  return subjectColors[subject ?? ''] ?? 'bg-slate-400'
}

export default async function FlashcardsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/autentificare')

  const { data: decks } = await supabase
    .from('flashcard_decks')
    .select('id, title, subject, total_cards, mastered_cards, created_at, last_studied_at, description')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('current_streak')
    .eq('id', user.id)
    .single()

  const list = decks ?? []
  const streak = profile?.current_streak ?? 0

  const totalCards = list.reduce((sum: number, d: any) => sum + (d.total_cards ?? 0), 0)
  const masteredCards = list.reduce((sum: number, d: any) => sum + (d.mastered_cards ?? 0), 0)

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Seturile Mele de Flashcards
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {list.length > 0
              ? `${list.length} set${list.length !== 1 ? 'uri' : ''} · ${totalCards} carduri totale`
              : 'Niciun set creat încă'}
          </p>
        </div>
        <Link
          href="/dashboard/flashcards/nou"
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-colors shadow-md shadow-blue-500/20"
        >
          <Plus size={16} />
          Set Nou
        </Link>
      </div>

      {/* Streak banner */}
      {streak > 0 && (
        <div className="flex items-center gap-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-2xl px-5 py-4 shadow-lg shadow-orange-500/20">
          <Flame size={24} className="flex-shrink-0" />
          <div>
            <p className="font-bold">{streak} zile consecutive de studiu! 🔥</p>
            <p className="text-orange-100 text-sm">Continuă să studiezi zilnic pentru a-ți menține streak-ul.</p>
          </div>
        </div>
      )}

      {/* Summary stats */}
      {list.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Seturi totale', value: list.length, icon: Layers, color: 'text-blue-500' },
            { label: 'Carduri totale', value: totalCards, icon: BookOpen, color: 'text-violet-500' },
            {
              label: 'Stăpânite',
              value: masteredCards,
              icon: CheckCircle2,
              color: 'text-green-500',
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm text-center"
            >
              <stat.icon size={20} className={`mx-auto mb-2 ${stat.color}`} />
              <p className="text-xl font-bold text-slate-900 dark:text-white">{stat.value}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{stat.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {list.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 flex items-center justify-center mb-6">
            <BookOpen size={40} className="text-green-500" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
            Niciun set de flashcards
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm mb-6">
            Creează seturi de flashcard-uri cu AI pentru a memora mai eficient. Lipești un text
            și AI-ul generează carduri automat.
          </p>
          <Link
            href="/dashboard/flashcards/nou"
            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-semibold transition-colors shadow-lg shadow-green-500/25"
          >
            <Plus size={18} />
            Creează primul set
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {list.map((deck: any) => {
            const progress =
              deck.total_cards > 0
                ? Math.round((deck.mastered_cards / deck.total_cards) * 100)
                : 0
            const colorClass = getSubjectColor(deck.subject)
            const lastStudied = deck.last_studied_at
              ? new Date(deck.last_studied_at).toLocaleDateString('ro-RO', {
                  day: 'numeric',
                  month: 'short',
                })
              : null

            return (
              <div
                key={deck.id}
                className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden hover:shadow-lg hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-200"
              >
                {/* Color strip */}
                <div className={`h-1.5 w-full ${colorClass}`} />

                <div className="p-5 space-y-4">
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm leading-snug line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {deck.title}
                    </h3>
                    {deck.description && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                        {deck.description}
                      </p>
                    )}
                  </div>

                  {/* Progress */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span>{deck.mastered_cards ?? 0} / {deck.total_cards ?? 0} stăpânite</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        {progress}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-green-500 to-emerald-400 rounded-full transition-all duration-500"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Meta */}
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                      <BookOpen size={11} />
                      <span>{deck.total_cards ?? 0} carduri</span>
                    </div>
                    {lastStudied && (
                      <div className="flex items-center gap-1 text-slate-400 dark:text-slate-500">
                        <Calendar size={11} />
                        <span>{lastStudied}</span>
                      </div>
                    )}
                  </div>

                  {/* Action */}
                  <Link
                    href={`/dashboard/flashcards/${deck.id}`}
                    className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-900/20 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 text-sm font-medium transition-colors"
                  >
                    Studiază acum
                    <ChevronRight size={14} />
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
