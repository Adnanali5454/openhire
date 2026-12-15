'use client'

import { ChevronUp, ChevronDown } from 'lucide-react'
import { useState } from 'react'

interface Column<T> {
  key: keyof T | string
  label: string
  sortable?: boolean
  render?: (value: any, row: T) => React.ReactNode
  width?: string
}

interface DataTableProps<T> {
  columns: Column<T>[]
  data: T[]
  loading?: boolean
  onRowClick?: (row: T) => void
  onSelect?: (rows: T[]) => void
  selectable?: boolean
  rowKey?: keyof T | string
  itemsPerPage?: number
}

export function DataTable<T extends Record<string, any>>({
  columns, data, loading, onRowClick, onSelect,
  selectable = false, rowKey = 'id', itemsPerPage = 20
}: DataTableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null)
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [selectedRows, setSelectedRows] = useState<Set<any>>(new Set())
  const [currentPage, setCurrentPage] = useState(1)

  const sortedData = [...data].sort((a, b) => {
    if (!sortKey) return 0
    const aVal = a[sortKey], bVal = b[sortKey]
    const cmp = aVal < bVal ? -1 : aVal > bVal ? 1 : 0
    return sortDir === 'asc' ? cmp : -cmp
  })

  const totalPages = Math.ceil(sortedData.length / itemsPerPage)
  const paginatedData = sortedData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  const toggleSort = (key: string) => {
    if (sortKey === key) setSortDir(sortDir === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('asc') }
  }

  const toggleRowSelection = (row: T) => {
    const key = row[rowKey as keyof T]
    const next = new Set(selectedRows)
    next.has(key) ? next.delete(key) : next.add(key)
    setSelectedRows(next)
    if (onSelect) onSelect(paginatedData.filter(r => next.has(r[rowKey as keyof T])))
  }

  const toggleAllRows = () => {
    const next = new Set(selectedRows)
    paginatedData.forEach(row => {
      const key = row[rowKey as keyof T]
      next.has(key) ? next.delete(key) : next.add(key)
    })
    setSelectedRows(next)
    if (onSelect) onSelect(paginatedData.filter(r => next.has(r[rowKey as keyof T])))
  }

  const borderColor = 'rgba(255,255,255,0.06)'
  const surfaceColor = '#1c2026'
  const headerBg = '#262a31'

  if (loading) {
    return (
      <div className="rounded-xl overflow-hidden border" style={{ border: `1px solid ${borderColor}`, backgroundColor: surfaceColor }}>
        {Array(5).fill(0).map((_, idx) => (
          <div key={idx} className="flex items-center gap-4 px-4 py-4 border-b" style={{ borderColor }}>
            <div className="h-4 w-4 rounded animate-pulse" style={{ backgroundColor: '#262a31' }} />
            <div className="flex-1 h-4 rounded animate-pulse" style={{ backgroundColor: '#262a31' }} />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl overflow-x-auto border" style={{ border: `1px solid ${borderColor}`, backgroundColor: surfaceColor }}>
        <table className="w-full">
          <thead>
            <tr className="border-b" style={{ borderColor, backgroundColor: headerBg }}>
              {selectable && (
                <th className="px-4 py-3 text-left">
                  <input
                    type="checkbox"
                    onChange={toggleAllRows}
                    checked={paginatedData.length > 0 && paginatedData.every(r => selectedRows.has(r[rowKey as keyof T]))}
                    className="rounded accent-cyan-400"
                  />
                </th>
              )}
              {columns.map((col) => (
                <th
                  key={String(col.key)}
                  className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors"
                  style={{ color: '#64748b', ...(col.width ? { width: col.width } : {}) }}
                  onClick={() => col.sortable && toggleSort(String(col.key))}
                  onMouseEnter={e => { if (col.sortable) (e.currentTarget as HTMLElement).style.color = '#94a3b8' }}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = '#64748b'}
                >
                  <div className="flex items-center gap-1.5">
                    {col.label}
                    {col.sortable && (
                      <span style={{ color: '#475569' }}>
                        {sortKey === String(col.key) && sortDir === 'asc' && <ChevronUp className="h-3.5 w-3.5" />}
                        {sortKey === String(col.key) && sortDir === 'desc' && <ChevronDown className="h-3.5 w-3.5" />}
                        {sortKey !== String(col.key) && <ChevronUp className="h-3.5 w-3.5 opacity-30" />}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((row) => (
              <tr
                key={String(row[rowKey as keyof T])}
                className="border-b transition-colors cursor-pointer"
                style={{ borderColor }}
                onClick={() => onRowClick && onRowClick(row)}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.backgroundColor = 'rgba(255,255,255,0.02)'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'}
              >
                {selectable && (
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={selectedRows.has(row[rowKey as keyof T])}
                      onChange={() => toggleRowSelection(row)}
                      className="rounded accent-cyan-400"
                    />
                  </td>
                )}
                {columns.map((col) => (
                  <td key={String(col.key)} className="px-4 py-3 text-sm text-slate-300">
                    {col.render ? col.render(row[String(col.key)], row) : String(row[String(col.key)] || '')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-slate-500 font-label">Page {currentPage} of {totalPages}</p>
          <div className="flex gap-1.5">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors hover:text-slate-200"
              style={{ border: `1px solid ${borderColor}`, backgroundColor: surfaceColor }}
            >
              Previous
            </button>
            {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className="rounded-lg px-3 py-1.5 text-xs font-medium transition-all"
                style={currentPage === page
                  ? { background: 'linear-gradient(135deg, #00E5FF, #00c8e0)', color: '#001f24' }
                  : { border: `1px solid ${borderColor}`, backgroundColor: surfaceColor, color: '#94a3b8' }
                }
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors hover:text-slate-200"
              style={{ border: `1px solid ${borderColor}`, backgroundColor: surfaceColor }}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
