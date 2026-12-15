'use client'

import { useAuthStore } from '@/store/auth.store'
import { LogOut } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface AdminHeaderProps {
  title?: string
  description?: string
}

export function AdminHeader({ title, description }: AdminHeaderProps) {
  const { admin, logout } = useAuthStore()
  const router = useRouter()

  const handleLogout = () => {
    logout()
    router.push('/login')
  }

  return (
    <div className="border-b border-white/5 px-8 py-4 flex items-center justify-between" style={{ backgroundColor: '#1c2026' }}>
      <div>
        {title && <h1 className="text-2xl font-bold text-white">{title}</h1>}
        {description && <p className="text-sm text-slate-400 mt-1">{description}</p>}
      </div>
      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="text-sm font-medium text-white">{admin?.name}</p>
          <p className="text-xs text-slate-400">{admin?.role}</p>
        </div>
        <div className="h-10 w-10 rounded-full flex items-center justify-center text-white font-semibold" style={{ background: 'linear-gradient(135deg, #00E5FF, #00b8cc)' }}>
          {admin?.name?.charAt(0)?.toUpperCase() ?? 'A'}
        </div>
        <button
          onClick={handleLogout}
          className="p-2 hover:bg-white/5 rounded-lg transition text-slate-400"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </div>
    </div>
  )
}
