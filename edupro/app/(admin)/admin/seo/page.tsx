import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Globe, Plus, Eye, EyeOff } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "SEO Pages — EduPro Admin" };

export default async function SeoAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; category?: string }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page ?? 1));
  const pageSize = 30;
  const category = sp.category ?? "";
  const supabase = await createClient();

  let req = supabase
    .from("seo_pages")
    .select("id,slug,title,category,subject,view_count,is_published,created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * pageSize, page * pageSize - 1);

  if (category) req = req.eq("category", category);

  const { data: pages, count } = await req;
  const totalPages = Math.ceil((count ?? 0) / pageSize);

  const CATEGORIES = ["rezumate", "formule", "grile", "comentarii", "esee"];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Pagini SEO</h1>
          <p className="text-sm text-slate-400 mt-1">{count ?? 0} pagini totale</p>
        </div>
        <Link href="/admin/seo/nou" className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-sm font-medium transition-colors">
          <Plus className="w-4 h-4" /> Pagină Nouă
        </Link>
      </div>

      <div className="flex gap-2 flex-wrap">
        {["", ...CATEGORIES].map((c) => (
          <a key={c} href={`/admin/seo?category=${c}`}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
              category === c ? "bg-violet-600 text-white" : "bg-[#111827] border border-slate-800 text-slate-400 hover:text-slate-200"
            }`}>
            {c === "" ? "Toate" : c.charAt(0).toUpperCase() + c.slice(1)}
          </a>
        ))}
      </div>

      <div className="bg-[#111827] border border-slate-800/60 rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-800/60">
              <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase">Titlu</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase">Slug</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase">Categorie</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase">Vizualizări</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase">Status</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/40">
            {(pages ?? []).map((p) => (
              <tr key={p.id} className="hover:bg-slate-800/20 transition-colors">
                <td className="px-5 py-3 text-sm text-slate-200 max-w-xs truncate">{p.title}</td>
                <td className="px-5 py-3 text-xs text-slate-500 font-mono">{p.slug}</td>
                <td className="px-5 py-3 text-xs text-slate-400 capitalize">{p.category}</td>
                <td className="px-5 py-3 text-sm text-slate-300">{p.view_count}</td>
                <td className="px-5 py-3">
                  {p.is_published
                    ? <span className="flex items-center gap-1 text-xs text-green-400"><Eye className="w-3 h-3" />Publicat</span>
                    : <span className="flex items-center gap-1 text-xs text-slate-500"><EyeOff className="w-3 h-3" />Draft</span>
                  }
                </td>
                <td className="px-5 py-3 text-right">
                  <a href={`/admin/seo/${p.id}`} className="text-xs text-violet-400 hover:text-violet-300 transition-colors">
                    Editează →
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {(pages ?? []).length === 0 && (
          <div className="py-12 text-center">
            <Globe className="w-10 h-10 text-slate-700 mx-auto mb-3" />
            <p className="text-slate-500">Nicio pagină SEO.</p>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">Pagina {page} din {totalPages}</p>
          <div className="flex gap-2">
            {page > 1 && <a href={`/admin/seo?page=${page - 1}${category ? `&category=${category}` : ""}`} className="px-3 py-1.5 bg-[#111827] border border-slate-800 text-slate-300 rounded-lg text-sm hover:bg-slate-800/50">← Anterior</a>}
            {page < totalPages && <a href={`/admin/seo?page=${page + 1}${category ? `&category=${category}` : ""}`} className="px-3 py-1.5 bg-violet-600 text-white rounded-lg text-sm hover:bg-violet-700">Următor →</a>}
          </div>
        </div>
      )}
    </div>
  );
}
