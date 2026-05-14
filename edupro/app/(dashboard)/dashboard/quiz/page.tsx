import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Plus, Brain, Clock, Star, ChevronRight, Trophy } from "lucide-react";

export default async function QuizPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: quizzes } = await supabase
    .from("quizzes")
    .select("*")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false })
    .limit(20);

  const difficultyLabels: Record<string, { label: string; color: string }> = {
    easy: { label: "Ușor", color: "text-green-600 bg-green-50 dark:bg-green-900/20 dark:text-green-400" },
    medium: { label: "Mediu", color: "text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20 dark:text-yellow-400" },
    hard: { label: "Dificil", color: "text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400" },
  };

  const typeLabels: Record<string, string> = {
    multiple_choice: "Răspunsuri multiple",
    true_false: "Adevărat/Fals",
    fill_blank: "Completare",
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Quiz-urile Mele</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Testează-ți cunoștințele cu quiz-uri generate de AI</p>
        </div>
        <Link
          href="/dashboard/quiz/nou"
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          Quiz Nou
        </Link>
      </div>

      {!quizzes || quizzes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-20 h-20 rounded-2xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center mb-4">
            <Brain className="w-10 h-10 text-purple-600 dark:text-purple-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Niciun quiz încă</h3>
          <p className="text-gray-500 dark:text-gray-400 max-w-sm mb-6">
            Generează primul tău quiz AI din orice text, carte sau notițe.
          </p>
          <Link
            href="/dashboard/quiz/nou"
            className="flex items-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            Creează primul quiz
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {quizzes.map((quiz) => {
            const diff = difficultyLabels[quiz.difficulty] ?? difficultyLabels.medium;
            return (
              <div key={quiz.id} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 hover:shadow-lg transition-all group">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                    <Brain className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${diff.color}`}>
                    {diff.label}
                  </span>
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-1 line-clamp-2">{quiz.title}</h3>
                {quiz.subject && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">{quiz.subject}</p>
                )}
                <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400 mb-4">
                  <span className="flex items-center gap-1"><Brain className="w-3.5 h-3.5" />{quiz.question_count} întrebări</span>
                  {quiz.avg_score !== null && (
                    <span className="flex items-center gap-1"><Star className="w-3.5 h-3.5 text-yellow-500" />{Math.round(quiz.avg_score)}%</span>
                  )}
                  {quiz.time_limit_minutes && (
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{quiz.time_limit_minutes} min</span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/dashboard/quiz/${quiz.id}`}
                    className="flex-1 flex items-center justify-center gap-1 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium transition-colors"
                  >
                    Începe Quiz
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                  {typeLabels[quiz.quiz_type] ?? quiz.quiz_type} • {quiz.attempt_count} încercări
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
