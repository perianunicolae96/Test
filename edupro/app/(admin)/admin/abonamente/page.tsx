import { createClient } from "@/lib/supabase/server";
import { CreditCard } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Abonamente — EduPro Admin" };

export default async function AbonamentePage() {
  const supabase = await createClient();

  const [premiumRes, proRes, recentSubsRes] = await Promise.all([
    supabase.from("subscriptions").select("*", { count: "exact" }).eq("plan", "premium").eq("status", "active"),
    supabase.from("subscriptions").select("*", { count: "exact" }).eq("plan", "pro").eq("status", "active"),
    supabase.from("subscriptions")
      .select("id,plan,status,created_at,current_period_end,user_id,stripe_subscription_id")
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  const premiumCount = premiumRes.count ?? 0;
  const proCount = proRes.count ?? 0;
  const totalRevenue = premiumCount * 49.99 + proCount * 149.99;

  const STATUS_STYLES: Record<string, string> = {
    active: "bg-green-500/15 text-green-400",
    canceled: "bg-red-500/15 text-red-400",
    past_due: "bg-yellow-500/15 text-yellow-400",
    trialing: "bg-blue-500/15 text-blue-400",
    inactive: "bg-slate-700/50 text-slate-400",
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Abonamente</h1>
        <p className="text-sm text-slate-400 mt-1">Gestionează subscripțiile active</p>
      </div>

      {/* Revenue summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: "Abonamente Premium", value: premiumCount, sub: "€9.99/lună", color: "text-blue-400", bg: "bg-blue-500/10" },
          { label: "Abonamente Pro", value: proCount, sub: "€14.99/lună", color: "text-violet-400", bg: "bg-violet-500/10" },
          { label: "Venit Lunar Estimat", value: `€${totalRevenue.toFixed(2)}`, sub: "MRR", color: "text-emerald-400", bg: "bg-emerald-500/10" },
        ].map((s) => (
          <div key={s.label} className="bg-[#111827] border border-slate-800/60 rounded-2xl p-6">
            <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center mb-3`}>
              <CreditCard className={`w-5 h-5 ${s.color}`} />
            </div>
            <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-sm text-slate-400 mt-1">{s.label}</p>
            <p className="text-xs text-slate-600 mt-0.5">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Subscriptions table */}
      <div className="bg-[#111827] border border-slate-800/60 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800/60">
          <h2 className="font-semibold text-white">Abonamente Recente</h2>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-800/60">
              <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase">ID Abonament</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase">Plan</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase">Status</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase">Expiră</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase">Creat</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/40">
            {(recentSubsRes.data ?? []).map((sub) => (
              <tr key={sub.id} className="hover:bg-slate-800/20 transition-colors">
                <td className="px-5 py-3 text-xs font-mono text-slate-500 max-w-xs truncate">
                  {sub.stripe_subscription_id ?? sub.id}
                </td>
                <td className="px-5 py-3">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                    sub.plan === "pro" ? "bg-violet-500/15 text-violet-300" : "bg-blue-500/15 text-blue-300"
                  }`}>
                    {sub.plan?.toUpperCase()}
                  </span>
                </td>
                <td className="px-5 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_STYLES[sub.status] ?? STATUS_STYLES.inactive}`}>
                    {sub.status}
                  </span>
                </td>
                <td className="px-5 py-3 text-xs text-slate-500">
                  {sub.current_period_end ? new Date(sub.current_period_end).toLocaleDateString("ro-RO") : "—"}
                </td>
                <td className="px-5 py-3 text-xs text-slate-500">
                  {new Date(sub.created_at).toLocaleDateString("ro-RO")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {(recentSubsRes.data ?? []).length === 0 && (
          <div className="py-12 text-center">
            <CreditCard className="w-10 h-10 text-slate-700 mx-auto mb-3" />
            <p className="text-slate-500">Niciun abonament activ.</p>
          </div>
        )}
      </div>
    </div>
  );
}
