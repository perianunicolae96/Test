import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, School, Calendar, Cpu, FileText, Brain, BookOpen } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Detalii Utilizator — EduPro Admin" };

export default async function UserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: user } = await supabase
    .from("user_profiles")
    .select("*")
    .eq("id", id)
    .single();

  if (!user) notFound();

  const [summariesRes, quizzesRes, decksRes, examsRes, generationsRes] = await Promise.all([
    supabase.from("summaries").select("id", { count: "exact" }).eq("user_id", id),
    supabase.from("quizzes").select("id", { count: "exact" }).eq("user_id", id),
    supabase.from("flashcard_decks").select("id", { count: "exact" }).eq("user_id", id),
    supabase.from("mock_exams").select("id", { count: "exact" }).eq("user_id", id),
    supabase.from("ai_generations").select("generation_type, created_at").eq("user_id", id).order("created_at", { ascending: false }).limit(10),
  ]);

  const PLAN_STYLES: Record<string, string> = {
    pro: "bg-violet-500/15 text-violet-300",
    premium: "bg-blue-500/15 text-blue-300",
    free: "bg-slate-700/50 text-slate-400",
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/utilizatori" className="flex items-center gap-1 text-sm text-slate-400 hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4" /> Înapoi
        </Link>
        <h1 className="text-xl font-bold text-white">{user.full_name ?? user.email}</h1>
        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${PLAN_STYLES[user.subscription_plan] ?? PLAN_STYLES.free}`}>
          {user.subscription_plan?.toUpperCase()}
        </span>
        {user.is_banned && <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-red-500/15 text-red-400">BLOCAT</span>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile info */}
        <div className="bg-[#111827] border border-slate-800/60 rounded-2xl p-6 space-y-4">
          <h2 className="font-semibold text-white">Informații Profil</h2>
          {[
            { icon: <Mail className="w-4 h-4" />, label: "Email", value: user.email },
            { icon: <School className="w-4 h-4" />, label: "Școală", value: user.school ?? "—" },
            { icon: <School className="w-4 h-4" />, label: "Clasă", value: user.grade_level ?? "—" },
            { icon: <Calendar className="w-4 h-4" />, label: "Înregistrat", value: new Date(user.created_at).toLocaleDateString("ro-RO") },
            { icon: <Calendar className="w-4 h-4" />, label: "Ultima activitate", value: user.last_activity_date ? new Date(user.last_activity_date).toLocaleDateString("ro-RO") : "—" },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-3">
              <span className="text-slate-500">{item.icon}</span>
              <span className="text-xs text-slate-500 w-32">{item.label}</span>
              <span className="text-sm text-slate-300">{item.value}</span>
            </div>
          ))}
        </div>

        {/* Stats */}
        <div className="bg-[#111827] border border-slate-800/60 rounded-2xl p-6">
          <h2 className="font-semibold text-white mb-4">Statistici</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: <Cpu className="w-4 h-4" />, label: "Generări AI", value: user.ai_generations_used, color: "text-orange-400" },
              { icon: <FileText className="w-4 h-4" />, label: "Rezumate", value: summariesRes.count ?? 0, color: "text-blue-400" },
              { icon: <Brain className="w-4 h-4" />, label: "Quiz-uri", value: quizzesRes.count ?? 0, color: "text-purple-400" },
              { icon: <BookOpen className="w-4 h-4" />, label: "Flashcards", value: decksRes.count ?? 0, color: "text-teal-400" },
            ].map((s) => (
              <div key={s.label} className="bg-slate-800/40 rounded-xl p-3">
                <div className={`flex items-center gap-1.5 ${s.color} mb-1`}>{s.icon}<span className="text-xs">{s.label}</span></div>
                <p className="text-xl font-bold text-white">{s.value}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 bg-slate-800/40 rounded-xl p-3">
            <p className="text-xs text-slate-500 mb-1">XP / Nivel / Streak</p>
            <p className="text-lg font-bold text-white">{user.xp_points} XP · Niv {user.level} · 🔥 {user.current_streak}z</p>
          </div>
        </div>
      </div>

      {/* Recent AI generations */}
      <div className="bg-[#111827] border border-slate-800/60 rounded-2xl p-6">
        <h2 className="font-semibold text-white mb-4">Generări AI Recente</h2>
        {(generationsRes.data ?? []).length === 0 ? (
          <p className="text-slate-500 text-sm">Nicio generare.</p>
        ) : (
          <div className="space-y-2">
            {(generationsRes.data ?? []).map((g: { generation_type: string; created_at: string }, i: number) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-slate-800/60 last:border-0">
                <span className="text-sm text-slate-300 capitalize">{g.generation_type?.replace("_", " ")}</span>
                <span className="text-xs text-slate-500">{new Date(g.created_at).toLocaleDateString("ro-RO")}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
