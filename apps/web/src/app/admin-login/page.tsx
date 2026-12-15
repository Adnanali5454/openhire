'use client';

import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';

/**
 * Fallback page shown to ADMIN users when NEXT_PUBLIC_ADMIN_URL is not
 * configured in Railway. In production this should never appear — set
 * NEXT_PUBLIC_ADMIN_URL to your admin service URL in the Railway web service.
 */
export default function AdminLoginFallback() {
  const adminUrl = process.env.NEXT_PUBLIC_ADMIN_URL;

  // If the env var is set, immediately redirect
  if (typeof window !== 'undefined' && adminUrl) {
    window.location.href = adminUrl;
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#10141a' }}>
      <div className="rounded-2xl border p-10 max-w-md w-full text-center" style={{ backgroundColor: '#1c2026', borderColor: 'rgba(239,68,68,0.3)' }}>
        <ShieldAlert size={48} className="mx-auto mb-4 text-red-400" />
        <h1 className="text-xl font-bold text-white mb-2">Admin Portal</h1>
        <p className="text-slate-400 text-sm mb-6">
          The admin panel is a separate service. Contact your system administrator or
          set <code className="text-cyan-400">NEXT_PUBLIC_ADMIN_URL</code> in Railway
          to point to the deployed admin service.
        </p>
        <Link
          href="/sign-in"
          className="inline-block px-6 py-2.5 rounded-xl text-sm font-bold transition-opacity hover:opacity-90"
          style={{ background: 'linear-gradient(135deg, #00E5FF, #00c8e0)', color: '#001f24' }}
        >
          Back to Sign In
        </Link>
      </div>
    </div>
  );
}
