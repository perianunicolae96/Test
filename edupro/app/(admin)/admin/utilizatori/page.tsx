import { createClient } from "@/lib/supabase/server";
import { Users, Search, Ban, Crown } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Utilizatori — EduPro Admin" };

const PLAN_STYLES: Record<string, string> = {
  pro: "bg-violet-500/15 text-violet-300 border border-violet-500/30",
  premium: "bg-blue-500/15 text-blue-300 border border-blue-500/30",
  free: "bg-slate-700/50 text-slate-400 border border-slate-700",
};

export default async function UtilizatoriPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; plan?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page ?? 1));
  const pageSize = 25;
  const plan = sp.plan ?? "";
  const query = sp.q ?? "";

  const supabase = await createClient();

  let req = supabase
    .from("user_profiles")
    .select("id,full_name,email,subscription_plan,created_at,last_activity_date,is_admin,is_banned,ai_generations_used", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * pageSize, page * pageSize - 1);

  if (plan) req = req.eq("subscription_plan", plan);
  if (query) req = req.ilike("email", `%${query}%`);

  const { data: users, count } = await req;
  const totalPages = Math.ceil((count ?? 0) / pageSize);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Utilizatori</h1>
          <p className="text-sm text-slate-400 mt-1">{count?.toLocaleString("ro-RO") ?? 0} utilizatori totali</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <form className="flex items-center gap-2 bg-[#111827] border border-slate-800 rounded-xl px-3 py-2">
          <Search className="w-4 h-4 text-slate-500" />
          <input
            name="q"
            defaultValue={query}
            placeholder="Caută după email..."
            className="bg-transparent text-sm text-slate-300 placeholder-slate-500 focus:outline-none w-52"
          />
        </form>
        <div className="flex gap-2">
          {["", "free", "premium", "pro"].map((p) => (
            <a
              key={p}
              href={`/admin/utilizatori?plan=${p}${query ? `&q=${query}` : ""}`}
              className={`px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                plan === p
                  ? "bg-violet-600 text-white"
                  : "bg-[#111827] border border-slate-800 text-slate-400 hover:text-slate-200"
              }`}
            >
              {p === "" ? "Toți" : p.charAt(0).toUpperCase() + p.slice(1)}
            </a>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-[#111827] border border-slate-800/60 rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-800/60">
              <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Utilizator</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Plan</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Generări AI</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Înregistrat</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/40">
            {(users ?? []).map((user) => (
              <tr key={user.id} className="hover:bg-slate-800/20 transition-colors">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                      {(user.full_name ?? user.email ?? "?").charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-200">{user.full_name ?? "—"}</p>
                      <p className="text-xs text-slate-500">{user.email}</p>
                    </div>
                    {user.is_admin && <Crown className="w-3.5 h-3.5 text-yellow-500" />}
                  </div>
                </td>
                <td className="px-5 py-3">
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${PLAN_STYLES[user.subscription_plan] ?? PLAN_STYLES.free}`}>
                    {user.subscription_plan?.toUpperCase()}
                  </span>
                </td>
                <td className="px-5 py-3 text-sm text-slate-300">{user.ai_generations_used}</td>
                <td className="px-5 py-3 text-xs text-slate-500">
                  {new Date(user.created_at).toLocaleDateString("ro-RO")}
                </td>
                <td className="px-5 py-3">
                  {user.is_banned ? (
                    <span className="flex items-center gap-1 text-xs text-red-400"><Ban className="w-3.5 h-3.5" />Blocat</span>
                  ) : (
                    <span className="flex items-center gap-1 text-xs text-green-400">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500" />Activ
                    </span>
                  )}
                </td>
                <td className="px-5 py-3 text-right">
                  <a href={`/admin/utilizatori/${user.id}`} className="text-xs text-violet-400 hover:text-violet-300 transition-colors">
                    Detalii →
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {(users ?? []).length === 0 && (
          <div className="py-12 text-center">
            <Users className="w-10 h-10 text-slate-700 mx-auto mb-3" />
            <p className="text-slate-500">Niciun utilizator găsit.</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">Pagina {page} din {totalPages}</p>
          <div className="flex gap-2">
            {page > 1 && (
              <a href={`/admin/utilizatori?page=${page - 1}${plan ? `&plan=${plan}` : ""}${query ? `&q=${query}` : ""}`}
                className="px-3 py-1.5 bg-[#111827] border border-slate-800 text-slate-300 rounded-lg text-sm hover:bg-slate-800/50 transition-colors">
                ← Anterior
              </a>
            )}
            {page < totalPages && (
              <a href={`/admin/utilizatori?page=${page + 1}${plan ? `&plan=${plan}` : ""}${query ? `&q=${query}` : ""}`}
                className="px-3 py-1.5 bg-violet-600 text-white rounded-lg text-sm hover:bg-violet-700 transition-colors">
                Următor →
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
