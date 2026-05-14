'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  BarChart3,
  Users,
  CreditCard,
  Globe,
  Cpu,
  TrendingUp,
  Shield,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

const navItems = [
  { label: 'Prezentare generală', icon: BarChart3, href: '/admin' },
  { label: 'Utilizatori', icon: Users, href: '/admin/utilizatori' },
  { label: 'Abonamente', icon: CreditCard, href: '/admin/abonamente' },
  { label: 'Conținut SEO', icon: Globe, href: '/admin/seo' },
  { label: 'Utilizare AI', icon: Cpu, href: '/admin/ai-usage' },
  { label: 'Analitica', icon: TrendingUp, href: '/admin/analytics' },
  { label: 'Moderare', icon: Shield, href: '/admin/moderare' },
  { label: 'Setări', icon: Settings, href: '/admin/setari' },
]

export default function AdminSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  const handleLogout = async () => {
    setLoggingOut(true)
    try {
      const supabase = createClient()
      await supabase.auth.signOut()
      toast.success('Ai fost deconectat cu succes.')
      router.push('/')
      router.refresh()
    } catch {
      toast.error('Eroare la deconectare. Încearcă din nou.')
    } finally {
      setLoggingOut(false)
    }
  }

  const isActive = (href: string) => {
    if (href === '/admin') return pathname === '/admin'
    return pathname.startsWith(href)
  }

  const SidebarContent = () => (
    <div
      className={cn(
        'flex flex-col h-full bg-[#0d1117] border-r border-slate-800/60 transition-all duration-300',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Header */}
      <div
        className={cn(
          'flex items-center gap-3 px-4 py-5 border-b border-slate-800/60',
          collapsed && 'justify-center px-0'
        )}
      >
        <div className="flex-shrink-0 w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center shadow-lg shadow-violet-500/25">
          <Shield className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <div>
            <span className="text-base font-bold text-white tracking-tight">EduPro Admin</span>
            <p className="text-[10px] text-slate-500 font-medium uppercase tracking-widest">
              Panou de control
            </p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon
          const active = isActive(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 group',
                active
                  ? 'bg-violet-600/20 text-violet-300 border border-violet-500/30'
                  : 'text-slate-400 hover:bg-slate-800/70 hover:text-white border border-transparent',
                collapsed && 'justify-center px-0 w-10 mx-auto'
              )}
              title={collapsed ? item.label : undefined}
            >
              <Icon
                className={cn(
                  'flex-shrink-0',
                  active ? 'text-violet-400' : 'text-slate-500 group-hover:text-white'
                )}
                size={18}
              />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          )
        })}
      </nav>

      {/* Bottom actions */}
      <div className="border-t border-slate-800/60 p-3 space-y-1">
        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className={cn(
            'flex items-center gap-3 w-full rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 hover:bg-red-900/20 hover:text-red-400 transition-all duration-150 border border-transparent hover:border-red-900/30',
            collapsed && 'justify-center px-0'
          )}
          title={collapsed ? 'Deconectare' : undefined}
        >
          <LogOut size={16} />
          {!collapsed && <span>{loggingOut ? 'Se deconectează...' : 'Deconectare'}</span>}
        </button>

        <button
          onClick={() => setCollapsed((c) => !c)}
          className="hidden lg:flex items-center justify-center w-full py-1.5 rounded-lg text-slate-600 hover:text-slate-400 hover:bg-slate-800/50 transition-colors"
          aria-label={collapsed ? 'Extinde sidebar' : 'Restrânge sidebar'}
        >
          {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <div className="hidden lg:flex flex-col flex-shrink-0">
        <SidebarContent />
      </div>

      {/* Mobile hamburger */}
      <button
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-xl bg-[#0d1117] text-white shadow-lg border border-slate-800"
        onClick={() => setMobileOpen((o) => !o)}
        aria-label="Toggle meniu"
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/70 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile sidebar */}
      <div
        className={cn(
          'lg:hidden fixed inset-y-0 left-0 z-40 transition-transform duration-300',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <SidebarContent />
      </div>
    </>
  )
}
