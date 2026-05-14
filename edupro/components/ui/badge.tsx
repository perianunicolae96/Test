import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  [
    "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5",
    "text-xs font-semibold leading-none",
    "transition-colors duration-150 select-none",
    "[&_svg]:size-3 [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        default: [
          "bg-blue-100 text-blue-700 border border-blue-200",
          "dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800",
        ],
        success: [
          "bg-emerald-100 text-emerald-700 border border-emerald-200",
          "dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800",
        ],
        warning: [
          "bg-amber-100 text-amber-700 border border-amber-200",
          "dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800",
        ],
        danger: [
          "bg-red-100 text-red-700 border border-red-200",
          "dark:bg-red-950 dark:text-red-300 dark:border-red-800",
        ],
        info: [
          "bg-cyan-100 text-cyan-700 border border-cyan-200",
          "dark:bg-cyan-950 dark:text-cyan-300 dark:border-cyan-800",
        ],
        premium: [
          "bg-gradient-to-r from-violet-100 to-fuchsia-100 text-violet-700 border border-violet-200",
          "dark:from-violet-950 dark:to-fuchsia-950 dark:text-violet-300 dark:border-violet-800",
        ],
        outline: [
          "border border-slate-300 text-slate-600 bg-transparent",
          "dark:border-slate-600 dark:text-slate-400",
        ],
        solid: [
          "bg-slate-900 text-white border border-transparent",
          "dark:bg-white dark:text-slate-900",
        ],
      },
      size: {
        sm: "px-2 py-px text-[10px]",
        md: "px-2.5 py-0.5 text-xs",
        lg: "px-3 py-1 text-sm",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  dot?: boolean;
}

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant, size, dot = false, children, ...props }, ref) => {
    const dotColors: Record<string, string> = {
      default: "bg-blue-500",
      success: "bg-emerald-500",
      warning: "bg-amber-500",
      danger: "bg-red-500",
      info: "bg-cyan-500",
      premium: "bg-violet-500",
      outline: "bg-slate-500",
      solid: "bg-white",
    };

    const dotColor = dotColors[variant ?? "default"] ?? "bg-blue-500";

    return (
      <span
        ref={ref}
        className={cn(badgeVariants({ variant, size }), className)}
        {...props}
      >
        {dot && (
          <span
            className={cn("inline-block rounded-full size-1.5 shrink-0", dotColor)}
            aria-hidden="true"
          />
        )}
        {children}
      </span>
    );
  }
);

Badge.displayName = "Badge";

export { Badge, badgeVariants };
