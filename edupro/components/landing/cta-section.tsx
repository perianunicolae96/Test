"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { ArrowRight, Sparkles, Rocket, Star } from "lucide-react";

const floatingStats = [
  { value: "50K+", label: "elevi activi" },
  { value: "4.9★", label: "rating mediu" },
  { value: "1M+", label: "generări AI" },
];

export function CTASection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section className="py-20 lg:py-28 bg-white dark:bg-[#0a0f1e] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 40, scale: 0.97 }}
          animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative rounded-3xl overflow-hidden"
        >
          {/* Gradient background */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(135deg, #1d4ed8 0%, #4f46e5 35%, #7c3aed 65%, #0891b2 100%)",
            }}
          />

          {/* Animated mesh overlay */}
          <div
            className="absolute inset-0 opacity-15"
            style={{
              backgroundImage:
                "radial-gradient(circle at 20% 20%, rgba(255,255,255,0.3) 0%, transparent 40%), radial-gradient(circle at 80% 80%, rgba(255,255,255,0.2) 0%, transparent 40%)",
            }}
          />

          {/* Grid pattern */}
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)",
              backgroundSize: "50px 50px",
            }}
          />

          {/* Floating orbs */}
          <motion.div
            animate={{ x: [0, 20, 0], y: [0, -15, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -top-20 -left-20 w-64 h-64 rounded-full bg-blue-400/20 blur-3xl pointer-events-none"
          />
          <motion.div
            animate={{ x: [0, -20, 0], y: [0, 20, 0] }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
            className="absolute -bottom-20 -right-20 w-80 h-80 rounded-full bg-violet-400/20 blur-3xl pointer-events-none"
          />

          {/* Content */}
          <div className="relative px-6 py-16 sm:px-12 sm:py-20 lg:px-20 text-center text-white">
            {/* Top badge */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 text-sm font-semibold mb-6"
            >
              <Rocket className="w-4 h-4" />
              Înscrie-te gratuit în mai puțin de 60 de secunde
            </motion.div>

            {/* Headline */}
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-black leading-tight mb-5"
            >
              Pregătit să înveți{" "}
              <br className="hidden sm:block" />
              mai rapid?
            </motion.h2>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="text-blue-100 text-lg sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed"
            >
              Alătură-te celor <strong className="text-white">50.000+</strong>{" "}
              elevi români care au transformat felul în care studiază. Fără
              complicații, fără riscuri — primele 10 generări sunt complet
              gratuite.
            </motion.p>

            {/* CTA button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8"
            >
              <a
                href="/register"
                className="group inline-flex items-center gap-3 px-10 py-5 rounded-2xl bg-white text-blue-700 font-black text-lg shadow-2xl shadow-blue-900/40 hover:bg-blue-50 hover:-translate-y-1 hover:shadow-3xl transition-all duration-300"
              >
                <Sparkles className="w-5 h-5 text-blue-600" />
                Începe Gratuit - Fără Card
                <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
              </a>
            </motion.div>

            {/* Trust line */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={inView ? { opacity: 1 } : {}}
              transition={{ duration: 0.5, delay: 0.65 }}
              className="text-blue-200 text-sm flex items-center justify-center gap-1.5"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
              Fără card de credit. Anulezi oricând. GDPR Conform.
            </motion.p>

            {/* Floating stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.75 }}
              className="mt-12 flex flex-wrap items-center justify-center gap-6"
            >
              {floatingStats.map((stat, i) => (
                <div
                  key={i}
                  className="flex flex-col items-center px-6 py-3 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20"
                >
                  <span className="text-2xl font-black text-white">
                    {stat.value}
                  </span>
                  <span className="text-xs text-blue-200 font-medium">
                    {stat.label}
                  </span>
                </div>
              ))}
            </motion.div>

            {/* Stars row */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={inView ? { opacity: 1 } : {}}
              transition={{ duration: 0.5, delay: 0.9 }}
              className="mt-8 flex items-center justify-center gap-1.5"
            >
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className="w-5 h-5 fill-amber-400 text-amber-400"
                />
              ))}
              <span className="ml-2 text-sm font-semibold text-blue-100">
                4.9/5 · Recenzat de 2,400+ elevi
              </span>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
