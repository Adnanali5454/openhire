'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Edit3 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { counselingApi, api } from '@/lib/api';
import { toast } from 'sonner';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function MentorProfilePage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: profileData } = useQuery({
    queryKey: ['counselor-profile'],
    queryFn: () => counselingApi.getCounselorProfile().then((r: any) => r.data?.data ?? r.data),
    staleTime: 120_000,
  });

  // Real availability (replaces the hardcoded Mon/Wed/Fri block)
  const { data: availabilityData } = useQuery({
    queryKey: ['counselor-availability'],
    queryFn: () => counselingApi.getAvailability().then((r: any) => r.data?.data ?? r.data).catch(() => []),
    staleTime: 120_000,
  });
  const availability: any[] = Array.isArray(availabilityData) ? availabilityData : [];

  const profile: any = (profileData as any)?.counselorProfile ?? (profileData as any)?.counselor ?? (profileData as any)?.profile ?? profileData ?? {};
  const derivedName = user ? `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || user.email || '' : '';

  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [rate, setRate] = useState('');
  const [bio, setBio] = useState('');
  const [specializations, setSpecializations] = useState<string[]>([]);
  const [newSpec, setNewSpec] = useState('');
  const [showSpecInput, setShowSpecInput] = useState(false);
  const hydratedSpecs = useRef(false);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const rateNum = Number(String(rate).replace(/[^0-9.]/g, '')) || 0;
      // CounselorProfile holds bio / specialties / pricing (no name|title|rate columns)
      await counselingApi.updateCounselorProfile({
        bio,
        specialties: specializations,
        pricing: { career_advice: rateNum },
      });
      // Display name + headline live on the user profile
      const parts = name.trim().split(' ');
      await api.put('/profile', {
        firstName: parts[0] || undefined,
        lastName: parts.slice(1).join(' ') || undefined,
        headline: title || undefined,
      });
    },
    onSuccess: () => {
      toast.success('Profile saved successfully!');
      queryClient.invalidateQueries({ queryKey: ['counselor-profile'] });
      queryClient.invalidateQueries({ queryKey: ['me'] });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.error?.message ?? err?.response?.data?.message ?? 'Failed to save profile.');
    },
  });

  useEffect(() => {
    if (derivedName) setName((prev) => prev || derivedName);
    const headline = (user as any)?.profile?.headline;
    if (headline) setTitle((prev) => prev || headline);
    if (profile?.bio) setBio((prev) => prev || profile.bio);
    // Rate from the stored pricing map
    if (profile?.pricing && typeof profile.pricing === 'object') {
      const firstVal = Object.values(profile.pricing)[0];
      if (firstVal != null) setRate((prev) => prev || `$${firstVal}`);
    }
    // Specializations hydrate once from the saved specialties array
    if (!hydratedSpecs.current && Array.isArray(profile?.specialties) && profile.specialties.length) {
      setSpecializations(profile.specialties);
      hydratedSpecs.current = true;
    }
  }, [derivedName, (user as any)?.profile?.headline, profile?.bio, profile?.pricing, profile?.specialties]);

  return (
    <div className="px-4 md:px-10 pt-6 md:pt-8 pb-16">
      <div className="mb-8">
        <h2 className="text-2xl md:text-3xl font-bold font-headline text-white">Mentor Profile</h2>
        <p className="text-slate-400 mt-1 font-label">Your public profile visible to all OpenHire learners.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Profile Card */}
        <div className="col-span-1 lg:col-span-4 space-y-5">
          <div className="rounded-3xl p-8 border border-white/5 text-center" style={{ backgroundColor: 'rgba(28,32,38,0.4)' }}>
            <div className="relative w-20 h-20 rounded-full mx-auto mb-3 flex items-center justify-center text-3xl font-bold border-2 cursor-pointer" style={{ background: 'linear-gradient(135deg, rgba(209,188,255,0.3), rgba(255,188,235,0.2))', borderColor: 'rgba(209,188,255,0.3)', color: '#d1bcff' }}>
              {name ? name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) : 'ME'}
              <div className="absolute bottom-0 right-0 w-6 h-6 rounded-full flex items-center justify-center" style={{ backgroundColor: '#d1bcff' }}>
                <Edit3 size={10} style={{ color: '#001f24' }} />
              </div>
            </div>
            <h3 className="font-headline text-xl font-bold text-white">{name}</h3>
            <p className="text-sm text-slate-400 mt-0.5">{title}</p>
            <div className="flex justify-center items-center gap-1 my-2">
              <span className="text-yellow-400 text-sm">★★★★★</span>
              <span className="text-sm text-slate-400">4.9 (128 reviews)</span>
            </div>
            <div className="flex justify-center gap-2 mt-3">
              <span className="bg-[#7000ff]/20 text-[#d1bcff] px-2.5 py-0.5 rounded-full text-xs font-medium">Product Design</span>
              <span className="bg-[#00E5FF]/15 text-[#00E5FF] px-2.5 py-0.5 rounded-full text-xs font-medium">Leadership</span>
            </div>
            <div className="mt-4 pt-4 border-t border-white/5 grid grid-cols-3 gap-2">
              <div className="text-center"><p className="font-bold text-white">128</p><p className="text-xs text-slate-500">Sessions</p></div>
              <div className="text-center"><p className="font-bold text-green-400">$38.5k</p><p className="text-xs text-slate-500">Earned</p></div>
              <div className="text-center"><p className="font-bold" style={{ color: '#d1bcff' }}>12</p><p className="text-xs text-slate-500">Active</p></div>
            </div>
          </div>

          {/* Availability */}
          <div className="rounded-2xl p-6 border border-white/5" style={{ backgroundColor: 'rgba(28,32,38,0.4)' }}>
            <h4 className="font-headline font-semibold text-white mb-4">Availability</h4>
            <div className="space-y-2">
              {availability.length === 0 ? (
                <p className="text-xs text-slate-500">No availability set yet. Add weekly slots from the Sessions page.</p>
              ) : (
                availability
                  .filter((a) => a.isAvailable !== false)
                  .map((slot) => (
                    <div key={slot.id ?? `${slot.dayOfWeek}-${slot.startTime}`} className="flex items-center justify-between p-2.5 rounded-xl" style={{ backgroundColor: '#0a0e14' }}>
                      <span className="text-xs text-white">{DAY_NAMES[slot.dayOfWeek] ?? `Day ${slot.dayOfWeek}`}</span>
                      <span className="text-xs" style={{ color: '#00E5FF' }}>{slot.startTime} – {slot.endTime}</span>
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <div className="col-span-1 lg:col-span-8 space-y-5">
          <div className="rounded-2xl p-6 border border-white/5" style={{ backgroundColor: 'rgba(28,32,38,0.4)' }}>
            <h4 className="font-headline font-semibold text-white mb-4">Edit Profile</h4>
            <div className="space-y-4">
              {[
                { label: 'Display Name', value: name, onChange: setName },
                { label: 'Title & Company', value: title, onChange: setTitle },
                { label: 'Hourly Rate', value: rate, onChange: setRate },
              ].map((field) => (
                <div key={field.label}>
                  <label className="text-xs text-slate-400 mb-1 block font-label">{field.label}</label>
                  <input
                    className="w-full text-sm rounded-xl py-2.5 px-4 outline-none font-label"
                    style={{ backgroundColor: '#0a0e14', border: '1px solid rgba(59,73,76,0.3)', color: '#dfe2eb' }}
                    value={field.value}
                    onChange={(e) => field.onChange(e.target.value)}
                  />
                </div>
              ))}
              <div>
                <label className="text-xs text-slate-400 mb-1 block font-label">Bio</label>
                <textarea
                  className="w-full text-sm rounded-xl py-2.5 px-4 outline-none font-label resize-none h-28"
                  style={{ backgroundColor: '#0a0e14', border: '1px solid rgba(59,73,76,0.3)', color: '#dfe2eb' }}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-2 block font-label">Specializations</label>
                <div className="flex flex-wrap gap-2">
                  {specializations.map((s) => (
                    <span
                      key={s}
                      onClick={() => setSpecializations(prev => prev.filter(sp => sp !== s))}
                      className="bg-[#7000ff]/20 text-[#d1bcff] px-2.5 py-0.5 rounded-full text-xs font-medium cursor-pointer hover:bg-[#7000ff]/30"
                    >{s} ×</span>
                  ))}
                  {showSpecInput ? (
                    <span className="flex items-center gap-1">
                      <input
                        type="text"
                        value={newSpec}
                        onChange={(e) => setNewSpec(e.target.value)}
                        placeholder="Type specialization"
                        className="text-xs px-2 py-0.5 rounded-full outline-none text-slate-200 placeholder-slate-500"
                        style={{ backgroundColor: '#0a0e14', border: '1px solid rgba(0,229,255,0.3)', width: '140px' }}
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && newSpec.trim()) {
                            if (!specializations.includes(newSpec.trim())) {
                              setSpecializations(prev => [...prev, newSpec.trim()]);
                            }
                            setNewSpec('');
                            setShowSpecInput(false);
                          }
                          if (e.key === 'Escape') { setNewSpec(''); setShowSpecInput(false); }
                        }}
                      />
                      <button
                        onClick={() => {
                          if (newSpec.trim() && !specializations.includes(newSpec.trim())) {
                            setSpecializations(prev => [...prev, newSpec.trim()]);
                          }
                          setNewSpec('');
                          setShowSpecInput(false);
                        }}
                        className="text-[#00E5FF] text-xs font-bold"
                      >Add</button>
                    </span>
                  ) : (
                    <span onClick={() => setShowSpecInput(true)} className="bg-[#262a31] text-slate-400 px-2.5 py-0.5 rounded-full text-xs cursor-pointer border border-white/10 hover:border-white/30 transition-colors">+ Add</span>
                  )}
                </div>
              </div>
              <button
                onClick={() => saveMutation.mutate()}
                disabled={saveMutation.isPending}
                className="text-sm py-2.5 px-5 rounded-xl font-bold disabled:opacity-50"
                style={{ background: 'linear-gradient(135deg, #00E5FF, #00daf3)', color: '#001f24' }}
              >
                {saveMutation.isPending ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
