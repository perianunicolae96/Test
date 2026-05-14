import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import {
  FileText,
  Plus,
  ChevronRight,
  Lightbulb,
  BookOpen,
  Star,
  Calendar,
} from 'lucide-react'

export const metadata = {
  title: 'Rezumatele Mele — EduPro',
}

const subjectColors: Record<string, string> = {
  matematica: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  fizica: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300',
  chimie: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
  biologie: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
  romana: 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300',
  engleza: 'bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300',
  istorie: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
  geografie: 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300',
  informatica: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300',
}

function getSubjectColor(subject?: string) {
  if (!subject) return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
  return subjectColors[subject] ?? 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
}

export default async function RezumatePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/autentificare')

  const { data: summaries, error } = await supabase
    .from('summaries')
    .select('id, title, subject, created_at, key_ideas, is_favorite, summary')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const list = summaries ?? []

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Rezumatele Mele
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {list.length > 0
              ? `${list.length} rezumat${list.length !== 1 ? 'e' : ''} generate`
              : 'Niciun rezumat generat încă'}
          </p>
        </div>
        <Link
          href="/dashboard/rezumate/nou"
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-colors shadow-md shadow-blue-500/20"
        >
          <Plus size={16} />
          Rezumat Nou
        </Link>
      </div>

      {/* Empty state */}
      {list.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-blue-100 to-violet-100 dark:from-blue-900/30 dark:to-violet-900/30 flex items-center justify-center mb-6">
            <FileText size={40} className="text-blue-500" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
            Niciun rezumat încă
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm mb-6">
            Generează primul tău rezumat folosind inteligența artificială. Lipește un text sau
            încarcă un fișier PDF și AI-ul va crea un rezumat structurat în secunde.
          </p>
          <Link
            href="/dashboard/rezumate/nou"
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold transition-colors shadow-lg shadow-blue-500/25"
          >
            <Plus size={18} />
            Generează primul rezumat
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {list.map((s: any) => {
            const keyIdeas: string[] = Array.isArray(s.key_ideas) ? s.key_ideas : []
            const excerpt =
              typeof s.summary === 'string' ? s.summary.slice(0, 120) + '...' : ''
            return (
              <Link
                key={s.id}
                href={`/dashboard/rezumate/${s.id}`}
                className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 hover:shadow-lg hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-200 flex flex-col gap-3"
              >
                {/* Top */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm leading-snug line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {s.title}
                    </h3>
                  </div>
                  {s.is_favorite && (
                    <Star size={14} className="text-yellow-500 fill-yellow-500 flex-shrink-0 mt-0.5" />
                  )}
                </div>

                {/* Excerpt */}
                {excerpt && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed">
                    {excerpt}
                  </p>
                )}

                {/* Key ideas preview */}
                {keyIdeas.length > 0 && (
                  <div className="flex flex-col gap-1">
                    {keyIdeas.slice(0, 2).map((idea, i) => (
                      <div key={i} className="flex items-start gap-1.5">
                        <Lightbulb size={11} className="text-yellow-500 flex-shrink-0 mt-0.5" />
                        <span className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-1">
                          {idea}
                        </span>
                      </div>
                    ))}
                    {keyIdeas.length > 2 && (
                      <span className="text-[11px] text-slate-400 dark:text-slate-500 pl-4">
                        +{keyIdeas.length - 2} idei cheie
                      </span>
                    )}
                  </div>
                )}

                {/* Footer */}
                <div className="flex items-center justify-between mt-auto pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    {s.subject && (
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${getSubjectColor(s.subject)}`}
                      >
                        {s.subject}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-slate-400 dark:text-slate-500">
                    <Calendar size={11} />
                    {new Date(s.created_at).toLocaleDateString('ro-RO', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
