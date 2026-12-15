'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { OpenHireLogo } from '@/components/ui/logo';
import {
  LayoutDashboard, Briefcase, FileText, Heart, MessageSquare,
  Calendar, BookOpen, Settings, LogOut, Gift,
} from 'lucide-react';

const navItems = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Discover Jobs', href: '/discover', icon: Briefcase },
  { label: 'Applications', href: '/applications', icon: FileText },
  { label: 'Interviews', href: '/interviews', icon: Calendar },
  { label: 'Browse Jobs', href: '/jobs', icon: Heart },
  { label: 'Messages', href: '/messages', icon: MessageSquare },
  { label: 'Courses', href: '/courses', icon: BookOpen },
  { label: 'Offers', href: '/offers', icon: Gift },
  { label: 'Profile', href: '/profile', icon: Settings },
];

export default function DashboardSidebar() {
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
        <Link href="/dashboard">
          <OpenHireLogo height={28} />
        </Link>
      </div>

      {/* User card */}
      {user && (
        <div className="px-4 py-4 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          <div className="flex items-center gap-3 p-3 rounded-xl" style={{ backgroundColor: 'rgba(255,255,255,0.04)' }}>
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0" style={{ background: 'linear-gradient(135deg, #00E5FF, #00c8e0)', color: '#001f24' }}>
              {user.firstName?.charAt(0)}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user.firstName} {user.lastName}</p>
              <p className="text-xs text-slate-500 truncate">{user.email}</p>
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
                ? { backgroundColor: 'rgba(0,229,255,0.1)', color: '#00E5FF' }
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
