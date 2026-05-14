"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { GraduationCap, Loader2, Play, ChevronDown } from "lucide-react";

const BAC_SUBJECTS = [
  "Matematică M1", "Matematică M2", "Fizică", "Chimie", "Biologie",
  "Limba Română", "Istorie", "Geografie", "Informatică C++", "Informatică Pascal",
  "Economie", "Filosofie", "Psihologie", "Sociologie", "Logică",
];

const UNI_SUBJECTS = [
  "Anatomie", "Fiziologie", "Biochimie", "Microbiologie",
  "Matematică Avansată", "Fizică Generală", "Chimie Organică",
  "Drept Civil", "Drept Penal", "Economie Politică",
];

type Level = "bac" | "university" | "general";

interface GeneratedExam {
  examId: string;
  title: string;
  instructions: string;
  questions: Array<{
    question: string;
    options: string[];
    correctAnswer: string;
    points: number;
  }>;
}

export default function NouExamenPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [level, setLevel] = useState<Level>((searchParams.get("level") as Level) || "bac");
  const [subject, setSubject] = useState(searchParams.get("subject") || "");
  const [year, setYear] = useState("2026");
  const [loading, setLoading] = useState(false);
  const [exam, setExam] = useState<GeneratedExam | null>(null);

  const subjects = level === "bac" ? BAC_SUBJECTS : level === "university" ? UNI_SUBJECTS : BAC_SUBJECTS;

  const generate = async () => {
    if (!subject) { toast.error("Selectează o materie."); return; }
    setLoading(true);
    setExam(null);
    try {
      const res = await fetch("/api/ai/exam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, level, year: Number(year) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Eroare la generare");
      setExam(data);
      toast.success("Examen generat cu succes!");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Eroare la generarea examenului.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Generează Examen Model</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Simulare completă în stilul BAC sau admitere</p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          {/* Level */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Nivel</label>
            <div className="flex flex-col gap-2">
              {[
                { value: "bac" as Level, label: "BAC", emoji: "🎓" },
                { value: "university" as Level, label: "Universitate", emoji: "🏛️" },
                { value: "general" as Level, label: "General", emoji: "📚" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => { setLevel(opt.value); setSubject(""); }}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl border-2 text-sm font-medium transition-colors ${
                    level === opt.value
                      ? "border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400"
                      : "border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-gray-300"
                  }`}
                >
                  <span>{opt.emoji}</span> {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Subject */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Materie</label>
            <div className="relative">
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full appearance-none px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Selectează...</option>
                {subjects.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <ChevronDown className="absolute right-3 top-2.5 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {/* Year */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Sesiune</label>
            <div className="relative">
              <select
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full appearance-none px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="2026">2026</option>
                <option value="2025">2025</option>
                <option value="2024">2024</option>
              </select>
              <ChevronDown className="absolute right-3 top-2.5 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Info box */}
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 mb-6 text-sm text-blue-800 dark:text-blue-300">
          <p className="font-medium mb-1">Cum funcționează:</p>
          <ul className="space-y-1 text-xs opacity-80">
            <li>• AI generează întrebări în stilul real al examenului</li>
            <li>• Subiectul include toate tipurile de cerințe</li>
            <li>• Vei putea rezolva cronometrat și primi feedback</li>
          </ul>
        </div>

        <button
          onClick={generate}
          disabled={loading || !subject}
          className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl font-medium transition-all disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <GraduationCap className="w-5 h-5" />}
          {loading ? "Se generează examenul..." : "Generează Examen Model"}
        </button>
      </div>

      {/* Generated exam preview */}
      {exam && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">{exam.title}</h2>
              {exam.instructions && (
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{exam.instructions}</p>
              )}
            </div>
            <span className="px-3 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 rounded-full text-xs font-medium">
              {exam.questions.length} întrebări
            </span>
          </div>

          {/* Preview first 3 questions */}
          <div className="space-y-4 mb-6">
            {exam.questions.slice(0, 3).map((q, i) => (
              <div key={i} className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                <p className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                  {i + 1}. {q.question} <span className="text-xs text-gray-400">({q.points} pct)</span>
                </p>
                {q.options.length > 0 && (
                  <div className="grid grid-cols-2 gap-2">
                    {q.options.map((opt, j) => (
                      <div key={j} className={`text-xs px-2 py-1 rounded ${
                        opt === q.correctAnswer ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400" : "text-gray-500 dark:text-gray-400"
                      }`}>
                        {String.fromCharCode(65 + j)}. {opt}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {exam.questions.length > 3 && (
              <p className="text-xs text-gray-400 text-center">+{exam.questions.length - 3} întrebări în examen</p>
            )}
          </div>

          <button
            onClick={() => router.push(`/dashboard/examene/${exam.examId}`)}
            className="w-full flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors"
          >
            <Play className="w-5 h-5" />
            Începe Examenul Cronometrat
          </button>
        </div>
      )}
    </div>
  );
}
