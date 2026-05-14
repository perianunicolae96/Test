"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Save, Globe, ArrowLeft } from "lucide-react";

const CATEGORIES = ["rezumate", "formule", "grile", "comentarii", "esee", "explicatii", "general"];
const SUBJECTS = ["Limba Română", "Matematică", "Fizică", "Chimie", "Biologie", "Istorie", "Geografie", "Informatică", "General"];

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

export default function NouSeoPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: "",
    slug: "",
    h1: "",
    meta_description: "",
    content: "",
    category: "rezumate",
    subject: "General",
    keywords: "",
    is_published: false,
  });

  const set = (key: string, value: string | boolean) => setForm((f) => ({ ...f, [key]: value }));

  const handleTitleChange = (val: string) => {
    set("title", val);
    if (!form.slug || form.slug === slugify(form.title)) {
      set("slug", slugify(val));
    }
    if (!form.h1) set("h1", val);
  };

  const handleSave = async () => {
    if (!form.title || !form.slug || !form.content) {
      toast.error("Completează titlul, slug-ul și conținutul.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/admin/seo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          keywords: form.keywords.split(",").map((k) => k.trim()).filter(Boolean),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Eroare la salvare");
      toast.success("Pagina SEO a fost creată!");
      router.push("/admin/seo");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Eroare necunoscută.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <a href="/admin/seo" className="flex items-center gap-1 text-sm text-slate-400 hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4" /> Înapoi
        </a>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Globe className="w-5 h-5 text-violet-400" /> Pagină SEO Nouă
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-400 mb-1">Titlu (SEO title)</label>
          <input
            value={form.title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="ex: Rezumat Ion de Liviu Rebreanu"
            className="w-full px-4 py-2.5 bg-[#111827] border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Slug (URL)</label>
          <input
            value={form.slug}
            onChange={(e) => set("slug", e.target.value)}
            placeholder="rezumat-ion-liviu-rebreanu"
            className="w-full px-4 py-2.5 bg-[#111827] border border-slate-800 rounded-xl text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">H1</label>
          <input
            value={form.h1}
            onChange={(e) => set("h1", e.target.value)}
            placeholder="Titlul H1 al paginii"
            className="w-full px-4 py-2.5 bg-[#111827] border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-400 mb-1">Meta Description</label>
          <textarea
            value={form.meta_description}
            onChange={(e) => set("meta_description", e.target.value)}
            rows={2}
            maxLength={160}
            placeholder="Descriere SEO (max 160 caractere)"
            className="w-full px-4 py-2.5 bg-[#111827] border border-slate-800 rounded-xl text-white text-sm resize-none focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
          <p className="text-xs text-slate-500 mt-1">{form.meta_description.length}/160</p>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Categorie</label>
          <select
            value={form.category}
            onChange={(e) => set("category", e.target.value)}
            className="w-full px-4 py-2.5 bg-[#111827] border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
          >
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Materie</label>
          <select
            value={form.subject}
            onChange={(e) => set("subject", e.target.value)}
            className="w-full px-4 py-2.5 bg-[#111827] border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
          >
            {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-400 mb-1">Conținut</label>
          <textarea
            value={form.content}
            onChange={(e) => set("content", e.target.value)}
            rows={12}
            placeholder="Conținutul paginii... (HTML sau text simplu)"
            className="w-full px-4 py-2.5 bg-[#111827] border border-slate-800 rounded-xl text-white text-sm resize-none focus:outline-none focus:ring-2 focus:ring-violet-500 font-mono"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-400 mb-1">Keywords (separate prin virgulă)</label>
          <input
            value={form.keywords}
            onChange={(e) => set("keywords", e.target.value)}
            placeholder="rezumat ion, ion rebreanu, bac romana, liviu rebreanu"
            className="w-full px-4 py-2.5 bg-[#111827] border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-slate-800">
        <label className="flex items-center gap-2 cursor-pointer">
          <div
            onClick={() => set("is_published", !form.is_published)}
            className={`relative w-10 h-5 rounded-full transition-colors ${form.is_published ? "bg-green-500" : "bg-slate-700"}`}
          >
            <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${form.is_published ? "translate-x-5" : ""}`} />
          </div>
          <span className="text-sm text-slate-300">Publică imediat</span>
        </label>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-medium text-sm transition-colors disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saving ? "Se salvează..." : "Salvează Pagina"}
        </button>
      </div>
    </div>
  );
}
