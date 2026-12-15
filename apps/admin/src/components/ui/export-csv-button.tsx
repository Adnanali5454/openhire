import { Download } from 'lucide-react'

interface ExportCSVButtonProps {
  data: Record<string, any>[]
  filename?: string
  columns?: string[]
}

export function ExportCSVButton({ data, filename = 'export.csv', columns }: ExportCSVButtonProps) {
  const handleExport = () => {
    if (data.length === 0) return

    const keys = columns || Object.keys(data[0])
    const header = keys.join(',')
    const rows = data.map(row =>
      keys.map(key => {
        const value = row[key]
        if (value === null || value === undefined) return ''
        if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
          return `"${value.replace(/"/g, '""')}"`
        }
        return String(value)
      }).join(',')
    )

    const csv = [header, ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <button
      onClick={handleExport}
      disabled={data.length === 0}
      className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
    >
      <Download className="h-4 w-4" />
      Export CSV
    </button>
  )
}
