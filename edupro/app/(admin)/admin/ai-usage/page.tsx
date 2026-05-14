import { createClient } from "@/lib/supabase/server";
import { Cpu, Zap, AlertTriangle } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Utilizare AI — EduPro Admin" };

export default async function AIUsagePage() {
  const supabase = await createClient();

  const now = new Date();
  const todayStart = new Date(now); todayStart.setHours(0, 0, 0, 0);
  const weekStart = new Date(now); weekStart.setDate(now.getDate() - 7);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const [todayRes, weekRes, monthRes, totalRes, byTypeRes, topUsersRes, recentRes] = await Promise.all([
    supabase.from("ai_generations").select("id", { count: "exact" }).gte("created_at", todayStart.toISOString()),
    supabase.from("ai_generations").select("id", { count: "exact" }).gte("created_at", weekStart.toISOString()),
    supabase.from("ai_generations").select("id", { count: "exact" }).gte("created_at", monthStart.toISOString()),
    supabase.from("ai_generations").select("id", { count: "exact" }),
    supabase.from("ai_generations").select("generation_type, tokens_used"),
    supabase.from("user_profiles").select("id,full_name,email,ai_generations_used").order("ai_generations_used", { ascending: false }).limit(10),
    supabase.from("ai_generations").select("generation_type, tokens_used, created_at, model_used").order("created_at", { ascending: false }).limit(20),
  ]);

  const typeCounts: Record<string, { count: number; tokens: number }> = {};
  for (const g of byTypeRes.data ?? []) {
    if (!typeCounts[g.generation_type]) typeCounts[g.generation_type] = { count: 0, tokens: 0 };
    typeCounts[g.generation_type].count++;
    typeCounts[g.generation_type].tokens += g.tokens_used ?? 0;
  }

  const totalTokens = Object.values(typeCounts).reduce((a, b) => a + b.tokens, 0);
  const estimatedCostUSD = (totalTokens / 1_000_000) * 0.15; // gpt-4o-mini pricing estimate

  const TYPE_LABELS: Record<string, string> = {
    summary: "Rezumate", flashcards: "Flashcards", quiz: "Quiz-uri",
    mock_exam: "Examene", explanation: "Explicații", study_guide: "Ghiduri",
  };

  const total = totalRes.count ?? 0;

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Utilizare AI</h1>
        <p className="text-sm text-slate-400 mt-1">Monitorizare generări și costuri</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Generări azi", value: todayRes.count ?? 0, color: "text-orange-400", bg: "bg-orange-500/10" },
          { label: "Generări săptămâna", value: weekRes.count ?? 0, color: "text-blue-400", bg: "bg-blue-500/10" },
          { label: "Generări luna", value: monthRes.count ?? 0, color: "text-violet-400", bg: "bg-violet-500/10" },
          { label: "Total generări", value: total, color: "text-teal-400", bg: "bg-teal-500/10" },
        ].map((s) => (
          <div key={s.label} className="bg-[#111827] border border-slate-800/60 rounded-2xl p-5">
            <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center mb-3`}>
              <Cpu className={`w-5 h-5 ${s.color}`} />
            </div>
            <p className={`text-2xl font-bold ${s.color}`}>{s.value.toLocaleString("ro-RO")}</p>
            <p className="text-xs text-slate-400 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Cost estimate */}
      <div className="bg-[#111827] border border-slate-800/60 rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Zap className="w-5 h-5 text-yellow-400" />
          <h2 className="font-semibold text-white">Estimare Costuri OpenAI</h2>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-slate-800/40 rounded-xl p-4">
            <p className="text-xs text-slate-500 mb-1">Tokeni totali</p>
            <p className="text-xl font-bold text-white">{totalTokens.toLocaleString("ro-RO")}</p>
          </div>
          <div className="bg-slate-800/40 rounded-xl p-4">
            <p className="text-xs text-slate-500 mb-1">Cost estimat total</p>
            <p className="text-xl font-bold text-emerald-400">${estimatedCostUSD.toFixed(4)}</p>
          </div>
          <div className="bg-slate-800/40 rounded-xl p-4">
            <p className="text-xs text-slate-500 mb-1">Cost/generare</p>
            <p className="text-xl font-bold text-white">${total > 0 ? (estimatedCostUSD / total).toFixed(6) : "0"}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 mt-3 text-xs text-slate-500">
          <AlertTriangle className="w-3.5 h-3.5" />
          Estimare bazată pe prețul gpt-4o-mini ($0.15/1M tokeni input). Verificați dashboard-ul OpenAI pentru cifre exacte.
        </div>
      </div>

      {/* By type */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#111827] border border-slate-800/60 rounded-2xl p-6">
          <h2 className="font-semibold text-white mb-4">Generări pe tip</h2>
          <div className="space-y-3">
            {Object.entries(typeCounts).sort(([, a], [, b]) => b.count - a.count).map(([type, data]) => {
              const pct = total > 0 ? Math.round((data.count / total) * 100) : 0;
              return (
                <div key={type}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">{TYPE_LABELS[type] ?? type}</span>
                    <span className="text-slate-300">{data.count.toLocaleString("ro-RO")} ({pct}%)</span>
                  </div>
                  <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-orange-500 to-amber-400 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-[#111827] border border-slate-800/60 rounded-2xl p-6">
          <h2 className="font-semibold text-white mb-4">Top 10 Utilizatori AI</h2>
          <div className="space-y-2">
            {(topUsersRes.data ?? []).map((u, i) => (
              <div key={u.id} className="flex items-center gap-3">
                <span className="text-xs text-slate-600 w-5 font-bold">{i + 1}.</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-300 truncate">{u.full_name ?? u.email}</p>
                </div>
                <span className="text-xs font-semibold text-orange-400">{u.ai_generations_used}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent generations */}
      <div className="bg-[#111827] border border-slate-800/60 rounded-2xl p-6">
        <h2 className="font-semibold text-white mb-4">Generări Recente</h2>
        <div className="space-y-2">
          {(recentRes.data ?? []).map((g, i) => (
            <div key={i} className="flex items-center gap-4 text-xs py-2 border-b border-slate-800/60 last:border-0">
              <span className="text-slate-400 w-28">{TYPE_LABELS[g.generation_type] ?? g.generation_type}</span>
              <span className="text-slate-500 font-mono">{g.model_used ?? "gpt-4o-mini"}</span>
              <span className="text-slate-600 flex-1">{g.tokens_used ? `${g.tokens_used} tokeni` : "—"}</span>
              <span className="text-slate-600 shrink-0">{new Date(g.created_at).toLocaleString("ro-RO")}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
