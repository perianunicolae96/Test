"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowRight, Play, Sparkles, Zap, Star, Users, Brain } from "lucide-react";
import { useEffect, useRef, useState } from "react";

// ─── Animated counter ────────────────────────────────────────────────────────
function AnimatedCounter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setStarted(true); },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    let frame: number;
    const duration = 1800;
    const start = performance.now();
    const animate = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [started, target]);

  return <span ref={ref}>{count.toLocaleString("ro-RO")}{suffix}</span>;
}

// ─── Floating orb ────────────────────────────────────────────────────────────
function FloatingOrb({
  className,
  delay = 0,
  duration = 6,
}: {
  className?: string;
  delay?: number;
  duration?: number;
}) {
  return (
    <motion.div
      className={className}
      animate={{ y: [0, -20, 0], scale: [1, 1.05, 1] }}
      transition={{ duration, delay, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}

// ─── AI Preview card ─────────────────────────────────────────────────────────
function AIPreviewCard() {
  const lines = [
    { text: "Fotosinteza este procesul...", delay: 0.4 },
    { text: "prin care plantele convertesc...", delay: 0.7 },
    { text: "lumina solară în energie.", delay: 1.0 },
  ];
  const [visible, setVisible] = useState<boolean[]>([false, false, false]);

  useEffect(() => {
    lines.forEach((l, i) => {
      setTimeout(() => {
        setVisible((v) => {
          const next = [...v];
          next[i] = true;
          return next;
        });
      }, l.delay * 1000 + 600);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.8, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-full max-w-sm mx-auto"
    >
      {/* Outer glow */}
      <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-blue-600/30 via-violet-600/30 to-cyan-500/30 blur-xl" />

      <div className="relative rounded-2xl glass-card dark:bg-slate-900/80 dark:border-slate-700/60 overflow-hidden shadow-2xl">
        {/* Card header */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-200/60 dark:border-slate-700/60 bg-gradient-to-r from-blue-600/5 to-violet-600/5">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-400" />
            <div className="w-3 h-3 rounded-full bg-yellow-400" />
            <div className="w-3 h-3 rounded-full bg-green-400" />
          </div>
          <div className="flex-1 flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
            <Sparkles className="w-3 h-3 text-blue-500" />
            EduPro AI · Generează rezumat
          </div>
        </div>

        {/* Content area */}
        <div className="p-4 space-y-3">
          {/* Input mock */}
          <div className="rounded-xl bg-slate-100 dark:bg-slate-800/80 p-3 text-xs text-slate-500 dark:text-slate-400 border border-slate-200/60 dark:border-slate-700/40">
            📄 Biologie_Clasa9_Cap3.pdf
          </div>

          {/* AI output */}
          <div className="rounded-xl bg-white dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/40 p-3 min-h-[80px]">
            <div className="flex items-center gap-1.5 mb-2">
              <div className="w-4 h-4 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center">
                <Brain className="w-2.5 h-2.5 text-white" />
              </div>
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Rezumat AI</span>
            </div>
            <div className="space-y-1.5">
              {lines.map((l, i) => (
                <motion.p
                  key={i}
                  initial={{ opacity: 0, x: -4 }}
                  animate={visible[i] ? { opacity: 1, x: 0 } : {}}
                  transition={{ duration: 0.4 }}
                  className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed"
                >
                  {l.text}
                  {i === lines.length - 1 && visible[i] && (
                    <motion.span
                      animate={{ opacity: [1, 0] }}
                      transition={{ duration: 0.7, repeat: Infinity }}
                      className="inline-block w-0.5 h-3 bg-blue-500 ml-0.5 align-middle"
                    />
                  )}
                </motion.p>
              ))}
            </div>
          </div>

          {/* Tags */}
          <div className="flex gap-1.5 flex-wrap">
            {["Flashcards", "Quiz", "BAC"].map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 border border-blue-200/60 dark:border-blue-700/40"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Floating badge */}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-3 -right-3 flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs font-bold shadow-lg shadow-green-500/30"
      >
        <Zap className="w-3 h-3" />
        Generat în 2s
      </motion.div>
    </motion.div>
  );
}

// ─── Main Hero ────────────────────────────────────────────────────────────────
export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-gradient-hero">
      {/* Background orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <FloatingOrb
          className="absolute -top-32 -left-32 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-blue-600/15 to-violet-600/10 blur-3xl"
          delay={0}
          duration={7}
        />
        <FloatingOrb
          className="absolute top-1/3 -right-40 w-[500px] h-[500px] rounded-full bg-gradient-to-br from-violet-600/15 to-cyan-500/10 blur-3xl"
          delay={2}
          duration={8}
        />
        <FloatingOrb
          className="absolute -bottom-32 left-1/3 w-[400px] h-[400px] rounded-full bg-gradient-to-br from-cyan-500/10 to-blue-600/10 blur-3xl"
          delay={4}
          duration={6}
        />
        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.025] dark:opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(37,99,235,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(37,99,235,0.8) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />
      </div>

      <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left content */}
          <div className="text-center lg:text-left space-y-8">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex"
            >
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-blue-600/10 to-violet-600/10 border border-blue-200/60 dark:border-blue-700/40 text-sm font-semibold text-blue-700 dark:text-blue-300 backdrop-blur-sm">
                🚀 Platforma #1 AI pentru elevi români
              </span>
            </motion.div>

            {/* Headline */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.05]">
                <span className="text-slate-900 dark:text-white">Înveți</span>
                <br />
                <span className="text-slate-900 dark:text-white">mai rapid</span>
                <span className="text-gradient"> cu AI</span>
                <span className="text-slate-900 dark:text-white">,</span>
                <br />
                <span className="text-slate-900 dark:text-white">în română.</span>
              </h1>
            </motion.div>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg sm:text-xl text-slate-600 dark:text-slate-400 max-w-xl mx-auto lg:mx-0 leading-relaxed"
            >
              Generează rezumate, flashcards, quiz-uri și examene model cu AI.
              Pregătit special pentru{" "}
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                programa română și BAC 2026
              </span>
              .
            </motion.p>

            {/* CTA buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start"
            >
              <a
                href="/register"
                className="group relative inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl text-white font-bold text-lg overflow-hidden shadow-lg shadow-blue-500/25 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-500/30"
                style={{ background: "linear-gradient(135deg, #2563EB 0%, #7C3AED 100%)" }}
              >
                <span className="relative z-10 flex items-center gap-2.5">
                  Începe gratuit acum
                  <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-violet-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </a>

              <a
                href="#cum-functioneaza"
                className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl font-bold text-lg border-2 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 bg-white/80 dark:bg-slate-900/60 backdrop-blur-sm hover:border-blue-300 dark:hover:border-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/30 transition-all duration-300 hover:-translate-y-1"
              >
                <Play className="w-5 h-5 text-blue-600" />
                Vezi cum funcționează
              </a>
            </motion.div>

            {/* Stats row */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.45 }}
              className="flex flex-wrap gap-6 justify-center lg:justify-start pt-2"
            >
              {[
                { icon: <Users className="w-4 h-4 text-blue-500" />, value: 50000, suffix: "+", label: "elevi activi" },
                { icon: <Sparkles className="w-4 h-4 text-violet-500" />, value: 1000000, suffix: "+", label: "generări AI" },
                { icon: <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />, value: 4.9, suffix: "★", label: "rating" },
              ].map((stat, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 text-slate-700 dark:text-slate-300"
                >
                  <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800">
                    {stat.icon}
                  </div>
                  <div>
                    <div className="font-black text-lg leading-tight text-slate-900 dark:text-white">
                      {stat.suffix === "★" ? (
                        <span>{stat.value}{stat.suffix}</span>
                      ) : (
                        <AnimatedCounter target={stat.value as number} suffix={stat.suffix} />
                      )}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 leading-none">
                      {stat.label}
                    </div>
                  </div>
                </div>
              ))}
            </motion.div>

            {/* Trust line */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="text-xs text-slate-400 dark:text-slate-500 flex items-center gap-1.5 justify-center lg:justify-start"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" />
              Fără card de credit · Anulezi oricând · GDPR Conform
            </motion.p>
          </div>

          {/* Right: AI card */}
          <div className="hidden lg:flex items-center justify-center">
            <AIPreviewCard />
          </div>

          {/* Mobile AI card */}
          <div className="lg:hidden flex items-center justify-center">
            <AIPreviewCard />
          </div>
        </div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-slate-50 dark:from-[#0a0f1e] to-transparent pointer-events-none" />
    </section>
  );
}
