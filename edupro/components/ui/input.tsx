import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerClassName?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      containerClassName,
      label,
      error,
      hint,
      leftIcon,
      rightIcon,
      id,
      type = "text",
      disabled,
      ...props
    },
    ref
  ) => {
    const inputId = id ?? (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    return (
      <div className={cn("flex flex-col gap-1.5 w-full", containerClassName)}>
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-slate-700 dark:text-slate-300 select-none"
          >
            {label}
          </label>
        )}

        <div className="relative flex items-center">
          {leftIcon && (
            <div
              className={cn(
                "absolute left-3 flex items-center pointer-events-none",
                "text-slate-400 dark:text-slate-500 [&_svg]:size-4"
              )}
              aria-hidden="true"
            >
              {leftIcon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            type={type}
            disabled={disabled}
            aria-invalid={!!error}
            aria-describedby={
              error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined
            }
            className={cn(
              "w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-slate-900",
              "placeholder:text-slate-400",
              "transition-all duration-150",
              "focus:outline-none focus:ring-2 focus:ring-offset-0",
              "dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-600",

              // Normal state
              !error &&
                "border-slate-200 focus:border-blue-500 focus:ring-blue-500/20 dark:border-slate-700 dark:focus:border-blue-400",

              // Error state
              error &&
                "border-red-400 focus:border-red-500 focus:ring-red-500/20 dark:border-red-500 pr-10",

              // Disabled state
              disabled && "opacity-50 cursor-not-allowed bg-slate-50 dark:bg-slate-800",

              // Padding adjustments for icons
              leftIcon && "pl-10",
              rightIcon && !error && "pr-10",

              className
            )}
            {...props}
          />

          {rightIcon && !error && (
            <div
              className="absolute right-3 flex items-center pointer-events-none text-slate-400 dark:text-slate-500 [&_svg]:size-4"
              aria-hidden="true"
            >
              {rightIcon}
            </div>
          )}

          {error && (
            <div
              className="absolute right-3 flex items-center pointer-events-none text-red-500 [&_svg]:size-4"
              aria-hidden="true"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                className="size-4"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
          )}
        </div>

        {error && (
          <p
            id={`${inputId}-error`}
            className="text-xs font-medium text-red-500 dark:text-red-400 flex items-center gap-1"
            role="alert"
          >
            {error}
          </p>
        )}

        {hint && !error && (
          <p
            id={`${inputId}-hint`}
            className="text-xs text-slate-500 dark:text-slate-400"
          >
            {hint}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export { Input };
