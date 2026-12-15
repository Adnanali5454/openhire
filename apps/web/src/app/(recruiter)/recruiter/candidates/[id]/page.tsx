'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Mail, Phone, MapPin, Globe, Briefcase, GraduationCap, Award, Star, FileText, AlertCircle, Loader2, Gift, X } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';

// ─── Types ────────────────────────────────────────────────────────────────────
interface Application {
  id: string;
  status: string;
  appliedAt: string;
  coverLetter?: string;
  job: { id: string; title: string; slug: string };
  user: {
    id: string;
    email: string;
    profile?: {
      firstName?: string;
      lastName?: string;
      headline?: string;
      bio?: string;
      location?: string;
      phone?: string;
      website?: string;
      avatarUrl?: string;
      skills?: string[];
      experience?: number;
    };
  };
}

// ─── Status helpers ────────────────────────────────────────────────────────────
const STATUS_COLORS: Record<string, { bg: string; color: string }> = {
  APPLIED:              { bg: 'rgba(0,229,255,0.12)',  color: '#00E5FF' },
  UNDER_REVIEW:         { bg: 'rgba(255,193,7,0.12)',  color: '#FFC107' },
  SHORTLISTED:          { bg: 'rgba(156,39,176,0.15)', color: '#CE93D8' },
  INTERVIEW_SCHEDULED:  { bg: 'rgba(156,39,176,0.15)', color: '#CE93D8' },
  INTERVIEW_COMPLETED:  { bg: 'rgba(255,152,0,0.12)',  color: '#FFB74D' },
  OFFER_EXTENDED:       { bg: 'rgba(76,175,80,0.15)',  color: '#81C784' },
  HIRED:                { bg: 'rgba(76,175,80,0.20)',  color: '#66BB6A' },
  REJECTED:             { bg: 'rgba(244,67,54,0.12)',  color: '#EF9A9A' },
};

function Avatar({ name, url, size = 80 }: { name: string; url?: string; size?: number }) {
  if (url) return <img src={url} alt={name} className="rounded-full object-cover" style={{ width: size, height: size }} />;
  const initials = name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  return (
    <div className="rounded-full flex items-center justify-center font-bold text-xl"
      style={{ width: size, height: size, background: 'linear-gradient(135deg,#00E5FF,#00c8e0)', color: '#001f24' }}>
      {initials}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl p-5 mb-4" style={{ backgroundColor: 'var(--surface-container)' }}>
      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 font-headline">{title}</h3>
      {children}
    </div>
  );
}

// ─── Make Offer Modal ─────────────────────────────────────────────────────────
interface MakeOfferModalProps {
  open: boolean;
  onClose: () => void;
  applicationId: string;
  candidateId: string;
}

function MakeOfferModal({ open, onClose, applicationId, candidateId }: MakeOfferModalProps) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    title: '',
    salary: '',
    startDate: '',
    expiryDate: '',
    notes: '',
  });

  const offerMutation = useMutation({
    mutationFn: async () => {
      // Create the offer (field is expiresAt, dates must be ISO)…
      const created = await api.post('/offers', {
        applicationId,
        candidateId,
        title: form.title,
        salary: Number(form.salary),
        startDate: form.startDate ? new Date(form.startDate).toISOString() : undefined,
        expiresAt: form.expiryDate ? new Date(form.expiryDate).toISOString() : undefined,
        notes: form.notes || undefined,
      });
      // …then actually send it so it leaves DRAFT and reaches the candidate.
      const offerId = (created.data as any)?.data?.id;
      if (offerId) {
        await api.post(`/offers/${offerId}/send`);
      }
      return created;
    },
    onSuccess: () => {
      toast.success('Offer sent successfully');
      queryClient.invalidateQueries({ queryKey: ['candidate-applications', candidateId] });
      setForm({ title: '', salary: '', startDate: '', expiryDate: '', notes: '' });
      onClose();
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message ?? 'Failed to send offer');
    },
  });

  if (!open) return null;

  const inputStyle: React.CSSProperties = {
    backgroundColor: 'var(--surface-container-high)',
    color: 'var(--on-surface)',
    border: '1px solid rgba(255,255,255,0.08)',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
      <div className="w-full max-w-md rounded-2xl p-6" style={{ backgroundColor: 'var(--surface-container)' }}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold font-headline" style={{ color: 'var(--on-surface)' }}>Make Offer</h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/10 transition-colors">
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            offerMutation.mutate();
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-label text-slate-400 mb-1">Title</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))}
              placeholder="e.g. Senior Frontend Engineer"
              className="w-full px-3 py-2 rounded-xl text-sm outline-none focus:ring-2 focus:ring-cyan-500/40"
              style={inputStyle}
            />
          </div>

          <div>
            <label className="block text-xs font-label text-slate-400 mb-1">Salary</label>
            <input
              type="number"
              required
              min={0}
              value={form.salary}
              onChange={(e) => setForm(f => ({ ...f, salary: e.target.value }))}
              placeholder="e.g. 120000"
              className="w-full px-3 py-2 rounded-xl text-sm outline-none focus:ring-2 focus:ring-cyan-500/40"
              style={inputStyle}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-label text-slate-400 mb-1">Start Date</label>
              <input
                type="date"
                required
                value={form.startDate}
                onChange={(e) => setForm(f => ({ ...f, startDate: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl text-sm outline-none focus:ring-2 focus:ring-cyan-500/40"
                style={inputStyle}
              />
            </div>
            <div>
              <label className="block text-xs font-label text-slate-400 mb-1">Expiry Date</label>
              <input
                type="date"
                required
                value={form.expiryDate}
                onChange={(e) => setForm(f => ({ ...f, expiryDate: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl text-sm outline-none focus:ring-2 focus:ring-cyan-500/40"
                style={inputStyle}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-label text-slate-400 mb-1">Notes (optional)</label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm(f => ({ ...f, notes: e.target.value }))}
              placeholder="Any additional details..."
              className="w-full px-3 py-2 rounded-xl text-sm outline-none focus:ring-2 focus:ring-cyan-500/40 resize-none"
              style={inputStyle}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-xl text-sm font-label transition-colors"
              style={{ backgroundColor: 'var(--surface-container-high)', color: 'var(--on-surface)' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={offerMutation.isPending}
              className="flex-1 px-4 py-2.5 rounded-xl text-sm font-label font-semibold transition-colors disabled:opacity-50"
              style={{ backgroundColor: 'var(--primary)', color: 'var(--on-primary)' }}
            >
              {offerMutation.isPending ? 'Sending...' : 'Send Offer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function CandidateProfilePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  // Fetch all recruiter applications then find ones for this candidate
  const { data: applications = [], isLoading, isError } = useQuery<Application[]>({
    queryKey: ['candidate-applications', id],
    queryFn: async () => {
      const res = await api.get('/applications', { params: { limit: 200 } });
      const raw = (res.data as any)?.data ?? res.data ?? [];
      const list: Application[] = Array.isArray(raw) ? raw : (raw?.applications ?? raw?.items ?? []);
      return list.filter((a: Application) => a.user?.id === id);
    },
    enabled: !!id,
    staleTime: 60_000,
  });

  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const [selectedAppId, setSelectedAppId] = useState<string>('');

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--primary)' }} />
      </div>
    );
  }

  if (isError || applications.length === 0) {
    return (
      <div className="max-w-lg mx-auto mt-20 text-center">
        <AlertCircle className="w-12 h-12 mx-auto mb-4 text-slate-500" />
        <h2 className="text-lg font-bold mb-2" style={{ color: 'var(--on-surface)' }}>Candidate not found</h2>
        <p className="text-sm text-slate-400 mb-6">This candidate&apos;s profile is no longer available or you do not have access.</p>
        <button onClick={() => router.back()}
          className="px-5 py-2.5 rounded-xl text-sm font-label"
          style={{ backgroundColor: 'var(--primary)', color: 'var(--on-primary)' }}>
          Go Back
        </button>
      </div>
    );
  }

  // Candidate data lives on any application's user object
  const candidate = applications[0].user;
  const profile = candidate?.profile;
  const fullName = profile?.firstName
    ? `${profile.firstName} ${profile.lastName ?? ''}`.trim()
    : candidate?.email ?? 'Unknown Candidate';

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      {/* Back button */}
      <button onClick={() => router.back()}
        className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors mb-6 font-label">
        <ArrowLeft className="w-4 h-4" /> Back to Candidates
      </button>

      {/* Hero card */}
      <div className="rounded-2xl p-6 mb-4 flex gap-5 items-start"
        style={{ backgroundColor: 'var(--surface-container)' }}>
        <Avatar name={fullName} url={profile?.avatarUrl} size={72} />
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold font-headline mb-0.5" style={{ color: 'var(--on-surface)' }}>{fullName}</h1>
          {profile?.headline && <p className="text-sm text-slate-400 mb-2">{profile.headline}</p>}
          <div className="flex flex-wrap gap-3 text-xs text-slate-400">
            {candidate?.email && (
              <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" />{candidate.email}</span>
            )}
            {profile?.phone && (
              <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" />{profile.phone}</span>
            )}
            {profile?.location && (
              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{profile.location}</span>
            )}
            {profile?.website && (
              <a href={profile.website} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1 hover:text-white transition-colors">
                <Globe className="w-3.5 h-3.5" />{profile.website.replace(/^https?:\/\//, '')}
              </a>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex gap-2 mt-3">
            <button
              onClick={() => {
                setSelectedAppId(applications[0].id);
                setOfferModalOpen(true);
              }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-label font-semibold transition-colors hover:opacity-90"
              style={{ backgroundColor: 'rgba(76,175,80,0.15)', color: '#81C784' }}
            >
              <Gift className="w-3.5 h-3.5" />
              Make Offer
            </button>
          </div>
        </div>
      </div>

      {/* About */}
      {profile?.bio && (
        <Section title="About">
          <p className="text-sm leading-relaxed" style={{ color: 'var(--on-surface-variant)' }}>{profile.bio}</p>
        </Section>
      )}

      {/* Skills */}
      {profile?.skills && profile.skills.length > 0 && (
        <Section title="Skills">
          <div className="flex flex-wrap gap-2">
            {profile.skills.map((skill: string) => (
              <span key={skill} className="px-3 py-1 rounded-full text-xs font-label"
                style={{ backgroundColor: 'var(--surface-container-high)', color: 'var(--on-surface)' }}>
                {skill}
              </span>
            ))}
          </div>
        </Section>
      )}

      {/* Applications with this recruiter */}
      <Section title={`Applications (${applications.length})`}>
        <div className="space-y-3">
          {applications.map(app => {
            const s = STATUS_COLORS[app.status] ?? { bg: 'rgba(255,255,255,0.08)', color: '#94a3b8' };
            return (
              <div key={app.id} className="flex items-center justify-between p-3 rounded-xl"
                style={{ backgroundColor: 'var(--surface-container-high)' }}>
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate" style={{ color: 'var(--on-surface)' }}>
                    {app.job?.title ?? 'Unknown Position'}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Applied {new Date(app.appliedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                </div>
                <div className="flex items-center gap-2 ml-3 shrink-0">
                  <span className="px-3 py-1 rounded-full text-xs font-label"
                    style={{ backgroundColor: s.bg, color: s.color }}>
                    {app.status.charAt(0) + app.status.slice(1).toLowerCase()}
                  </span>
                  <button
                    onClick={() => {
                      setSelectedAppId(app.id);
                      setOfferModalOpen(true);
                    }}
                    className="px-2.5 py-1 rounded-lg text-xs font-label transition-colors hover:opacity-90"
                    style={{ backgroundColor: 'rgba(76,175,80,0.15)', color: '#81C784' }}
                    title="Make Offer"
                  >
                    <Gift className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </Section>

      {/* Make Offer Modal */}
      <MakeOfferModal
        open={offerModalOpen}
        onClose={() => setOfferModalOpen(false)}
        applicationId={selectedAppId}
        candidateId={id}
      />
    </div>
  );
}
