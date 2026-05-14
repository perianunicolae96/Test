import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { formatDistanceToNow, format } from 'date-fns'
import { ro } from 'date-fns/locale'

/**
 * Merges class names using clsx and tailwind-merge to handle Tailwind conflicts.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}

/**
 * Formats a date value into a human-readable Romanian locale string.
 * @param date - Date object, ISO string, or timestamp number
 * @param formatStr - date-fns format string (default: 'dd MMM yyyy')
 */
export function formatDate(
  date: Date | string | number,
  formatStr: string = 'dd MMM yyyy'
): string {
  const d = typeof date === 'string' || typeof date === 'number' ? new Date(date) : date
  if (isNaN(d.getTime())) return 'Data invalidă'
  return format(d, formatStr, { locale: ro })
}

/**
 * Truncates a string to the given max length, appending an ellipsis if needed.
 * @param str - The string to truncate
 * @param maxLength - Maximum character length (default: 100)
 */
export function truncate(str: string, maxLength: number = 100): string {
  if (!str) return ''
  if (str.length <= maxLength) return str
  return str.slice(0, maxLength - 3).trimEnd() + '...'
}

/**
 * Generates a URL-friendly slug from a string.
 * Handles Romanian diacritics and special characters.
 * @param text - The text to slugify
 */
export function generateSlug(text: string): string {
  const romanianMap: Record<string, string> = {
    ă: 'a',
    â: 'a',
    î: 'i',
    ș: 's',
    ț: 't',
    Ă: 'a',
    Â: 'a',
    Î: 'i',
    Ș: 's',
    Ț: 't',
    ş: 's',
    ţ: 't',
    Ş: 's',
    Ţ: 't',
  }

  return text
    .split('')
    .map((char) => romanianMap[char] ?? char)
    .join('')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/**
 * Capitalizes the first letter of a string.
 * @param str - The string to capitalize
 */
export function capitalizeFirst(str: string): string {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1)
}

/**
 * Formats a number with Romanian locale separators.
 * @param num - The number to format
 * @param options - Intl.NumberFormat options
 */
export function formatNumber(
  num: number,
  options?: Intl.NumberFormatOptions
): string {
  if (isNaN(num)) return '0'
  return new Intl.NumberFormat('ro-RO', options).format(num)
}

/**
 * Returns a relative time string in Romanian (e.g., "acum 5 minute").
 * @param date - Date object, ISO string, or timestamp number
 */
export function timeAgo(date: Date | string | number): string {
  const d = typeof date === 'string' || typeof date === 'number' ? new Date(date) : date
  if (isNaN(d.getTime())) return 'dată invalidă'
  return formatDistanceToNow(d, { addSuffix: true, locale: ro })
}
