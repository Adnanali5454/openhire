'use client';

import React, { useState, useEffect } from 'react';
import { Edit3 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { api } from '@/lib/api';

export default function LearnerProfilePage() {
  const { user } = useAuth();
  const derivedName = user ? `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || user.email || '' : '';

  const [name, setName] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [currentRole, setCurrentRole] = useState('');
  const [timeline, setTimeline] = useState('12 months');
  const [saving, setSaving] = useState(false);

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const [firstName, ...rest] = name.split(' ');
      const lastName = rest.join(' ');
      await api.put('/profile', { firstName, lastName, headline: targetRole, title: currentRole });
      toast.success('Profile saved successfully!');
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  // Populate from auth once available
  useEffect(() => {
    if (derivedName && !name) setName(derivedName);
  }, [derivedName]);

  return (
    <div className="px-4 md:px-10 pt-6 md:pt-8 pb-16">
      <div className="mb-8">
        <h2 className="text-2xl md:text-3xl font-bold font-headline text-white">My Learning Profile</h2>
        <p className="text-slate-400 mt-1 font-label">Manage your career goals, learning preferences, and OpenHire settings.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Profile Card */}
        <div className="col-span-1 lg:col-span-4 space-y-5">
          <div className="rounded-3xl p-8 border border-white/5 text-center" style={{ backgroundColor: 'rgba(28,32,38,0.4)' }}>
            <div className="relative w-20 h-20 rounded-full mx-auto mb-3 flex items-center justify-center text-3xl font-bold border-2 cursor-pointer" style={{ background: 'linear-gradient(135deg, rgba(0,229,255,0.3), rgba(209,188,255,0.3))', borderColor: 'rgba(0,229,255,0.3)', color: '#00E5FF' }}>
              {name ? name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) : 'ME'}
              <div className="absolute bottom-0 right-0 w-6 h-6 rounded-full flex items-center justify-center" style={{ backgroundColor: '#00E5FF' }}>
                <Edit3 size={10} style={{ color: '#001f24' }} />
              </div>
            </div>
            <h3 className="font-headline text-xl font-bold text-white">{name}</h3>
            <p className="text-sm text-slate-400 mt-0.5">{currentRole} → Target: {targetRole}</p>

            {/* XP Bar */}
            <div className="mt-3 mb-4">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-500">Level 7</span>
                <span className="font-bold" style={{ color: '#d1bcff' }}>4,850 / 5,500 XP</span>
              </div>
              <div className="h-2 rounded-full" style={{ backgroundColor: '#262a31' }}>
                <div className="h-full rounded-full" style={{ width: '72%', background: 'linear-gradient(90deg, #7000ff, #d1bcff)' }} />
              </div>
            </div>

            <div className="pt-4 border-t border-white/5 grid grid-cols-3 gap-2 text-center">
              <div><p className="text-base font-bold" style={{ color: '#d1bcff' }}>Lv.7</p><p className="text-xs text-slate-500">Level</p></div>
              <div><p className="text-base font-bold" style={{ color: '#00E5FF' }}>4,850</p><p className="text-xs text-slate-500">XP</p></div>
              <div><p className="text-base font-bold text-orange-400">12🔥</p><p className="text-xs text-slate-500">Streak</p></div>
            </div>
          </div>

          {/* Career Readiness */}
          <div className="rounded-2xl p-6 border" style={{ backgroundColor: 'rgba(0,229,255,0.04)', borderColor: 'rgba(0,229,255,0.2)' }}>
            <p className="text-xs font-bold uppercase tracking-wider mb-3 font-label" style={{ color: '#00E5FF' }}>Career Readiness</p>
            <p className="text-4xl font-bold font-headline" style={{ color: '#00E5FF' }}>72%</p>
            <p className="text-xs text-slate-400 mt-1">3 critical gaps to reach Staff Designer</p>
            <div className="h-2 rounded-full mt-3" style={{ backgroundColor: '#262a31' }}>
              <div className="h-full rounded-full" style={{ width: '72%', background: 'linear-gradient(90deg, #00E5FF, #00daf3)' }} />
            </div>
          </div>
        </div>

        {/* Edit Profile */}
        <div className="col-span-1 lg:col-span-8 space-y-5">
          <div className="rounded-2xl p-6 border border-white/5" style={{ backgroundColor: 'rgba(28,32,38,0.4)' }}>
            <div className="flex justify-between mb-4">
              <h4 className="font-headline font-semibold text-white">Edit Profile</h4>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { label: 'Name', value: name, onChange: setName },
                { label: 'Target Role', value: targetRole, onChange: setTargetRole },
                { label: 'Current Role', value: currentRole, onChange: setCurrentRole },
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
                <label className="text-xs text-slate-400 mb-1 block font-label">Timeline</label>
                <select
                  className="w-full text-sm rounded-xl py-2.5 px-4 outline-none font-label"
                  style={{ backgroundColor: '#0a0e14', border: '1px solid rgba(59,73,76,0.3)', color: '#dfe2eb' }}
                  value={timeline}
                  onChange={(e) => setTimeline(e.target.value)}
                >
                  <option>6 months</option>
                  <option>12 months</option>
                  <option>18 months</option>
                  <option>24 months</option>
                </select>
              </div>
            </div>
            <button onClick={handleSaveProfile} disabled={saving} className="mt-4 text-sm py-2.5 px-5 rounded-xl font-bold disabled:opacity-50" style={{ background: 'linear-gradient(135deg, #00E5FF, #00daf3)', color: '#001f24' }}>
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>

          {/* Learning Preferences */}
          <div className="rounded-2xl p-6 border border-white/5" style={{ backgroundColor: 'rgba(28,32,38,0.4)' }}>
            <h4 className="font-headline font-semibold text-white mb-4">Learning Preferences</h4>
            <div className="space-y-3">
              {[
                { label: 'Weekly learning goal', sublabel: 'Hours per week', value: '5 hours', enabled: true },
                { label: 'Email reminders', sublabel: 'Daily streak notifications', value: '', enabled: true },
                { label: 'OpenHire auto-adjustments', sublabel: 'Let OpenHire AI adapt your path', value: '', enabled: true },
              ].map((pref) => (
                <div key={pref.label} className="flex items-center justify-between p-3 rounded-xl" style={{ backgroundColor: '#0a0e14' }}>
                  <div>
                    <p className="text-sm text-white">{pref.label}</p>
                    <p className="text-xs text-slate-400">{pref.sublabel}</p>
                  </div>
                  {pref.value ? (
                    <span className="text-xs font-bold" style={{ color: '#00E5FF' }}>{pref.value}</span>
                  ) : (
                    <div className="w-10 h-5 rounded-full relative flex-shrink-0 cursor-pointer" style={{ backgroundColor: pref.enabled ? '#00E5FF' : '#262a31' }}>
                      <div className="w-4 h-4 bg-white rounded-full absolute top-0.5 transition-all" style={{ [pref.enabled ? 'right' : 'left']: '2px' }} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
