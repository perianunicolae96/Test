import { createClient } from "@/lib/supabase/server";
import { TrendingUp, Users, Cpu, FileText } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Analytics — EduPro Admin" };

export default async function AnalyticsPage() {
  const supabase = await createClient();

  const now = new Date();
  const days: { date: string; label: string }[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    days.push({
      date: d.toISOString().split("T")[0],
      label: d.toLocaleDateString("ro-RO", { day: "2-digit", month: "short" }),
    });
  }

  const [registrationsRes, generationsRes] = await Promise.all([
    supabase.from("user_profiles").select("created_at").gte("created_at", days[0].date),
    supabase.from("ai_generations").select("created_at, generation_type").gte("created_at", days[0].date),
  ]);

  const regByDay: Record<string, number> = {};
  const genByDay: Record<string, number> = {};
  days.forEach((d) => { regByDay[d.date] = 0; genByDay[d.date] = 0; });

  for (const r of registrationsRes.data ?? []) {
    const d = r.created_at.split("T")[0];
    if (d in regByDay) regByDay[d]++;
  }
  for (const g of generationsRes.data ?? []) {
    const d = g.created_at.split("T")[0];
    if (d in genByDay) genByDay[d]++;
  }

  const genByType: Record<string, number> = {};
  for (const g of generationsRes.data ?? []) {
    genByType[g.generation_type] = (genByType[g.generation_type] ?? 0) + 1;
  }

  const totalReg = Object.values(regByDay).reduce((a, b) => a + b, 0);
  const totalGen = Object.values(genByDay).reduce((a, b) => a + b, 0);
  const maxGen = Math.max(...Object.values(genByDay), 1);

  const TYPE_LABELS: Record<string, string> = {
    summary: "Rezumate", flashcards: "Flashcards", quiz: "Quiz-uri",
    mock_exam: "Examene", explanation: "Explicații", study_guide: "Ghiduri",
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Analytics</h1>
        <p className="text-sm text-slate-400 mt-1">Ultimele 30 de zile</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Înregistrări (30z)", value: totalReg, icon: <Users className="w-5 h-5" />, color: "text-blue-400", bg: "bg-blue-500/10" },
          { label: "Generări AI (30z)", value: totalGen, icon: <Cpu className="w-5 h-5" />, color: "text-orange-400", bg: "bg-orange-500/10" },
          { label: "Tipuri AI unice", value: Object.keys(genByType).length, icon: <TrendingUp className="w-5 h-5" />, color: "text-violet-400", bg: "bg-violet-500/10" },
          { label: "Zile cu activitate", value: Object.values(genByDay).filter((v) => v > 0).length, icon: <FileText className="w-5 h-5" />, color: "text-teal-400", bg: "bg-teal-500/10" },
        ].map((s) => (
          <div key={s.label} className="bg-[#111827] border border-slate-800/60 rounded-2xl p-5">
            <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center mb-3`}>
              <span className={s.color}>{s.icon}</span>
            </div>
            <p className="text-2xl font-bold text-white">{s.value}</p>
            <p className="text-xs text-slate-400 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Generations chart */}
      <div className="bg-[#111827] border border-slate-800/60 rounded-2xl p-6">
        <h2 className="font-semibold text-white mb-6">Generări AI zilnice</h2>
        <div className="flex items-end gap-1 h-32">
          {days.map((d) => {
            const val = genByDay[d.date] ?? 0;
            const height = maxGen > 0 ? Math.max((val / maxGen) * 100, 2) : 2;
            return (
              <div key={d.date} className="flex-1 flex flex-col items-center gap-1 group">
                <div className="relative w-full">
                  <div
                    className="w-full bg-violet-600/60 hover:bg-violet-500 rounded-t transition-colors"
                    style={{ height: `${(height / 100) * 128}px` }}
                    title={`${d.label}: ${val} generări`}
                  />
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex justify-between mt-2 text-xs text-slate-600">
          <span>{days[0].label}</span>
          <span>{days[14].label}</span>
          <span>{days[29].label}</span>
        </div>
      </div>

      {/* AI usage breakdown */}
      <div className="bg-[#111827] border border-slate-800/60 rounded-2xl p-6">
        <h2 className="font-semibold text-white mb-4">Generări pe tip (30 zile)</h2>
        <div className="space-y-3">
          {Object.entries(genByType).sort(([, a], [, b]) => b - a).map(([type, count]) => {
            const pct = totalGen > 0 ? Math.round((count / totalGen) * 100) : 0;
            return (
              <div key={type}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-300">{TYPE_LABELS[type] ?? type}</span>
                  <span className="text-slate-400 font-semibold">{count.toLocaleString("ro-RO")} ({pct}%)</span>
                </div>
                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-violet-600 to-blue-500 rounded-full" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
          {Object.keys(genByType).length === 0 && <p className="text-slate-500 text-sm">Nicio generare în ultimele 30 de zile.</p>}
        </div>
      </div>

      {/* Daily registrations table */}
      <div className="bg-[#111827] border border-slate-800/60 rounded-2xl p-6">
        <h2 className="font-semibold text-white mb-4">Înregistrări zilnice (ultimele 7 zile)</h2>
        <div className="space-y-2">
          {days.slice(-7).reverse().map((d) => (
            <div key={d.date} className="flex items-center gap-4">
              <span className="text-xs text-slate-500 w-24">{d.label}</span>
              <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 rounded-full"
                  style={{ width: `${Math.max((regByDay[d.date] / Math.max(...Object.values(regByDay), 1)) * 100, 2)}%` }}
                />
              </div>
              <span className="text-sm text-slate-300 font-medium w-8 text-right">{regByDay[d.date]}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
