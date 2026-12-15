'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { OpenHireLogo } from '@/components/ui/logo';
import NotificationBell from '@/components/notifications/notification-bell';
import {
  LayoutDashboard,
  Briefcase,
  FileText,
  Calendar,
  User,
  Tag,
  BookOpen,
  Search,
  MessageSquare,
  LogOut,
  HelpCircle,
  Plus,
  Filter,
  Users,
  BarChart3,
  Mail,
  Settings,
  Brain,
  Menu,
  X,
} from 'lucide-react';

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  badge?: string;
}

interface PortalShellProps {
  children: React.ReactNode;
  role: 'seeker' | 'recruiter';
  userName?: string;
  userInitials?: string;
  userRole?: string;
}

const seekerNavItems: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
  { href: '/discover', label: 'Job Discovery', icon: <Search size={18} /> },
  { href: '/applications', label: 'Applications', icon: <FileText size={18} /> },
  { href: '/resume', label: 'Resume Builder', icon: <FileText size={18} /> },
  { href: '/courses', label: 'SkillUp', icon: <BookOpen size={18} /> },
  { href: '/interviews', label: 'Interviews', icon: <Calendar size={18} /> },
  { href: '/offers', label: 'Offers', icon: <Tag size={18} /> },
  { href: '/messages', label: 'Messages', icon: <MessageSquare size={18} /> },
  { href: '/counseling', label: 'Counseling', icon: <Users size={18} /> },
  { href: '/analytics', label: 'Analytics', icon: <BarChart3 size={18} /> },
  { href: '/profile', label: 'My Profile', icon: <User size={18} /> },
  { href: '/settings', label: 'Settings', icon: <Settings size={18} /> },
];

const recruiterNavItems: NavItem[] = [
  { href: '/recruiter/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
  { href: '/recruiter/pipeline', label: 'Hiring Pipeline', icon: <Filter size={18} /> },
  { href: '/recruiter/candidates', label: 'Candidates', icon: <Users size={18} /> },
  { href: '/recruiter/requisitions', label: 'Requisitions', icon: <Briefcase size={18} /> },
  { href: '/recruiter/interviews', label: 'Interviews', icon: <Calendar size={18} /> },
  { href: '/recruiter/analytics', label: 'Analytics', icon: <BarChart3 size={18} /> },
  { href: '/recruiter/outreach', label: 'Outreach', icon: <Mail size={18} /> },
  { href: '/recruiter/settings', label: 'Settings', icon: <Settings size={18} /> },
];

export function PortalShell({ children, role, userName = 'User', userInitials = 'U', userRole = 'Member' }: PortalShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();
  const navItems = role === 'seeker' ? seekerNavItems : recruiterNavItems;
  const [searchValue, setSearchValue] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (e) {
      // ignore API errors, clear local state regardless
    }
    router.push('/sign-in');
  };

  const isActive = (href: string) => {
    if (href === '/dashboard' && pathname === '/dashboard') return true;
    if (href === '/recruiter/dashboard' && pathname === '/recruiter/dashboard') return true;
    if (href !== '/dashboard' && href !== '/recruiter/dashboard' && pathname.startsWith(href)) return true;
    return false;
  };

  const sidebarContent = (
    <>
      {/* Logo */}
      <div className="px-5 mb-5 flex items-center justify-between">
        <Link href={role === 'recruiter' ? '/recruiter/dashboard' : '/dashboard'}>
          <OpenHireLogo height={28} />
        </Link>
        <button
          className="md:hidden text-slate-400 hover:text-white transition-colors"
          onClick={() => setSidebarOpen(false)}
        >
          <X size={20} />
        </button>
      </div>

      {/* User badge */}
      <div
        className="mx-4 mb-5 p-3 rounded-xl border border-white/5 flex items-center gap-2"
        style={{ backgroundColor: 'rgba(38,42,49,0.5)' }}
      >
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#00E5FF] to-[#7000ff] flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
          {userInitials}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold font-headline text-on-surface truncate">{userName}</p>
          <p className="text-xs text-slate-400 truncate">{userRole}</p>
        </div>
        <span className="w-2 h-2 rounded-full bg-green-400 flex-shrink-0"></span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-r-full text-sm font-medium font-headline transition-all ${
                active
                  ? 'nav-active'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.badge && (
                <span className="ml-auto text-xs bg-[#00E5FF] text-[#001f24] px-1.5 py-0.5 rounded-full font-bold">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom CTA */}
      <div className="px-4 mt-4">
        {role === 'seeker' ? (
          <Link
            href="/discover"
            onClick={() => setSidebarOpen(false)}
            className="w-full py-2.5 bg-gradient-to-r from-[#00E5FF] to-[#00b2cc] text-[#001f24] font-bold rounded-xl text-sm font-label hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
          >
            <Plus size={16} />
            AI Job Search
          </Link>
        ) : (
          <Link
            href="/recruiter/requisitions"
            onClick={() => setSidebarOpen(false)}
            className="w-full py-2.5 bg-gradient-to-r from-[#00E5FF] to-[#00b2cc] text-[#001f24] font-bold rounded-xl text-sm font-label hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
          >
            <Plus size={16} />
            New Requisition
          </Link>
        )}
        <div className="mt-3 pt-3 border-t border-white/5 flex gap-4">
          {/* Help button — opens mailto support */}
          <button
            onClick={() => window.open('mailto:support@example.com', '_blank')}
            className="text-slate-400 hover:text-white text-xs flex items-center gap-1 transition-colors"
          >
            <HelpCircle size={14} />
            Help
          </button>
          <button
            onClick={handleLogout}
            className="text-slate-400 hover:text-white text-xs flex items-center gap-1 transition-colors ml-auto"
          >
            <LogOut size={14} />
            Logout
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div style={{ backgroundColor: 'var(--background)', minHeight: '100vh' }}>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-full w-64 z-50 flex flex-col py-6 border-r border-white/10 backdrop-blur-xl transform transition-transform duration-300 md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ backgroundColor: 'rgba(28,32,38,0.85)' }}
      >
        {sidebarContent}
      </aside>

      {/* Top bar */}
      <header
        className="fixed top-0 left-0 md:left-64 right-0 z-40 h-16 px-4 md:px-8 flex items-center justify-between border-b border-white/5 backdrop-blur-md"
        style={{ backgroundColor: 'rgba(16,20,26,0.7)' }}
      >
        {/* Hamburger - mobile only */}
        <button
          className="md:hidden mr-3 text-slate-400 hover:text-white transition-colors flex-shrink-0"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label="Toggle sidebar"
        >
          <Menu size={22} />
        </button>

        <div className="relative flex-1 md:flex-none">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && searchValue.trim()) {
                const q = searchValue.trim().toLowerCase();
                if (role === 'seeker') {
                  if (q.includes('job') || q.includes('find')) router.push('/discover');
                  else if (q.includes('resume')) router.push('/resume');
                  else if (q.includes('interview')) router.push('/interviews');
                  else if (q.includes('course')) router.push('/courses');
                  else if (q.includes('message')) router.push('/messages');
                  else router.push('/discover');
                } else {
                  if (q.includes('candidate')) router.push('/recruiter/candidates');
                  else if (q.includes('job') || q.includes('posting')) router.push('/recruiter/manage-jobs');
                  else if (q.includes('interview')) router.push('/recruiter/interviews');
                  else if (q.includes('pipeline')) router.push('/recruiter/pipeline');
                  else router.push('/recruiter/candidates');
                }
                setSearchValue('');
              }
            }}
            className="border border-white/5 rounded-full py-2 pl-9 pr-4 w-full md:w-56 text-sm outline-none font-label text-on-surface placeholder-slate-500 focus:border-[#00E5FF]/40 transition-colors"
            style={{ backgroundColor: 'var(--surface-container-lowest)' }}
            placeholder={role === 'seeker' ? 'Search anything...' : 'Search candidates, jobs...'}
          />
        </div>

        <div className="flex items-center gap-2 md:gap-4 ml-2">
          {role === 'seeker' ? (
            <span className="hidden sm:inline text-xs text-slate-400 font-label">
              OpenHire Score
            </span>
          ) : (
            <span className="hidden sm:inline text-xs text-slate-400 font-label">
              TTH: <span className="text-[#00E5FF] font-bold">— days</span>
            </span>
          )}

          {/* Notifications bell — uses real API-backed component */}
          <NotificationBell />

          {role === 'seeker' && (
            <Link
              href="/messages"
              className="text-slate-400 hover:text-white transition-colors"
              aria-label="Messages"
            >
              <MessageSquare size={20} />
            </Link>
          )}

          {role === 'seeker' ? (
            <Link
              href="/discover"
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-label transition-colors border border-[#7000ff]/30 text-secondary hover:bg-[#7000ff]/30"
              style={{ backgroundColor: 'rgba(112,0,255,0.15)' }}
            >
              <Brain size={14} />
              <span className="hidden md:inline">AI Job Search</span>
              <span className="md:hidden">AI</span>
            </Link>
          ) : (
            <button
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-label transition-colors border border-[#7000ff]/30 text-secondary hover:bg-[#7000ff]/30"
              style={{ backgroundColor: 'rgba(112,0,255,0.15)' }}
              onClick={() => router.push('/recruiter/analytics')}
              aria-label="OpenHire AI"
            >
              <Brain size={14} />
              <span className="hidden md:inline">OpenHire AI</span>
              <span className="md:hidden">AI</span>
            </button>
          )}
        </div>
      </header>

      {/* Main content */}
      <main className="ml-0 md:ml-64 pt-16 min-h-screen" style={{ backgroundColor: 'var(--background)' }}>
        {children}
      </main>
    </div>
  );
}
