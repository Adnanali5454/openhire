'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Star, Briefcase, MapPin, Users, Loader2, AlertCircle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

const GRADIENT_COLORS = [
  { bg: 'rgba(0,229,255,0.15)', text: '#00E5FF' },
  { bg: 'rgba(209,188,255,0.15)', text: '#d1bcff' },
  { bg: 'rgba(16,185,129,0.15)', text: '#6ee7b7' },
  { bg: 'rgba(245,158,11,0.15)', text: '#fcd34d' },
  { bg: 'rgba(112,0,255,0.2)', text: '#d1bcff' },
  { bg: 'rgba(239,68,68,0.15)', text: '#fca5a5' },
];

function CompanySkeleton() {
  return (
    <div className="rounded-2xl border p-6 animate-pulse" style={{ backgroundColor: '#1c2026', borderColor: 'rgba(255,255,255,0.07)' }}>
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-xl" style={{ backgroundColor: 'rgba(255,255,255,0.07)' }} />
        <div className="space-y-2 flex-1">
          <div className="h-3 w-32 rounded" style={{ backgroundColor: 'rgba(255,255,255,0.07)' }} />
          <div className="h-2.5 w-20 rounded" style={{ backgroundColor: 'rgba(255,255,255,0.07)' }} />
        </div>
      </div>
      <div className="space-y-2 mb-4">
        <div className="h-2.5 w-40 rounded" style={{ backgroundColor: 'rgba(255,255,255,0.07)' }} />
        <div className="h-2.5 w-28 rounded" style={{ backgroundColor: 'rgba(255,255,255,0.07)' }} />
      </div>
      <div className="h-6 w-24 rounded" style={{ backgroundColor: 'rgba(255,255,255,0.07)' }} />
    </div>
  );
}

export default function CompaniesPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery), 400);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['companies', debouncedSearch],
    queryFn: async () => {
      const res = await api.get('/companies', {
        params: { search: debouncedSearch || undefined, limit: 50 },
      });
      const raw = (res.data as any)?.data ?? res.data;
      return Array.isArray(raw) ? raw : (raw?.companies ?? raw?.items ?? []);
    },
    staleTime: 120_000,
  });

  const companies: any[] = data ?? [];

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#10141a' }}>
      <div
        className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] pointer-events-none z-0"
        style={{ background: 'radial-gradient(ellipse, rgba(0,229,255,0.04) 0%, transparent 70%)', filter: 'blur(80px)' }}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
        {/* Header */}
        <div className="mb-10">
          <div
            className="inline-block px-3 py-1 rounded-full text-xs font-bold font-label mb-4"
            style={{ backgroundColor: 'rgba(0,229,255,0.1)', color: '#00E5FF', border: '1px solid rgba(0,229,255,0.2)' }}
          >
            COMPANIES
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white font-headline mb-2">
            Explore <span style={{ color: '#00E5FF' }}>Companies</span>
          </h1>
          <p className="text-slate-400">Discover top companies and their career opportunities</p>
        </div>

        {/* Search */}
        <div className="relative max-w-md mb-8">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            placeholder="Search companies..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm text-white placeholder-slate-500 outline-none transition"
            style={{ backgroundColor: '#1c2026', border: '1px solid rgba(255,255,255,0.07)' }}
          />
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="grid md:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => <CompanySkeleton key={i} />)}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <AlertCircle size={32} className="text-slate-500 mb-3" />
            <p className="text-slate-400">Failed to load companies. Please try again.</p>
          </div>
        ) : companies.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className="text-slate-400">
              {debouncedSearch ? `No companies found matching "${debouncedSearch}"` : 'No companies listed yet.'}
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-5">
            {companies.map((company: any, idx: number) => {
              const colorSet = GRADIENT_COLORS[idx % GRADIENT_COLORS.length];
              const initial = (company.name ?? 'C')[0].toUpperCase();
              const identifier = company.slug ?? company.id;
              const jobCount = company._count?.jobs ?? company.jobCount ?? 0;
              const location = company.location ?? company.city ?? '';
              const size = company.size ?? company.employeeCount ?? '';

              return (
                <Link key={company.id} href={`/companies/${identifier}`}>
                  <div
                    className="rounded-2xl border p-6 flex flex-col h-full transition-all hover:border-white/15 cursor-pointer group"
                    style={{ backgroundColor: '#1c2026', borderColor: 'rgba(255,255,255,0.07)' }}
                  >
                    <div className="flex items-center gap-3 mb-4">
                      {company.logo ? (
                        <img src={company.logo} alt={company.name} className="w-12 h-12 rounded-xl object-contain" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }} />
                      ) : (
                        <div
                          className="w-12 h-12 rounded-xl flex items-center justify-center text-xl font-bold flex-shrink-0"
                          style={{ backgroundColor: colorSet.bg, color: colorSet.text }}
                        >
                          {initial}
                        </div>
                      )}
                      <div>
                        <h3 className="font-bold text-white text-sm group-hover:text-cyan-300 transition-colors">{company.name}</h3>
                        {company.industry && <p className="text-xs text-slate-400">{company.industry}</p>}
                      </div>
                    </div>

                    <div className="space-y-1.5 mb-4">
                      {location && (
                        <p className="flex items-center gap-1.5 text-xs text-slate-400">
                          <MapPin size={11} /> {location}
                        </p>
                      )}
                      {size && (
                        <p className="flex items-center gap-1.5 text-xs text-slate-400">
                          <Users size={11} /> {size} employees
                        </p>
                      )}
                    </div>

                    {company.rating && (
                      <div className="flex items-center gap-1.5 mb-4">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} size={12} className={i < Math.floor(company.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-slate-600'} />
                        ))}
                        <span className="text-xs text-slate-500 ml-1">{company.rating}</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between mt-auto">
                      <div className="flex items-center gap-1 text-xs" style={{ color: '#00E5FF' }}>
                        <Briefcase size={11} /> {jobCount} open roles
                      </div>
                      <span
                        className="px-3 py-1.5 rounded-lg text-xs font-bold"
                        style={{ background: 'linear-gradient(135deg, #00E5FF, #00c8e0)', color: '#001f24' }}
                      >
                        View
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
