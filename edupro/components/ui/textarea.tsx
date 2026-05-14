"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
  maxLength?: number;
  showCharCount?: boolean;
  autoResize?: boolean;
  containerClassName?: string;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      containerClassName,
      label,
      error,
      hint,
      maxLength,
      showCharCount = false,
      autoResize = false,
      id,
      disabled,
      value,
      defaultValue,
      onChange,
      rows = 4,
      ...props
    },
    ref
  ) => {
    const textareaId = id ?? (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    // Internal value tracking for char count and auto-resize
    const [internalValue, setInternalValue] = React.useState<string>(
      (defaultValue as string) ?? ""
    );
    const isControlled = value !== undefined;
    const currentValue = isControlled ? (value as string) : internalValue;
    const charCount = currentValue?.length ?? 0;

    const internalRef = React.useRef<HTMLTextAreaElement>(null);
    const resolvedRef = (ref as React.RefObject<HTMLTextAreaElement>) ?? internalRef;

    const adjustHeight = React.useCallback(() => {
      if (!autoResize || !resolvedRef.current) return;
      resolvedRef.current.style.height = "auto";
      resolvedRef.current.style.height = `${resolvedRef.current.scrollHeight}px`;
    }, [autoResize, resolvedRef]);

    React.useEffect(() => {
      adjustHeight();
    }, [currentValue, adjustHeight]);

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      if (!isControlled) {
        setInternalValue(e.target.value);
      }
      onChange?.(e);
      if (autoResize) adjustHeight();
    };

    const showCounter = showCharCount || maxLength !== undefined;
    const isOverLimit = maxLength !== undefined && charCount > maxLength;

    return (
      <div className={cn("flex flex-col gap-1.5 w-full", containerClassName)}>
        {label && (
          <label
            htmlFor={textareaId}
            className="text-sm font-medium text-slate-700 dark:text-slate-300 select-none"
          >
            {label}
          </label>
        )}

        <div className="relative">
          <textarea
            ref={resolvedRef}
            id={textareaId}
            rows={autoResize ? 1 : rows}
            disabled={disabled}
            maxLength={maxLength}
            value={value}
            defaultValue={!isControlled ? defaultValue : undefined}
            onChange={handleChange}
            aria-invalid={!!error}
            aria-describedby={
              error
                ? `${textareaId}-error`
                : hint
                ? `${textareaId}-hint`
                : undefined
            }
            className={cn(
              "w-full rounded-xl border bg-white px-4 py-3 text-sm text-slate-900",
              "placeholder:text-slate-400",
              "transition-all duration-150",
              "focus:outline-none focus:ring-2 focus:ring-offset-0",
              "dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-600",
              "resize-y",
              autoResize && "resize-none overflow-hidden",
              showCounter && "pb-8",

              !error &&
                "border-slate-200 focus:border-blue-500 focus:ring-blue-500/20 dark:border-slate-700 dark:focus:border-blue-400",
              error &&
                "border-red-400 focus:border-red-500 focus:ring-red-500/20 dark:border-red-500",
              disabled &&
                "opacity-50 cursor-not-allowed bg-slate-50 dark:bg-slate-800 resize-none",
              className
            )}
            {...props}
          />

          {showCounter && (
            <div
              className={cn(
                "absolute bottom-2.5 right-3 text-[11px] font-medium tabular-nums pointer-events-none select-none",
                isOverLimit
                  ? "text-red-500"
                  : charCount > (maxLength ?? Infinity) * 0.9
                  ? "text-amber-500"
                  : "text-slate-400 dark:text-slate-600"
              )}
              aria-live="polite"
              aria-atomic="true"
            >
              {maxLength !== undefined ? `${charCount}/${maxLength}` : charCount}
            </div>
          )}
        </div>

        {error && (
          <p
            id={`${textareaId}-error`}
            className="text-xs font-medium text-red-500 dark:text-red-400"
            role="alert"
          >
            {error}
          </p>
        )}

        {hint && !error && (
          <p
            id={`${textareaId}-hint`}
            className="text-xs text-slate-500 dark:text-slate-400"
          >
            {hint}
          </p>
        )}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";

export { Textarea };
