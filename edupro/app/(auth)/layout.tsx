import type { Metadata } from 'next'
import Link from 'next/link'
import { BookOpen, Zap, Brain, Trophy } from 'lucide-react'

export const metadata: Metadata = {
  title: {
    default: 'Autentificare',
    template: '%s | EduPro',
  },
  description: 'Autentifică-te în contul tău EduPro sau creează un cont nou.',
  robots: { index: false, follow: false },
}

const features = [
  {
    icon: Zap,
    title: 'Rezumate instant',
    description: 'Transformă orice text în rezumate clare în secunde',
  },
  {
    icon: Brain,
    title: 'Flashcards inteligente',
    description: 'Memorează mai rapid cu carduri generate de AI',
  },
  {
    icon: Trophy,
    title: 'Pregătire BAC',
    description: 'Examene model personalizate pentru fiecare materie',
  },
]

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Left panel — gradient branding */}
      <div className="relative hidden lg:flex lg:w-1/2 bg-gradient-primary flex-col justify-between p-12 overflow-hidden">
        {/* Background decorative circles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-white/5 blur-3xl" />
          <div className="absolute top-1/2 -right-32 w-80 h-80 rounded-full bg-white/8 blur-3xl" />
          <div className="absolute -bottom-20 left-1/3 w-72 h-72 rounded-full bg-white/5 blur-3xl" />
          {/* Dot grid pattern */}
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage:
                'radial-gradient(circle, rgba(255,255,255,0.6) 1px, transparent 1px)',
              backgroundSize: '32px 32px',
            }}
          />
        </div>

        {/* Logo */}
        <Link href="/" className="relative flex items-center gap-3 group w-fit">
          <div className="flex items-center justify-center w-11 h-11 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/25 shadow-lg group-hover:bg-white/20 transition-colors">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <span className="text-2xl font-bold text-white tracking-tight">EduPro</span>
        </Link>

        {/* Tagline */}
        <div className="relative space-y-6">
          <div className="space-y-3">
            <h1 className="text-4xl xl:text-5xl font-bold text-white leading-tight">
              Înveți mai rapid
              <br />
              <span className="text-white/80">cu puterea AI</span>
            </h1>
            <p className="text-lg text-white/70 max-w-sm leading-relaxed">
              Alătură-te celor peste 50.000 de elevi care folosesc EduPro pentru a performa la BAC
              și admitere.
            </p>
          </div>

          {/* Feature list */}
          <ul className="space-y-4">
            {features.map((feature) => {
              const Icon = feature.icon
              return (
                <li key={feature.title} className="flex items-start gap-4">
                  <div className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-xl bg-white/15 border border-white/20">
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold text-white text-sm">{feature.title}</p>
                    <p className="text-white/60 text-sm leading-snug">{feature.description}</p>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

        {/* Bottom trust badge */}
        <div className="relative flex items-center gap-3">
          <div className="flex -space-x-2">
            {['B', 'M', 'A', 'R'].map((letter, i) => (
              <div
                key={i}
                className="w-8 h-8 rounded-full border-2 border-blue-600 bg-gradient-to-br from-blue-400 to-violet-600 flex items-center justify-center text-white text-xs font-bold"
              >
                {letter}
              </div>
            ))}
          </div>
          <p className="text-white/70 text-sm">
            <span className="text-white font-semibold">50.000+</span> elevi activi
          </p>
        </div>
      </div>

      {/* Right panel — auth form */}
      <div className="flex flex-1 flex-col min-h-screen lg:min-h-0 bg-[--color-background]">
        {/* Mobile logo */}
        <div className="flex lg:hidden items-center justify-center gap-3 pt-8 pb-2">
          <div className="flex items-center justify-center w-10 h-10 rounded-2xl bg-gradient-primary shadow-md">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-[--color-foreground]">EduPro</span>
        </div>

        {/* Form area */}
        <div className="flex flex-1 items-center justify-center px-6 py-10">
          <div className="w-full max-w-md">{children}</div>
        </div>

        {/* Footer note */}
        <p className="text-center text-xs text-[--color-muted-foreground] pb-6 px-6">
          Prin utilizarea EduPro ești de acord cu{' '}
          <Link href="/termeni" className="underline hover:text-[--color-foreground] transition-colors">
            Termenii și Condițiile
          </Link>{' '}
          și{' '}
          <Link
            href="/confidentialitate"
            className="underline hover:text-[--color-foreground] transition-colors"
          >
            Politica de Confidențialitate
          </Link>
          .
        </p>
      </div>
    </div>
  )
}
