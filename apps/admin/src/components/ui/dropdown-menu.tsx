import { ChevronDown } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'

interface MenuItemProps {
  label: string
  onClick: () => void
  variant?: 'default' | 'danger'
}

interface DropdownMenuProps {
  items: MenuItemProps[]
  label?: string
  icon?: React.ReactNode
}

export function DropdownMenu({ items, label = '⋮', icon }: DropdownMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
      >
        {icon || label}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-1 w-48 rounded-lg border border-slate-200 bg-white shadow-lg z-10">
          {items.map((item, idx) => (
            <button
              key={idx}
              onClick={() => {
                item.onClick()
                setIsOpen(false)
              }}
              className={`block w-full text-left px-4 py-2 text-sm transition ${
                item.variant === 'danger'
                  ? 'text-red-600 hover:bg-red-50'
                  : 'text-slate-700 hover:bg-slate-50'
              } ${idx === 0 ? 'rounded-t-lg' : ''} ${idx === items.length - 1 ? 'rounded-b-lg' : 'border-b border-slate-100'}`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
