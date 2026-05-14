import type { Metadata } from 'next'
import Link from 'next/link'
import { HelpCircle, ChevronDown, Sparkles, ShieldCheck, CreditCard, RefreshCw, Headphones } from 'lucide-react'
import Navbar from '@/components/layout/navbar'
import Footer from '@/components/layout/footer'
import { Pricing } from '@/components/landing/pricing'
import { APP_URL } from '@/lib/constants'

// ---------------------------------------------------------------------------
// Metadata
// ---------------------------------------------------------------------------

export const metadata: Metadata = {
  title: 'Planuri și Prețuri | EduPro',
  description:
    'Alege planul EduPro potrivit pentru tine: Gratuit, Premium sau Pro. Prețuri accesibile pentru elevi și studenți din România. Garanție 30 de zile, anulezi oricând.',
  keywords: [
    'pret edupro',
    'abonament edupro',
    'plan premium elevi',
    'plan pro bac',
    'edupro gratuit',
    'pret ai studiu',
  ],
  alternates: { canonical: `${APP_URL}/preturi` },
  openGraph: {
    title: 'Planuri și Prețuri EduPro',
    description:
      'Investiție mică, rezultate maxime. Alege planul AI pentru BAC și studiu — Gratuit, Premium sau Pro.',
    url: `${APP_URL}/preturi`,
    type: 'website',
    locale: 'ro_RO',
    siteName: 'EduPro',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Planuri și Prețuri | EduPro',
    description: 'Prețuri accesibile pentru elevi și studenți din România. Garanție 30 de zile.',
  },
}

// ---------------------------------------------------------------------------
// Pricing FAQ items (pricing-specific)
// ---------------------------------------------------------------------------

const pricingFaq = [
  {
    question: 'Pot folosi EduPro gratuit?',
    answer:
      'Da! Planul Gratuit îți oferă acces la 10 generări AI pe lună, 3 documente salvate și funcționalitățile de bază. Nu ai nevoie de card bancar pentru a te înregistra.',
  },
  {
    question: 'Pot anula abonamentul oricând?',
    answer:
      'Absolut. Poți anula abonamentul oricând din setările contului tău, fără penalizări. Accesul premium rămâne activ până la sfârșitul perioadei plătite.',
  },
  {
    question: 'Există o garanție de returnare a banilor?',
    answer:
      'Da, oferim o garanție de 30 de zile. Dacă nu ești mulțumit, contactează-ne la suport@edupro.ro și îți returnăm banii integral.',
  },
  {
    question: 'Ce metode de plată acceptați?',
    answer:
      'Acceptăm toate cardurile bancare majore (Visa, Mastercard, American Express) prin Stripe, un procesator de plăți sigur și certificat PCI DSS.',
  },
  {
    question: 'Prețurile includ TVA?',
    answer:
      'Prețurile afișate sunt fără TVA. TVA de 19% se aplică conform legislației române și va fi adăugat la checkout.',
  },
  {
    question: 'Pot face upgrade sau downgrade al planului?',
    answer:
      'Da, poți schimba planul oricând. Upgrade-ul este imediat, iar downgrade-ul devine efectiv la sfârșitul perioadei de facturare curente.',
  },
  {
    question: 'Există reduceri pentru elevi sau școli?',
    answer:
      'Oferim discounturi speciale pentru instituții educaționale și comenzi în volum. Contactează-ne la contact@edupro.ro pentru un ofertă personalizată.',
  },
  {
    question: 'Datele mele sunt în siguranță?',
    answer:
      'Da. Toate datele sunt stocate securizat pe servere în UE, conform GDPR. Nu vindem sau partajăm datele cu terți fără consimțământul tău.',
  },
]

// ---------------------------------------------------------------------------
// Trust badges
// ---------------------------------------------------------------------------

const trustBadges = [
  { icon: ShieldCheck, label: 'Garanție 30 zile', desc: 'Returnare integrală' },
  { icon: CreditCard, label: 'Plată securizată', desc: 'Powered by Stripe' },
  { icon: RefreshCw, label: 'Anulezi oricând', desc: 'Fără penalizări' },
  { icon: Headphones, label: 'Suport dedicat', desc: 'Răspuns în 24h' },
]

// ---------------------------------------------------------------------------
// JSON-LD
// ---------------------------------------------------------------------------

const pricingPageSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: pricingFaq.map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.answer,
    },
  })),
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function PreturiPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pricingPageSchema) }}
      />

      <Navbar />

      <main className="flex flex-col min-h-screen pt-16">
        {/* Page header */}
        <section className="py-14 lg:py-20 text-center bg-white dark:bg-[#0a0f1e] relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-gradient-to-br from-blue-600/8 via-violet-600/8 to-transparent rounded-full blur-3xl" />
          </div>
          <div className="relative mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-semibold uppercase tracking-widest">
              <Sparkles className="size-3.5" />
              Prețuri transparente
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 dark:text-white">
              Planuri și Prețuri
            </h1>
            <p className="text-lg text-slate-500 dark:text-slate-400 max-w-xl mx-auto leading-relaxed">
              Investiție mică, rezultate maxime. Alege planul potrivit pentru BAC 2026 și pregătirea
              ta academică.
            </p>
          </div>
        </section>

        {/* Pricing component from landing */}
        <Pricing />

        {/* Trust badges */}
        <section
          aria-label="Garanții și beneficii"
          className="py-12 bg-slate-50 dark:bg-slate-900/50 border-y border-slate-200 dark:border-slate-800"
        >
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
              {trustBadges.map(({ icon: Icon, label, desc }) => (
                <div key={label} className="flex flex-col items-center text-center gap-3">
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
                    <Icon className="size-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{label}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing FAQ */}
        <section
          aria-labelledby="pricing-faq-heading"
          className="py-16 lg:py-24 bg-white dark:bg-[#0a0f1e]"
        >
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="text-center space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold uppercase tracking-widest">
                <HelpCircle className="size-3.5" />
                Întrebări frecvente
              </div>
              <h2
                id="pricing-faq-heading"
                className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white"
              >
                Ai întrebări despre prețuri?
              </h2>
              <p className="text-slate-500 dark:text-slate-400">
                Răspunsuri la cele mai comune întrebări despre planurile EduPro.
              </p>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-700 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
              {pricingFaq.map((item, i) => (
                <details key={i} className="group bg-white dark:bg-slate-900/60">
                  <summary className="flex items-center justify-between gap-4 cursor-pointer px-5 py-4 font-semibold text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors list-none text-sm">
                    <span>{item.question}</span>
                    <ChevronDown className="size-4 shrink-0 text-slate-400 transition-transform duration-200 group-open:rotate-180" />
                  </summary>
                  <div className="px-5 pb-5 pt-1 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.answer}
                  </div>
                </details>
              ))}
            </div>

            <p className="text-center text-sm text-slate-500 dark:text-slate-400">
              Nu ai găsit răspunsul?{' '}
              <Link
                href="/contact"
                className="text-blue-600 dark:text-blue-400 font-semibold hover:underline"
              >
                Contactează-ne
              </Link>
            </p>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-16 bg-gradient-to-br from-blue-600 via-blue-700 to-violet-700 text-white text-center">
          <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 space-y-6">
            <h2 className="text-3xl sm:text-4xl font-black">
              Gata să înveți mai rapid cu AI?
            </h2>
            <p className="text-blue-100 text-lg">
              Alătură-te celor peste 50.000 de elevi care se pregătesc cu EduPro pentru BAC 2026.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/inregistrare"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-white text-blue-700 font-bold text-base hover:bg-blue-50 transition-colors shadow-xl shadow-blue-900/20"
              >
                <Sparkles className="size-5" />
                Începe gratuit acum
              </Link>
              <Link
                href="/autentificare"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-white/10 text-white font-semibold text-base hover:bg-white/20 transition-colors border border-white/20"
              >
                Am deja cont
              </Link>
            </div>
            <p className="text-blue-200 text-sm">
              Nu e nevoie de card bancar · Anulezi oricând · Garanție 30 de zile
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </>
  )
}
