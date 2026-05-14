"use client";

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const Tabs = TabsPrimitive.Root;

const tabsListVariants = cva(
  "inline-flex items-center",
  {
    variants: {
      variant: {
        underline: [
          "border-b border-slate-200 dark:border-slate-700",
          "w-full gap-0",
        ],
        pill: [
          "bg-slate-100 dark:bg-slate-800/80",
          "rounded-xl p-1 gap-1",
        ],
        card: [
          "bg-white dark:bg-slate-900",
          "border border-slate-200 dark:border-slate-700",
          "rounded-xl p-1 gap-1 shadow-sm",
        ],
      },
    },
    defaultVariants: {
      variant: "pill",
    },
  }
);

const tabsTriggerVariants = cva(
  [
    "inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium",
    "transition-all duration-200 ease-in-out",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1",
    "disabled:pointer-events-none disabled:opacity-50",
    "cursor-pointer select-none",
    "[&_svg]:size-4 [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        underline: [
          "px-4 py-2.5 text-sm -mb-px rounded-none border-b-2 border-transparent",
          "text-slate-500 dark:text-slate-400",
          "hover:text-slate-700 hover:border-slate-300 dark:hover:text-slate-200 dark:hover:border-slate-600",
          "data-[state=active]:text-blue-600 data-[state=active]:border-blue-600",
          "dark:data-[state=active]:text-blue-400 dark:data-[state=active]:border-blue-400",
        ],
        pill: [
          "px-4 py-2 text-sm rounded-lg",
          "text-slate-600 dark:text-slate-400",
          "hover:text-slate-900 hover:bg-white/60 dark:hover:text-slate-200 dark:hover:bg-slate-700/50",
          "data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm",
          "dark:data-[state=active]:bg-slate-700 dark:data-[state=active]:text-slate-100",
        ],
        card: [
          "px-4 py-2 text-sm rounded-lg",
          "text-slate-600 dark:text-slate-400",
          "hover:text-slate-900 hover:bg-slate-50 dark:hover:text-slate-200 dark:hover:bg-slate-800",
          "data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=active]:shadow-sm",
        ],
      },
    },
    defaultVariants: {
      variant: "pill",
    },
  }
);

// Context to pass variant down
const TabsVariantContext = React.createContext<"underline" | "pill" | "card">("pill");

export interface TabsListProps
  extends React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>,
    VariantProps<typeof tabsListVariants> {}

const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  TabsListProps
>(({ className, variant = "pill", children, ...props }, ref) => (
  <TabsVariantContext.Provider value={variant ?? "pill"}>
    <TabsPrimitive.List
      ref={ref}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    >
      {children}
    </TabsPrimitive.List>
  </TabsVariantContext.Provider>
));
TabsList.displayName = TabsPrimitive.List.displayName;

export interface TabsTriggerProps
  extends React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>,
    VariantProps<typeof tabsTriggerVariants> {}

const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  TabsTriggerProps
>(({ className, variant, ...props }, ref) => {
  const contextVariant = React.useContext(TabsVariantContext);
  const resolvedVariant = variant ?? contextVariant;

  return (
    <TabsPrimitive.Trigger
      ref={ref}
      className={cn(tabsTriggerVariants({ variant: resolvedVariant }), className)}
      {...props}
    />
  );
});
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;

const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn(
      "mt-4 outline-none",
      "focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:rounded-lg",
      "data-[state=inactive]:hidden",
      className
    )}
    {...props}
  />
));
TabsContent.displayName = TabsPrimitive.Content.displayName;

export { Tabs, TabsList, TabsTrigger, TabsContent };
