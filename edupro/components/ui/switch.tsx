"use client";

import * as React from "react";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const switchRootVariants = cva(
  [
    "peer inline-flex shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent",
    "transition-all duration-200 ease-in-out",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2",
    "disabled:cursor-not-allowed disabled:opacity-50",
    "data-[state=unchecked]:bg-slate-200 dark:data-[state=unchecked]:bg-slate-700",
  ],
  {
    variants: {
      size: {
        sm: "h-4 w-7",
        md: "h-5 w-9",
        lg: "h-6 w-11",
      },
      color: {
        blue: "data-[state=checked]:bg-blue-600 dark:data-[state=checked]:bg-blue-500",
        purple: "data-[state=checked]:bg-violet-600 dark:data-[state=checked]:bg-violet-500",
        emerald: "data-[state=checked]:bg-emerald-600 dark:data-[state=checked]:bg-emerald-500",
        cyan: "data-[state=checked]:bg-cyan-600 dark:data-[state=checked]:bg-cyan-500",
        amber: "data-[state=checked]:bg-amber-500",
        red: "data-[state=checked]:bg-red-600 dark:data-[state=checked]:bg-red-500",
      },
    },
    defaultVariants: {
      size: "md",
      color: "blue",
    },
  }
);

const switchThumbVariants = cva(
  [
    "pointer-events-none block rounded-full bg-white shadow-sm ring-0",
    "transition-transform duration-200 ease-in-out",
  ],
  {
    variants: {
      size: {
        sm: "size-3 data-[state=checked]:translate-x-3 data-[state=unchecked]:translate-x-0",
        md: "size-4 data-[state=checked]:translate-x-4 data-[state=unchecked]:translate-x-0",
        lg: "size-5 data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

export interface SwitchProps
  extends Omit<
    React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>,
    "children" | "color"
  >,
    VariantProps<typeof switchRootVariants> {
  label?: string;
  description?: string;
  labelPosition?: "left" | "right";
  containerClassName?: string;
}

const Switch = React.forwardRef<
  React.ElementRef<typeof SwitchPrimitive.Root>,
  SwitchProps
>(
  (
    {
      className,
      size,
      color,
      label,
      description,
      labelPosition = "right",
      containerClassName,
      id,
      disabled,
      ...props
    },
    ref
  ) => {
    const switchId = id ?? (label ? `switch-${label.toLowerCase().replace(/\s+/g, "-")}` : undefined);

    const switchEl = (
      <SwitchPrimitive.Root
        ref={ref}
        id={switchId}
        disabled={disabled}
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        className={cn(switchRootVariants({ size, color: color as any }), className)}
        {...props}
      >
        <SwitchPrimitive.Thumb className={cn(switchThumbVariants({ size }))} />
      </SwitchPrimitive.Root>
    );

    if (!label && !description) return switchEl;

    const labelEl = (
      <div className="flex flex-col gap-0.5">
        {label && (
          <label
            htmlFor={switchId}
            className={cn(
              "text-sm font-medium leading-none select-none",
              disabled
                ? "text-slate-400 dark:text-slate-600 cursor-not-allowed"
                : "text-slate-700 dark:text-slate-300 cursor-pointer"
            )}
          >
            {label}
          </label>
        )}
        {description && (
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
            {description}
          </p>
        )}
      </div>
    );

    return (
      <div
        className={cn(
          "flex items-center gap-3",
          description && "items-start",
          containerClassName
        )}
      >
        {labelPosition === "left" && labelEl}
        {switchEl}
        {labelPosition === "right" && labelEl}
      </div>
    );
  }
);
Switch.displayName = "Switch";

export { Switch };
