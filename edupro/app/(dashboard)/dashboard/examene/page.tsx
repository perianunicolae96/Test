import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Plus, GraduationCap, Clock, Star, ChevronRight } from "lucide-react";

export default async function ExamenePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: exams } = await supabase
    .from("mock_exams")
    .select("*")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false });

  const levelLabels: Record<string, string> = {
    bac: "BAC",
    university: "Universitate",
    middle_school: "Gimnaziu",
    general: "General",
  };

  const BAC_SUBJECTS = [
    "Matematică", "Fizică", "Chimie", "Biologie",
    "Limba Română", "Istorie", "Geografie", "Informatică",
  ];

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Examene Model</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Simulează examene BAC și admitere la facultate</p>
        </div>
        <Link
          href="/dashboard/examene/nou"
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          Examen Nou
        </Link>
      </div>

      {/* Quick start BAC */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-6 mb-8 text-white">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wide opacity-80">Recomandat</span>
            <h2 className="text-xl font-bold mt-1 mb-2">Pregătire BAC 2026</h2>
            <p className="text-sm opacity-80 max-w-md">
              Generează examene model în stilul BAC pentru orice materie. Cronometrat, cu feedback detaliat.
            </p>
          </div>
          <GraduationCap className="w-12 h-12 opacity-40" />
        </div>
        <div className="flex flex-wrap gap-2 mt-4">
          {BAC_SUBJECTS.map((s) => (
            <Link
              key={s}
              href={`/dashboard/examene/nou?subject=${encodeURIComponent(s)}&level=bac`}
              className="px-3 py-1.5 bg-white/20 hover:bg-white/30 text-white rounded-lg text-xs font-medium transition-colors"
            >
              {s}
            </Link>
          ))}
        </div>
      </div>

      {!exams || exams.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-20 h-20 rounded-2xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-4">
            <GraduationCap className="w-10 h-10 text-blue-600 dark:text-blue-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Niciun examen creat</h3>
          <p className="text-gray-500 dark:text-gray-400 max-w-sm mb-6">
            Generează primul tău examen model BAC cu AI.
          </p>
          <Link
            href="/dashboard/examene/nou"
            className="flex items-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            Creează examen model
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {exams.map((exam) => (
            <div key={exam.id} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 hover:shadow-lg transition-all">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                  <GraduationCap className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <span className="text-xs font-medium px-2 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 rounded-full">
                  {levelLabels[exam.exam_level] ?? exam.exam_level}
                </span>
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-1 line-clamp-2">{exam.title}</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">{exam.subject}</p>
              <div className="flex items-center gap-3 text-xs text-gray-500 mb-4">
                <span className="flex items-center gap-1"><GraduationCap className="w-3.5 h-3.5" />{exam.question_count} întrebări</span>
                <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{exam.time_limit_minutes} min</span>
                {exam.avg_score && <span className="flex items-center gap-1"><Star className="w-3.5 h-3.5 text-yellow-500" />{Math.round(exam.avg_score)}%</span>}
              </div>
              <Link
                href={`/dashboard/examene/${exam.id}`}
                className="w-full flex items-center justify-center gap-1 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
              >
                Începe Examenul <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
