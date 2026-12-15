export function TableSkeleton() {
  return (
    <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
      {Array(5).fill(0).map((_, idx) => (
        <div key={idx} className="flex items-center gap-4 px-4 py-4 border-b border-slate-200">
          <div className="h-4 w-4 bg-slate-200 rounded animate-shimmer"></div>
          <div className="flex-1 h-4 bg-slate-200 rounded animate-shimmer"></div>
          <div className="h-4 w-32 bg-slate-200 rounded animate-shimmer"></div>
        </div>
      ))}
    </div>
  )
}

export function StatsCardSkeleton() {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6">
      <div className="h-4 w-24 bg-slate-200 rounded mb-4 animate-shimmer"></div>
      <div className="h-8 w-32 bg-slate-200 rounded animate-shimmer"></div>
    </div>
  )
}

export function CardSkeleton() {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6">
      <div className="space-y-4">
        {Array(3).fill(0).map((_, idx) => (
          <div key={idx} className="h-4 bg-slate-200 rounded animate-shimmer"></div>
        ))}
      </div>
    </div>
  )
}

export function LineChartSkeleton() {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6">
      <div className="h-64 bg-slate-100 rounded animate-shimmer"></div>
    </div>
  )
}
