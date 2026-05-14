"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

// ─── Spinner ────────────────────────────────────────────────────────────────

const spinnerVariants = cva(
  "animate-spin rounded-full border-solid border-t-transparent",
  {
    variants: {
      size: {
        xs: "size-3 border-[2px]",
        sm: "size-4 border-2",
        md: "size-6 border-[3px]",
        lg: "size-10 border-4",
        xl: "size-14 border-[5px]",
      },
      color: {
        blue: "border-blue-600 border-t-transparent",
        white: "border-white border-t-transparent",
        purple: "border-violet-600 border-t-transparent",
        cyan: "border-cyan-500 border-t-transparent",
        slate: "border-slate-400 border-t-transparent",
      },
    },
    defaultVariants: {
      size: "md",
      color: "blue",
    },
  }
);

export interface SpinnerProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, "color">,
    VariantProps<typeof spinnerVariants> {
  label?: string;
}

const Spinner = React.forwardRef<HTMLSpanElement, SpinnerProps>(
  ({ className, size, color, label = "Se încarcă...", ...props }, ref) => (
    <span
      ref={ref}
      role="status"
      aria-label={label}
      className={cn("inline-flex items-center justify-center", className)}
      {...props}
    >
      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
      <span className={cn(spinnerVariants({ size, color: color as any }))} aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </span>
  )
);
Spinner.displayName = "Spinner";

// ─── Dot Pulse Loader ────────────────────────────────────────────────────────

const DotPulse = React.forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement>>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      role="status"
      aria-label="Se încarcă..."
      className={cn("inline-flex items-center gap-1.5", className)}
      {...props}
    >
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="size-2 rounded-full bg-blue-600 dark:bg-blue-400 animate-bounce"
          style={{ animationDelay: `${i * 0.15}s` }}
          aria-hidden="true"
        />
      ))}
      <span className="sr-only">Se încarcă...</span>
    </span>
  )
);
DotPulse.displayName = "DotPulse";

// ─── Skeleton ────────────────────────────────────────────────────────────────

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  rounded?: "sm" | "md" | "lg" | "full";
}

const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(
  ({ className, rounded = "md", ...props }, ref) => {
    const roundedClass = {
      sm: "rounded",
      md: "rounded-lg",
      lg: "rounded-2xl",
      full: "rounded-full",
    }[rounded];

    return (
      <div
        ref={ref}
        aria-hidden="true"
        className={cn(
          "animate-pulse bg-slate-200 dark:bg-slate-700",
          roundedClass,
          className
        )}
        {...props}
      />
    );
  }
);
Skeleton.displayName = "Skeleton";

// ─── Skeleton Card ───────────────────────────────────────────────────────────

const SkeletonCard = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn(
        "rounded-2xl border border-slate-200 dark:border-slate-800",
        "bg-white dark:bg-slate-900 p-6 space-y-4",
        className
      )}
      {...props}
    >
      <div className="flex items-center gap-3">
        <Skeleton rounded="full" className="size-10 shrink-0" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-5/6" />
      <Skeleton className="h-3 w-4/6" />
      <div className="flex gap-2 pt-1">
        <Skeleton className="h-8 w-20 rounded-lg" />
        <Skeleton className="h-8 w-20 rounded-lg" />
      </div>
    </div>
  )
);
SkeletonCard.displayName = "SkeletonCard";

// ─── Skeleton Text ───────────────────────────────────────────────────────────

interface SkeletonTextProps {
  lines?: number;
  className?: string;
  lastLineWidth?: string;
}

const SkeletonText = React.forwardRef<HTMLDivElement, SkeletonTextProps>(
  ({ lines = 3, className, lastLineWidth = "60%" }, ref) => (
    <div ref={ref} aria-hidden="true" className={cn("space-y-2", className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          className="h-3"
          style={{ width: i === lines - 1 ? lastLineWidth : "100%" }}
        />
      ))}
    </div>
  )
);
SkeletonText.displayName = "SkeletonText";

// ─── Full Page Loading Overlay ───────────────────────────────────────────────

export interface LoadingOverlayProps {
  visible?: boolean;
  label?: string;
  blur?: boolean;
  className?: string;
}

const LoadingOverlay = React.forwardRef<HTMLDivElement, LoadingOverlayProps>(
  ({ visible = true, label = "Se încarcă...", blur = true, className }, ref) => {
    if (!visible) return null;

    return (
      <div
        ref={ref}
        role="status"
        aria-live="polite"
        aria-label={label}
        className={cn(
          "fixed inset-0 z-[9999] flex flex-col items-center justify-center gap-6",
          "bg-white/80 dark:bg-slate-950/80",
          blur && "backdrop-blur-sm",
          "transition-opacity duration-300",
          className
        )}
      >
        {/* Gradient ring spinner */}
        <div className="relative size-16">
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-blue-600 via-violet-500 to-cyan-400 animate-spin" />
          <div className="absolute inset-[3px] rounded-full bg-white dark:bg-slate-950" />
          <div className="absolute inset-[6px] rounded-full bg-gradient-to-br from-blue-50 to-violet-50 dark:from-slate-900 dark:to-slate-900 flex items-center justify-center">
            <div className="size-4 rounded-full bg-gradient-to-br from-blue-600 to-violet-600 animate-pulse" />
          </div>
        </div>

        <div className="flex flex-col items-center gap-1">
          <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            {label}
          </span>
          <DotPulse />
        </div>

        <span className="sr-only">{label}</span>
      </div>
    );
  }
);
LoadingOverlay.displayName = "LoadingOverlay";

// ─── Inline Loading State ────────────────────────────────────────────────────

export interface LoadingStateProps {
  label?: string;
  description?: string;
  className?: string;
}

const LoadingState = React.forwardRef<HTMLDivElement, LoadingStateProps>(
  ({ label = "Se încarcă...", description, className }, ref) => (
    <div
      ref={ref}
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center gap-4 py-12 text-center",
        className
      )}
    >
      <Spinner size="lg" />
      <div className="space-y-1">
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">{label}</p>
        {description && (
          <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>
        )}
      </div>
    </div>
  )
);
LoadingState.displayName = "LoadingState";

export {
  Spinner,
  DotPulse,
  Skeleton,
  SkeletonCard,
  SkeletonText,
  LoadingOverlay,
  LoadingState,
};
