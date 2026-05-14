"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Star, Shield, Lock, Globe, Users, Sparkles, ThumbsUp } from "lucide-react";

const stats = [
  {
    icon: <Users className="w-6 h-6" />,
    value: "50,000+",
    label: "Elevi Activi",
    color: "from-blue-500 to-blue-600",
    glow: "shadow-blue-500/20",
  },
  {
    icon: <Sparkles className="w-6 h-6" />,
    value: "1,000,000+",
    label: "Generări AI",
    color: "from-violet-500 to-violet-600",
    glow: "shadow-violet-500/20",
  },
  {
    icon: <ThumbsUp className="w-6 h-6" />,
    value: "98%",
    label: "Recomandat",
    color: "from-emerald-500 to-emerald-600",
    glow: "shadow-emerald-500/20",
  },
  {
    icon: <Star className="w-6 h-6 fill-current" />,
    value: "4.9/5",
    label: "Rating Mediu",
    color: "from-amber-400 to-orange-500",
    glow: "shadow-amber-500/20",
  },
];

const testimonials = [
  {
    name: "Alexandra Ionescu",
    school: "Colegiul National Gheorghe Lazar, Bucuresti",
    avatar: "AI",
    avatarColor: "from-pink-500 to-rose-500",
    rating: 5,
    quote:
      "EduPro m-a ajutat enorm la pregătirea pentru BAC. Rezumatele generate de AI sunt clare, concise și exact pe programa. Am luat 9.40 la română!",
    subject: "Bacalaureat · Română",
  },
  {
    name: "Mihai Popescu",
    school: "Liceul Teoretic Emil Racovita, Cluj-Napoca",
    avatar: "MP",
    avatarColor: "from-blue-500 to-indigo-600",
    rating: 5,
    quote:
      "Flashcardurile cu spaced repetition sunt geniale. Înainte pierdeam ore întregi memorând. Acum înțeleg materia în jumătate din timp. Recomandat tuturor!",
    subject: "Biologie · Chimie",
  },
  {
    name: "Ioana Constantin",
    school: "Colegiul Costache Negruzzi, Iasi",
    avatar: "IC",
    avatarColor: "from-violet-500 to-purple-600",
    rating: 5,
    quote:
      "Tutorul AI explică în română, simplu, ca un profesor răbdător. Quiz-urile personalizate m-au ajutat să găsesc exact lacunele din cunoștințele mele.",
    subject: "Matematică · Fizică",
  },
];

const trustBadges = [
  { icon: <Lock className="w-4 h-4" />, text: "SSL Securizat", sub: "256-bit encryption" },
  { icon: <Shield className="w-4 h-4" />, text: "GDPR Conform", sub: "Date protejate EU" },
  { icon: <Globe className="w-4 h-4" />, text: "Servere EU", sub: "Frankfurt, DE" },
];

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`w-4 h-4 ${i < rating ? "fill-amber-400 text-amber-400" : "fill-slate-200 text-slate-200"}`}
        />
      ))}
    </div>
  );
}

function StatCard({ stat, index }: { stat: (typeof stats)[0]; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col items-center gap-4 p-6 rounded-2xl glass-card dark:bg-slate-900/60 dark:border-slate-700/50 hover:scale-[1.02] transition-transform duration-300"
    >
      <div
        className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-white shadow-lg ${stat.glow}`}
      >
        {stat.icon}
      </div>
      <div className="text-center">
        <div className="text-3xl font-black text-slate-900 dark:text-white">{stat.value}</div>
        <div className="text-sm text-slate-500 dark:text-slate-400 font-medium mt-0.5">{stat.label}</div>
      </div>
    </motion.div>
  );
}

function TestimonialCard({ t, index }: { t: (typeof testimonials)[0]; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: index * 0.12, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex flex-col p-6 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-700/50 shadow-sm hover:shadow-xl hover:shadow-blue-500/5 hover:-translate-y-1 transition-all duration-300"
    >
      {/* Gradient hover border */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-600/10 via-violet-600/5 to-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

      {/* Quote mark */}
      <div className="absolute top-4 right-5 text-5xl font-serif text-slate-100 dark:text-slate-800 leading-none select-none">
        "
      </div>

      {/* Stars */}
      <StarRating rating={t.rating} />

      {/* Quote */}
      <p className="mt-4 text-slate-700 dark:text-slate-300 text-sm leading-relaxed flex-1 relative z-10">
        "{t.quote}"
      </p>

      {/* Author */}
      <div className="mt-5 flex items-center gap-3">
        <div
          className={`w-10 h-10 rounded-full bg-gradient-to-br ${t.avatarColor} flex items-center justify-center text-white text-xs font-bold shrink-0 shadow-md`}
        >
          {t.avatar}
        </div>
        <div>
          <div className="font-bold text-slate-900 dark:text-slate-100 text-sm">{t.name}</div>
          <div className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[180px]">
            {t.school}
          </div>
        </div>
        <div className="ml-auto">
          <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-100 dark:border-blue-800/50">
            {t.subject}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

export function SocialProof() {
  const headerRef = useRef<HTMLDivElement>(null);
  const headerInView = useInView(headerRef, { once: true, margin: "-80px" });

  return (
    <section className="py-20 lg:py-28 bg-slate-50 dark:bg-slate-950/50 relative overflow-hidden">
      {/* Subtle background pattern */}
      <div className="absolute inset-0 opacity-[0.015] dark:opacity-[0.03]"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(37,99,235,1) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Header */}
        <motion.div
          ref={headerRef}
          initial={{ opacity: 0, y: 24 }}
          animate={headerInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center space-y-3"
        >
          <p className="text-sm font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-widest">
            Dovezi reale
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white">
            Mii de elevi au ales{" "}
            <span className="text-gradient">EduPro</span>
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-lg max-w-2xl mx-auto">
            Alătură-te comunității de elevi care au descoperit o metodă mai eficientă de a studia.
          </p>
        </motion.div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, i) => (
            <StatCard key={i} stat={stat} index={i} />
          ))}
        </div>

        {/* Testimonials */}
        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <TestimonialCard key={i} t={t} index={i} />
          ))}
        </div>

        {/* Trust badges */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5 }}
          className="flex flex-wrap items-center justify-center gap-4"
        >
          {trustBadges.map((badge, i) => (
            <div
              key={i}
              className="flex items-center gap-2.5 px-5 py-3 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-700/50 shadow-sm"
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-white shrink-0">
                {badge.icon}
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-slate-100">{badge.text}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{badge.sub}</div>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
