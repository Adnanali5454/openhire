'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { OpenHireLogo } from '@/components/ui/logo';
import {
  LayoutDashboard, Briefcase, KanbanSquare, Calendar,
  MessageSquare, BarChart2, Settings, LogOut, Users, Megaphone, ClipboardList,
} from 'lucide-react';

const navItems = [
  { label: 'Dashboard', href: '/recruiter/dashboard', icon: LayoutDashboard },
  { label: 'Manage Jobs', href: '/recruiter/manage-jobs', icon: ClipboardList },
  { label: 'Pipeline', href: '/recruiter/pipeline', icon: KanbanSquare },
  { label: 'Candidates', href: '/recruiter/candidates', icon: Users },
  { label: 'Requisitions', href: '/recruiter/requisitions', icon: Briefcase },
  { label: 'Interviews', href: '/recruiter/interviews', icon: Calendar },
  { label: 'Outreach', href: '/recruiter/outreach', icon: Megaphone },
  { label: 'Messages', href: '/messages', icon: MessageSquare },
  { label: 'Analytics', href: '/recruiter/analytics', icon: BarChart2 },
  { label: 'Settings', href: '/recruiter/settings', icon: Settings },
];

export default function RecruiterSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    router.push('/sign-in');
  };

  return (
    <aside className="w-64 flex flex-col h-screen sticky top-0 border-r" style={{ backgroundColor: '#131720', borderColor: 'rgba(255,255,255,0.06)' }}>
      {/* Logo */}
      <div className="px-6 py-5 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
        <Link href="/recruiter/dashboard">
          <OpenHireLogo height={28} />
        </Link>
      </div>

      {/* User card */}
      {user && (
        <div className="px-4 py-4 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          <div className="flex items-center gap-3 p-3 rounded-xl" style={{ backgroundColor: 'rgba(255,255,255,0.04)' }}>
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0" style={{ backgroundColor: 'rgba(112,0,255,0.2)', color: '#d1bcff' }}>
              {user.firstName?.charAt(0)}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user.firstName} {user.lastName}</p>
              <p className="text-xs text-slate-500 truncate">Recruiter</p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all"
              style={active
                ? { backgroundColor: 'rgba(209,188,255,0.1)', color: '#d1bcff' }
                : { color: '#94a3b8' }
              }
            >
              <Icon size={17} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Sign out */}
      <div className="px-3 py-4 border-t" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-red-400 hover:bg-red-400/5 transition-all"
        >
          <LogOut size={17} />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
