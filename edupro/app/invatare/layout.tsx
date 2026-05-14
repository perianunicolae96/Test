import type { ReactNode } from 'react'
import Link from 'next/link'
import { ChevronRight, Home } from 'lucide-react'
import Navbar from '@/components/layout/navbar'
import Footer from '@/components/layout/footer'

interface InvatareLayoutProps {
  children: ReactNode
}

export default function InvatareLayout({ children }: InvatareLayoutProps) {
  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-white dark:bg-[#0a0f1e] pt-16">
        {/* Breadcrumb bar */}
        <div className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-3">
            <nav aria-label="Breadcrumb">
              <ol className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 flex-wrap">
                <li>
                  <Link
                    href="/"
                    className="flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
                    aria-label="Pagina principală"
                  >
                    <Home className="size-3.5" />
                    <span>Acasă</span>
                  </Link>
                </li>
                <li aria-hidden="true">
                  <ChevronRight className="size-3.5" />
                </li>
                <li>
                  <Link
                    href="/invatare"
                    className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
                  >
                    Resurse de Învățare
                  </Link>
                </li>
              </ol>
            </nav>
          </div>
        </div>

        {/* Page content */}
        <main className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
          {children}
        </main>
      </div>
      <Footer />
    </>
  )
}
