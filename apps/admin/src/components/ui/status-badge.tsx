import { getStatusColor } from '@/lib/utils'

interface StatusBadgeProps {
  status: string
  variant?: 'default' | 'outline'
}

export function StatusBadge({ status, variant = 'default' }: StatusBadgeProps) {
  const colorClass = getStatusColor(status)

  if (variant === 'outline') {
    return (
      <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium border ${colorClass.replace('bg-', 'border-').split(' ')[0]}`}>
        {status}
      </span>
    )
  }

  return (
    <span className={`badge ${colorClass}`}>
      {status}
    </span>
  )
}
