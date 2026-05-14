"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { CheckCircle, XCircle, ArrowRight, Trophy, RotateCcw, Clock } from "lucide-react";
import { toast } from "sonner";

interface Question {
  id: string;
  question: string;
  question_type: string;
  options: string[] | null;
  correct_answer: string;
  explanation: string | null;
  points: number;
}

interface Quiz {
  id: string;
  title: string;
  question_count: number;
  time_limit_minutes: number | null;
  is_timed: boolean;
}

type AnswerState = "unanswered" | "correct" | "incorrect";

export default function QuizPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const supabase = createClient();

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [answerState, setAnswerState] = useState<AnswerState>("unanswered");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);

  useEffect(() => {
    const load = async () => {
      const { data: q } = await supabase
        .from("quizzes")
        .select("*")
        .eq("id", params.id)
        .single();
      const { data: qs } = await supabase
        .from("quiz_questions")
        .select("*")
        .eq("quiz_id", params.id)
        .order("position");
      if (q) setQuiz(q);
      if (qs) setQuestions(qs);
      if (q?.is_timed && q.time_limit_minutes) {
        setTimeLeft(q.time_limit_minutes * 60);
      }
      setLoading(false);
    };
    load();
  }, [params.id, supabase]);

  useEffect(() => {
    if (!timeLeft || finished) return;
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t === null || t <= 1) { setFinished(true); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, finished]);

  const submitAnswer = useCallback(() => {
    if (!selected || answerState !== "unanswered") return;
    const q = questions[current];
    const isCorrect = selected.trim().toLowerCase() === q.correct_answer.trim().toLowerCase();
    setAnswerState(isCorrect ? "correct" : "incorrect");
    if (isCorrect) setScore((s) => s + q.points);
    setAnswers((a) => ({ ...a, [q.id]: selected }));
  }, [selected, answerState, questions, current]);

  const next = () => {
    if (current >= questions.length - 1) {
      setFinished(true);
      saveAttempt();
    } else {
      setCurrent((c) => c + 1);
      setSelected(null);
      setAnswerState("unanswered");
    }
  };

  const saveAttempt = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const pct = questions.length > 0 ? (score / questions.reduce((a, q) => a + q.points, 0)) * 100 : 0;
    await supabase.from("quiz_attempts").insert({
      quiz_id: params.id,
      user_id: user.id,
      answers,
      score,
      score_percentage: pct,
      is_completed: true,
      completed_at: new Date().toISOString(),
    });
    toast.success("Rezultatele au fost salvate!");
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-64">
      <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!quiz || questions.length === 0) return (
    <div className="text-center py-20">
      <p className="text-gray-500 dark:text-gray-400">Quiz-ul nu a fost găsit sau nu are întrebări.</p>
    </div>
  );

  const q = questions[current];
  const totalPoints = questions.reduce((a, q) => a + q.points, 0);
  const pct = totalPoints > 0 ? Math.round((score / totalPoints) * 100) : 0;

  if (finished) return (
    <div className="max-w-2xl mx-auto text-center py-10">
      <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 ${
        pct >= 80 ? "bg-green-100 dark:bg-green-900/30" : pct >= 50 ? "bg-yellow-100 dark:bg-yellow-900/30" : "bg-red-100 dark:bg-red-900/30"
      }`}>
        <Trophy className={`w-12 h-12 ${pct >= 80 ? "text-green-600" : pct >= 50 ? "text-yellow-600" : "text-red-600"}`} />
      </div>
      <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
        {pct >= 80 ? "Excelent! 🎉" : pct >= 50 ? "Bine! 👍" : "Mai exersează! 💪"}
      </h2>
      <p className="text-gray-500 dark:text-gray-400 mb-6">Ai terminat quiz-ul</p>
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8 mb-6">
        <div className="text-6xl font-black text-purple-600 dark:text-purple-400 mb-2">{pct}%</div>
        <p className="text-gray-600 dark:text-gray-300">
          {score} din {totalPoints} puncte · {Object.values(answers).length} răspunsuri
        </p>
      </div>
      <div className="flex gap-3 justify-center">
        <button
          onClick={() => { setCurrent(0); setSelected(null); setAnswerState("unanswered"); setAnswers({}); setScore(0); setFinished(false); }}
          className="flex items-center gap-2 px-5 py-3 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 rounded-xl font-medium transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          Reia quiz-ul
        </button>
        <button
          onClick={() => router.push("/dashboard/quiz")}
          className="flex items-center gap-2 px-5 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium transition-colors"
        >
          Înapoi la quiz-uri
        </button>
      </div>
    </div>
  );

  const opts = q.options ?? (q.question_type === "true_false" ? ["Adevărat", "Fals"] : []);

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-lg font-bold text-gray-900 dark:text-white line-clamp-1">{quiz.title}</h1>
          <p className="text-sm text-gray-500">Întrebarea {current + 1} din {questions.length}</p>
        </div>
        {timeLeft !== null && (
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium ${
            timeLeft < 60 ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" : "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
          }`}>
            <Clock className="w-4 h-4" />
            {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, "0")}
          </div>
        )}
      </div>

      {/* Progress bar */}
      <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full mb-8">
        <div
          className="h-2 bg-purple-600 rounded-full transition-all"
          style={{ width: `${((current + 1) / questions.length) * 100}%` }}
        />
      </div>

      {/* Question card */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-5">
        <p className="text-lg font-semibold text-gray-900 dark:text-white leading-relaxed">{q.question}</p>
      </div>

      {/* Options */}
      <div className="space-y-3 mb-6">
        {q.question_type === "fill_blank" ? (
          <input
            type="text"
            value={selected ?? ""}
            onChange={(e) => setSelected(e.target.value)}
            disabled={answerState !== "unanswered"}
            placeholder="Scrie răspunsul tău..."
            className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        ) : opts.map((opt) => {
          let borderColor = "border-gray-200 dark:border-gray-600 hover:border-purple-400";
          if (selected === opt && answerState === "unanswered") borderColor = "border-purple-500 bg-purple-50 dark:bg-purple-900/20";
          else if (answerState !== "unanswered" && opt === q.correct_answer) borderColor = "border-green-500 bg-green-50 dark:bg-green-900/20";
          else if (answerState !== "unanswered" && selected === opt && opt !== q.correct_answer) borderColor = "border-red-500 bg-red-50 dark:bg-red-900/20";
          return (
            <button
              key={opt}
              onClick={() => answerState === "unanswered" && setSelected(opt)}
              disabled={answerState !== "unanswered"}
              className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-colors ${borderColor}`}
            >
              {answerState !== "unanswered" && opt === q.correct_answer && <CheckCircle className="w-5 h-5 text-green-600 shrink-0" />}
              {answerState !== "unanswered" && selected === opt && opt !== q.correct_answer && <XCircle className="w-5 h-5 text-red-600 shrink-0" />}
              {(answerState === "unanswered" || (opt !== q.correct_answer && selected !== opt)) && (
                <div className={`w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center ${selected === opt ? "border-purple-500" : "border-gray-300"}`}>
                  {selected === opt && <div className="w-2.5 h-2.5 rounded-full bg-purple-500" />}
                </div>
              )}
              <span className="text-sm font-medium text-gray-900 dark:text-white">{opt}</span>
            </button>
          );
        })}
      </div>

      {/* Explanation */}
      {answerState !== "unanswered" && q.explanation && (
        <div className={`p-4 rounded-xl mb-5 ${answerState === "correct" ? "bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800" : "bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800"}`}>
          <p className={`text-sm font-medium mb-1 ${answerState === "correct" ? "text-green-800 dark:text-green-400" : "text-red-800 dark:text-red-400"}`}>
            {answerState === "correct" ? "✓ Corect!" : `✗ Incorect. Răspuns corect: ${q.correct_answer}`}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-300">{q.explanation}</p>
        </div>
      )}

      {/* Actions */}
      <div className="flex justify-between">
        <div className="text-sm text-gray-500 dark:text-gray-400 self-center">
          Scor curent: <strong className="text-purple-600">{score} pts</strong>
        </div>
        {answerState === "unanswered" ? (
          <button
            onClick={submitAnswer}
            disabled={!selected}
            className="flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium text-sm transition-colors disabled:opacity-50"
          >
            Verifică răspunsul
          </button>
        ) : (
          <button
            onClick={next}
            className="flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium text-sm transition-colors"
          >
            {current >= questions.length - 1 ? "Finalizează" : "Următoarea"}
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
