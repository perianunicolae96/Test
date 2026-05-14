"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Brain, Loader2, Save, ChevronDown, CheckCircle, XCircle } from "lucide-react";

const SUBJECTS = [
  "Matematică", "Fizică", "Chimie", "Biologie", "Limba Română",
  "Istorie", "Geografie", "Informatică", "Engleză", "Franceză",
  "Filosofie", "Economie", "Psihologie", "Sociologie", "Altă materie",
];

type QuizType = "multiple_choice" | "true_false" | "fill_blank";
type Difficulty = "easy" | "medium" | "hard";

interface Question {
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
}

export default function NouQuizPage() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [subject, setSubject] = useState("");
  const [quizType, setQuizType] = useState<QuizType>("multiple_choice");
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [questionCount, setQuestionCount] = useState(10);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [quizTitle, setQuizTitle] = useState("");
  const [quizId, setQuizId] = useState<string | null>(null);

  const generateQuiz = async () => {
    if (text.trim().length < 50) {
      toast.error("Textul trebuie să aibă cel puțin 50 de caractere.");
      return;
    }
    setLoading(true);
    setQuestions([]);
    setQuizId(null);
    try {
      const res = await fetch("/api/ai/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, count: questionCount, type: quizType, subject }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Eroare la generare");
      setQuestions(data.questions);
      setQuizTitle(data.title || `Quiz ${subject || "General"}`);
      setQuizId(data.quizId);
      toast.success("Quiz generat cu succes!");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Eroare la generarea quiz-ului.");
    } finally {
      setLoading(false);
    }
  };

  const typeOptions: { value: QuizType; label: string; desc: string }[] = [
    { value: "multiple_choice", label: "Răspunsuri multiple", desc: "4 variante, una corectă" },
    { value: "true_false", label: "Adevărat / Fals", desc: "Întrebări binare" },
    { value: "fill_blank", label: "Completare", desc: "Completează spațiul liber" },
  ];

  const difficultyOptions: { value: Difficulty; label: string; color: string }[] = [
    { value: "easy", label: "Ușor", color: "border-green-500 bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400" },
    { value: "medium", label: "Mediu", color: "border-yellow-500 bg-yellow-50 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400" },
    { value: "hard", label: "Dificil", color: "border-red-500 bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400" },
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Generează Quiz Nou</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Lipește textul din lecție și AI va genera întrebările automat
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Config */}
        <div className="lg:col-span-1 space-y-5">
          {/* Quiz Type */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3 text-sm">Tip quiz</h3>
            <div className="space-y-2">
              {typeOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setQuizType(opt.value)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-colors text-left ${
                    quizType === opt.value
                      ? "border-purple-500 bg-purple-50 dark:bg-purple-900/20"
                      : "border-gray-200 dark:border-gray-600 hover:border-gray-300"
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                    quizType === opt.value ? "border-purple-500" : "border-gray-300"
                  }`}>
                    {quizType === opt.value && <div className="w-2 h-2 rounded-full bg-purple-500" />}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{opt.label}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{opt.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Difficulty */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3 text-sm">Dificultate</h3>
            <div className="flex gap-2">
              {difficultyOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setDifficulty(opt.value)}
                  className={`flex-1 py-2 rounded-xl border-2 text-xs font-medium transition-colors ${
                    difficulty === opt.value ? opt.color + " border-current" : "border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Question count */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3 text-sm">
              Număr întrebări: <span className="text-purple-600 dark:text-purple-400">{questionCount}</span>
            </h3>
            <input
              type="range" min={5} max={30} step={5} value={questionCount}
              onChange={(e) => setQuestionCount(Number(e.target.value))}
              className="w-full accent-purple-600"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1"><span>5</span><span>30</span></div>
          </div>

          {/* Subject */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3 text-sm">Materie</h3>
            <div className="relative">
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full appearance-none px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="">Selectează materia</option>
                {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <ChevronDown className="absolute right-3 top-2.5 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Right: Text input + results */}
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3 text-sm">Textul tău</h3>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Lipește aici textul din lecție, capitol sau notițe... AI va genera întrebările automat."
              rows={10}
              className="w-full px-3 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
            />
            <div className="flex items-center justify-between mt-3">
              <span className="text-xs text-gray-400">{text.length} caractere {text.length < 50 && "(minim 50)"}</span>
              <button
                onClick={generateQuiz}
                disabled={loading || text.trim().length < 50}
                className="flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Brain className="w-4 h-4" />}
                {loading ? "Se generează..." : "Generează Quiz"}
              </button>
            </div>
          </div>

          {/* Generated questions preview */}
          {questions.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900 dark:text-white">{quizTitle}</h3>
                <span className="text-sm text-gray-500">{questions.length} întrebări</span>
              </div>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {questions.map((q, i) => (
                  <div key={i} className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                    <p className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                      {i + 1}. {q.question}
                    </p>
                    {q.options && (
                      <div className="space-y-1 mb-2">
                        {q.options.map((opt, j) => (
                          <div key={j} className={`flex items-center gap-2 text-xs px-2 py-1 rounded ${
                            opt === q.correctAnswer
                              ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400"
                              : "text-gray-600 dark:text-gray-400"
                          }`}>
                            {opt === q.correctAnswer
                              ? <CheckCircle className="w-3 h-3 shrink-0" />
                              : <XCircle className="w-3 h-3 shrink-0 text-gray-300" />
                            }
                            {opt}
                          </div>
                        ))}
                      </div>
                    )}
                    {!q.options && (
                      <p className="text-xs text-green-600 dark:text-green-400 mb-1">
                        Răspuns: <strong>{q.correctAnswer}</strong>
                      </p>
                    )}
                    {q.explanation && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 italic">{q.explanation}</p>
                    )}
                  </div>
                ))}
              </div>
              <div className="flex gap-3 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                {quizId && (
                  <button
                    onClick={() => router.push(`/dashboard/quiz/${quizId}`)}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium text-sm transition-colors"
                  >
                    <Brain className="w-4 h-4" />
                    Începe Quiz
                  </button>
                )}
                <button
                  onClick={() => router.push("/dashboard/quiz")}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 rounded-xl font-medium text-sm transition-colors"
                >
                  <Save className="w-4 h-4" />
                  Înapoi
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
