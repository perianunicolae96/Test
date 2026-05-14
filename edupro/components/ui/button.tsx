"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold",
    "transition-all duration-200 ease-in-out",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500",
    "disabled:pointer-events-none disabled:opacity-50",
    "select-none cursor-pointer",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        default: [
          "bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-md shadow-blue-500/25",
          "hover:from-blue-500 hover:to-blue-600 hover:shadow-lg hover:shadow-blue-500/30 hover:-translate-y-0.5",
          "active:translate-y-0 active:shadow-md",
        ],
        secondary: [
          "bg-gradient-to-r from-violet-600 to-violet-700 text-white shadow-md shadow-violet-500/25",
          "hover:from-violet-500 hover:to-violet-600 hover:shadow-lg hover:shadow-violet-500/30 hover:-translate-y-0.5",
          "active:translate-y-0 active:shadow-md",
        ],
        outline: [
          "border-2 border-blue-600 text-blue-600 bg-transparent",
          "hover:bg-blue-50 hover:border-blue-700 hover:text-blue-700 dark:hover:bg-blue-950/30",
          "dark:border-blue-400 dark:text-blue-400 dark:hover:border-blue-300 dark:hover:text-blue-300",
        ],
        ghost: [
          "text-slate-700 bg-transparent",
          "hover:bg-slate-100 hover:text-slate-900",
          "dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100",
        ],
        destructive: [
          "bg-gradient-to-r from-red-600 to-red-700 text-white shadow-md shadow-red-500/25",
          "hover:from-red-500 hover:to-red-600 hover:shadow-lg hover:shadow-red-500/30 hover:-translate-y-0.5",
          "active:translate-y-0 active:shadow-md",
        ],
        link: [
          "text-blue-600 underline-offset-4 bg-transparent p-0 h-auto shadow-none rounded-none",
          "hover:underline hover:text-blue-700",
          "dark:text-blue-400 dark:hover:text-blue-300",
        ],
      },
      size: {
        sm: "h-8 px-3 text-xs rounded-lg gap-1.5 [&_svg]:size-3.5",
        md: "h-10 px-4 text-sm [&_svg]:size-4",
        lg: "h-12 px-6 text-base rounded-xl [&_svg]:size-5",
        xl: "h-14 px-8 text-lg rounded-2xl [&_svg]:size-6",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant, size, asChild = false, loading = false, children, disabled, ...props },
    ref
  ) => {
    const Comp = asChild ? Slot : "button";

    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <>
            <svg
              className="animate-spin size-4 shrink-0"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
            {children}
          </>
        ) : (
          children
        )}
      </Comp>
    );
  }
);

Button.displayName = "Button";

export { Button, buttonVariants };
