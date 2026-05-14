"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { User, Bell, Lock, CreditCard, Trash2, Save, LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const SUBJECTS_OPTIONS = [
  "Matematică", "Fizică", "Chimie", "Biologie", "Română",
  "Istorie", "Geografie", "Informatică", "Engleză", "Franceză"
];

const GRADE_OPTIONS = [
  "Clasa a 9-a", "Clasa a 10-a", "Clasa a 11-a", "Clasa a 12-a",
  "An 1 Universitate", "An 2 Universitate", "An 3 Universitate",
  "Masterand", "Altul"
];

type Tab = "profil" | "notificari" | "securitate" | "abonament";

export default function SettingsPage() {
  const router = useRouter();
  const supabase = createClient();

  const [activeTab, setActiveTab] = useState<Tab>("profil");
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState({
    full_name: "",
    school: "",
    grade_level: "",
    county: "",
    preferred_subjects: [] as string[],
    email_notifications: true,
    notifications_enabled: true,
    weekly_goal_minutes: 60,
  });

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("user_profiles")
        .select("*")
        .eq("id", user.id)
        .single();
      if (data) setProfile({
        full_name: data.full_name || "",
        school: data.school || "",
        grade_level: data.grade_level || "",
        county: data.county || "",
        preferred_subjects: data.preferred_subjects || [],
        email_notifications: data.email_notifications ?? true,
        notifications_enabled: data.notifications_enabled ?? true,
        weekly_goal_minutes: data.weekly_goal_minutes || 60,
      });
    };
    fetchProfile();
  }, [supabase]);

  const handleSaveProfile = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { error } = await supabase
        .from("user_profiles")
        .update({
          full_name: profile.full_name,
          school: profile.school,
          grade_level: profile.grade_level,
          county: profile.county,
          preferred_subjects: profile.preferred_subjects,
          email_notifications: profile.email_notifications,
          notifications_enabled: profile.notifications_enabled,
          weekly_goal_minutes: profile.weekly_goal_minutes,
        })
        .eq("id", user.id);
      if (error) throw error;
      toast.success("Profilul a fost actualizat cu succes!");
    } catch {
      toast.error("Eroare la salvarea profilului.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "profil", label: "Profil", icon: <User className="w-4 h-4" /> },
    { id: "notificari", label: "Notificări", icon: <Bell className="w-4 h-4" /> },
    { id: "securitate", label: "Securitate", icon: <Lock className="w-4 h-4" /> },
    { id: "abonament", label: "Abonament", icon: <CreditCard className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Setări</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Gestionează contul și preferințele tale</p>
      </div>

      <div className="flex gap-6">
        {/* Sidebar tabs */}
        <div className="w-48 shrink-0">
          <nav className="space-y-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                    : "text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5"
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </nav>

          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={handleSignOut}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Deconectare
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1">
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
            {activeTab === "profil" && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Informații Profil</h2>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      Nume complet
                    </label>
                    <input
                      type="text"
                      value={profile.full_name}
                      onChange={(e) => setProfile(p => ({ ...p, full_name: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Numele tău complet"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      Școală / Universitate
                    </label>
                    <input
                      type="text"
                      value={profile.school}
                      onChange={(e) => setProfile(p => ({ ...p, school: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="ex: Colegiul Național Sfântul Sava"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      Clasă / An
                    </label>
                    <select
                      value={profile.grade_level}
                      onChange={(e) => setProfile(p => ({ ...p, grade_level: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Selectează</option>
                      {GRADE_OPTIONS.map(g => <option key={g} value={g}>{g}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      Județ
                    </label>
                    <input
                      type="text"
                      value={profile.county}
                      onChange={(e) => setProfile(p => ({ ...p, county: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="ex: București"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Materii preferate
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {SUBJECTS_OPTIONS.map(subject => (
                      <button
                        key={subject}
                        onClick={() => setProfile(p => ({
                          ...p,
                          preferred_subjects: p.preferred_subjects.includes(subject)
                            ? p.preferred_subjects.filter(s => s !== subject)
                            : [...p.preferred_subjects, subject]
                        }))}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                          profile.preferred_subjects.includes(subject)
                            ? "bg-blue-600 text-white"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300"
                        }`}
                      >
                        {subject}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Obiectiv săptămânal de studiu: {profile.weekly_goal_minutes} minute
                  </label>
                  <input
                    type="range"
                    min="30"
                    max="600"
                    step="30"
                    value={profile.weekly_goal_minutes}
                    onChange={(e) => setProfile(p => ({ ...p, weekly_goal_minutes: Number(e.target.value) }))}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>30 min</span>
                    <span>10 ore</span>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={handleSaveProfile}
                    disabled={loading}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                    {loading ? "Se salvează..." : "Salvează modificările"}
                  </button>
                </div>
              </div>
            )}

            {activeTab === "notificari" && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Preferințe Notificări</h2>
                {[
                  { key: "notifications_enabled", label: "Notificări în aplicație", desc: "Primești notificări despre activitate" },
                  { key: "email_notifications", label: "Notificări email", desc: "Primești emailuri despre activitate și oferte" },
                ].map(item => (
                  <div key={item.key} className="flex items-center justify-between py-4 border-b border-gray-100 dark:border-gray-700 last:border-0">
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{item.label}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{item.desc}</p>
                    </div>
                    <button
                      onClick={() => setProfile(p => ({ ...p, [item.key]: !p[item.key as keyof typeof p] }))}
                      className={`relative w-11 h-6 rounded-full transition-colors ${
                        profile[item.key as keyof typeof profile] ? "bg-blue-600" : "bg-gray-300 dark:bg-gray-600"
                      }`}
                    >
                      <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                        profile[item.key as keyof typeof profile] ? "translate-x-5" : ""
                      }`} />
                    </button>
                  </div>
                ))}
                <div className="flex justify-end">
                  <button onClick={handleSaveProfile} disabled={loading} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50">
                    <Save className="w-4 h-4" />
                    {loading ? "Se salvează..." : "Salvează"}
                  </button>
                </div>
              </div>
            )}

            {activeTab === "securitate" && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Securitate Cont</h2>
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
                  <p className="text-sm text-blue-800 dark:text-blue-300">
                    Pentru a-ți schimba parola, îți vom trimite un link de resetare pe email.
                  </p>
                </div>
                <button
                  onClick={async () => {
                    const { data: { user } } = await supabase.auth.getUser();
                    if (!user?.email) return;
                    await supabase.auth.resetPasswordForEmail(user.email);
                    toast.success("Link de resetare trimis pe email!");
                  }}
                  className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 rounded-lg text-sm font-medium transition-colors"
                >
                  <Lock className="w-4 h-4" />
                  Trimite link schimbare parolă
                </button>
                <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                  <h3 className="text-sm font-semibold text-red-600 dark:text-red-400 mb-3">Zonă periculoasă</h3>
                  <button className="flex items-center gap-2 px-4 py-2 border border-red-300 dark:border-red-700 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg text-sm font-medium transition-colors">
                    <Trash2 className="w-4 h-4" />
                    Șterge contul permanent
                  </button>
                </div>
              </div>
            )}

            {activeTab === "abonament" && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Abonamentul Tău</h2>
                <div className="p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/30">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">Plan Gratuit</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">10 generări AI/lună • 3 documente</p>
                    </div>
                    <span className="px-3 py-1 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-full text-xs font-medium">Activ</span>
                  </div>
                </div>
                <a
                  href="/preturi"
                  className="block w-full text-center px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-medium text-sm hover:opacity-90 transition-opacity"
                >
                  Upgradează la Premium
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
