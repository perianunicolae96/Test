'use client'

import React, { useState, useMemo, useCallback } from 'react'
import { cn } from '@/lib/utils'
import {
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  ChevronLeft,
  ChevronRight,
  Search,
  MoreHorizontal,
  Check,
  Minus,
} from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────────────

export type SortDirection = 'asc' | 'desc' | null

export interface ColumnDef<T> {
  key: string
  header: string
  accessor: (row: T) => React.ReactNode
  sortable?: boolean
  sortValue?: (row: T) => string | number
  className?: string
  headerClassName?: string
  width?: string
}

export interface RowAction<T> {
  label: string
  icon?: React.ComponentType<{ size?: number; className?: string }>
  onClick: (row: T) => void
  variant?: 'default' | 'danger'
  disabled?: (row: T) => boolean
}

interface DataTableProps<T extends { id?: string }> {
  data: T[]
  columns: ColumnDef<T>[]
  rowActions?: RowAction<T>[]
  searchable?: boolean
  searchPlaceholder?: string
  searchKeys?: (keyof T)[]
  pageSize?: number
  selectable?: boolean
  onSelectionChange?: (selected: T[]) => void
  emptyMessage?: string
  loading?: boolean
  className?: string
  rowKey?: (row: T) => string
}

// ─── Sort Icon ────────────────────────────────────────────────────────────────

function SortIcon({ direction }: { direction: SortDirection }) {
  if (direction === 'asc') return <ChevronUp size={13} className="text-violet-400" />
  if (direction === 'desc') return <ChevronDown size={13} className="text-violet-400" />
  return <ChevronsUpDown size={13} className="text-slate-600" />
}

// ─── Row Actions Dropdown ────────────────────────────────────────────────────

function ActionsDropdown<T>({ row, actions }: { row: T; actions: RowAction<T>[] }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      <button
        onClick={(e) => {
          e.stopPropagation()
          setOpen((o) => !o)
        }}
        className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-slate-700 transition-colors"
      >
        <MoreHorizontal size={16} />
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 top-8 z-20 bg-[#1a2235] border border-slate-700/60 rounded-xl shadow-xl shadow-black/40 min-w-[160px] py-1 overflow-hidden">
            {actions.map((action, i) => {
              const Icon = action.icon
              const disabled = action.disabled?.(row) ?? false
              return (
                <button
                  key={i}
                  disabled={disabled}
                  onClick={(e) => {
                    e.stopPropagation()
                    setOpen(false)
                    if (!disabled) action.onClick(row)
                  }}
                  className={cn(
                    'flex items-center gap-2.5 w-full px-3 py-2 text-sm transition-colors',
                    disabled && 'opacity-40 cursor-not-allowed',
                    !disabled && action.variant === 'danger'
                      ? 'text-red-400 hover:bg-red-500/10 hover:text-red-300'
                      : !disabled
                        ? 'text-slate-300 hover:bg-slate-700/50 hover:text-white'
                        : ''
                  )}
                >
                  {Icon && <Icon size={14} />}
                  {action.label}
                </button>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}

// ─── Main DataTable ───────────────────────────────────────────────────────────

export default function DataTable<T extends { id?: string }>({
  data,
  columns,
  rowActions,
  searchable = true,
  searchPlaceholder = 'Caută...',
  searchKeys = [],
  pageSize: initialPageSize = 20,
  selectable = false,
  onSelectionChange,
  emptyMessage = 'Nu există date de afișat.',
  loading = false,
  className,
  rowKey,
}: DataTableProps<T>) {
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState<string | null>(null)
  const [sortDir, setSortDir] = useState<SortDirection>(null)
  const [page, setPage] = useState(1)
  const [pageSize] = useState(initialPageSize)
  const [selected, setSelected] = useState<Set<string>>(new Set())

  const getRowKey = useCallback(
    (row: T) => rowKey?.(row) ?? row.id ?? String(Math.random()),
    [rowKey]
  )

  // Filtered data
  const filtered = useMemo(() => {
    if (!search.trim() || searchKeys.length === 0) return data
    const q = search.toLowerCase()
    return data.filter((row) =>
      searchKeys.some((key) => {
        const val = row[key]
        return val != null && String(val).toLowerCase().includes(q)
      })
    )
  }, [data, search, searchKeys])

  // Sorted data
  const sorted = useMemo(() => {
    if (!sortKey || !sortDir) return filtered
    const col = columns.find((c) => c.key === sortKey)
    if (!col?.sortValue) return filtered
    return [...filtered].sort((a, b) => {
      const av = col.sortValue!(a)
      const bv = col.sortValue!(b)
      if (av < bv) return sortDir === 'asc' ? -1 : 1
      if (av > bv) return sortDir === 'asc' ? 1 : -1
      return 0
    })
  }, [filtered, sortKey, sortDir, columns])

  // Paginated data
  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize))
  const paginated = useMemo(
    () => sorted.slice((page - 1) * pageSize, page * pageSize),
    [sorted, page, pageSize]
  )

  const handleSort = (key: string) => {
    if (sortKey === key) {
      if (sortDir === 'asc') setSortDir('desc')
      else if (sortDir === 'desc') { setSortKey(null); setSortDir(null) }
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
    setPage(1)
  }

  const handleSearch = (value: string) => {
    setSearch(value)
    setPage(1)
  }

  // Selection helpers
  const allOnPageKeys = paginated.map(getRowKey)
  const allSelected = allOnPageKeys.length > 0 && allOnPageKeys.every((k) => selected.has(k))
  const someSelected = allOnPageKeys.some((k) => selected.has(k)) && !allSelected

  const toggleAll = () => {
    const next = new Set(selected)
    if (allSelected) allOnPageKeys.forEach((k) => next.delete(k))
    else allOnPageKeys.forEach((k) => next.add(k))
    setSelected(next)
    onSelectionChange?.(sorted.filter((r) => next.has(getRowKey(r))))
  }

  const toggleRow = (row: T) => {
    const k = getRowKey(row)
    const next = new Set(selected)
    if (next.has(k)) next.delete(k)
    else next.add(k)
    setSelected(next)
    onSelectionChange?.(sorted.filter((r) => next.has(getRowKey(r))))
  }

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      {/* Search bar */}
      {searchable && (
        <div className="relative max-w-sm">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full pl-9 pr-4 py-2 text-sm bg-[#111827] border border-slate-700/60 rounded-xl text-slate-200 placeholder-slate-600 focus:outline-none focus:border-violet-500/60 focus:ring-1 focus:ring-violet-500/30 transition-colors"
          />
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-800/60">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-800/60 bg-[#0d1117]">
              {selectable && (
                <th className="w-10 px-4 py-3">
                  <button
                    onClick={toggleAll}
                    className="w-4 h-4 rounded border border-slate-600 flex items-center justify-center hover:border-violet-500 transition-colors"
                  >
                    {allSelected && <Check size={10} className="text-violet-400" />}
                    {someSelected && <Minus size={10} className="text-slate-400" />}
                  </button>
                </th>
              )}
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={cn(
                    'px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap',
                    col.headerClassName,
                    col.sortable && 'cursor-pointer select-none hover:text-slate-300 transition-colors'
                  )}
                  style={col.width ? { width: col.width } : undefined}
                  onClick={col.sortable ? () => handleSort(col.key) : undefined}
                >
                  <div className="flex items-center gap-1.5">
                    {col.header}
                    {col.sortable && (
                      <SortIcon direction={sortKey === col.key ? sortDir : null} />
                    )}
                  </div>
                </th>
              ))}
              {rowActions && rowActions.length > 0 && (
                <th className="px-4 py-3 w-12" />
              )}
            </tr>
          </thead>

          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="border-b border-slate-800/40">
                  {selectable && <td className="px-4 py-3"><div className="h-4 w-4 bg-slate-800 rounded animate-pulse" /></td>}
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3">
                      <div className="h-4 bg-slate-800 rounded animate-pulse" style={{ width: '60%' }} />
                    </td>
                  ))}
                  {rowActions && <td className="px-4 py-3"><div className="h-4 w-4 bg-slate-800 rounded animate-pulse" /></td>}
                </tr>
              ))
            ) : paginated.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (selectable ? 1 : 0) + (rowActions ? 1 : 0)}
                  className="px-4 py-12 text-center text-slate-500"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              paginated.map((row) => {
                const key = getRowKey(row)
                const isSelected = selected.has(key)
                return (
                  <tr
                    key={key}
                    className={cn(
                      'border-b border-slate-800/40 transition-colors',
                      isSelected
                        ? 'bg-violet-500/5'
                        : 'hover:bg-slate-800/30'
                    )}
                  >
                    {selectable && (
                      <td className="px-4 py-3">
                        <button
                          onClick={() => toggleRow(row)}
                          className="w-4 h-4 rounded border border-slate-600 flex items-center justify-center hover:border-violet-500 transition-colors"
                        >
                          {isSelected && <Check size={10} className="text-violet-400" />}
                        </button>
                      </td>
                    )}
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={cn('px-4 py-3 text-slate-300', col.className)}
                      >
                        {col.accessor(row)}
                      </td>
                    ))}
                    {rowActions && rowActions.length > 0 && (
                      <td className="px-4 py-3">
                        <ActionsDropdown row={row} actions={rowActions} />
                      </td>
                    )}
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-500">
            {sorted.length} rezultate
            {search ? ` pentru "${search}"` : ''}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-1.5 rounded-lg border border-slate-700 text-slate-400 hover:text-white hover:border-slate-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft size={15} />
            </button>

            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum: number
                if (totalPages <= 5) {
                  pageNum = i + 1
                } else if (page <= 3) {
                  pageNum = i + 1
                } else if (page >= totalPages - 2) {
                  pageNum = totalPages - 4 + i
                } else {
                  pageNum = page - 2 + i
                }
                return (
                  <button
                    key={pageNum}
                    onClick={() => setPage(pageNum)}
                    className={cn(
                      'w-8 h-8 rounded-lg text-xs font-medium transition-colors',
                      page === pageNum
                        ? 'bg-violet-600 text-white'
                        : 'text-slate-400 hover:bg-slate-800 hover:text-white border border-slate-700'
                    )}
                  >
                    {pageNum}
                  </button>
                )
              })}
            </div>

            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="p-1.5 rounded-lg border border-slate-700 text-slate-400 hover:text-white hover:border-slate-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
