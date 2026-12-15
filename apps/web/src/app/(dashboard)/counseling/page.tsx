'use client';

import React from 'react';
import { Star, AlertCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, counselingApi } from '@/lib/api';

function CounselorSkeleton() {
  return (
    <div className="rounded-2xl p-5 border border-white/5 animate-pulse" style={{ backgroundColor: 'var(--surface-container)' }}>
      <div className="flex gap-3 mb-4">
        <div className="w-12 h-12 rounded-full" style={{ backgroundColor: 'var(--surface-container-high)' }} />
        <div className="flex-1 space-y-2">
          <div className="h-3 w-32 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
          <div className="h-2.5 w-24 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
        </div>
      </div>
      <div className="h-6 w-20 rounded-full mb-3" style={{ backgroundColor: 'var(--surface-container-high)' }} />
      <div className="flex justify-between">
        <div className="h-5 w-16 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
        <div className="h-8 w-16 rounded-xl" style={{ backgroundColor: 'var(--surface-container-high)' }} />
      </div>
    </div>
  );
}

const GRADIENTS = [
  'from-[#00E5FF] to-blue-600',
  'from-purple-500 to-[#7000ff]',
  'from-green-500 to-emerald-700',
  'from-orange-400 to-amber-600',
];

export default function CounselingPage() {
  const queryClient = useQueryClient();
  const [bookingId, setBookingId] = React.useState<string | null>(null);

  const bookMutation = useMutation({
    mutationFn: (counselorId: string) => counselingApi.bookSession({ counselorId }),
    onSuccess: () => {
      toast.success('Session booked! Check your sessions below.');
      queryClient.invalidateQueries({ queryKey: ['counseling-sessions'] });
      setBookingId(null);
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message ?? 'Failed to book session. The counselor may not have availability set up yet.');
      setBookingId(null);
    },
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ['counselors'],
    queryFn: () => api.get('/counseling').then((r: any) => {
      const d = r.data?.data;
      return Array.isArray(d) ? d : (d?.counselors ?? d?.items ?? []);
    }),
    staleTime: 120_000,
  });

  const { data: sessionsData, isLoading: sessionsLoading } = useQuery({
    queryKey: ['counseling-sessions'],
    queryFn: () => api.get('/counseling/sessions').then((r: any) => {
      const d = r.data?.data;
      return Array.isArray(d) ? d : (d?.sessions ?? d?.items ?? []);
    }),
    staleTime: 60_000,
  });

  const counselors: any[] = Array.isArray(data) ? data : [];
  const sessions: any[] = Array.isArray(sessionsData) ? sessionsData : [];

  return (
    <div className="p-4 md:p-8">
      <div className="mb-6">
        <h2 className="text-xl md:text-2xl font-bold font-headline" style={{ color: 'var(--on-surface)' }}>Career Counseling</h2>
        <p className="text-slate-400 text-sm mt-1">Get guidance from experienced career coaches</p>
      </div>

      {isError && (
        <div className="rounded-2xl p-4 border border-red-500/20 mb-6 flex items-center gap-3" style={{ backgroundColor: 'var(--surface-container)' }}>
          <AlertCircle size={16} className="text-red-400 flex-shrink-0" />
          <p className="text-sm text-red-400">Failed to load counselors. Please try refreshing.</p>
        </div>
      )}

      {/* Counselor Grid */}
      <h3 className="text-xs font-semibold font-headline mb-4 text-slate-400 uppercase tracking-wider">Available Counselors</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {isLoading
          ? Array.from({ length: 3 }).map((_, i) => <CounselorSkeleton key={i} />)
          : counselors.length === 0 && !isError
          ? (
            <div className="col-span-3 rounded-2xl p-10 border border-white/5 text-center" style={{ backgroundColor: 'var(--surface-container)' }}>
              <AlertCircle size={28} className="mx-auto mb-3 text-slate-500" />
              <p className="text-slate-400 text-sm">No counselors available right now. Check back soon.</p>
            </div>
          )
          : counselors.map((counselor: any, idx: number) => {
            const name = counselor.user
              ? `${counselor.user.firstName ?? ''} ${counselor.user.lastName ?? ''}`.trim()
              : counselor.name ?? 'Counselor';
            const initial = name[0]?.toUpperCase() ?? 'C';
            const gradient = GRADIENTS[idx % GRADIENTS.length];
            const specialty = counselor.specialty ?? counselor.expertise ?? counselor.title ?? 'Career Coach';
            const rating = counselor.rating ?? counselor.averageRating ?? null;
            const reviewCount = counselor.reviewCount ?? counselor.reviews ?? 0;
            const price = counselor.hourlyRate ?? counselor.price ?? null;
            const availability = counselor.availability ?? counselor.nextAvailableSlot ?? null;

            return (
              <div
                key={counselor.id}
                className="rounded-2xl p-5 border border-white/5 hover:border-[#00E5FF]/20 transition-colors"
                style={{ backgroundColor: 'var(--surface-container)' }}
              >
                <div className="flex items-center gap-3 mb-4">
                  {counselor.avatarUrl ? (
                    <img src={counselor.avatarUrl} alt={name} className="w-12 h-12 rounded-full object-cover border border-white/10" />
                  ) : (
                    <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center text-white font-bold text-lg`}>
                      {initial}
                    </div>
                  )}
                  <div>
                    <p className="font-semibold font-headline text-sm" style={{ color: 'var(--on-surface)' }}>{name}</p>
                    <p className="text-xs text-slate-400">{specialty}</p>
                  </div>
                </div>

                {rating !== null && (
                  <div className="flex items-center gap-1.5 mb-3">
                    {[1, 2, 3, 4, 5].map(i => (
                      <Star key={i} size={12} className={i <= Math.round(rating) ? 'text-yellow-400 fill-yellow-400' : 'text-slate-600'} />
                    ))}
                    <span className="text-xs text-slate-400">{rating} ({reviewCount} reviews)</span>
                  </div>
                )}

                {availability && (
                  <p className="text-xs text-green-400 mb-3">{availability}</p>
                )}

                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm" style={{ color: 'var(--primary)' }}>
                    {price ? `$${price}/hr` : 'Contact for pricing'}
                  </span>
                  <button
                    className="px-4 py-2 bg-[#00E5FF] text-[#001f24] font-bold rounded-xl text-xs font-label hover:opacity-90 transition-opacity disabled:opacity-40"
                    disabled={bookingId === counselor.id}
                    onClick={() => { setBookingId(counselor.id); bookMutation.mutate(counselor.id); }}
                  >
                    {bookingId === counselor.id ? <Loader2 size={14} className="animate-spin mx-auto" /> : 'Book'}
                  </button>
                </div>
              </div>
            );
          })}
      </div>

      {/* Your Sessions */}
      <h3 className="text-xs font-semibold font-headline mb-4 text-slate-400 uppercase tracking-wider">Your Sessions</h3>
      {sessionsLoading ? (
        <div className="h-20 rounded-2xl animate-pulse" style={{ backgroundColor: 'var(--surface-container)' }} />
      ) : sessions.length === 0 ? (
        <div className="rounded-2xl p-8 border border-white/5 text-center" style={{ backgroundColor: 'var(--surface-container)' }}>
          <p className="text-slate-400 text-sm">No sessions booked yet.</p>
          <p className="text-xs text-slate-500 mt-1">Book a session with a counselor above to get started.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sessions.map((session: any) => (
            <div key={session.id} className="rounded-2xl p-4 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold" style={{ color: 'var(--on-surface)' }}>
                    {session.counselor?.name ?? session.counselor?.user?.firstName ?? 'Counselor'}
                  </p>
                  <p className="text-xs text-slate-400">{session.type ?? 'Session'} · {session.scheduledAt ? new Date(session.scheduledAt).toLocaleDateString() : ''}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${session.status === 'COMPLETED' ? 'text-green-400 bg-green-400/10' : 'text-yellow-400 bg-yellow-400/10'}`}>
                  {session.status ?? 'Upcoming'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
