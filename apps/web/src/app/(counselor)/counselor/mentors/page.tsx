'use client';

import React, { useState } from 'react';
import { Zap, Star, Calendar, Loader2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useQuery } from '@tanstack/react-query';
import { counselingApi } from '@/lib/api';

const GRADIENTS = [
  { gradient: 'from-purple-500/30 to-pink-500/20', textColor: '#d1bcff' },
  { gradient: 'from-cyan-500/30 to-blue-500/20', textColor: '#00E5FF' },
  { gradient: 'from-emerald-500/30 to-teal-500/20', textColor: '#6ee7b7' },
  { gradient: 'from-orange-500/30 to-red-500/20', textColor: '#fb923c' },
  { gradient: 'from-yellow-500/30 to-amber-500/20', textColor: '#fcd34d' },
  { gradient: 'from-violet-500/30 to-purple-500/20', textColor: '#a78bfa' },
];

const SLOTS = ['09:00', '11:30', '14:00', '16:30'];

function initialsOf(name: string) {
  return name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2) || 'ME';
}

// Map a backend counselor record to a display card
function toMentor(c: any, i: number) {
  const p = c.profile ?? {};
  const cp = c.counselorProfile ?? {};
  const name = `${p.firstName ?? ''} ${p.lastName ?? ''}`.trim() || c.email || 'Counselor';
  const pricing = cp.pricing && typeof cp.pricing === 'object' ? cp.pricing : {};
  const firstPrice = Object.values(pricing)[0] as number | undefined;
  return {
    id: c.id, // User.id — what /counseling/book expects
    name,
    initials: initialsOf(name),
    title: p.headline || (cp.yearsExperience ? `${cp.yearsExperience}+ yrs experience` : 'Career Mentor'),
    rating: cp.averageRating ?? 0,
    reviews: cp.totalReviews ?? 0,
    rate: firstPrice != null ? `$${firstPrice}` : '—',
    rateValue: firstPrice ?? 0,
    tags: Array.isArray(cp.specialties) ? cp.specialties.slice(0, 4) : [],
    bio: cp.bio || p.summary || 'Experienced mentor ready to help you grow.',
    ...GRADIENTS[i % GRADIENTS.length],
  };
}

export default function MentorsPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['mentors', 'counselors'],
    queryFn: () => counselingApi.getCounselors({ limit: 50 }).then((r: any) => {
      const d = r.data?.data ?? r.data;
      const list = Array.isArray(d) ? d : (d?.counselors ?? d?.items ?? []);
      return list.map(toMentor);
    }),
    staleTime: 60_000,
  });
  const mentors: any[] = data ?? [];

  const [bookingMentor, setBookingMentor] = useState<string | null>(null);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingGoals, setBookingGoals] = useState('');
  const [bookingSlot, setBookingSlot] = useState('14:00');
  const [bookingDuration, setBookingDuration] = useState(60);
  const [isBooking, setIsBooking] = useState(false);

  const activeMentor = mentors.find((m) => m.id === bookingMentor);

  const handleConfirmBooking = async () => {
    if (!activeMentor) return;
    if (!bookingDate) { toast.error('Please select a date for your session.'); return; }
    setIsBooking(true);
    try {
      const scheduledAt = new Date(`${bookingDate}T${bookingSlot}:00`);
      await counselingApi.bookSession({
        counselorId: activeMentor.id,
        scheduledAt: scheduledAt.toISOString(),
        durationMins: bookingDuration,
        type: 'career_advice',
        clientNotes: bookingGoals || undefined,
      });
      toast.success(`Session booked with ${activeMentor.name}!`);
      setBookingMentor(null);
      setBookingDate('');
      setBookingGoals('');
    } catch (err: any) {
      const msg = err?.response?.data?.error?.message ?? err?.response?.data?.message;
      toast.error(msg || 'Failed to book session. The mentor may not be available at that time.');
    } finally {
      setIsBooking(false);
    }
  };

  return (
    <div className="px-4 md:px-10 pt-6 md:pt-8 pb-16">
      <div className="mb-8">
        <h2 className="text-2xl md:text-3xl font-bold font-headline text-white tracking-tight">
          Mentor <span style={{ color: '#d1bcff' }}>Marketplace</span>
        </h2>
        <p className="text-slate-400 mt-1 font-label">Connect with verified career mentors and coaches on OpenHire.</p>
      </div>

      <div className="mb-6 p-5 rounded-2xl border flex items-center gap-3" style={{ backgroundColor: 'rgba(0,229,255,0.05)', borderColor: 'rgba(0,229,255,0.2)' }}>
        <Zap size={18} style={{ color: '#00E5FF' }} />
        <p className="text-sm text-white">
          {isLoading ? 'Loading mentors…' : <><span className="font-bold" style={{ color: '#00E5FF' }}>{mentors.length}</span> verified mentor{mentors.length === 1 ? '' : 's'} available to book.</>}
        </p>
      </div>

      {isError && (
        <div className="rounded-2xl p-4 border border-red-500/20 mb-4 flex items-center gap-2" style={{ backgroundColor: '#1c2026' }}>
          <AlertCircle size={14} className="text-red-400" />
          <p className="text-sm text-red-400">Failed to load mentors.</p>
        </div>
      )}

      {!isLoading && mentors.length === 0 && !isError ? (
        <div className="rounded-2xl p-10 border border-white/5 text-center" style={{ backgroundColor: '#1c2026' }}>
          <p className="text-slate-400">No mentors are available yet. Check back soon.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
          {(isLoading ? Array.from({ length: 6 }).map((_, i) => ({ id: `s${i}`, skeleton: true })) : mentors).map((mentor: any, i: number) => (
            mentor.skeleton ? (
              <div key={mentor.id} className="rounded-2xl p-6 border border-white/5 h-56 animate-pulse" style={{ backgroundColor: '#1c2026' }} />
            ) : (
              <div key={mentor.id} className="rounded-2xl p-6 border border-white/5 transition-all hover:-translate-y-1" style={{ backgroundColor: '#1c2026' }}>
                <div className="flex items-start gap-4 mb-4">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${mentor.gradient} flex items-center justify-center text-xl font-bold border border-white/10 flex-shrink-0`} style={{ color: mentor.textColor }}>
                    {mentor.initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-white truncate">{mentor.name}</p>
                    <p className="text-xs text-slate-400 mt-0.5 truncate">{mentor.title}</p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <Star size={11} className="text-yellow-400 fill-yellow-400" />
                      <span className="text-xs text-slate-300">{mentor.rating ? mentor.rating.toFixed(1) : 'New'}</span>
                      {mentor.reviews > 0 && <span className="text-xs text-slate-500">({mentor.reviews})</span>}
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-400 mb-4 leading-relaxed line-clamp-3">{mentor.bio}</p>

                {mentor.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {mentor.tags.map((tag: string) => (
                      <span key={tag} className="bg-[#262a31] text-slate-400 px-2 py-0.5 rounded-lg text-xs font-label border border-white/5">{tag}</span>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Calendar size={11} />
                    <span>Book a session</span>
                  </div>
                  <span className="text-sm font-bold text-white">{mentor.rate}{mentor.rate !== '—' ? '/session' : ''}</span>
                </div>

                <button
                  onClick={() => { setBookingMentor(mentor.id); setBookingDuration(60); }}
                  className="w-full text-sm py-2.5 rounded-xl font-bold transition-opacity hover:opacity-90"
                  style={{ background: 'linear-gradient(135deg, #7000ff, #d1bcff)', color: 'white' }}
                >
                  Book Session
                </button>
              </div>
            )
          ))}
        </div>
      )}

      {/* Booking Modal */}
      {activeMentor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ backgroundColor: 'rgba(0,0,0,0.78)', backdropFilter: 'blur(6px)' }}>
          <div className="rounded-3xl p-8 w-full max-w-md border" style={{ backgroundColor: '#31353c', borderColor: 'rgba(209,188,255,0.2)' }}>
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="font-headline text-xl font-bold text-white">Book a Session</h3>
                <p className="text-xs mt-1" style={{ color: '#d1bcff' }}>{activeMentor.name}</p>
              </div>
              <button onClick={() => setBookingMentor(null)} className="text-slate-400 hover:text-white text-xl">×</button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-xs text-slate-400 mb-2 block font-label">Session Length</label>
                <div className="grid grid-cols-2 gap-2">
                  {[30, 60].map((mins) => (
                    <button
                      key={mins}
                      onClick={() => setBookingDuration(mins)}
                      className="p-3 rounded-xl border text-center"
                      style={{ backgroundColor: bookingDuration === mins ? 'rgba(112,0,255,0.1)' : '#0a0e14', borderColor: bookingDuration === mins ? 'rgba(209,188,255,0.4)' : 'rgba(255,255,255,0.08)' }}
                    >
                      <p className="text-sm font-bold text-white">{mins} min</p>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block font-label">Date</label>
                <input type="date" value={bookingDate} onChange={(e) => setBookingDate(e.target.value)} className="w-full text-sm rounded-xl py-2.5 px-4 outline-none font-label" style={{ backgroundColor: '#0a0e14', border: '1px solid rgba(255,255,255,0.08)', color: '#dfe2eb' }} />
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-2 block font-label">Time</label>
                <div className="grid grid-cols-4 gap-2">
                  {SLOTS.map((slot) => (
                    <button key={slot} onClick={() => setBookingSlot(slot)} className="p-2 text-xs rounded-lg border transition-all" style={{ backgroundColor: bookingSlot === slot ? 'rgba(112,0,255,0.1)' : '#0a0e14', borderColor: bookingSlot === slot ? 'rgba(209,188,255,0.3)' : 'rgba(255,255,255,0.05)', color: bookingSlot === slot ? '#d1bcff' : '#cbd5e1' }}>
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block font-label">Goals for this session</label>
                <textarea value={bookingGoals} onChange={(e) => setBookingGoals(e.target.value)} className="w-full h-16 text-sm rounded-xl py-2.5 px-4 outline-none font-label resize-none" style={{ backgroundColor: '#0a0e14', border: '1px solid rgba(255,255,255,0.08)', color: '#dfe2eb' }} placeholder="What do you want to focus on?" />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={handleConfirmBooking} disabled={isBooking} className="flex-1 py-2.5 rounded-xl font-bold text-sm disabled:opacity-50 flex items-center justify-center gap-2" style={{ background: 'linear-gradient(135deg, #7000ff, #d1bcff20)', color: '#d1bcff', border: '1px solid rgba(209,188,255,0.3)' }}>
                {isBooking ? <><Loader2 size={14} className="animate-spin" /> Booking…</> : `Confirm Booking${activeMentor.rate !== '—' ? ` · ${activeMentor.rate}` : ''}`}
              </button>
              <button onClick={() => setBookingMentor(null)} className="px-4 py-2.5 rounded-xl text-sm border border-white/10 text-slate-400 hover:text-white transition-all">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
