'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { OpenHireLogo } from '@/components/ui/logo';

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { isAuthenticated, user } = useAuth();

  return (
    <nav className="absolute top-0 left-0 right-0 z-40 px-6 py-5">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        {/* Logo */}
        <Link href="/">
          <OpenHireLogo height={34} />
        </Link>

        {/* Desktop nav links */}
        <div className="hidden md:flex items-center gap-6">
          <Link href="/features" className="text-slate-400 hover:text-white transition text-sm">Features</Link>
          <Link href="/pricing" className="text-slate-400 hover:text-white transition text-sm">Pricing</Link>
          <Link href="/blog" className="text-slate-400 hover:text-white transition text-sm">Blog</Link>
          <Link href="/jobs" className="text-slate-400 hover:text-white transition text-sm">Jobs</Link>
          <Link href="/companies" className="text-slate-400 hover:text-white transition text-sm">Companies</Link>
        </div>

        {/* Desktop right */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <Link href="/dashboard" className="text-slate-300 hover:text-white transition text-sm">Dashboard</Link>
              <Link href="/dashboard" className="px-5 py-2 rounded-xl text-sm font-bold transition-opacity hover:opacity-90" style={{ background: 'linear-gradient(135deg, #00E5FF, #00c8e0)', color: '#001f24' }}>
                {user?.firstName || 'Account'}
              </Link>
            </>
          ) : (
            <>
              <Link href="/sign-in" className="text-slate-300 hover:text-white transition text-sm">Sign In</Link>
              <Link
                href="/sign-up"
                className="px-5 py-2 rounded-xl text-sm font-bold transition-opacity hover:opacity-90"
                style={{ background: 'linear-gradient(135deg, #00E5FF, #00c8e0)', color: '#001f24' }}
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button className="md:hidden text-white" onClick={() => setIsOpen(!isOpen)} aria-label="Toggle menu" aria-expanded={isOpen}>
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden mt-4 rounded-2xl border p-4 space-y-1" style={{ backgroundColor: '#1c2026', borderColor: 'rgba(255,255,255,0.1)' }}>
          <Link href="/features" className="block text-slate-300 hover:text-white py-2 text-sm" onClick={() => setIsOpen(false)}>Features</Link>
          <Link href="/pricing" className="block text-slate-300 hover:text-white py-2 text-sm" onClick={() => setIsOpen(false)}>Pricing</Link>
          <Link href="/blog" className="block text-slate-300 hover:text-white py-2 text-sm" onClick={() => setIsOpen(false)}>Blog</Link>
          <Link href="/jobs" className="block text-slate-300 hover:text-white py-2 text-sm" onClick={() => setIsOpen(false)}>Jobs</Link>
          <Link href="/companies" className="block text-slate-300 hover:text-white py-2 text-sm" onClick={() => setIsOpen(false)}>Companies</Link>

          <div className="pt-2 border-t space-y-2" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
            {isAuthenticated ? (
              <Link href="/dashboard" className="block w-full text-center px-5 py-2.5 rounded-xl text-sm font-bold" style={{ background: 'linear-gradient(135deg, #00E5FF, #00c8e0)', color: '#001f24' }} onClick={() => setIsOpen(false)}>
                Dashboard
              </Link>
            ) : (
              <>
                <Link href="/sign-in" className="block text-slate-300 hover:text-white py-2 text-sm" onClick={() => setIsOpen(false)}>Sign In</Link>
                <Link href="/sign-up" className="block w-full text-center px-5 py-2.5 rounded-xl text-sm font-bold mt-1" style={{ background: 'linear-gradient(135deg, #00E5FF, #00c8e0)', color: '#001f24' }} onClick={() => setIsOpen(false)}>
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
