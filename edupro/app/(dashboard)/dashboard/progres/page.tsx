"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Trophy, Flame, Star, Clock, Brain, FileText, BookOpen, Target, Lock } from "lucide-react";

interface ProfileStats {
  xp_points: number;
  level: number;
  current_streak: number;
  longest_streak: number;
  total_study_minutes: number;
  weekly_goal_minutes: number;
}

interface Achievement {
  id: string;
  title_ro: string;
  description_ro: string;
  icon: string;
  badge_color: string;
  xp_reward: number;
  earned: boolean;
  earned_at?: string;
}

interface ContentCounts {
  summaries: number;
  quizzes: number;
  flashcard_decks: number;
  mock_exams: number;
  study_sessions: number;
}

export default function ProgresPage() {
  const supabase = createClient();
  const [profile, setProfile] = useState<ProfileStats | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [counts, setCounts] = useState<ContentCounts>({ summaries: 0, quizzes: 0, flashcard_decks: 0, mock_exams: 0, study_sessions: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [profileRes, achievementsRes, userAchRes, summariesRes, quizzesRes, decksRes, examsRes, sessionsRes] = await Promise.all([
        supabase.from("user_profiles").select("xp_points,level,current_streak,longest_streak,total_study_minutes,weekly_goal_minutes").eq("id", user.id).single(),
        supabase.from("achievements").select("*").eq("is_active", true),
        supabase.from("user_achievements").select("achievement_id, earned_at").eq("user_id", user.id),
        supabase.from("summaries").select("id", { count: "exact" }).eq("user_id", user.id),
        supabase.from("quizzes").select("id", { count: "exact" }).eq("user_id", user.id),
        supabase.from("flashcard_decks").select("id", { count: "exact" }).eq("user_id", user.id),
        supabase.from("mock_exams").select("id", { count: "exact" }).eq("user_id", user.id),
        supabase.from("study_sessions").select("id", { count: "exact" }).eq("user_id", user.id),
      ]);

      if (profileRes.data) setProfile(profileRes.data);

      const earnedIds = new Set((userAchRes.data || []).map((ua) => ua.achievement_id));
      const earnedMap = Object.fromEntries((userAchRes.data || []).map((ua) => [ua.achievement_id, ua.earned_at]));

      if (achievementsRes.data) {
        setAchievements(achievementsRes.data.map((a) => ({
          id: a.id,
          title_ro: a.title_ro,
          description_ro: a.description_ro,
          icon: a.icon,
          badge_color: a.badge_color,
          xp_reward: a.xp_reward,
          earned: earnedIds.has(a.id),
          earned_at: earnedMap[a.id],
        })));
      }

      setCounts({
        summaries: summariesRes.count ?? 0,
        quizzes: quizzesRes.count ?? 0,
        flashcard_decks: decksRes.count ?? 0,
        mock_exams: examsRes.count ?? 0,
        study_sessions: sessionsRes.count ?? 0,
      });

      setLoading(false);
    };
    load();
  }, [supabase]);

  if (loading) return (
    <div className="flex items-center justify-center min-h-64">
      <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const xpToNextLevel = profile ? (profile.level * profile.level * 50) : 100;
  const xpProgress = profile ? Math.min((profile.xp_points / xpToNextLevel) * 100, 100) : 0;
  const weeklyProgress = profile ? Math.min((profile.total_study_minutes / (profile.weekly_goal_minutes || 1)) * 100, 100) : 0;
  const earnedAchievements = achievements.filter((a) => a.earned);

  const statCards = [
    { icon: <Star className="w-5 h-5" />, label: "XP Total", value: (profile?.xp_points ?? 0).toLocaleString(), color: "text-yellow-600", bg: "bg-yellow-50 dark:bg-yellow-900/20" },
    { icon: <Trophy className="w-5 h-5" />, label: "Nivel", value: `Nivel ${profile?.level ?? 1}`, color: "text-purple-600", bg: "bg-purple-50 dark:bg-purple-900/20" },
    { icon: <Flame className="w-5 h-5" />, label: "Streak Curent", value: `${profile?.current_streak ?? 0} zile`, color: "text-orange-600", bg: "bg-orange-50 dark:bg-orange-900/20" },
    { icon: <Clock className="w-5 h-5" />, label: "Timp Studiat", value: `${Math.round((profile?.total_study_minutes ?? 0) / 60)}h`, color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-900/20" },
  ];

  const activityStats = [
    { icon: <FileText className="w-4 h-4" />, label: "Rezumate", value: counts.summaries },
    { icon: <Brain className="w-4 h-4" />, label: "Quiz-uri", value: counts.quizzes },
    { icon: <BookOpen className="w-4 h-4" />, label: "Seturi Flashcards", value: counts.flashcard_decks },
    { icon: <Trophy className="w-4 h-4" />, label: "Examene Model", value: counts.mock_exams },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Progresul Tău</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Statistici complete și realizări</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((s, i) => (
          <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
            <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center mb-3`}>
              <span className={s.color}>{s.icon}</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{s.value}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{s.label}</p>
          </div>
        ))}
      </div>

      {/* XP Progress */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-white">Progres Nivel</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">Nivel {profile?.level ?? 1} → Nivel {(profile?.level ?? 1) + 1}</p>
          </div>
          <span className="text-sm font-medium text-yellow-600">{profile?.xp_points ?? 0} / {xpToNextLevel} XP</span>
        </div>
        <div className="w-full h-3 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full transition-all" style={{ width: `${xpProgress}%` }} />
        </div>
        <p className="text-xs text-gray-400 mt-2">{Math.round(xpToNextLevel - (profile?.xp_points ?? 0))} XP până la nivelul următor</p>
      </div>

      {/* Weekly goal */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center">
              <Target className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900 dark:text-white">Obiectiv Săptămânal</h2>
              <p className="text-sm text-gray-500">{profile?.total_study_minutes ?? 0} / {profile?.weekly_goal_minutes ?? 60} minute</p>
            </div>
          </div>
          <span className="text-2xl font-bold text-blue-600">{Math.round(weeklyProgress)}%</span>
        </div>
        <div className="w-full h-3 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full transition-all" style={{ width: `${weeklyProgress}%` }} />
        </div>
      </div>

      {/* Activity summary */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Activitate Totală</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {activityStats.map((s, i) => (
            <div key={i} className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
              <div className="flex items-center justify-center gap-1.5 text-gray-500 dark:text-gray-400 mb-2">
                {s.icon}
                <span className="text-xs">{s.label}</span>
              </div>
              <span className="text-2xl font-bold text-gray-900 dark:text-white">{s.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Achievements */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-white">Realizări</h2>
            <p className="text-sm text-gray-500">{earnedAchievements.length} din {achievements.length} deblocate</p>
          </div>
          <div className="text-sm font-medium text-yellow-600">{earnedAchievements.reduce((a, ac) => a + ac.xp_reward, 0)} XP câștigat</div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {achievements.map((ach) => (
            <div key={ach.id} className={`relative p-4 rounded-xl border-2 text-center transition-all ${
              ach.earned
                ? "border-transparent bg-gradient-to-br from-gray-50 to-white dark:from-gray-700 dark:to-gray-800 shadow-sm"
                : "border-gray-200 dark:border-gray-700 opacity-50 grayscale"
            }`}>
              {ach.earned && (
                <div className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs">✓</span>
                </div>
              )}
              {!ach.earned && (
                <div className="absolute top-2 right-2">
                  <Lock className="w-3 h-3 text-gray-400" />
                </div>
              )}
              <div className="text-2xl mb-2">{ach.icon}</div>
              <p className="text-xs font-semibold text-gray-900 dark:text-white line-clamp-1">{ach.title_ro}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2">{ach.description_ro}</p>
              <div className="mt-2 text-xs font-medium text-yellow-600">+{ach.xp_reward} XP</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
