'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/auth.store'
import { AdminSidebar } from '@/components/layout/admin-sidebar'
import { notificationsAdminApi } from '@/lib/api'
import { Bell, Search, Download, Bot, Menu } from 'lucide-react'

export default function AdminLayout({
  children
}: {
  children: React.ReactNode
}) {
  const [isInitialized, setIsInitialized] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const router = useRouter()
  const { isAuthenticated, initialize } = useAuthStore()

  // Fetch notification count
  const fetchNotifCount = useCallback(async () => {
    try {
      const res = await notificationsAdminApi.list(1, 1)
      const data = (res.data as any)?.data ?? res.data
      setUnreadCount(data?.unreadCount ?? data?.total ?? 0)
    } catch { /* silent */ }
  }, [])

  useEffect(() => {
    if (!isInitialized || !isAuthenticated) return
    fetchNotifCount()
    const interval = setInterval(fetchNotifCount, 60_000)
    return () => clearInterval(interval)
  }, [isInitialized, isAuthenticated, fetchNotifCount])

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase()
      // Navigate to the most likely admin section based on the query
      if (q.includes('user') || q.includes('seeker') || q.includes('recruiter')) router.push('/users')
      else if (q.includes('job') || q.includes('posting')) router.push('/jobs')
      else if (q.includes('interview')) router.push('/interviews')
      else if (q.includes('offer')) router.push('/offers')
      else if (q.includes('company') || q.includes('partner')) router.push('/companies')
      else if (q.includes('report')) router.push('/reports')
      else if (q.includes('blog') || q.includes('post')) router.push('/blog')
      else if (q.includes('ai') || q.includes('agent')) router.push('/ai-health')
      else if (q.includes('course') || q.includes('learn')) router.push('/courses')
      else if (q.includes('audit') || q.includes('log')) router.push('/audit')
      else if (q.includes('setting')) router.push('/settings')
      else if (q.includes('revenue') || q.includes('money') || q.includes('billing')) router.push('/revenue')
      else router.push('/users')
      setSearchQuery('')
    }
  }

  useEffect(() => {
    initialize()
    setIsInitialized(true)
  }, [initialize])

  useEffect(() => {
    if (isInitialized && !isAuthenticated) {
      router.push('/login')
    }
  }, [isInitialized, isAuthenticated, router])

  if (!isInitialized) {
    return (
      <div className="flex h-screen items-center justify-center" style={{ backgroundColor: '#10141a' }}>
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: '#00E5FF', borderTopColor: 'transparent' }} />
          <p className="text-slate-400 text-sm">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: '#10141a', color: '#dfe2eb' }}>
      {/* Ambient */}
      <div className="fixed top-0 left-0 w-[500px] h-[500px] pointer-events-none z-0" style={{ background: 'radial-gradient(circle, rgba(0,229,255,0.02) 0%, transparent 70%)', filter: 'blur(80px)' }} />
      <div className="fixed bottom-0 right-0 w-[600px] h-[600px] pointer-events-none z-0" style={{ background: 'radial-gradient(circle, rgba(112,0,255,0.03) 0%, transparent 70%)', filter: 'blur(80px)' }} />

      <AdminSidebar mobileOpen={sidebarOpen} onMobileClose={() => setSidebarOpen(false)} />

      <div className="flex-1 ml-0 md:ml-64 flex flex-col min-h-screen">
        {/* Admin banner */}
        <div className="fixed top-0 left-0 md:left-64 right-0 z-40 flex items-center justify-between px-4 md:px-6 h-10 border-b border-white/10" style={{ background: 'linear-gradient(90deg, rgba(112,0,255,0.4), rgba(0,229,255,0.2))' }}>
          <div className="flex items-center gap-2">
            {/* Mobile hamburger */}
            <button
              className="md:hidden text-slate-300 hover:text-white transition-colors mr-2"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu size={18} />
            </button>
            <span className="text-xs font-bold font-label" style={{ color: '#00E5FF' }}>FOUNDER ADMIN — RESTRICTED ACCESS</span>
          </div>
          <span className="hidden sm:inline text-xs text-slate-400 font-label">
            {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </span>
        </div>

        {/* Topbar */}
        <header className="fixed top-10 left-0 md:left-64 right-0 z-40 flex items-center justify-between px-4 md:px-8 h-14 border-b border-white/5" style={{ backgroundColor: 'rgba(16,20,26,0.85)', backdropFilter: 'blur(16px)' }}>
          <div className="relative flex-1 md:flex-none">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              className="text-sm rounded-full py-2 pl-9 pr-4 w-full md:w-56 outline-none font-label"
              style={{ backgroundColor: '#0a0e14', border: '1px solid rgba(255,255,255,0.05)', color: '#dfe2eb' }}
              placeholder="Search admin..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onKeyDown={handleSearch}
            />
          </div>
          <div className="flex items-center gap-2 md:gap-3 ml-2">
            <button onClick={() => router.push('/ai-health')} className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-label hover:opacity-80 transition-opacity" style={{ backgroundColor: 'rgba(112,0,255,0.2)', border: '1px solid rgba(112,0,255,0.3)', color: '#d1bcff' }}>
              <Bot size={13} /> <span className="hidden md:inline">Deploy AI Agent</span>
            </button>
            <button onClick={() => router.push('/reports')} className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs text-slate-300 font-label border border-white/10 hover:border-white/20 transition-colors">
              <Download size={13} /> <span className="hidden md:inline">Export Report</span>
            </button>
            <button onClick={() => router.push('/notifications')} className="relative text-slate-400 hover:text-white transition-colors">
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-[9px] font-bold flex items-center justify-center" style={{ backgroundColor: '#00E5FF', color: '#001f24' }}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
            {/* System status dots */}
            <div className="flex items-center gap-1.5 ml-1 md:ml-2">
              <span className="w-2 h-2 rounded-full bg-green-400" title="API: OK" />
              <span className="w-2 h-2 rounded-full bg-green-400" title="DB: OK" />
              <span className="w-2 h-2 rounded-full bg-yellow-400" title="Search: Rebuilding" />
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 pt-24 relative z-10">
          {children}
        </main>
      </div>
    </div>
  )
}
