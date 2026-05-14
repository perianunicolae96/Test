'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  BookOpen,
  Sparkles,
  Save,
  ArrowLeft,
  ChevronDown,
  RotateCcw,
  Plus,
} from 'lucide-react'
import { toast } from 'sonner'
import { SUBJECTS } from '@/lib/constants'
import Link from 'next/link'

interface Flashcard {
  front: string
  back: string
}

function AiThinking() {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-4">
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 animate-pulse opacity-20" />
        <div className="absolute inset-1 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 animate-ping opacity-30" />
        <div className="relative w-16 h-16 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg">
          <BookOpen size={24} className="text-white animate-bounce" />
        </div>
      </div>
      <div className="text-center">
        <p className="text-base font-semibold text-slate-800 dark:text-white">
          Se generează flashcard-urile...
        </p>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          AI-ul creează carduri optime pentru memorare
        </p>
      </div>
      <div className="flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-2 h-2 rounded-full bg-green-500 animate-bounce"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
    </div>
  )
}

function FlashcardPreview({ card, index }: { card: Flashcard; index: number }) {
  const [flipped, setFlipped] = useState(false)

  return (
    <div
      className="cursor-pointer"
      style={{ perspective: '1000px' }}
      onClick={() => setFlipped((f) => !f)}
    >
      <div
        className="relative w-full transition-transform duration-500"
        style={{
          transformStyle: 'preserve-3d',
          transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          minHeight: '140px',
        }}
      >
        {/* Front */}
        <div
          className="absolute inset-0 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 flex flex-col"
          style={{ backfaceVisibility: 'hidden' }}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Card {index + 1}
            </span>
            <span className="text-[10px] text-slate-400">Click pentru răspuns</span>
          </div>
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex-1 flex items-center">
            {card.front}
          </p>
        </div>

        {/* Back */}
        <div
          className="absolute inset-0 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4 flex flex-col"
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold text-green-600 dark:text-green-400 uppercase tracking-wider">
              Răspuns
            </span>
            <RotateCcw size={11} className="text-green-500" />
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-300 flex-1 flex items-center">
            {card.back}
          </p>
        </div>
      </div>
    </div>
  )
}

export default function FlashcardsNouPage() {
  const router = useRouter()

  const [title, setTitle] = useState('')
  const [selectedSubject, setSelectedSubject] = useState('')
  const [text, setText] = useState('')
  const [cardCount, setCardCount] = useState(15)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [cards, setCards] = useState<Flashcard[]>([])

  const isValid = text.trim().length >= 50 && title.trim().length > 0

  const handleGenerate = async () => {
    if (!isValid) {
      toast.error('Introduceți un titlu și un text de cel puțin 50 de caractere.')
      return
    }
    setLoading(true)
    setCards([])
    try {
      const res = await fetch('/api/ai/flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          subject: selectedSubject,
          count: cardCount,
          title,
        }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error ?? 'Eroare la generare')
      }
      const data = await res.json()
      const generatedCards: Flashcard[] =
        data.data?.flashcards ?? data.flashcards ?? data.data ?? []
      setCards(generatedCards)
      toast.success(`${generatedCards.length} flashcard-uri generate cu succes!`)
    } catch (err: any) {
      toast.error(err.message ?? 'Nu s-au putut genera flashcard-urile.')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (cards.length === 0) return
    setSaving(true)
    try {
      const res = await fetch('/api/ai/flashcards/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          subject: selectedSubject,
          flashcards: cards,
        }),
      })
      if (!res.ok) throw new Error('Eroare la salvare')
      toast.success('Setul de flashcard-uri a fost salvat!')
      router.push('/dashboard/flashcards')
    } catch {
      toast.error('Nu s-a putut salva setul.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard/flashcards"
          className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Set Nou de Flashcards</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Generează flashcard-uri automat cu AI
          </p>
        </div>
      </div>

      {/* Form card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-5 shadow-sm">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Titlul setului <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="ex. Fotosinteza — Biologie Clasa a X-a"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-800 dark:text-slate-200 placeholder-slate-400 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 dark:focus:border-blue-400 transition-all"
          />
        </div>

        {/* Subject */}
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Materie
          </label>
          <div className="relative">
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-800 dark:text-slate-200 px-4 py-3 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 dark:focus:border-blue-400 transition-all pr-10"
            >
              <option value="">Selectează materia</option>
              {SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <ChevronDown size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>
        </div>

        {/* Text */}
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Text sursă <span className="text-red-500">*</span>
            <span className="text-slate-400 font-normal ml-1">(min. 50 caractere)</span>
          </label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Lipește textul din manual sau notițe din care vrei să generezi flashcard-uri..."
            rows={8}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-800 dark:text-slate-200 placeholder-slate-400 p-4 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 dark:focus:border-blue-400 transition-all resize-none"
          />
          <p className="text-xs text-slate-400 mt-1 text-right">{text.length} caractere</p>
        </div>

        {/* Card count slider */}
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Număr de flashcard-uri:{' '}
            <span className="text-blue-600 dark:text-blue-400 font-bold">{cardCount}</span>
          </label>
          <input
            type="range"
            min={5}
            max={50}
            step={5}
            value={cardCount}
            onChange={(e) => setCardCount(Number(e.target.value))}
            className="w-full accent-blue-600 cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-slate-400 mt-1">
            <span>5 (rapid)</span>
            <span>25 (mediu)</span>
            <span>50 (complet)</span>
          </div>
        </div>

        {/* Generate button */}
        <button
          onClick={handleGenerate}
          disabled={loading || !isValid}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white py-3.5 rounded-xl font-semibold text-sm transition-all shadow-lg shadow-green-500/25 hover:shadow-xl hover:-translate-y-0.5"
        >
          <Sparkles size={18} />
          {loading ? 'Se generează...' : 'Generează Flashcards'}
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
          <AiThinking />
        </div>
      )}

      {/* Preview */}
      {cards.length > 0 && !loading && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
                <BookOpen size={16} className="text-white" />
              </div>
              <div>
                <h2 className="font-bold text-slate-900 dark:text-white text-sm">{title}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {cards.length} flashcard-uri generate · Click pe card pentru a întoarce
                </p>
              </div>
            </div>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-semibold transition-colors shadow-sm disabled:opacity-50"
            >
              <Save size={14} />
              {saving ? 'Salvare...' : 'Salvează Setul'}
            </button>
          </div>

          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {cards.map((card, i) => (
              <FlashcardPreview key={i} card={card} index={i} />
            ))}
          </div>

          <div className="px-5 pb-5 flex justify-end">
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold text-sm transition-colors shadow-md disabled:opacity-50"
            >
              <Save size={16} />
              {saving ? 'Se salvează...' : 'Salvează Setul'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
