'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { OpenHireLogo } from '@/components/ui/logo';
import NotificationBell from '@/components/notifications/notification-bell';
import {
  LayoutDashboard, BookOpen, Users, ClipboardCheck, Award, User,
  Calendar, CreditCard, FolderOpen, TrendingUp, Bell, Search, LogOut, HelpCircle,
  ChevronRight, Menu, X
} from 'lucide-react';

const learnerNav = [
  { label: 'Dashboard', href: '/counselor/dashboard', icon: LayoutDashboard },
  { label: 'SkillUp Courses', href: '/counselor/courses', icon: BookOpen },
  { label: 'Find a Mentor', href: '/counselor/mentors', icon: Users },
  { label: 'Assessments', href: '/counselor/assessments', icon: ClipboardCheck },
  { label: 'Certificates', href: '/counselor/certificates', icon: Award },
  { label: 'My Profile', href: '/counselor/profile', icon: User },
];

const mentorNav = [
  { label: 'Dashboard', href: '/counselor/mentor-dashboard', icon: LayoutDashboard },
  { label: 'My Mentees', href: '/counselor/mentees', icon: Users },
  { label: 'Sessions', href: '/counselor/sessions', icon: Calendar },
  { label: 'Resources', href: '/counselor/resources', icon: FolderOpen },
  { label: 'Earnings & Payouts', href: '/counselor/earnings', icon: CreditCard },
  { label: 'Mentor Profile', href: '/counselor/mentor-profile', icon: User },
];

export default function CounselorLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [activeRole, setActiveRole] = useState<'learner' | 'mentor'>('learner');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();

  const nav = activeRole === 'learner' ? learnerNav : mentorNav;

  // Derive display values from real auth user
  const fullName = user ? `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || user.email : 'User';
  const initials = user
    ? `${(user.firstName ?? '')[0] ?? ''}${(user.lastName ?? '')[0] ?? ''}`.toUpperCase() || '?'
    : '?';

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: '#10141a', color: '#dfe2eb' }}>
      {/* Ambient */}
      <div className="fixed top-0 left-0 w-[600px] h-[600px] pointer-events-none z-0" style={{ background: 'radial-gradient(circle, rgba(0,229,255,0.03) 0%, transparent 70%)', filter: 'blur(80px)' }} />
      <div className="fixed bottom-0 right-0 w-[700px] h-[700px] pointer-events-none z-0" style={{ background: 'radial-gradient(circle, rgba(112,0,255,0.04) 0%, transparent 70%)', filter: 'blur(80px)' }} />

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 bottom-0 w-64 z-50 flex flex-col border-r border-white/10 transform transition-transform duration-300 md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ backgroundColor: 'rgba(28,32,38,0.9)', backdropFilter: 'blur(20px)' }}
      >
        {/* Logo */}
        <div className="px-5 pt-6 pb-4 border-b border-white/5 flex items-center justify-between">
          <Link href="/counselor/dashboard">
            <OpenHireLogo height={28} />
          </Link>
          {/* Close button - mobile only */}
          <button
            className="md:hidden text-slate-400 hover:text-white transition-colors"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        {/* Role Switcher */}
        <div className="px-4 py-4">
          <div className="flex rounded-xl p-1 gap-1" style={{ backgroundColor: '#1c2026' }}>
            <button
              onClick={() => setActiveRole('learner')}
              className="flex-1 py-2 px-3 rounded-lg text-xs font-semibold font-headline transition-all"
              style={activeRole === 'learner' ? { backgroundColor: 'rgba(0,229,255,0.12)', color: '#00E5FF', border: '1px solid rgba(0,229,255,0.3)' } : { color: '#94a3b8', border: '1px solid transparent' }}
            >
              Learner View
            </button>
            <button
              onClick={() => setActiveRole('mentor')}
              className="flex-1 py-2 px-3 rounded-lg text-xs font-semibold font-headline transition-all"
              style={activeRole === 'mentor' ? { backgroundColor: 'rgba(0,229,255,0.12)', color: '#00E5FF', border: '1px solid rgba(0,229,255,0.3)' } : { color: '#94a3b8', border: '1px solid transparent' }}
            >
              Mentor View
            </button>
          </div>
        </div>

        {/* User info */}
        <div className="px-5 pb-4">
          {activeRole === 'learner' ? (
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-widest">Learner Dashboard</p>
              <p className="text-sm font-bold text-white mt-1">{fullName}</p>
              <p className="text-xs text-slate-400 mt-0.5">{user?.email ?? ''}</p>
            </div>
          ) : (
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-widest">Mentor Console</p>
              <p className="text-sm font-bold text-white mt-1">{fullName}</p>
              <p className="text-xs text-slate-400 mt-0.5">{user?.email ?? ''}</p>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 px-0 space-y-0.5">
          {nav.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/dashboard' && item.href !== '/mentor-dashboard' && pathname.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-3 px-6 py-3 text-sm transition-all"
                style={isActive ? {
                  color: '#00E5FF',
                  backgroundColor: 'rgba(0,229,255,0.1)',
                  borderRight: '2px solid #00E5FF',
                  boxShadow: '0 0 15px rgba(0,229,255,0.1)',
                } : {
                  color: '#94a3b8',
                  borderRight: '2px solid transparent',
                }}
              >
                <Icon size={16} />
                <span className="font-headline">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-white/5 space-y-1">
          {activeRole === 'learner' && (
            <div className="p-3 rounded-xl border mb-3" style={{ backgroundColor: 'rgba(209,188,255,0.07)', borderColor: 'rgba(209,188,255,0.2)' }}>
              <p className="text-xs font-bold uppercase tracking-wider" style={{ color: '#d1bcff' }}>Next Session</p>
              <p className="text-xs text-white font-medium mt-1">Your Counselor</p>
              <p className="text-xs text-slate-400">Check your sessions page</p>
            </div>
          )}
          <button onClick={() => window.open('mailto:support@example.com', '_blank')} className="flex items-center gap-3 px-1 py-2 text-xs text-slate-400 hover:text-white w-full transition-colors">
            <HelpCircle size={14} /> Support
          </button>
          <button onClick={async () => { await logout(); router.push('/sign-in'); }} className="flex items-center gap-3 px-1 py-2 text-xs text-slate-400 hover:text-white w-full transition-colors">
            <LogOut size={14} /> Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 ml-0 md:ml-64 flex flex-col min-h-screen">
        {/* Topbar */}
        <header className="fixed top-0 left-0 md:left-64 right-0 z-40 flex items-center justify-between px-4 md:px-8 h-14 border-b border-white/5" style={{ backgroundColor: 'rgba(16,20,26,0.85)', backdropFilter: 'blur(16px)' }}>
          {/* Hamburger - mobile only */}
          <button
            className="md:hidden mr-3 text-slate-400 hover:text-white transition-colors flex-shrink-0"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle sidebar"
          >
            <Menu size={22} />
          </button>

          <div className="relative flex-1 md:flex-none">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              className="text-sm rounded-full py-2 pl-9 pr-4 w-full md:w-56 outline-none font-label"
              style={{ backgroundColor: '#0a0e14', border: '1px solid rgba(255,255,255,0.05)', color: '#dfe2eb' }}
              placeholder="Search courses, mentors..."
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const q = (e.target as HTMLInputElement).value.trim().toLowerCase();
                  if (q.includes('mentor')) router.push('/counselor/mentors');
                  else if (q.includes('course')) router.push('/counselor/courses');
                  else if (q.includes('session')) router.push('/counselor/sessions');
                  else if (q.includes('earn')) router.push('/counselor/earnings');
                  else router.push('/counselor/courses');
                }
              }}
            />
          </div>
          <div className="flex items-center gap-3 md:gap-4 ml-2">
            <NotificationBell />
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold cursor-pointer" style={{ background: 'linear-gradient(135deg, rgba(0,229,255,0.3), rgba(209,188,255,0.3))', color: '#00E5FF' }}>
              {initials}
            </div>
            <div className="hidden sm:block">
              <p className="text-xs font-semibold text-white">{fullName}</p>
              <p className="text-xs text-slate-400">{activeRole === 'learner' ? 'Learner' : 'Counselor'}</p>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 pt-14 relative z-10">
          {children}
        </main>
      </div>
    </div>
  );
}
