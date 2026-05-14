'use client'

import React, { useState, useRef, useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import {
  Bell,
  Search,
  Settings,
  User,
  LogOut,
  ChevronDown,
  Zap,
  Star,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

interface HeaderProps {
  userName: string
  avatarUrl: string | null
  xp: number
  level: number
}

const pageTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/dashboard/rezumate': 'Rezumatele Mele',
  '/dashboard/rezumate/nou': 'Rezumat Nou',
  '/dashboard/flashcards': 'Flashcards',
  '/dashboard/flashcards/nou': 'Set Nou de Flashcards',
  '/dashboard/quiz': 'Quiz-uri',
  '/dashboard/quiz/nou': 'Quiz Nou',
  '/dashboard/examene': 'Examene Model',
  '/dashboard/examene/nou': 'Examen Nou',
  '/dashboard/tutor': 'Tutor AI',
  '/dashboard/progres': 'Progresul Meu',
  '/dashboard/setari': 'Setări',
}

function getPageTitle(pathname: string): string {
  if (pageTitles[pathname]) return pageTitles[pathname]
  const parts = pathname.split('/')
  if (parts.length >= 4 && parts[3]) {
    const parent = `/${parts[1]}/${parts[2]}`
    return pageTitles[parent] ?? 'Dashboard'
  }
  return 'Dashboard'
}

export default function DashboardHeader({ userName, avatarUrl, xp, level }: HeaderProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [searchValue, setSearchValue] = useState('')
  const [notifOpen, setNotifOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const notifRef = useRef<HTMLDivElement>(null)

  const title = getPageTitle(pathname)

  const initials = userName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const handleLogout = async () => {
    setDropdownOpen(false)
    const supabase = createClient()
    await supabase.auth.signOut()
    toast.success('Ai fost deconectat cu succes.')
    router.push('/')
    router.refresh()
  }

  // XP to next level calculation (level^2 * 50)
  const xpForLevel = (lvl: number) => lvl * lvl * 50
  const xpForNextLevel = xpForLevel(level + 1)
  const xpCurrentLevel = xpForLevel(level)
  const xpProgress = Math.min(
    100,
    Math.round(((xp - xpCurrentLevel) / (xpForNextLevel - xpCurrentLevel)) * 100)
  )

  return (
    <header className="flex-shrink-0 h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center gap-4 px-4 md:px-6 lg:pl-6">
      {/* Spacer for mobile hamburger */}
      <div className="w-10 lg:hidden" />

      {/* Page title */}
      <h1 className="text-lg font-bold text-slate-900 dark:text-white hidden sm:block flex-shrink-0">
        {title}
      </h1>

      {/* Search */}
      <div className="flex-1 max-w-md hidden md:flex">
        <div className="relative w-full">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            placeholder="Caută rezumate, quiz-uri..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 dark:focus:border-blue-400 transition-all"
          />
        </div>
      </div>

      <div className="flex-1" />

      {/* XP/Level display */}
      <div className="hidden sm:flex items-center gap-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5">
        <div className="flex items-center gap-1">
          <Star size={14} className="text-yellow-500 fill-yellow-500" />
          <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
            Niv. {level}
          </span>
        </div>
        <div className="w-20 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-violet-500 rounded-full transition-all duration-500"
            style={{ width: `${xpProgress}%` }}
          />
        </div>
        <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
          {xp.toLocaleString('ro-RO')} XP
        </span>
      </div>

      {/* Notifications */}
      <div className="relative" ref={notifRef}>
        <button
          onClick={() => setNotifOpen((o) => !o)}
          className="relative p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          aria-label="Notificări"
        >
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-500 rounded-full ring-2 ring-white dark:ring-slate-900" />
        </button>
        {notifOpen && (
          <div className="absolute right-0 top-12 w-80 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/60 z-50 overflow-hidden">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-semibold text-sm text-slate-900 dark:text-white">Notificări</h3>
            </div>
            <div className="p-3 space-y-2">
              <div className="flex gap-3 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
                <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                  <Zap size={14} className="text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-800 dark:text-slate-200">Rezumatul tău a fost generat!</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Acum 2 minute</p>
                </div>
              </div>
              <div className="flex gap-3 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
                <div className="w-8 h-8 rounded-full bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center flex-shrink-0">
                  <Star size={14} className="text-yellow-600 dark:text-yellow-400" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-800 dark:text-slate-200">Ai câștigat 50 XP pentru quiz!</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Ieri</p>
                </div>
              </div>
            </div>
            <div className="p-3 border-t border-slate-100 dark:border-slate-800">
              <button className="w-full text-xs text-blue-600 dark:text-blue-400 font-medium hover:underline">
                Vezi toate notificările
              </button>
            </div>
          </div>
        )}
      </div>

      {/* User menu */}
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setDropdownOpen((o) => !o)}
          className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold overflow-hidden">
            {avatarUrl ? (
              <img src={avatarUrl} alt={userName} className="w-full h-full object-cover" />
            ) : (
              initials
            )}
          </div>
          <ChevronDown
            size={14}
            className={cn(
              'text-slate-400 transition-transform duration-200 hidden sm:block',
              dropdownOpen && 'rotate-180'
            )}
          />
        </button>

        {dropdownOpen && (
          <div className="absolute right-0 top-12 w-52 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/60 z-50 overflow-hidden py-1">
            <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800">
              <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{userName}</p>
            </div>
            <button
              onClick={() => { setDropdownOpen(false); router.push('/dashboard/setari') }}
              className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <User size={16} />
              Profilul meu
            </button>
            <button
              onClick={() => { setDropdownOpen(false); router.push('/dashboard/setari') }}
              className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <Settings size={16} />
              Setări
            </button>
            <div className="border-t border-slate-100 dark:border-slate-800 my-1" />
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            >
              <LogOut size={16} />
              Deconectare
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
