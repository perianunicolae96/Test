'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  Home,
  FileText,
  BookOpen,
  Brain,
  GraduationCap,
  MessageCircle,
  BarChart2,
  CreditCard,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Zap,
  Menu,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

interface SidebarProps {
  userName: string
  userEmail: string
  avatarUrl: string | null
  plan: string
}

const navItems = [
  { label: 'Dashboard', icon: Home, href: '/dashboard' },
  { label: 'Rezumate', icon: FileText, href: '/dashboard/rezumate' },
  { label: 'Flashcards', icon: BookOpen, href: '/dashboard/flashcards' },
  { label: 'Quiz-uri', icon: Brain, href: '/dashboard/quiz' },
  { label: 'Examene Model', icon: GraduationCap, href: '/dashboard/examene' },
  { label: 'Tutor AI', icon: MessageCircle, href: '/dashboard/tutor' },
  { label: 'Progres', icon: BarChart2, href: '/dashboard/progres' },
]

const bottomItems = [
  { label: 'Prețuri', icon: CreditCard, href: '/preturi' },
  { label: 'Setări', icon: Settings, href: '/dashboard/setari' },
]

const planLabels: Record<string, string> = {
  free: 'Gratuit',
  premium: 'Premium',
  pro: 'Pro',
}

const planColors: Record<string, string> = {
  free: 'bg-slate-600 text-slate-200',
  premium: 'bg-gradient-to-r from-blue-600 to-blue-500 text-white',
  pro: 'bg-gradient-to-r from-violet-600 to-violet-500 text-white',
}

export default function DashboardSidebar({ userName, userEmail, avatarUrl, plan }: SidebarProps) {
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

  const initials = userName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const isActive = (href: string) => {
    if (href === '/dashboard') return pathname === '/dashboard'
    return pathname.startsWith(href)
  }

  const SidebarContent = () => (
    <div
      className={cn(
        'flex flex-col h-full bg-slate-900 dark:bg-[#0b1120] border-r border-slate-800 transition-all duration-300',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Logo */}
      <div className={cn('flex items-center gap-3 px-4 py-5 border-b border-slate-800', collapsed && 'justify-center px-0')}>
        <div className="flex-shrink-0 w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-lg">
          <Zap className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <span className="text-xl font-bold text-white tracking-tight">EduPro</span>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-4 space-y-0.5 overflow-y-auto scrollbar-hide">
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
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white',
                collapsed && 'justify-center px-0 w-10 mx-auto'
              )}
              title={collapsed ? item.label : undefined}
            >
              <Icon className={cn('flex-shrink-0 w-4.5 h-4.5', active ? 'text-white' : 'text-slate-400 group-hover:text-white')} size={18} />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          )
        })}

        <div className="my-3 border-t border-slate-800" />

        {bottomItems.map((item) => {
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
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white',
                collapsed && 'justify-center px-0 w-10 mx-auto'
              )}
              title={collapsed ? item.label : undefined}
            >
              <Icon className={cn('flex-shrink-0', active ? 'text-white' : 'text-slate-400 group-hover:text-white')} size={18} />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          )
        })}
      </nav>

      {/* User section */}
      <div className="border-t border-slate-800 p-3">
        {!collapsed ? (
          <div className="flex items-center gap-3 rounded-xl p-2 hover:bg-slate-800 transition-colors group">
            <div className="flex-shrink-0 w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold overflow-hidden">
              {avatarUrl ? (
                <img src={avatarUrl} alt={userName} className="w-full h-full object-cover" />
              ) : (
                initials
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{userName}</p>
              <p className="text-xs text-slate-500 truncate">{userEmail}</p>
            </div>
            <span className={cn('text-[10px] font-bold px-1.5 py-0.5 rounded-md', planColors[plan] ?? planColors.free)}>
              {planLabels[plan] ?? 'Gratuit'}
            </span>
          </div>
        ) : (
          <div className="flex justify-center">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold">
              {initials}
            </div>
          </div>
        )}

        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className={cn(
            'mt-2 flex items-center gap-3 w-full rounded-xl px-3 py-2 text-sm font-medium text-slate-400 hover:bg-red-900/30 hover:text-red-400 transition-all duration-150',
            collapsed && 'justify-center px-0'
          )}
          title={collapsed ? 'Deconectare' : undefined}
        >
          <LogOut size={16} />
          {!collapsed && <span>{loggingOut ? 'Se deconectează...' : 'Deconectare'}</span>}
        </button>

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="mt-1 hidden lg:flex items-center justify-center w-full py-1 rounded-lg text-slate-600 hover:text-slate-400 hover:bg-slate-800 transition-colors"
          aria-label={collapsed ? 'Extinde sidebar' : 'Restrânge sidebar'}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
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
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-xl bg-slate-900 text-white shadow-lg"
        onClick={() => setMobileOpen((o) => !o)}
        aria-label="Toggle meniu"
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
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
