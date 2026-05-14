"use client";

import * as React from "react";
import * as ProgressPrimitive from "@radix-ui/react-progress";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const progressTrackVariants = cva(
  "relative w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800",
  {
    variants: {
      size: {
        xs: "h-1",
        sm: "h-1.5",
        md: "h-2.5",
        lg: "h-4",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

const progressFillVariants = cva(
  "h-full w-full flex-1 rounded-full transition-all duration-500 ease-out",
  {
    variants: {
      color: {
        blue: "bg-gradient-to-r from-blue-500 to-blue-600",
        purple: "bg-gradient-to-r from-violet-500 to-violet-600",
        cyan: "bg-gradient-to-r from-cyan-500 to-cyan-600",
        emerald: "bg-gradient-to-r from-emerald-500 to-emerald-600",
        amber: "bg-gradient-to-r from-amber-500 to-amber-600",
        red: "bg-gradient-to-r from-red-500 to-red-600",
        rainbow: "bg-gradient-to-r from-blue-500 via-violet-500 to-cyan-500",
      },
    },
    defaultVariants: {
      color: "blue",
    },
  }
);

export interface ProgressProps
  extends Omit<React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root>, "color">,
    VariantProps<typeof progressTrackVariants>,
    VariantProps<typeof progressFillVariants> {
  label?: string;
  showValue?: boolean;
  animated?: boolean;
}

const Progress = React.forwardRef<
  React.ElementRef<typeof ProgressPrimitive.Root>,
  ProgressProps
>(
  (
    {
      className,
      value = 0,
      size,
      color,
      label,
      showValue = false,
      animated = true,
      ...props
    },
    ref
  ) => {
    const safeValue = Math.min(100, Math.max(0, value ?? 0));

    return (
      <div className="flex flex-col gap-1.5 w-full">
        {(label || showValue) && (
          <div className="flex items-center justify-between">
            {label && (
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {label}
              </span>
            )}
            {showValue && (
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                {Math.round(safeValue)}%
              </span>
            )}
          </div>
        )}

        <ProgressPrimitive.Root
          ref={ref}
          value={safeValue}
          className={cn(progressTrackVariants({ size }), className)}
          aria-label={label}
          {...props}
        >
          <ProgressPrimitive.Indicator
            className={cn(
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              progressFillVariants({ color: color as any }),
              animated && "animate-in slide-in-from-left-full duration-700",
              // Shimmer effect
              "relative overflow-hidden",
              animated && [
                "after:absolute after:inset-0",
                "after:bg-gradient-to-r after:from-transparent after:via-white/20 after:to-transparent",
                "after:animate-[shimmer_2s_ease-in-out_infinite]",
              ]
            )}
            style={{ transform: `translateX(-${100 - safeValue}%)` }}
          />
        </ProgressPrimitive.Root>
      </div>
    );
  }
);

Progress.displayName = ProgressPrimitive.Root.displayName;

// Circular progress variant
interface CircularProgressProps {
  value?: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  label?: string;
  className?: string;
}

const CircularProgress = React.forwardRef<SVGSVGElement, CircularProgressProps>(
  (
    {
      value = 0,
      size = 64,
      strokeWidth = 6,
      color = "#2563EB",
      label,
      className,
    },
    ref
  ) => {
    const safeValue = Math.min(100, Math.max(0, value));
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (safeValue / 100) * circumference;

    return (
      <div className={cn("relative inline-flex items-center justify-center", className)}>
        <svg
          ref={ref}
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          aria-label={label}
          role="progressbar"
          aria-valuenow={safeValue}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          {/* Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-slate-100 dark:text-slate-800"
          />
          {/* Fill */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-500 ease-out"
          />
        </svg>
        <span className="absolute text-sm font-bold tabular-nums text-slate-700 dark:text-slate-200">
          {Math.round(safeValue)}%
        </span>
      </div>
    );
  }
);

CircularProgress.displayName = "CircularProgress";

export { Progress, CircularProgress };
