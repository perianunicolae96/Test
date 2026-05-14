'use client'

import React, { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import {
  FileText,
  Upload,
  Link as LinkIcon,
  Sparkles,
  Save,
  Printer,
  Lightbulb,
  BookOpen,
  ClipboardList,
  ChevronDown,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react'
import { toast } from 'sonner'
import { SUBJECTS, DIFFICULTY_LEVELS } from '@/lib/constants'
import Link from 'next/link'

type Tab = 'text' | 'file' | 'url'

interface SummaryResult {
  title: string
  summary: string
  keyIdeas: string[]
  concepts: string[]
  examNotes: string
}

const tabLabels: Record<Tab, string> = {
  text: 'Lipește text',
  file: 'Încarcă fișier',
  url: 'URL',
}

const tabIcons: Record<Tab, React.ElementType> = {
  text: FileText,
  file: Upload,
  url: LinkIcon,
}

function AiThinking() {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4">
      <div className="relative w-20 h-20">
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 animate-pulse opacity-20" />
        <div className="absolute inset-2 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 animate-ping opacity-30" />
        <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
          <Sparkles size={28} className="text-white animate-spin" style={{ animationDuration: '3s' }} />
        </div>
      </div>
      <div className="text-center">
        <p className="text-base font-semibold text-slate-800 dark:text-white">
          AI-ul analizează textul...
        </p>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Generăm rezumatul tău inteligent
        </p>
      </div>
      <div className="flex gap-1.5 mt-2">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-2 h-2 rounded-full bg-blue-500 animate-bounce"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
    </div>
  )
}

export default function RezumatNouPage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [activeTab, setActiveTab] = useState<Tab>('text')
  const [text, setText] = useState('')
  const [url, setUrl] = useState('')
  const [fileName, setFileName] = useState('')
  const [selectedSubject, setSelectedSubject] = useState('')
  const [selectedDifficulty, setSelectedDifficulty] = useState('intermediar')
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [result, setResult] = useState<SummaryResult | null>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setFileName(file.name)
      const reader = new FileReader()
      reader.onload = (ev) => {
        setText(ev.target?.result as string)
      }
      reader.readAsText(file)
    }
  }

  const getInputContent = (): string => {
    if (activeTab === 'text' || activeTab === 'file') return text
    if (activeTab === 'url') return url
    return ''
  }

  const isValid = () => {
    const content = getInputContent()
    if (activeTab === 'text' || activeTab === 'file') return content.trim().length >= 100
    if (activeTab === 'url') return content.trim().startsWith('http')
    return false
  }

  const handleGenerate = async () => {
    if (!isValid()) {
      toast.error(
        activeTab === 'url'
          ? 'Introduceți un URL valid.'
          : 'Textul trebuie să aibă cel puțin 100 de caractere.'
      )
      return
    }

    setLoading(true)
    setResult(null)

    try {
      const res = await fetch('/api/ai/summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: getInputContent(),
          subject: selectedSubject,
          difficulty: selectedDifficulty,
          inputType: activeTab,
        }),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error ?? 'Eroare la generare')
      }

      const data = await res.json()
      setResult(data.data ?? data)
      toast.success('Rezumatul a fost generat cu succes!')
    } catch (err: any) {
      toast.error(err.message ?? 'Nu s-a putut genera rezumatul. Încearcă din nou.')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (!result) return
    setSaving(true)
    try {
      const res = await fetch('/api/ai/summary/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...result,
          subject: selectedSubject,
          originalText: getInputContent(),
        }),
      })
      if (!res.ok) throw new Error('Eroare la salvare')
      const data = await res.json()
      toast.success('Rezumatul a fost salvat!')
      router.push('/dashboard/rezumate')
    } catch {
      toast.error('Nu s-a putut salva rezumatul.')
    } finally {
      setSaving(false)
    }
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard/rezumate"
          className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Rezumat Nou</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Generează un rezumat inteligent cu AI
          </p>
        </div>
      </div>

      {/* Input card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        {/* Tabs */}
        <div className="flex border-b border-slate-200 dark:border-slate-800">
          {(Object.keys(tabLabels) as Tab[]).map((tab) => {
            const Icon = tabIcons[tab]
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex items-center gap-2 px-5 py-3.5 text-sm font-medium transition-colors border-b-2 ${
                  activeTab === tab
                    ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`}
              >
                <Icon size={15} />
                {tabLabels[tab]}
              </button>
            )
          })}
        </div>

        <div className="p-5 space-y-4">
          {/* Text input */}
          {activeTab === 'text' && (
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Textul de rezumat <span className="text-slate-400">(min. 100 caractere)</span>
              </label>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Lipește textul din manual, notițe sau orice sursă educațională..."
                rows={10}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-800 dark:text-slate-200 placeholder-slate-400 p-4 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 dark:focus:border-blue-400 transition-all resize-none"
              />
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 text-right">
                {text.length} caractere
                {text.length < 100 && text.length > 0 && (
                  <span className="text-orange-500 ml-1">
                    (mai ai nevoie de {100 - text.length})
                  </span>
                )}
              </p>
            </div>
          )}

          {/* File upload */}
          {activeTab === 'file' && (
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Încarcă un fișier
              </label>
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-10 text-center cursor-pointer hover:border-blue-400 dark:hover:border-blue-500 hover:bg-blue-50/50 dark:hover:bg-blue-900/10 transition-all"
              >
                <Upload size={32} className="mx-auto mb-3 text-slate-400" />
                {fileName ? (
                  <div className="flex items-center justify-center gap-2">
                    <CheckCircle2 size={16} className="text-green-500" />
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      {fileName}
                    </p>
                  </div>
                ) : (
                  <>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      Click pentru a selecta fișierul
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      PDF, DOCX, TXT — maxim 10 MB
                    </p>
                  </>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.txt"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          )}

          {/* URL input */}
          {activeTab === 'url' && (
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                URL articol / pagină web
              </label>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://ro.wikipedia.org/wiki/..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-800 dark:text-slate-200 placeholder-slate-400 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 dark:focus:border-blue-400 transition-all"
              />
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                AI-ul va extrage și rezuma conținutul paginii web.
              </p>
            </div>
          )}

          {/* Options row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Nivel de detaliu
              </label>
              <div className="relative">
                <select
                  value={selectedDifficulty}
                  onChange={(e) => setSelectedDifficulty(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-800 dark:text-slate-200 px-4 py-3 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 dark:focus:border-blue-400 transition-all pr-10"
                >
                  {DIFFICULTY_LEVELS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.label} — {d.description}
                    </option>
                  ))}
                </select>
                <ChevronDown size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Generate button */}
          <button
            onClick={handleGenerate}
            disabled={loading || !isValid()}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 disabled:opacity-50 disabled:cursor-not-allowed text-white py-3.5 rounded-xl font-semibold text-sm transition-all shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30 hover:-translate-y-0.5"
          >
            <Sparkles size={18} />
            {loading ? 'Se generează...' : 'Generează Rezumat'}
          </button>
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
          <AiThinking />
        </div>
      )}

      {/* Result */}
      {result && !loading && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
          {/* Result header */}
          <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center">
                <Sparkles size={16} className="text-white" />
              </div>
              <h2 className="font-bold text-slate-900 dark:text-white">{result.title}</h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrint}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <Printer size={14} />
                Printează
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors shadow-sm"
              >
                <Save size={14} />
                {saving ? 'Salvare...' : 'Salvează'}
              </button>
            </div>
          </div>

          <div className="p-5 space-y-6">
            {/* Summary text */}
            <section>
              <div className="flex items-center gap-2 mb-3">
                <FileText size={16} className="text-blue-500" />
                <h3 className="font-bold text-slate-900 dark:text-white text-sm">Rezumat</h3>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                {result.summary}
              </div>
            </section>

            {/* Key ideas */}
            {result.keyIdeas?.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-3">
                  <Lightbulb size={16} className="text-yellow-500" />
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                    Idei Cheie ({result.keyIdeas.length})
                  </h3>
                </div>
                <ul className="space-y-2">
                  {result.keyIdeas.map((idea, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="flex-shrink-0 w-5 h-5 rounded-full bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 text-[10px] font-bold flex items-center justify-center mt-0.5">
                        {i + 1}
                      </span>
                      <span className="text-sm text-slate-700 dark:text-slate-300">{idea}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Key concepts */}
            {result.concepts?.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-3">
                  <BookOpen size={16} className="text-blue-500" />
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                    Concepte Cheie
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {result.concepts.map((concept, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 text-xs font-medium rounded-full border border-blue-100 dark:border-blue-800"
                    >
                      {concept}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {/* Exam notes */}
            {result.examNotes && (
              <section>
                <div className="flex items-center gap-2 mb-3">
                  <ClipboardList size={16} className="text-green-500" />
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                    Note pentru Examen
                  </h3>
                </div>
                <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800 rounded-xl p-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {result.examNotes}
                </div>
              </section>
            )}
          </div>

          {/* Action footer */}
          <div className="px-5 pb-5 flex justify-end gap-3">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <Printer size={14} /> Export PDF
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors shadow-sm disabled:opacity-50"
            >
              <Save size={14} />
              {saving ? 'Se salvează...' : 'Salvează Rezumatul'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
