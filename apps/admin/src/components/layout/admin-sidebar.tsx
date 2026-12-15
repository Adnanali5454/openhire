'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard, Users, DollarSign, Brain, ShoppingBag, BarChart3,
  AlertTriangle, Settings, TrendingUp, LogOut, HelpCircle, Briefcase, BookOpen,
  Tag, GraduationCap, X, FileText, Calendar, Gift, Bell, ClipboardList
} from 'lucide-react'
import { useAuthStore } from '@/store/auth.store'
import { OpenHireLogo } from '@/components/ui/logo'

const NAV_SECTIONS = [
  {
    label: 'Overview',
    items: [
      { label: 'Command Center', href: '/dashboard',     icon: LayoutDashboard },
    ],
  },
  {
    label: 'Operations',
    items: [
      { label: 'Applications',   href: '/applications', icon: ClipboardList },
      { label: 'Interviews',     href: '/interviews',   icon: Calendar },
      { label: 'Offers',         href: '/offers',       icon: Gift },
    ],
  },
  {
    label: 'People',
    items: [
      { label: 'Users',          href: '/users',        icon: Users },
      { label: 'Counselors',     href: '/counselors',   icon: GraduationCap },
      { label: 'Marketplace',    href: '/companies',    icon: ShoppingBag },
    ],
  },
  {
    label: 'Content',
    items: [
      { label: 'Jobs',           href: '/jobs',         icon: Briefcase },
      { label: 'Blog',           href: '/blog',         icon: BookOpen },
      { label: 'Courses',        href: '/courses',      icon: FileText },
    ],
  },
  {
    label: 'Business',
    items: [
      { label: 'Revenue',        href: '/revenue',      icon: DollarSign },
      { label: 'Discount Codes', href: '/discount-codes', icon: Tag },
      { label: 'Investor View',  href: '/subscriptions', icon: TrendingUp },
    ],
  },
  {
    label: 'AI & System',
    items: [
      { label: 'Oracle AI',      href: '/ai-health',    icon: Brain, badge: { text: 'Live', color: '#4ade80' } },
      { label: 'Notifications',  href: '/notifications', icon: Bell },
      { label: 'Analytics',      href: '/reports',      icon: BarChart3 },
      { label: 'System Alerts',  href: '/audit',        icon: AlertTriangle },
      { label: 'Platform Config', href: '/settings',    icon: Settings },
    ],
  },
]

interface AdminSidebarProps {
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

export function AdminSidebar({ mobileOpen = false, onMobileClose }: AdminSidebarProps) {
  const pathname = usePathname()
  const { logout, admin } = useAuthStore()

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/')

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={onMobileClose} />
      )}

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 w-64 z-50 flex flex-col border-r border-white/10 transform transition-transform duration-300 md:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ backgroundColor: 'rgba(28,32,38,0.97)', backdropFilter: 'blur(20px)' }}
      >
        {/* Logo */}
        <div className="px-5 pt-6 pb-4 flex items-center justify-between flex-shrink-0">
          <Link href="/dashboard">
            <OpenHireLogo height={28} />
          </Link>
          <button className="md:hidden text-slate-400 hover:text-white transition-colors" onClick={onMobileClose}>
            <X size={20} />
          </button>
        </div>

        {/* User Card */}
        <div className="mx-4 mb-4 p-3 rounded-xl border flex items-center gap-2 flex-shrink-0"
          style={{ background: 'linear-gradient(135deg, rgba(112,0,255,0.2), rgba(0,229,255,0.1))', borderColor: 'rgba(0,229,255,0.2)' }}>
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #00E5FF, #7000ff)' }}>
            {admin?.name?.charAt(0)?.toUpperCase() ?? 'A'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold font-headline text-white truncate">{admin?.name ?? 'Admin'}</p>
            <p className="text-xs text-slate-400">Administrator</p>
          </div>
          <span className="text-xs px-1.5 py-0.5 rounded-full font-bold flex-shrink-0"
            style={{ backgroundColor: 'rgba(0,229,255,0.2)', color: '#00E5FF', fontSize: '9px' }}>ADMIN</span>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2 overflow-y-auto pb-2">
          {NAV_SECTIONS.map((section) => (
            <div key={section.label} className="mb-1">
              <p className="px-4 py-2 text-xs font-bold font-label uppercase tracking-widest" style={{ color: '#374151' }}>
                {section.label}
              </p>
              {section.items.map((item) => {
                const Icon = item.icon
                const active = isActive(item.href)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onMobileClose}
                    className="w-full flex items-center gap-3 px-4 py-2 text-sm font-headline transition-all"
                    style={active ? {
                      color: '#00E5FF',
                      backgroundColor: 'rgba(0,229,255,0.1)',
                      borderRight: '3px solid #00E5FF',
                      borderRadius: '0 999px 999px 0',
                    } : {
                      color: '#94a3b8',
                      borderRight: '3px solid transparent',
                      borderRadius: '0 999px 999px 0',
                    }}
                  >
                    <Icon size={15} />
                    <span className="flex-1">{item.label}</span>
                    {(item as any).badge && (
                      <span className="text-white px-1.5 py-0.5 rounded-full font-bold"
                        style={{ backgroundColor: (item as any).badge.color, fontSize: '9px' }}>
                        {(item as any).badge.text}
                      </span>
                    )}
                  </Link>
                )
              })}
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-4 py-4 border-t border-white/5 flex-shrink-0">
          <div className="flex gap-4">
            <button className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors">
              <HelpCircle size={13} /> Help
            </button>
            <button
              onClick={() => { logout(); window.location.href = '/login'; }}
              className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors ml-auto"
            >
              <LogOut size={13} /> Logout
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
