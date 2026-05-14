"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Upload, Sparkles, Award } from "lucide-react";

const steps = [
  {
    number: "01",
    icon: Upload,
    title: "Încarcă sau lipește materialul tău",
    description:
      "Adaugă orice text, PDF, imagine sau link — lecții din manual, notițe scrise de mână scanate, articole online. EduPro acceptă orice format.",
    gradient: "from-blue-500 to-blue-600",
    glow: "shadow-blue-500/30",
    lightBg: "bg-blue-50 dark:bg-blue-950/40",
    detail: "PDF · Word · Text · URL",
  },
  {
    number: "02",
    icon: Sparkles,
    title: "AI generează conținut personalizat",
    description:
      "În câteva secunde, AI-ul nostru antrenat pe programa română creează rezumate, flashcards, quiz-uri și examene model — gata de utilizat.",
    gradient: "from-violet-500 to-violet-600",
    glow: "shadow-violet-500/30",
    lightBg: "bg-violet-50 dark:bg-violet-950/40",
    detail: "Generat în sub 10 secunde",
  },
  {
    number: "03",
    icon: Award,
    title: "Înveți eficient și iei note mari",
    description:
      "Studiezi cu materialele generate, dai quiz-uri pentru a verifica cunoștințele, urmărești progresul și câștigi XP la fiecare sesiune de studiu.",
    gradient: "from-emerald-500 to-emerald-600",
    glow: "shadow-emerald-500/30",
    lightBg: "bg-emerald-50 dark:bg-emerald-950/40",
    detail: "Progres vizibil garantat",
  },
];

function StepCard({
  step,
  index,
  isLast,
}: {
  step: (typeof steps)[0];
  index: number;
  isLast: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const Icon = step.icon;

  return (
    <div className="relative flex flex-col items-center text-center lg:text-left lg:items-start">
      {/* Connector line (desktop) */}
      {!isLast && (
        <motion.div
          initial={{ scaleX: 0 }}
          animate={inView ? { scaleX: 1 } : {}}
          transition={{ duration: 0.8, delay: 0.5, ease: "easeOut" }}
          className="hidden lg:block absolute top-10 left-[calc(50%+3.5rem)] right-[calc(-50%+3.5rem)] h-0.5 origin-left"
          style={{
            background: "linear-gradient(90deg, rgba(37,99,235,0.4) 0%, rgba(124,58,237,0.4) 50%, rgba(16,185,129,0.4) 100%)",
          }}
        >
          {/* Arrow tip */}
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 border-r-2 border-t-2 border-violet-400/60 rotate-45" />
        </motion.div>
      )}

      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 40 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{
          duration: 0.6,
          delay: index * 0.15,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="flex flex-col items-center lg:items-start gap-5 w-full"
      >
        {/* Step number badge + icon */}
        <div className="relative">
          <div
            className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${step.gradient} flex items-center justify-center text-white shadow-xl ${step.glow} transition-transform duration-300 hover:scale-105`}
          >
            <Icon className="w-9 h-9" />
          </div>
          <div
            className={`absolute -top-2.5 -right-2.5 w-7 h-7 rounded-full bg-gradient-to-br ${step.gradient} flex items-center justify-center text-white text-xs font-black shadow-md`}
          >
            {index + 1}
          </div>
        </div>

        {/* Step label */}
        <div className="space-y-2.5">
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${step.lightBg}`}
          >
            <span
              className={`text-transparent bg-clip-text bg-gradient-to-r ${step.gradient}`}
            >
              Pasul {step.number}
            </span>
          </div>

          <h3 className="text-xl font-black text-slate-900 dark:text-white leading-snug">
            {step.title}
          </h3>
          <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed max-w-xs mx-auto lg:mx-0">
            {step.description}
          </p>

          {/* Detail pill */}
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <div
              className={`w-1.5 h-1.5 rounded-full bg-gradient-to-br ${step.gradient}`}
            />
            {step.detail}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export function HowItWorks() {
  const headerRef = useRef<HTMLDivElement>(null);
  const headerInView = useInView(headerRef, { once: true, margin: "-80px" });

  return (
    <section
      id="cum-functioneaza"
      className="py-20 lg:py-28 bg-slate-50 dark:bg-slate-950/60 relative overflow-hidden"
    >
      {/* Background elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-b from-blue-600/5 to-transparent rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          ref={headerRef}
          initial={{ opacity: 0, y: 24 }}
          animate={headerInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16 space-y-4"
        >
          <p className="text-sm font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-widest">
            Cum funcționează
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white leading-tight">
            3 pași simpli către{" "}
            <span className="text-gradient">succes academic</span>
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-lg max-w-2xl mx-auto">
            De la material brut la cunoștințe solide în mai puțin de un minut.
            Fără configurare, fără complicații.
          </p>
        </motion.div>

        {/* Steps grid */}
        <div className="grid lg:grid-cols-3 gap-12 lg:gap-8">
          {steps.map((step, i) => (
            <StepCard
              key={i}
              step={step}
              index={i}
              isLast={i === steps.length - 1}
            />
          ))}
        </div>

        {/* Bottom result card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-16 relative rounded-3xl overflow-hidden"
          style={{ background: "linear-gradient(135deg, #2563EB 0%, #7C3AED 60%, #06B6D4 100%)" }}
        >
          <div className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: "radial-gradient(circle at 25% 50%, white 1px, transparent 1px), radial-gradient(circle at 75% 50%, white 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />
          <div className="relative px-8 py-10 md:py-12 flex flex-col md:flex-row items-center justify-between gap-6 text-white">
            <div className="text-center md:text-left">
              <div className="text-2xl sm:text-3xl font-black mb-2">
                Încearcă EduPro gratuit azi
              </div>
              <p className="text-blue-100 text-sm max-w-md">
                Alătură-te celor 50,000+ de elevi care au descoperit o metodă mai eficientă de studiu. Fără card de credit.
              </p>
            </div>
            <a
              href="/register"
              className="shrink-0 inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-white text-blue-700 font-bold text-base hover:bg-blue-50 hover:scale-105 transition-all duration-300 shadow-xl shadow-blue-900/30"
            >
              Începe acum gratuit
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
