import React from 'react'
import { cn } from '@/lib/utils'
import { LucideIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface StatsCardProps {
  title: string
  value: string | number
  icon: LucideIcon
  iconColor?: string
  iconBg?: string
  change?: number
  changeLabel?: string
  suffix?: string
  className?: string
}

export default function StatsCard({
  title,
  value,
  icon: Icon,
  iconColor = 'text-blue-600',
  iconBg = 'bg-blue-50 dark:bg-blue-900/20',
  change,
  changeLabel,
  suffix,
  className,
}: StatsCardProps) {
  const isPositive = change !== undefined && change > 0
  const isNegative = change !== undefined && change < 0
  const isNeutral = change === 0

  return (
    <div
      className={cn(
        'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col gap-3 shadow-sm hover:shadow-md transition-all duration-200',
        className
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</span>
        <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', iconBg)}>
          <Icon size={20} className={iconColor} />
        </div>
      </div>

      <div className="flex items-end justify-between gap-2">
        <div>
          <span className="text-2xl font-bold text-slate-900 dark:text-white">
            {typeof value === 'number' ? value.toLocaleString('ro-RO') : value}
          </span>
          {suffix && (
            <span className="ml-1 text-sm text-slate-500 dark:text-slate-400">{suffix}</span>
          )}
        </div>

        {change !== undefined && (
          <div
            className={cn(
              'flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-lg',
              isPositive && 'bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400',
              isNegative && 'bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400',
              isNeutral && 'bg-slate-50 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
            )}
          >
            {isPositive && <TrendingUp size={12} />}
            {isNegative && <TrendingDown size={12} />}
            {isNeutral && <Minus size={12} />}
            <span>
              {change > 0 ? '+' : ''}
              {change}%
            </span>
          </div>
        )}
      </div>

      {changeLabel && (
        <p className="text-xs text-slate-400 dark:text-slate-500">{changeLabel}</p>
      )}
    </div>
  )
}
