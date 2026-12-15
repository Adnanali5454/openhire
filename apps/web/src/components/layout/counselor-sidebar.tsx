'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { OpenHireLogo } from '@/components/ui/logo';
import {
  LayoutDashboard, Calendar, Users, DollarSign,
  User, Settings, LogOut,
} from 'lucide-react';

const navItems = [
  { label: 'Dashboard', href: '/counselor/dashboard', icon: LayoutDashboard },
  { label: 'Sessions', href: '/counselor/sessions', icon: Calendar },
  { label: 'Mentees', href: '/counselor/mentees', icon: Users },
  { label: 'Earnings', href: '/counselor/earnings', icon: DollarSign },
  { label: 'Profile', href: '/counselor/profile', icon: User },
  { label: 'Resources', href: '/counselor/resources', icon: Settings },
];

export default function CounselorSidebar() {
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
        <Link href="/counselor/dashboard">
          <OpenHireLogo height={28} />
        </Link>
      </div>

      {/* User card */}
      {user && (
        <div className="px-4 py-4 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          <div className="flex items-center gap-3 p-3 rounded-xl" style={{ backgroundColor: 'rgba(255,255,255,0.04)' }}>
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0" style={{ backgroundColor: 'rgba(16,185,129,0.2)', color: '#6ee7b7' }}>
              {user.firstName?.charAt(0)}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user.firstName} {user.lastName}</p>
              <p className="text-xs text-slate-500 truncate">Career Counselor</p>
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
                ? { backgroundColor: 'rgba(16,185,129,0.1)', color: '#6ee7b7' }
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
