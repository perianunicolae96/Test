"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import {
  FileText,
  BookOpen,
  Brain,
  GraduationCap,
  MessageCircle,
  Trophy,
} from "lucide-react";

const features = [
  {
    icon: FileText,
    title: "Rezumate AI",
    description:
      "Încarcă orice text, PDF sau link și primești un rezumat complet, structurat și clar în câteva secunde.",
    gradient: "from-blue-500 to-blue-600",
    glow: "shadow-blue-500/25",
    hoverBorder: "hover:border-blue-400/50",
    tag: "Cel mai folosit",
  },
  {
    icon: BookOpen,
    title: "Flashcards Inteligente",
    description:
      "Flashcards generate automat cu sistem de repetiție spațiată (SRS). Memorezi mai mult în mai puțin timp.",
    gradient: "from-violet-500 to-violet-600",
    glow: "shadow-violet-500/25",
    hoverBorder: "hover:border-violet-400/50",
    tag: null,
  },
  {
    icon: Brain,
    title: "Quiz-uri Personalizate",
    description:
      "Teste cu răspunsuri multiple, adevărat/fals și completare generate din materialele tale. Feedback instant.",
    gradient: "from-cyan-500 to-cyan-600",
    glow: "shadow-cyan-500/25",
    hoverBorder: "hover:border-cyan-400/50",
    tag: null,
  },
  {
    icon: GraduationCap,
    title: "Examene Model BAC",
    description:
      "Simulări complete de examen în format BAC 2026, cu bareme de corectare și punctaje detaliate.",
    gradient: "from-emerald-500 to-emerald-600",
    glow: "shadow-emerald-500/25",
    hoverBorder: "hover:border-emerald-400/50",
    tag: "BAC 2026",
  },
  {
    icon: MessageCircle,
    title: "Tutor AI Român",
    description:
      "Explică orice concept în română, simplu și clar, ca un profesor răbdător. Disponibil 24/7.",
    gradient: "from-orange-500 to-orange-600",
    glow: "shadow-orange-500/25",
    hoverBorder: "hover:border-orange-400/50",
    tag: null,
  },
  {
    icon: Trophy,
    title: "Progres & Gamification",
    description:
      "Streakuri zilnice, puncte XP, badges de merit și clasament între colegi. Învățatul devine un joc.",
    gradient: "from-amber-400 to-orange-500",
    glow: "shadow-amber-500/25",
    hoverBorder: "hover:border-amber-400/50",
    tag: null,
  },
];

function FeatureCard({
  feature,
  index,
}: {
  feature: (typeof features)[0];
  index: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const Icon = feature.icon;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{
        duration: 0.55,
        delay: (index % 3) * 0.1,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={`group relative flex flex-col p-6 rounded-2xl bg-white dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700/50 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 overflow-hidden ${feature.hoverBorder}`}
    >
      {/* Gradient background on hover */}
      <div
        className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-[0.04] transition-opacity duration-300 pointer-events-none`}
      />

      {/* Animated gradient border on hover */}
      <div
        className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none`}
        style={{ padding: "1px", WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)", WebkitMaskComposite: "xor", maskComposite: "exclude" }}
      />

      {/* Tag */}
      {feature.tag && (
        <span
          className={`absolute top-4 right-4 px-2 py-0.5 rounded-full text-xs font-bold bg-gradient-to-r ${feature.gradient} text-white shadow-md ${feature.glow}`}
        >
          {feature.tag}
        </span>
      )}

      {/* Icon */}
      <div
        className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center text-white shadow-lg ${feature.glow} mb-5 transition-transform duration-300 group-hover:scale-110`}
      >
        <Icon className="w-6 h-6" />
      </div>

      {/* Content */}
      <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">
        {feature.title}
      </h3>
      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed flex-1">
        {feature.description}
      </p>

      {/* Arrow on hover */}
      <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-transparent group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-300">
        <span>Află mai mult</span>
        <svg
          className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2.5}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </motion.div>
  );
}

export function Features() {
  const headerRef = useRef<HTMLDivElement>(null);
  const headerInView = useInView(headerRef, { once: true, margin: "-80px" });

  return (
    <section
      id="functii"
      className="py-20 lg:py-28 bg-white dark:bg-[#0a0f1e] relative overflow-hidden"
    >
      {/* Subtle gradient backdrop */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/5 dark:bg-blue-600/8 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-violet-600/5 dark:bg-violet-600/8 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          ref={headerRef}
          initial={{ opacity: 0, y: 24 }}
          animate={headerInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-14 space-y-4"
        >
          <p className="text-sm font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-widest">
            Funcționalități
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white leading-tight">
            Tot ce ai nevoie pentru a lua{" "}
            <span className="text-gradient">note maxime</span>
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-lg max-w-2xl mx-auto">
            Instrumente AI de ultimă generație, optimizate pentru programa
            școlară din România și examenele naționale.
          </p>
        </motion.div>

        {/* Feature grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((feature, i) => (
            <FeatureCard key={i} feature={feature} index={i} />
          ))}
        </div>

        {/* Bottom CTA row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5 }}
          className="mt-12 text-center"
        >
          <a
            href="/register"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl text-white font-bold text-base shadow-lg shadow-blue-500/25 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-500/30 transition-all duration-300"
            style={{ background: "linear-gradient(135deg, #2563EB 0%, #7C3AED 100%)" }}
          >
            Încearcă toate funcțiile gratuit
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </a>
        </motion.div>
      </div>
    </section>
  );
}
