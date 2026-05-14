"use client";

import * as React from "react";
import * as AvatarPrimitive from "@radix-ui/react-avatar";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const avatarVariants = cva(
  "relative inline-flex shrink-0 select-none overflow-hidden rounded-full",
  {
    variants: {
      size: {
        xs: "size-6 text-[10px]",
        sm: "size-8 text-xs",
        md: "size-10 text-sm",
        lg: "size-12 text-base",
        xl: "size-16 text-xl",
        "2xl": "size-24 text-3xl",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

const avatarFallbackColors = [
  "bg-blue-500",
  "bg-violet-500",
  "bg-cyan-500",
  "bg-emerald-500",
  "bg-amber-500",
  "bg-pink-500",
  "bg-indigo-500",
  "bg-teal-500",
];

function getAvatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return avatarFallbackColors[Math.abs(hash) % avatarFallbackColors.length];
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

export interface AvatarProps
  extends React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Root>,
    VariantProps<typeof avatarVariants> {
  src?: string;
  alt?: string;
  name?: string;
  fallback?: string;
  ring?: boolean;
  status?: "online" | "offline" | "away" | "busy";
}

const statusColors = {
  online: "bg-emerald-500",
  offline: "bg-slate-400",
  away: "bg-amber-500",
  busy: "bg-red-500",
};

const Avatar = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Root>,
  AvatarProps
>(
  (
    { className, size, src, alt, name, fallback, ring = false, status, ...props },
    ref
  ) => {
    const displayName = name ?? alt ?? "";
    const initials = fallback ?? (displayName ? getInitials(displayName) : "?");
    const fallbackBg = displayName ? getAvatarColor(displayName) : "bg-slate-500";

    return (
      <div className="relative inline-flex">
        <AvatarPrimitive.Root
          ref={ref}
          className={cn(
            avatarVariants({ size }),
            ring &&
              "ring-2 ring-white ring-offset-1 dark:ring-slate-900",
            className
          )}
          {...props}
        >
          <AvatarPrimitive.Image
            src={src}
            alt={alt ?? displayName}
            className="aspect-square size-full object-cover"
          />
          <AvatarPrimitive.Fallback
            className={cn(
              "flex size-full items-center justify-center font-semibold text-white",
              fallbackBg
            )}
            delayMs={src ? 600 : 0}
          >
            {initials}
          </AvatarPrimitive.Fallback>
        </AvatarPrimitive.Root>

        {status && (
          <span
            className={cn(
              "absolute bottom-0 right-0 block rounded-full ring-2 ring-white dark:ring-slate-900",
              statusColors[status],
              size === "xs" || size === "sm" ? "size-2" : "size-2.5"
            )}
            aria-label={`Status: ${status}`}
          />
        )}
      </div>
    );
  }
);
Avatar.displayName = "Avatar";

// Avatar group
export interface AvatarGroupProps {
  users: Array<{ src?: string; name?: string; alt?: string }>;
  max?: number;
  size?: VariantProps<typeof avatarVariants>["size"];
  className?: string;
}

const AvatarGroup = React.forwardRef<HTMLDivElement, AvatarGroupProps>(
  ({ users, max = 4, size = "md", className }, ref) => {
    const visible = users.slice(0, max);
    const remaining = users.length - max;

    const overlapClass = {
      xs: "-ml-1.5",
      sm: "-ml-2",
      md: "-ml-2.5",
      lg: "-ml-3",
      xl: "-ml-4",
      "2xl": "-ml-5",
    }[size ?? "md"];

    return (
      <div ref={ref} className={cn("flex items-center", className)}>
        {visible.map((user, i) => (
          <div key={i} className={cn(i !== 0 && overlapClass, "relative")}>
            <Avatar
              src={user.src}
              name={user.name}
              alt={user.alt}
              size={size}
              ring
            />
          </div>
        ))}
        {remaining > 0 && (
          <div
            className={cn(
              overlapClass,
              avatarVariants({ size }),
              "flex items-center justify-center bg-slate-200 dark:bg-slate-700",
              "font-semibold text-slate-600 dark:text-slate-300 ring-2 ring-white dark:ring-slate-900"
            )}
          >
            +{remaining}
          </div>
        )}
      </div>
    );
  }
);
AvatarGroup.displayName = "AvatarGroup";

export { Avatar, AvatarGroup };
