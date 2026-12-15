'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/auth.store'
import { Loader2, ShieldCheck } from 'lucide-react'
import { OpenHireLogo } from '@/components/ui/logo'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const { login } = useAuthStore()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      router.push('/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden" style={{ backgroundColor: '#10141a' }}>
      {/* Ambient glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[500px] pointer-events-none" style={{ background: 'radial-gradient(ellipse, rgba(112,0,255,0.07) 0%, transparent 70%)', filter: 'blur(80px)' }} />
      <div className="absolute bottom-0 right-0 w-[500px] h-[400px] pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(0,229,255,0.05) 0%, transparent 70%)', filter: 'blur(80px)' }} />

      <div className="w-full max-w-md relative z-10">
        {/* Admin badge */}
        <div className="flex justify-center mb-6">
          <div className="flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold font-label" style={{ background: 'linear-gradient(90deg, rgba(112,0,255,0.3), rgba(0,229,255,0.2))', border: '1px solid rgba(112,0,255,0.3)', color: '#d1bcff' }}>
            <ShieldCheck size={12} /> FOUNDER ADMIN — RESTRICTED ACCESS
          </div>
        </div>

        <div className="rounded-2xl border p-8" style={{ backgroundColor: '#1c2026', borderColor: 'rgba(255,255,255,0.07)' }}>
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-2">
              <OpenHireLogo height={38} />
            </div>
            <p className="text-slate-400 text-sm">Admin Control Panel</p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl p-3 text-sm text-red-300" style={{ backgroundColor: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5 font-label">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="admin@example.com"
                className="w-full rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition"
                style={{ backgroundColor: '#262a31', border: '1px solid rgba(255,255,255,0.08)' }}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5 font-label">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition"
                style={{ backgroundColor: '#262a31', border: '1px solid rgba(255,255,255,0.08)' }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-opacity hover:opacity-90 disabled:opacity-50 mt-2"
              style={{ background: 'linear-gradient(135deg, #00E5FF, #00c8e0)', color: '#001f24' }}
            >
              {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Signing in…</> : 'Sign In'}
            </button>
          </form>

        </div>
      </div>
    </div>
  )
}
