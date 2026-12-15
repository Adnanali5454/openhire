import { ReactNode } from 'react'

interface PageHeaderProps {
  title: string
  description?: string
  action?: {
    label: string
    onClick: () => void
    variant?: 'primary' | 'secondary'
  }
  secondaryAction?: {
    label: string
    onClick: () => void
  }
}

export function PageHeader({
  title,
  description,
  action,
  secondaryAction
}: PageHeaderProps) {
  return (
    <div className="mb-8 flex items-start justify-between">
      <div className="flex-1">
        <h1 className="text-3xl font-bold text-slate-900">{title}</h1>
        {description && <p className="mt-2 text-slate-600">{description}</p>}
      </div>
      <div className="flex gap-3">
        {secondaryAction && (
          <button
            onClick={secondaryAction.onClick}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
          >
            {secondaryAction.label}
          </button>
        )}
        {action && (
          <button
            onClick={action.onClick}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              action.variant === 'secondary'
                ? 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {action.label}
          </button>
        )}
      </div>
    </div>
  )
}
