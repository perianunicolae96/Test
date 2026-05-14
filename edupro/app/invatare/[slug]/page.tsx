import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ChevronRight, BookOpen, Lightbulb, ClipboardList, Sparkles, ChevronDown } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { APP_URL } from '@/lib/constants'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface SEOPageData {
  id: string
  slug: string
  title: string
  meta_title: string
  meta_description: string
  og_image: string | null
  keywords: string[]
  subject: string | null
  grade: string | null
  content: string
  key_concepts: string[] | null
  faq: Array<{ question: string; answer: string }> | null
  related_slugs: string[] | null
  is_published: boolean
  published_at: string | null
  updated_at: string
}

interface RelatedPage {
  slug: string
  title: string
  subject: string | null
}

// ---------------------------------------------------------------------------
// generateMetadata
// ---------------------------------------------------------------------------

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const supabase = await createClient()

  const { data: page } = await supabase
    .from('seo_pages')
    .select('title, meta_title, meta_description, og_image, keywords, subject, slug, updated_at')
    .eq('slug', slug)
    .eq('is_published', true)
    .single()

  if (!page) {
    return {
      title: 'Pagină negăsită',
      description: 'Resursa solicitată nu există.',
    }
  }

  const title = page.meta_title || page.title
  const description = page.meta_description || `${page.title} — resursă educațională pe EduPro.`
  const pageUrl = `${APP_URL}/invatare/${page.slug}`

  return {
    title,
    description,
    keywords: Array.isArray(page.keywords) ? page.keywords : [],
    alternates: { canonical: pageUrl },
    openGraph: {
      title,
      description,
      url: pageUrl,
      type: 'article',
      locale: 'ro_RO',
      siteName: 'EduPro',
      ...(page.og_image ? { images: [{ url: page.og_image, width: 1200, height: 630 }] } : {}),
      modifiedTime: page.updated_at,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      ...(page.og_image ? { images: [page.og_image] } : {}),
    },
  }
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default async function SEOPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: page, error } = await supabase
    .from('seo_pages')
    .select(
      'id, slug, title, meta_title, meta_description, og_image, keywords, subject, grade, content, key_concepts, faq, related_slugs, is_published, published_at, updated_at'
    )
    .eq('slug', slug)
    .eq('is_published', true)
    .single<SEOPageData>()

  if (error || !page) {
    notFound()
  }

  // Fetch related pages if slugs are provided
  let relatedPages: RelatedPage[] = []
  if (Array.isArray(page.related_slugs) && page.related_slugs.length > 0) {
    const { data: related } = await supabase
      .from('seo_pages')
      .select('slug, title, subject')
      .in('slug', page.related_slugs.slice(0, 6))
      .eq('is_published', true)

    relatedPages = (related as RelatedPage[]) ?? []
  }

  const pageUrl = `${APP_URL}/invatare/${page.slug}`
  const hasFaq = Array.isArray(page.faq) && page.faq.length > 0
  const hasKeyConcepts = Array.isArray(page.key_concepts) && page.key_concepts.length > 0

  // ---------------------------------------------------------------------------
  // JSON-LD Schema
  // ---------------------------------------------------------------------------
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: page.title,
    description: page.meta_description ?? undefined,
    url: pageUrl,
    datePublished: page.published_at ?? page.updated_at,
    dateModified: page.updated_at,
    publisher: {
      '@type': 'Organization',
      name: 'EduPro',
      url: APP_URL,
    },
    inLanguage: 'ro',
  }

  const faqSchema = hasFaq
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: page.faq!.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      }
    : null

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Acasă', item: APP_URL },
      { '@type': 'ListItem', position: 2, name: 'Resurse de Învățare', item: `${APP_URL}/invatare` },
      { '@type': 'ListItem', position: 3, name: page.title, item: pageUrl },
    ],
  }

  return (
    <>
      {/* Structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <article className="space-y-10">
        {/* Breadcrumb (page-level, more specific) */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 flex-wrap">
          <Link href="/" className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors">
            Acasă
          </Link>
          <ChevronRight className="size-3.5" aria-hidden="true" />
          <Link href="/invatare" className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors">
            Resurse de Învățare
          </Link>
          <ChevronRight className="size-3.5" aria-hidden="true" />
          <span className="text-slate-700 dark:text-slate-200 font-medium truncate max-w-[200px]" aria-current="page">
            {page.title}
          </span>
        </nav>

        {/* Header */}
        <header className="space-y-4">
          <div className="flex items-center gap-2 flex-wrap">
            {page.subject && (
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
                {page.subject}
              </span>
            )}
            {page.grade && (
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                {page.grade}
              </span>
            )}
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white leading-tight">
            {page.title}
          </h1>
          {page.meta_description && (
            <p className="text-lg text-slate-500 dark:text-slate-400 leading-relaxed max-w-2xl">
              {page.meta_description}
            </p>
          )}
        </header>

        {/* Key Concepts */}
        {hasKeyConcepts && (
          <section
            aria-labelledby="key-concepts-heading"
            className="rounded-2xl border border-amber-200 dark:border-amber-900/50 bg-amber-50 dark:bg-amber-950/20 p-6 space-y-4"
          >
            <h2
              id="key-concepts-heading"
              className="flex items-center gap-2 text-lg font-bold text-amber-800 dark:text-amber-300"
            >
              <Lightbulb className="size-5" />
              Concepte cheie
            </h2>
            <ul className="grid sm:grid-cols-2 gap-2">
              {page.key_concepts!.map((concept, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-sm text-amber-900 dark:text-amber-200"
                >
                  <span className="mt-1 size-1.5 rounded-full bg-amber-500 dark:bg-amber-400 shrink-0" />
                  {concept}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Main content */}
        <section
          aria-labelledby="content-heading"
          className="prose prose-slate dark:prose-invert max-w-none prose-headings:font-bold prose-a:text-blue-600 dark:prose-a:text-blue-400 prose-code:text-sm"
        >
          <h2 id="content-heading" className="sr-only">
            Conținut
          </h2>
          <div dangerouslySetInnerHTML={{ __html: page.content }} />
        </section>

        {/* FAQ accordion */}
        {hasFaq && (
          <section aria-labelledby="faq-heading" className="space-y-4">
            <h2
              id="faq-heading"
              className="flex items-center gap-2 text-2xl font-bold text-slate-900 dark:text-white"
            >
              <ClipboardList className="size-6 text-blue-600 dark:text-blue-400" />
              Întrebări frecvente
            </h2>
            <div className="divide-y divide-slate-200 dark:divide-slate-700 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
              {page.faq!.map((item, i) => (
                <details key={i} className="group bg-white dark:bg-slate-900/60">
                  <summary className="flex items-center justify-between gap-4 cursor-pointer px-5 py-4 text-sm font-semibold text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors list-none">
                    <span>{item.question}</span>
                    <ChevronDown className="size-4 shrink-0 text-slate-400 transition-transform duration-200 group-open:rotate-180" />
                  </summary>
                  <div className="px-5 pb-4 pt-1 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.answer}
                  </div>
                </details>
              ))}
            </div>
          </section>
        )}

        {/* CTA — generate summary with AI */}
        <aside
          aria-label="Generează rezumat cu AI"
          className="rounded-3xl bg-gradient-to-br from-blue-600 to-violet-600 p-8 text-white text-center space-y-4 shadow-xl shadow-blue-500/20"
        >
          <div className="inline-flex items-center justify-center size-12 rounded-2xl bg-white/20 mx-auto">
            <Sparkles className="size-6" />
          </div>
          <h2 className="text-2xl font-black">Generează rezumat cu AI</h2>
          <p className="text-blue-100 max-w-md mx-auto text-sm leading-relaxed">
            Copiază orice text din lecție și lasă EduPro să creeze un rezumat inteligent,
            flashcard-uri și întrebări de test în câteva secunde.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/inregistrare"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-white text-blue-700 font-bold text-sm hover:bg-blue-50 transition-colors shadow-md"
            >
              <Sparkles className="size-4" />
              Începe gratuit
            </Link>
            <Link
              href="/autentificare"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-white/10 text-white font-semibold text-sm hover:bg-white/20 transition-colors border border-white/20"
            >
              Am deja cont
            </Link>
          </div>
        </aside>

        {/* Related pages */}
        {relatedPages.length > 0 && (
          <section aria-labelledby="related-heading" className="space-y-5">
            <h2
              id="related-heading"
              className="flex items-center gap-2 text-xl font-bold text-slate-900 dark:text-white"
            >
              <BookOpen className="size-5 text-blue-600 dark:text-blue-400" />
              Resurse similare
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {relatedPages.map((related) => (
                <Link
                  key={related.slug}
                  href={`/invatare/${related.slug}`}
                  className="group flex flex-col gap-2 p-4 rounded-2xl border border-slate-200 dark:border-slate-700/60 bg-white dark:bg-slate-900/60 hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-md transition-all duration-150"
                >
                  {related.subject && (
                    <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                      {related.subject}
                    </span>
                  )}
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 leading-snug group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors">
                    {related.title}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </>
  )
}
