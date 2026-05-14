import React from 'react'
import { cn } from '@/lib/utils'
import { LucideIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface StatItem {
  title: string
  value: string | number
  icon: LucideIcon
  change?: number
  changeLabel?: string
  suffix?: string
  iconColor?: string
  iconBg?: string
  valueColor?: string
}

interface StatsOverviewProps {
  stats: StatItem[]
  columns?: 2 | 3 | 4
  className?: string
}

function StatCard({ stat }: { stat: StatItem }) {
  const {
    title,
    value,
    icon: Icon,
    change,
    changeLabel,
    suffix,
    iconColor = 'text-violet-400',
    iconBg = 'bg-violet-500/10',
    valueColor,
  } = stat

  const isPositive = change !== undefined && change > 0
  const isNegative = change !== undefined && change < 0
  const isNeutral = change !== undefined && change === 0

  return (
    <div className="bg-[#111827] border border-slate-800/60 rounded-2xl p-5 flex flex-col gap-3 hover:border-slate-700/60 transition-all duration-200">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-400">{title}</span>
        <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center', iconBg)}>
          <Icon size={18} className={iconColor} />
        </div>
      </div>

      <div className="flex items-end justify-between gap-2">
        <div>
          <span
            className={cn(
              'text-2xl font-bold',
              valueColor ?? 'text-white'
            )}
          >
            {typeof value === 'number' ? value.toLocaleString('ro-RO') : value}
          </span>
          {suffix && (
            <span className="ml-1.5 text-sm text-slate-500">{suffix}</span>
          )}
        </div>

        {change !== undefined && (
          <div
            className={cn(
              'flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-lg',
              isPositive && 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
              isNegative && 'bg-red-500/10 text-red-400 border border-red-500/20',
              isNeutral && 'bg-slate-700/50 text-slate-400 border border-slate-700'
            )}
          >
            {isPositive && <TrendingUp size={11} />}
            {isNegative && <TrendingDown size={11} />}
            {isNeutral && <Minus size={11} />}
            <span>
              {change > 0 ? '+' : ''}
              {change}%
            </span>
          </div>
        )}
      </div>

      {changeLabel && (
        <p className="text-xs text-slate-500">{changeLabel}</p>
      )}
    </div>
  )
}

const colsMap = {
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
}

export default function StatsOverview({ stats, columns = 4, className }: StatsOverviewProps) {
  return (
    <div className={cn('grid gap-4', colsMap[columns], className)}>
      {stats.map((stat, i) => (
        <StatCard key={i} stat={stat} />
      ))}
    </div>
  )
}

export type { StatItem }
