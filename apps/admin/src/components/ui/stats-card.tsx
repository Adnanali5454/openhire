import { ArrowUp, ArrowDown } from 'lucide-react'

interface StatsCardProps {
  title: string
  value: string | number
  change?: number
  icon?: React.ReactNode
  loading?: boolean
}

export function StatsCard({ title, value, change, icon, loading }: StatsCardProps) {
  if (loading) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <div className="h-4 w-24 bg-slate-200 rounded mb-4 animate-shimmer"></div>
        <div className="h-8 w-32 bg-slate-200 rounded animate-shimmer"></div>
      </div>
    )
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">{value}</p>
          {change !== undefined && (
            <div className={`mt-3 flex items-center gap-1 text-sm font-medium ${
              change > 0 ? 'text-green-600' : change < 0 ? 'text-red-600' : 'text-slate-500'
            }`}>
              {change > 0 ? (
                <ArrowUp className="h-4 w-4" />
              ) : change < 0 ? (
                <ArrowDown className="h-4 w-4" />
              ) : null}
              {Math.abs(change)}%
            </div>
          )}
        </div>
        {icon && <div className="text-slate-400">{icon}</div>}
      </div>
    </div>
  )
}
