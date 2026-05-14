"use client";

import { motion, useInView } from "framer-motion";
import { useRef, useState } from "react";
import { Check, Sparkles, Zap, Crown } from "lucide-react";

type BillingPeriod = "lunar" | "anual";

const plans = [
  {
    id: "free",
    name: "Gratuit",
    badge: null,
    icon: Zap,
    monthlyPrice: 0,
    annualPrice: 0,
    color: "from-slate-500 to-slate-600",
    featured: false,
    description: "Perfect pentru a descoperi EduPro",
    features: [
      { text: "10 generări AI / lună", included: true },
      { text: "3 documente salvate", included: true },
      { text: "Rezumate de bază", included: true },
      { text: "Quiz-uri simple", included: true },
      { text: "Flashcards (limitat)", included: true },
      { text: "Tutor AI", included: false },
      { text: "Examene model BAC", included: false },
      { text: "Generări nelimitate", included: false },
    ],
    cta: "Începe Gratuit",
    ctaHref: "/register",
  },
  {
    id: "premium",
    name: "Premium",
    badge: "Cel mai popular",
    icon: Sparkles,
    monthlyPrice: 9.99,
    annualPrice: 7.99,
    color: "from-blue-500 via-blue-600 to-violet-600",
    featured: true,
    description: "Totul pentru pregătire completă",
    features: [
      { text: "Generări AI nelimitate", included: true },
      { text: "Documente nelimitate", included: true },
      { text: "Rezumate avansate", included: true },
      { text: "Quiz-uri avansate", included: true },
      { text: "Flashcards + Spaced Repetition", included: true },
      { text: "Tutor AI Român 24/7", included: true },
      { text: "Examene model BAC", included: false },
      { text: "Generare audio", included: false },
    ],
    cta: "Alege Premium",
    ctaHref: "/register?plan=premium",
  },
  {
    id: "pro",
    name: "Pro Student",
    badge: "Maxim BAC",
    icon: Crown,
    monthlyPrice: 14.99,
    annualPrice: 11.99,
    color: "from-violet-500 via-violet-600 to-purple-700",
    featured: false,
    description: "Arsenal complet pentru BAC 2026",
    features: [
      { text: "Tot din Premium", included: true },
      { text: "Examene model BAC complete", included: true },
      { text: "Generare audio lecții", included: true },
      { text: "Analiză avansată progres", included: true },
      { text: "Suport prioritar", included: true },
      { text: "Planuri de studiu personalizate", included: true },
      { text: "Acces beta funcții noi", included: true },
      { text: "Exporturi PDF premium", included: true },
    ],
    cta: "Alege Pro",
    ctaHref: "/register?plan=pro",
  },
];

function PricingCard({
  plan,
  index,
  billing,
}: {
  plan: (typeof plans)[0];
  index: number;
  billing: BillingPeriod;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const Icon = plan.icon;
  const price = billing === "anual" ? plan.annualPrice : plan.monthlyPrice;
  const annualSaving =
    plan.monthlyPrice > 0
      ? Math.round(((plan.monthlyPrice - plan.annualPrice) / plan.monthlyPrice) * 100)
      : 0;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{
        duration: 0.6,
        delay: index * 0.1,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={`relative flex flex-col rounded-3xl transition-all duration-300 ${
        plan.featured
          ? "scale-[1.03] shadow-2xl shadow-blue-500/20 dark:shadow-blue-500/15 z-10"
          : "hover:-translate-y-1 hover:shadow-xl"
      }`}
    >
      {/* Featured gradient border */}
      {plan.featured && (
        <div
          className={`absolute -inset-0.5 rounded-3xl bg-gradient-to-br ${plan.color} opacity-70 blur-sm`}
        />
      )}

      <div
        className={`relative flex flex-col h-full rounded-3xl overflow-hidden ${
          plan.featured
            ? "bg-white dark:bg-slate-900"
            : "bg-white dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700/50"
        }`}
      >
        {/* Card header */}
        <div
          className={`p-6 ${plan.featured ? `bg-gradient-to-br ${plan.color}` : ""}`}
        >
          {/* Badge */}
          {plan.badge && (
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold mb-4 ${
                plan.featured
                  ? "bg-white/20 text-white backdrop-blur-sm"
                  : `bg-gradient-to-r ${plan.color} text-white shadow-md`
              }`}
            >
              {plan.badge}
            </div>
          )}

          <div className="flex items-center gap-3 mb-4">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                plan.featured
                  ? "bg-white/20 text-white"
                  : `bg-gradient-to-br ${plan.color} text-white shadow-md`
              }`}
            >
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <div
                className={`font-black text-lg ${plan.featured ? "text-white" : "text-slate-900 dark:text-white"}`}
              >
                {plan.name}
              </div>
              <div
                className={`text-xs ${plan.featured ? "text-blue-100" : "text-slate-500 dark:text-slate-400"}`}
              >
                {plan.description}
              </div>
            </div>
          </div>

          {/* Price */}
          <div className="flex items-end gap-1.5">
            <span
              className={`text-5xl font-black leading-none ${plan.featured ? "text-white" : "text-slate-900 dark:text-white"}`}
            >
              {price === 0 ? "€0" : `€${price.toFixed(2)}`}
            </span>
            {price > 0 && (
              <span
                className={`text-sm mb-1 ${plan.featured ? "text-blue-100" : "text-slate-500 dark:text-slate-400"}`}
              >
                / lună
              </span>
            )}
          </div>

          {billing === "anual" && annualSaving > 0 && (
            <div
              className={`mt-2 text-xs font-semibold ${plan.featured ? "text-emerald-300" : "text-emerald-600 dark:text-emerald-400"}`}
            >
              Economiți {annualSaving}% față de lunar
            </div>
          )}

          {price === 0 && (
            <div
              className={`mt-1 text-xs ${plan.featured ? "text-blue-100" : "text-slate-500 dark:text-slate-400"}`}
            >
              Gratuit pentru totdeauna
            </div>
          )}
        </div>

        {/* Features list */}
        <div className="flex-1 p-6 space-y-3">
          {plan.features.map((feature, fi) => (
            <div key={fi} className="flex items-center gap-3">
              <div
                className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                  feature.included
                    ? `bg-gradient-to-br ${plan.color} shadow-sm`
                    : "bg-slate-100 dark:bg-slate-800"
                }`}
              >
                {feature.included ? (
                  <Check className="w-3 h-3 text-white" strokeWidth={3} />
                ) : (
                  <div className="w-2.5 h-0.5 bg-slate-400 dark:bg-slate-600 rounded-full" />
                )}
              </div>
              <span
                className={`text-sm ${
                  feature.included
                    ? "text-slate-700 dark:text-slate-300"
                    : "text-slate-400 dark:text-slate-600 line-through"
                }`}
              >
                {feature.text}
              </span>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="p-6 pt-0">
          <a
            href={plan.ctaHref}
            className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold text-sm transition-all duration-300 ${
              plan.featured
                ? `bg-gradient-to-r ${plan.color} text-white shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30 hover:-translate-y-0.5`
                : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700"
            }`}
          >
            {plan.cta}
            {plan.featured && (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            )}
          </a>
        </div>
      </div>
    </motion.div>
  );
}

export function Pricing() {
  const [billing, setBilling] = useState<BillingPeriod>("lunar");
  const headerRef = useRef<HTMLDivElement>(null);
  const headerInView = useInView(headerRef, { once: true, margin: "-80px" });

  return (
    <section
      id="preturi"
      className="py-20 lg:py-28 bg-white dark:bg-[#0a0f1e] relative overflow-hidden"
    >
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[600px] bg-gradient-to-br from-blue-600/5 via-violet-600/5 to-cyan-600/5 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          ref={headerRef}
          initial={{ opacity: 0, y: 24 }}
          animate={headerInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-12 space-y-4"
        >
          <p className="text-sm font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-widest">
            Prețuri
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white leading-tight">
            Investiție mică,{" "}
            <span className="text-gradient">rezultate maxime</span>
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-lg max-w-2xl mx-auto">
            Alege planul potrivit pentru tine. Poți face upgrade oricând,
            anulezi fără penalizări.
          </p>

          {/* Billing toggle */}
          <div className="flex items-center justify-center gap-3 pt-2">
            <span
              className={`text-sm font-semibold ${billing === "lunar" ? "text-slate-900 dark:text-white" : "text-slate-400 dark:text-slate-500"}`}
            >
              Lunar
            </span>
            <button
              onClick={() =>
                setBilling((b) => (b === "lunar" ? "anual" : "lunar"))
              }
              className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${
                billing === "anual"
                  ? "bg-gradient-to-r from-blue-600 to-violet-600"
                  : "bg-slate-200 dark:bg-slate-700"
              }`}
              aria-label="Toggle billing period"
            >
              <span
                className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-300 ${billing === "anual" ? "translate-x-6" : "translate-x-0"}`}
              />
            </button>
            <span
              className={`text-sm font-semibold ${billing === "anual" ? "text-slate-900 dark:text-white" : "text-slate-400 dark:text-slate-500"}`}
            >
              Anual
            </span>
            {billing === "anual" && (
              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-700/40">
                Economisești 20%
              </span>
            )}
          </div>
        </motion.div>

        {/* Pricing grid */}
        <div className="grid lg:grid-cols-3 gap-6 items-start">
          {plans.map((plan, i) => (
            <PricingCard key={plan.id} plan={plan} index={i} billing={billing} />
          ))}
        </div>

        {/* Guarantee row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5 }}
          className="mt-12 text-center space-y-2"
        >
          <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center justify-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
            Garanție 30 de zile · Anulezi oricând · Fără card pentru plan gratuit
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500">
            Prețuri afișate fără TVA. TVA aplicat conform legislației române.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
