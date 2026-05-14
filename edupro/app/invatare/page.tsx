import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { BookOpen, Search, FileText, Calculator, HelpCircle, MessageSquare } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { APP_URL } from '@/lib/constants'

interface DBSEOPage {
  id: string
  slug: string
  title: string
  meta_description: string | null
  subject: string | null
  keywords: string[] | null
}

export const metadata: Metadata = {
  title: 'Resurse de Învățare | EduPro',
  description:
    'Explorează sute de resurse educaționale pentru elevi și studenți din România: rezumate, formule, grile și comentarii literare, generate cu AI.',
  alternates: {
    canonical: `${APP_URL}/invatare`,
  },
  openGraph: {
    title: 'Resurse de Învățare | EduPro',
    description:
      'Rezumate, formule, grile și comentarii pentru BAC și admitere, în limba română.',
    url: `${APP_URL}/invatare`,
    type: 'website',
    locale: 'ro_RO',
  },
}

const CATEGORIES = [
  { id: 'all', label: 'Toate', icon: BookOpen },
  { id: 'rezumate', label: 'Rezumate', icon: FileText },
  { id: 'formule', label: 'Formule', icon: Calculator },
  { id: 'grile', label: 'Grile', icon: HelpCircle },
  { id: 'comentarii', label: 'Comentarii', icon: MessageSquare },
] as const

const PAGE_SIZE = 24

interface PageProps {
  searchParams: Promise<{ categorie?: string; q?: string; pagina?: string }>
}

export default async function InvataPage({ searchParams }: PageProps) {
  const { categorie = 'all', q = '', pagina = '1' } = await searchParams
  const page = Math.max(1, parseInt(pagina, 10) || 1)
  const offset = (page - 1) * PAGE_SIZE

  const supabase = await createClient()

  let query = supabase
    .from('seo_pages')
    .select('id, slug, title, meta_description, subject, keywords', {
      count: 'exact',
    })
    .eq('is_published', true)
    .order('created_at', { ascending: false })
    .range(offset, offset + PAGE_SIZE - 1)

  if (categorie !== 'all') {
    query = query.ilike('keywords', `%${categorie}%`)
  }

  if (q.trim()) {
    query = query.or(`title.ilike.%${q.trim()}%,subject.ilike.%${q.trim()}%`)
  }

  const { data: pages, count, error } = await query

  if (error) {
    console.error('[InvataPage] DB error:', error)
    notFound()
  }

  const totalPages = count ? Math.ceil(count / PAGE_SIZE) : 1

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-semibold uppercase tracking-widest">
          <BookOpen className="size-3.5" />
          Resurse educaționale
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
          Resurse de Învățare
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-lg max-w-2xl mx-auto">
          Rezumate, formule, grile și comentarii pentru toate materiile — generate cu AI,
          adaptate pentru sistemul de învățământ românesc.
        </p>
      </div>

      {/* Search bar */}
      <form method="GET" className="relative max-w-xl mx-auto">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Caută un subiect, materie sau temă..."
          className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
        />
        {categorie !== 'all' && (
          <input type="hidden" name="categorie" value={categorie} />
        )}
      </form>

      {/* Category filters */}
      <div className="flex items-center gap-2 flex-wrap justify-center">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon
          const isActive = categorie === cat.id
          return (
            <Link
              key={cat.id}
              href={`/invatare?categorie=${cat.id}${q ? `&q=${encodeURIComponent(q)}` : ''}`}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon className="size-3.5" />
              {cat.label}
            </Link>
          )
        })}
      </div>

      {/* Results count */}
      {count !== null && (
        <p className="text-sm text-slate-500 dark:text-slate-400 text-center">
          {count === 0
            ? 'Nicio resursă găsită.'
            : `${count} ${count === 1 ? 'resursă găsită' : 'resurse găsite'}`}
        </p>
      )}

      {/* Grid of pages */}
      {pages && pages.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {pages.map((seoPage: DBSEOPage) => (
            <Link
              key={seoPage.id}
              href={`/invatare/${seoPage.slug}`}
              className="group flex flex-col gap-3 p-5 rounded-2xl border border-slate-200 dark:border-slate-700/60 bg-white dark:bg-slate-900/60 hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-lg hover:shadow-blue-500/5 transition-all duration-200"
            >
              {seoPage.subject && (
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
                    {seoPage.subject}
                  </span>
                </div>
              )}
              <h2 className="font-bold text-slate-900 dark:text-white text-base leading-snug group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors line-clamp-2">
                {seoPage.title}
              </h2>
              {seoPage.meta_description && (
                <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {seoPage.meta_description}
                </p>
              )}
              <span className="mt-auto text-xs font-semibold text-blue-600 dark:text-blue-400 group-hover:underline">
                Citește mai mult →
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 text-slate-400 dark:text-slate-500">
          <BookOpen className="size-12 mx-auto mb-4 opacity-40" />
          <p className="text-lg font-medium">Nicio resursă găsită</p>
          <p className="text-sm mt-1">Încearcă altă căutare sau categorie.</p>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <nav
          aria-label="Paginare"
          className="flex items-center justify-center gap-2 pt-4"
        >
          {page > 1 && (
            <Link
              href={`/invatare?pagina=${page - 1}${categorie !== 'all' ? `&categorie=${categorie}` : ''}${q ? `&q=${encodeURIComponent(q)}` : ''}`}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              ← Anterior
            </Link>
          )}

          <span className="text-sm text-slate-500 dark:text-slate-400 px-4">
            Pagina {page} din {totalPages}
          </span>

          {page < totalPages && (
            <Link
              href={`/invatare?pagina=${page + 1}${categorie !== 'all' ? `&categorie=${categorie}` : ''}${q ? `&q=${encodeURIComponent(q)}` : ''}`}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              Următor →
            </Link>
          )}
        </nav>
      )}
    </div>
  )
}
