'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  RotateCcw,
  BookOpen,
  Trophy,
  ChevronLeft,
  ChevronRight,
  Keyboard,
} from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'

interface Flashcard {
  id: string
  front: string
  back: string
  difficulty?: string
}

interface SessionStats {
  known: number
  unknown: number
  total: number
}

export default function FlashcardStudyPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const router = useRouter()
  const [deckId, setDeckId] = useState<string>('')
  const [deck, setDeck] = useState<{ title: string; subject?: string } | null>(null)
  const [cards, setCards] = useState<Flashcard[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [loading, setLoading] = useState(true)
  const [sessionDone, setSessionDone] = useState(false)
  const [stats, setStats] = useState<SessionStats>({ known: 0, unknown: 0, total: 0 })
  const [answers, setAnswers] = useState<boolean[]>([])
  const [direction, setDirection] = useState<'left' | 'right'>('right')

  useEffect(() => {
    params.then(({ id }) => {
      setDeckId(id)
    })
  }, [params])

  useEffect(() => {
    if (!deckId) return
    const load = async () => {
      setLoading(true)
      try {
        const supabase = createClient()
        const [deckRes, cardsRes] = await Promise.all([
          supabase
            .from('flashcard_decks')
            .select('title, subject')
            .eq('id', deckId)
            .single(),
          supabase
            .from('flashcards')
            .select('id, front, back, difficulty')
            .eq('deck_id', deckId)
            .order('order', { ascending: true }),
        ])
        setDeck(deckRes.data)
        const cardList = cardsRes.data ?? []
        setCards(cardList)
        setStats((s) => ({ ...s, total: cardList.length }))
      } catch {
        toast.error('Nu s-au putut încărca flashcard-urile.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [deckId])

  const handleFlip = useCallback(() => {
    setFlipped((f) => !f)
  }, [])

  const handleAnswer = useCallback(
    (known: boolean) => {
      const newAnswers = [...answers, known]
      setAnswers(newAnswers)

      setStats((s) => ({
        ...s,
        known: s.known + (known ? 1 : 0),
        unknown: s.unknown + (known ? 0 : 1),
      }))

      if (currentIndex >= cards.length - 1) {
        setSessionDone(true)
      } else {
        setDirection(known ? 'right' : 'left')
        setFlipped(false)
        setTimeout(() => {
          setCurrentIndex((i) => i + 1)
        }, 150)
      }
    },
    [answers, currentIndex, cards.length]
  )

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (sessionDone) return
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        handleFlip()
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        if (flipped) handleAnswer(true)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        if (flipped) handleAnswer(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [flipped, sessionDone, handleFlip, handleAnswer])

  const handleRestart = () => {
    setCurrentIndex(0)
    setFlipped(false)
    setSessionDone(false)
    setStats({ known: 0, unknown: 0, total: cards.length })
    setAnswers([])
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 animate-pulse mx-auto" />
          <p className="text-slate-500 dark:text-slate-400 text-sm">Se încarcă flashcard-urile...</p>
        </div>
      </div>
    )
  }

  if (cards.length === 0) {
    return (
      <div className="max-w-2xl mx-auto text-center py-24 space-y-4">
        <BookOpen size={48} className="mx-auto text-slate-300 dark:text-slate-600" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Setul nu are flashcard-uri
        </h2>
        <Link
          href="/dashboard/flashcards"
          className="inline-flex items-center gap-2 text-blue-600 dark:text-blue-400 font-semibold hover:underline"
        >
          <ArrowLeft size={16} /> Înapoi la flashcards
        </Link>
      </div>
    )
  }

  // Session done screen
  if (sessionDone) {
    const percentage = Math.round((stats.known / stats.total) * 100)
    const grade = percentage >= 80 ? 'Excelent!' : percentage >= 60 ? 'Bine!' : 'Continuă să exersezi!'
    const gradeColor =
      percentage >= 80
        ? 'text-green-500'
        : percentage >= 60
          ? 'text-yellow-500'
          : 'text-red-500'

    return (
      <div className="max-w-md mx-auto text-center py-12 space-y-6">
        <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center mx-auto shadow-xl shadow-orange-500/30">
          <Trophy size={40} className="text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Sesiune finalizată!
          </h2>
          <p className={`text-xl font-bold mt-1 ${gradeColor}`}>{grade}</p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-sm">
          <div className="flex justify-around">
            <div className="text-center">
              <p className="text-3xl font-bold text-green-500">{stats.known}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Știute</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-red-500">{stats.unknown}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Neștiute</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-blue-500">{percentage}%</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Scor</p>
            </div>
          </div>

          <div className="w-full h-3 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-green-500 to-emerald-400 rounded-full transition-all"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleRestart}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-colors shadow-md"
          >
            <RotateCcw size={16} /> Reia sesiunea
          </button>
          <Link
            href="/dashboard/flashcards"
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold text-sm transition-colors"
          >
            <ArrowLeft size={16} /> Înapoi
          </Link>
        </div>
      </div>
    )
  }

  const currentCard = cards[currentIndex]
  const progress = ((currentIndex + 1) / cards.length) * 100

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link
          href="/dashboard/flashcards"
          className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors text-sm font-medium"
        >
          <ArrowLeft size={16} /> Înapoi
        </Link>
        <div className="text-center">
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            {deck?.title ?? 'Flashcards'}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {currentIndex + 1} din {cards.length}
          </p>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="flex items-center gap-1 text-green-500 font-semibold">
            <CheckCircle2 size={14} /> {stats.known}
          </span>
          <span className="flex items-center gap-1 text-red-500 font-semibold">
            <XCircle size={14} /> {stats.unknown}
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-blue-500 to-violet-500 rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Card */}
      <div
        className="cursor-pointer select-none"
        style={{ perspective: '1200px' }}
        onClick={handleFlip}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={`${currentIndex}-${flipped ? 'back' : 'front'}`}
            initial={{ opacity: 0, rotateY: flipped ? -90 : 90, scale: 0.97 }}
            animate={{ opacity: 1, rotateY: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            style={{ transformStyle: 'preserve-3d' }}
            className={`w-full min-h-[280px] rounded-3xl flex flex-col items-center justify-center p-8 text-center shadow-xl ${
              flipped
                ? 'bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-2 border-green-200 dark:border-green-800'
                : 'bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700'
            }`}
          >
            <div className="mb-4">
              <span
                className={`text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full ${
                  flipped
                    ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400'
                    : 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                }`}
              >
                {flipped ? 'Răspuns' : 'Întrebare'}
              </span>
            </div>
            <p
              className={`text-xl font-semibold leading-relaxed ${
                flipped
                  ? 'text-slate-700 dark:text-slate-200'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
              {flipped ? currentCard.back : currentCard.front}
            </p>
            {!flipped && (
              <p className="mt-6 text-xs text-slate-400 dark:text-slate-500">
                Click sau apasă <kbd className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-[11px] font-mono">Space</kbd> pentru a întoarce cardul
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Answer buttons */}
      {flipped ? (
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => handleAnswer(false)}
            className="flex items-center justify-center gap-2 py-4 rounded-2xl bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 font-bold text-sm hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
          >
            <XCircle size={20} />
            Nu știu
            <kbd className="ml-1 px-1.5 py-0.5 bg-red-100 dark:bg-red-900/40 rounded text-[10px] font-mono">←</kbd>
          </button>
          <button
            onClick={() => handleAnswer(true)}
            className="flex items-center justify-center gap-2 py-4 rounded-2xl bg-green-50 dark:bg-green-900/20 border-2 border-green-200 dark:border-green-800 text-green-600 dark:text-green-400 font-bold text-sm hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors"
          >
            <CheckCircle2 size={20} />
            Știu
            <kbd className="ml-1 px-1.5 py-0.5 bg-green-100 dark:bg-green-900/40 rounded text-[10px] font-mono">→</kbd>
          </button>
        </div>
      ) : (
        <div className="flex justify-center">
          <button
            onClick={handleFlip}
            className="flex items-center gap-2 px-8 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-colors shadow-lg shadow-blue-500/20"
          >
            <RotateCcw size={16} /> Întoarce cardul
          </button>
        </div>
      )}

      {/* Keyboard hint */}
      <div className="flex items-center justify-center gap-2 text-xs text-slate-400 dark:text-slate-500">
        <Keyboard size={13} />
        <span>Space = întoarce · ← = nu știu · → = știu</span>
      </div>
    </div>
  )
}
