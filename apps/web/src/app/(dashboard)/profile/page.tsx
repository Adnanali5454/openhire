'use client';

import React, { useState, useRef } from 'react';
import { Edit, Globe, Code, LinkIcon, Zap, AlertCircle, X, Loader2, Trash2, Camera } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { profileApi } from '@/lib/api';
import { toast } from 'sonner';

const SKILL_COLORS = ['var(--primary)', 'var(--secondary)', '#10b981', '#f59e0b', 'var(--primary)', '#ef4444'];

function ProfileSkeleton() {
  return (
    <div className="rounded-2xl p-5 border border-white/5 animate-pulse" style={{ backgroundColor: 'var(--surface-container)' }}>
      <div className="space-y-3">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-4 rounded" style={{ backgroundColor: 'var(--surface-container-high)' }} />
        ))}
      </div>
    </div>
  );
}

function formatPeriod(startDate: string, endDate: string | null, isCurrent: boolean) {
  const start = new Date(startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  const end = isCurrent || !endDate ? 'Present' : new Date(endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  return `${start} – ${end}`;
}

// ─── Modal Wrapper ────────────────────────────────────────────────────────────
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}>
      <div
        className="w-full max-w-lg rounded-2xl p-6 border border-white/10 shadow-2xl max-h-[90vh] overflow-y-auto"
        style={{ backgroundColor: 'var(--surface-container)' }}
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-bold text-lg font-headline" style={{ color: 'var(--on-surface)' }}>{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── Shared field styles ──────────────────────────────────────────────────────
const inputClass = "w-full px-3 py-2 rounded-xl text-sm border border-white/10 focus:outline-none focus:border-[#00E5FF]/50 transition-colors";
const inputStyle = { backgroundColor: 'var(--surface-container-high)', color: 'var(--on-surface)' };
const labelClass = "block text-xs text-slate-400 mb-1";

// ─── Edit Profile Modal ───────────────────────────────────────────────────────
function EditProfileModal({ profile, onClose }: { profile: any; onClose: () => void }) {
  const qc = useQueryClient();
  const [form, setForm] = useState({
    firstName: profile?.firstName ?? '',
    lastName: profile?.lastName ?? '',
    headline: profile?.headline ?? '',
    bio: profile?.bio ?? '',
    location: profile?.location ?? '',
    phone: profile?.phone ?? '',
    website: profile?.website ?? '',
    linkedinUrl: profile?.linkedinUrl ?? '',
    githubUrl: profile?.githubUrl ?? '',
    openToWork: profile?.openToWork ?? false,
  });

  const mutation = useMutation({
    mutationFn: () => profileApi.updateProfile(form),
    onSuccess: () => {
      toast.success('Profile updated successfully');
      qc.invalidateQueries({ queryKey: ['profile', 'me'] });
      onClose();
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.error?.message ?? 'Failed to update profile');
    },
  });

  const set = (key: string, value: any) => setForm(f => ({ ...f, [key]: value }));

  return (
    <Modal title="Edit Profile" onClose={onClose}>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>First Name</label>
            <input className={inputClass} style={inputStyle} value={form.firstName} onChange={e => set('firstName', e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>Last Name</label>
            <input className={inputClass} style={inputStyle} value={form.lastName} onChange={e => set('lastName', e.target.value)} />
          </div>
        </div>
        <div>
          <label className={labelClass}>Headline</label>
          <input className={inputClass} style={inputStyle} placeholder="e.g. Full-Stack Engineer" value={form.headline} onChange={e => set('headline', e.target.value)} />
        </div>
        <div>
          <label className={labelClass}>Bio</label>
          <textarea className={inputClass} style={inputStyle} rows={4} value={form.bio} onChange={e => set('bio', e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Location</label>
            <input className={inputClass} style={inputStyle} placeholder="City, Country" value={form.location} onChange={e => set('location', e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>Phone</label>
            <input className={inputClass} style={inputStyle} value={form.phone} onChange={e => set('phone', e.target.value)} />
          </div>
        </div>
        <div>
          <label className={labelClass}>Website</label>
          <input className={inputClass} style={inputStyle} placeholder="https://" value={form.website} onChange={e => set('website', e.target.value)} />
        </div>
        <div>
          <label className={labelClass}>LinkedIn URL</label>
          <input className={inputClass} style={inputStyle} placeholder="https://linkedin.com/in/..." value={form.linkedinUrl} onChange={e => set('linkedinUrl', e.target.value)} />
        </div>
        <div>
          <label className={labelClass}>GitHub URL</label>
          <input className={inputClass} style={inputStyle} placeholder="https://github.com/..." value={form.githubUrl} onChange={e => set('githubUrl', e.target.value)} />
        </div>
        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="openToWork"
            checked={form.openToWork}
            onChange={e => set('openToWork', e.target.checked)}
            className="w-4 h-4 accent-[#00E5FF]"
          />
          <label htmlFor="openToWork" className="text-sm text-slate-300">Open to Work</label>
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button onClick={onClose} className="px-4 py-2 text-sm text-slate-400 hover:text-white transition-colors">Cancel</button>
          <button
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending}
            className="flex items-center gap-2 px-5 py-2 bg-[#00E5FF] text-[#001f24] font-bold rounded-xl text-sm hover:opacity-90 disabled:opacity-50"
          >
            {mutation.isPending && <Loader2 size={14} className="animate-spin" />}
            Save Changes
          </button>
        </div>
      </div>
    </Modal>
  );
}

// ─── Skill Tag (handles its own delete mutation) ─────────────────────────────
function SkillTag({ skill, idx }: { skill: any; idx: number }) {
  const qc = useQueryClient();
  const deleteMutation = useMutation({
    mutationFn: () => profileApi.deleteSkill(skill.id),
    onSuccess: () => {
      toast.success(`Skill "${skill.name}" removed`);
      qc.invalidateQueries({ queryKey: ['profile', 'me'] });
    },
    onError: (err: any) => toast.error(err?.response?.data?.error?.message ?? 'Failed to remove skill'),
  });

  return (
    <span
      className="text-xs px-3 py-1.5 rounded-full font-label flex items-center gap-1.5 group/skill"
      style={{ backgroundColor: 'var(--surface-container-high)', color: 'var(--on-surface)' }}
    >
      {skill.name ?? skill}
      {skill.level && <span className="text-slate-500">· {skill.level}</span>}
      {skill.id && (
        <button
          onClick={() => !deleteMutation.isPending && deleteMutation.mutate()}
          className="text-slate-600 hover:text-red-400 transition-colors ml-0.5 opacity-0 group-hover/skill:opacity-100"
          title="Remove skill"
        >
          {deleteMutation.isPending ? <Loader2 size={10} className="animate-spin" /> : '×'}
        </button>
      )}
    </span>
  );
}

// ─── Add Skill Modal ──────────────────────────────────────────────────────────
function AddSkillModal({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();
  const [name, setName] = useState('');
  const [level, setLevel] = useState('');

  const mutation = useMutation({
    mutationFn: () => profileApi.addSkill({ name, level: level || undefined }),
    onSuccess: () => {
      toast.success('Skill added');
      qc.invalidateQueries({ queryKey: ['profile', 'me'] });
      onClose();
    },
    onError: (err: any) => toast.error(err?.response?.data?.error?.message ?? 'Failed to add skill'),
  });

  return (
    <Modal title="Add Skill" onClose={onClose}>
      <div className="space-y-4">
        <div>
          <label className={labelClass}>Skill Name *</label>
          <input className={inputClass} style={inputStyle} placeholder="e.g. React, Python, Figma" value={name} onChange={e => setName(e.target.value)} />
        </div>
        <div>
          <label className={labelClass}>Level (optional)</label>
          <select className={inputClass} style={inputStyle} value={level} onChange={e => setLevel(e.target.value)}>
            <option value="">Select level</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
            <option value="Expert">Expert</option>
          </select>
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button onClick={onClose} className="px-4 py-2 text-sm text-slate-400 hover:text-white transition-colors">Cancel</button>
          <button
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending || !name.trim()}
            className="flex items-center gap-2 px-5 py-2 bg-[#00E5FF] text-[#001f24] font-bold rounded-xl text-sm hover:opacity-90 disabled:opacity-50"
          >
            {mutation.isPending && <Loader2 size={14} className="animate-spin" />}
            Add Skill
          </button>
        </div>
      </div>
    </Modal>
  );
}

// ─── Add / Edit Experience Modal ──────────────────────────────────────────────
function ExperienceModal({ existing, onClose }: { existing?: any; onClose: () => void }) {
  const qc = useQueryClient();
  const [form, setForm] = useState({
    title: existing?.title ?? existing?.role ?? '',
    company: existing?.company ?? '',
    location: existing?.location ?? '',
    startDate: existing?.startDate ? existing.startDate.slice(0, 10) : '',
    endDate: existing?.endDate ? existing.endDate.slice(0, 10) : '',
    isCurrent: existing?.isCurrent ?? false,
    description: existing?.description ?? '',
  });

  const set = (key: string, value: any) => setForm(f => ({ ...f, [key]: value }));

  const mutation = useMutation({
    mutationFn: () => existing?.id
      ? profileApi.updateExperience(existing.id, form)
      : profileApi.addExperience(form),
    onSuccess: () => {
      toast.success(existing ? 'Experience updated' : 'Experience added');
      qc.invalidateQueries({ queryKey: ['profile', 'me'] });
      onClose();
    },
    onError: (err: any) => toast.error(err?.response?.data?.error?.message ?? 'Failed to save experience'),
  });

  const deleteMutation = useMutation({
    mutationFn: () => profileApi.deleteExperience(existing.id),
    onSuccess: () => {
      toast.success('Experience removed');
      qc.invalidateQueries({ queryKey: ['profile', 'me'] });
      onClose();
    },
    onError: (err: any) => toast.error(err?.response?.data?.error?.message ?? 'Failed to delete'),
  });

  return (
    <Modal title={existing ? 'Edit Experience' : 'Add Experience'} onClose={onClose}>
      <div className="space-y-4">
        <div>
          <label className={labelClass}>Job Title *</label>
          <input className={inputClass} style={inputStyle} placeholder="e.g. Software Engineer" value={form.title} onChange={e => set('title', e.target.value)} />
        </div>
        <div>
          <label className={labelClass}>Company *</label>
          <input className={inputClass} style={inputStyle} placeholder="e.g. Acme Corp" value={form.company} onChange={e => set('company', e.target.value)} />
        </div>
        <div>
          <label className={labelClass}>Location</label>
          <input className={inputClass} style={inputStyle} placeholder="e.g. New York, NY" value={form.location} onChange={e => set('location', e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Start Date *</label>
            <input type="date" className={inputClass} style={inputStyle} value={form.startDate} onChange={e => set('startDate', e.target.value)} />
          </div>
          {!form.isCurrent && (
            <div>
              <label className={labelClass}>End Date</label>
              <input type="date" className={inputClass} style={inputStyle} value={form.endDate} onChange={e => set('endDate', e.target.value)} />
            </div>
          )}
        </div>
        <div className="flex items-center gap-3">
          <input type="checkbox" id="isCurrent" checked={form.isCurrent} onChange={e => set('isCurrent', e.target.checked)} className="w-4 h-4 accent-[#00E5FF]" />
          <label htmlFor="isCurrent" className="text-sm text-slate-300">I currently work here</label>
        </div>
        <div>
          <label className={labelClass}>Description</label>
          <textarea className={inputClass} style={inputStyle} rows={4} placeholder="Describe your role and achievements..." value={form.description} onChange={e => set('description', e.target.value)} />
        </div>
        <div className="flex justify-between pt-2">
          {existing && (
            <button
              onClick={() => deleteMutation.mutate()}
              disabled={deleteMutation.isPending}
              className="flex items-center gap-1.5 px-4 py-2 text-red-400 hover:text-red-300 text-sm transition-colors"
            >
              <Trash2 size={14} />
              Delete
            </button>
          )}
          <div className="flex gap-3 ml-auto">
            <button onClick={onClose} className="px-4 py-2 text-sm text-slate-400 hover:text-white transition-colors">Cancel</button>
            <button
              onClick={() => mutation.mutate()}
              disabled={mutation.isPending || !form.title.trim() || !form.company.trim()}
              className="flex items-center gap-2 px-5 py-2 bg-[#00E5FF] text-[#001f24] font-bold rounded-xl text-sm hover:opacity-90 disabled:opacity-50"
            >
              {mutation.isPending && <Loader2 size={14} className="animate-spin" />}
              {existing ? 'Save Changes' : 'Add Experience'}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

// ─── Add / Edit Education Modal ───────────────────────────────────────────────
function EducationModal({ existing, onClose }: { existing?: any; onClose: () => void }) {
  const qc = useQueryClient();
  const [form, setForm] = useState({
    institution: existing?.institution ?? existing?.school ?? '',
    degree: existing?.degree ?? '',
    fieldOfStudy: existing?.fieldOfStudy ?? '',
    startDate: existing?.startDate ? existing.startDate.slice(0, 10) : '',
    endDate: existing?.endDate ? existing.endDate.slice(0, 10) : '',
    grade: existing?.grade ?? '',
  });

  const set = (key: string, value: any) => setForm(f => ({ ...f, [key]: value }));

  const mutation = useMutation({
    mutationFn: () => existing?.id
      ? profileApi.updateEducation(existing.id, form)
      : profileApi.addEducation(form),
    onSuccess: () => {
      toast.success(existing ? 'Education updated' : 'Education added');
      qc.invalidateQueries({ queryKey: ['profile', 'me'] });
      onClose();
    },
    onError: (err: any) => toast.error(err?.response?.data?.error?.message ?? 'Failed to save education'),
  });

  const deleteMutation = useMutation({
    mutationFn: () => profileApi.deleteEducation(existing.id),
    onSuccess: () => {
      toast.success('Education removed');
      qc.invalidateQueries({ queryKey: ['profile', 'me'] });
      onClose();
    },
    onError: (err: any) => toast.error(err?.response?.data?.error?.message ?? 'Failed to delete'),
  });

  return (
    <Modal title={existing ? 'Edit Education' : 'Add Education'} onClose={onClose}>
      <div className="space-y-4">
        <div>
          <label className={labelClass}>Institution *</label>
          <input className={inputClass} style={inputStyle} placeholder="e.g. MIT" value={form.institution} onChange={e => set('institution', e.target.value)} />
        </div>
        <div>
          <label className={labelClass}>Degree *</label>
          <input className={inputClass} style={inputStyle} placeholder="e.g. Bachelor of Science" value={form.degree} onChange={e => set('degree', e.target.value)} />
        </div>
        <div>
          <label className={labelClass}>Field of Study</label>
          <input className={inputClass} style={inputStyle} placeholder="e.g. Computer Science" value={form.fieldOfStudy} onChange={e => set('fieldOfStudy', e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Start Date</label>
            <input type="date" className={inputClass} style={inputStyle} value={form.startDate} onChange={e => set('startDate', e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>End Date</label>
            <input type="date" className={inputClass} style={inputStyle} value={form.endDate} onChange={e => set('endDate', e.target.value)} />
          </div>
        </div>
        <div>
          <label className={labelClass}>Grade / GPA (optional)</label>
          <input className={inputClass} style={inputStyle} placeholder="e.g. 3.8 / 4.0" value={form.grade} onChange={e => set('grade', e.target.value)} />
        </div>
        <div className="flex justify-between pt-2">
          {existing && (
            <button
              onClick={() => deleteMutation.mutate()}
              disabled={deleteMutation.isPending}
              className="flex items-center gap-1.5 px-4 py-2 text-red-400 hover:text-red-300 text-sm transition-colors"
            >
              <Trash2 size={14} />
              Delete
            </button>
          )}
          <div className="flex gap-3 ml-auto">
            <button onClick={onClose} className="px-4 py-2 text-sm text-slate-400 hover:text-white transition-colors">Cancel</button>
            <button
              onClick={() => mutation.mutate()}
              disabled={mutation.isPending || !form.institution.trim() || !form.degree.trim()}
              className="flex items-center gap-2 px-5 py-2 bg-[#00E5FF] text-[#001f24] font-bold rounded-xl text-sm hover:opacity-90 disabled:opacity-50"
            >
              {mutation.isPending && <Loader2 size={14} className="animate-spin" />}
              {existing ? 'Save Changes' : 'Add Education'}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

// ─── Add / Edit Certification Modal ──────────────────────────────────────────
function CertificationModal({ existing, onClose }: { existing?: any; onClose: () => void }) {
  const qc = useQueryClient();
  const [form, setForm] = useState({
    name: existing?.name ?? '',
    issuer: existing?.issuer ?? existing?.issuingOrganization ?? '',
    issueDate: existing?.issueDate ? existing.issueDate.slice(0, 10) : '',
    expiryDate: existing?.expiryDate ? existing.expiryDate.slice(0, 10) : '',
    credentialUrl: existing?.credentialUrl ?? '',
  });

  const set = (key: string, value: any) => setForm(f => ({ ...f, [key]: value }));

  const mutation = useMutation({
    mutationFn: () => existing?.id
      ? profileApi.updateCertification(existing.id, form)
      : profileApi.addCertification(form),
    onSuccess: () => {
      toast.success(existing ? 'Certification updated' : 'Certification added');
      qc.invalidateQueries({ queryKey: ['profile', 'me'] });
      onClose();
    },
    onError: (err: any) => toast.error(err?.response?.data?.error?.message ?? 'Failed to save certification'),
  });

  const deleteMutation = useMutation({
    mutationFn: () => profileApi.deleteCertification(existing.id),
    onSuccess: () => {
      toast.success('Certification removed');
      qc.invalidateQueries({ queryKey: ['profile', 'me'] });
      onClose();
    },
    onError: (err: any) => toast.error(err?.response?.data?.error?.message ?? 'Failed to delete'),
  });

  return (
    <Modal title={existing ? 'Edit Certification' : 'Add Certification'} onClose={onClose}>
      <div className="space-y-4">
        <div>
          <label className={labelClass}>Certification Name *</label>
          <input className={inputClass} style={inputStyle} placeholder="e.g. AWS Certified Solutions Architect" value={form.name} onChange={e => set('name', e.target.value)} />
        </div>
        <div>
          <label className={labelClass}>Issuing Organization *</label>
          <input className={inputClass} style={inputStyle} placeholder="e.g. Amazon Web Services" value={form.issuer} onChange={e => set('issuer', e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Issue Date</label>
            <input type="date" className={inputClass} style={inputStyle} value={form.issueDate} onChange={e => set('issueDate', e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>Expiry Date</label>
            <input type="date" className={inputClass} style={inputStyle} value={form.expiryDate} onChange={e => set('expiryDate', e.target.value)} />
          </div>
        </div>
        <div>
          <label className={labelClass}>Credential URL (optional)</label>
          <input className={inputClass} style={inputStyle} placeholder="https://" value={form.credentialUrl} onChange={e => set('credentialUrl', e.target.value)} />
        </div>
        <div className="flex justify-between pt-2">
          {existing && (
            <button
              onClick={() => deleteMutation.mutate()}
              disabled={deleteMutation.isPending}
              className="flex items-center gap-1.5 px-4 py-2 text-red-400 hover:text-red-300 text-sm transition-colors"
            >
              <Trash2 size={14} />
              Delete
            </button>
          )}
          <div className="flex gap-3 ml-auto">
            <button onClick={onClose} className="px-4 py-2 text-sm text-slate-400 hover:text-white transition-colors">Cancel</button>
            <button
              onClick={() => mutation.mutate()}
              disabled={mutation.isPending || !form.name.trim() || !form.issuer.trim()}
              className="flex items-center gap-2 px-5 py-2 bg-[#00E5FF] text-[#001f24] font-bold rounded-xl text-sm hover:opacity-90 disabled:opacity-50"
            >
              {mutation.isPending && <Loader2 size={14} className="animate-spin" />}
              {existing ? 'Save Changes' : 'Add Certification'}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

// ─── Main Profile Page ────────────────────────────────────────────────────────
type ModalType = 'editProfile' | 'addSkill' | 'addExperience' | 'editExperience' | 'addEducation' | 'editEducation' | 'addCertification' | 'editCertification' | null;

export default function ProfilePage() {
  const { user } = useAuth();
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [selectedItem, setSelectedItem] = useState<any>(null);

  const { data: profileData, isLoading, isError } = useQuery({
    queryKey: ['profile', 'me'],
    queryFn: () => profileApi.getProfile().then((r: any) => r.data?.data ?? r.data),
    staleTime: 60_000,
  });

  const profile = profileData;

  const { data: backendScore } = useQuery({
    queryKey: ['profile', 'completion-score'],
    queryFn: () => profileApi.getCompletionScore().then((r: any) => r.data?.data ?? r.data),
    staleTime: 120_000,
    enabled: !!profile,
  });

  const avatarUploadRef = useRef<HTMLInputElement>(null);
  const qcMain = useQueryClient();

  const uploadAvatarMutation = useMutation({
    mutationFn: (file: File) => profileApi.uploadAvatar(file),
    onSuccess: () => {
      toast.success('Profile photo updated');
      qcMain.invalidateQueries({ queryKey: ['profile', 'me'] });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.error?.message ?? 'Failed to upload photo');
    },
  });

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) uploadAvatarMutation.mutate(file);
    e.target.value = '';
  };

  const openModal = (modal: ModalType, item?: any) => {
    setSelectedItem(item ?? null);
    setActiveModal(modal);
  };
  const closeModal = () => {
    setActiveModal(null);
    setSelectedItem(null);
  };

  const firstName = user?.firstName ?? profile?.firstName ?? '';
  const lastName = user?.lastName ?? profile?.lastName ?? '';
  const initials = firstName && lastName
    ? `${firstName[0]}${lastName[0]}`.toUpperCase()
    : firstName
    ? firstName[0].toUpperCase()
    : user?.email?.[0]?.toUpperCase() ?? '?';

  const fields = [firstName, lastName, profile?.headline, profile?.bio, profile?.location, profile?.phone];
  const filledFields = fields.filter(Boolean).length;
  const clientScore = Math.round((filledFields / fields.length) * 100);
  const completeness = typeof backendScore?.score === 'number' ? backendScore.score : clientScore;

  const skills: any[] = Array.isArray(profile?.skills) ? profile.skills : [];
  const experience: any[] = Array.isArray(profile?.experience) ? profile.experience : [];
  const education: any[] = Array.isArray(profile?.education) ? profile.education : [];
  const certifications: any[] = Array.isArray(profile?.certifications) ? profile.certifications : [];

  return (
    <div className="p-4 md:p-8">
      {/* Modals */}
      {activeModal === 'editProfile' && (
        <EditProfileModal profile={profile} onClose={closeModal} />
      )}
      {activeModal === 'addSkill' && (
        <AddSkillModal onClose={closeModal} />
      )}
      {(activeModal === 'addExperience' || activeModal === 'editExperience') && (
        <ExperienceModal existing={activeModal === 'editExperience' ? selectedItem : undefined} onClose={closeModal} />
      )}
      {(activeModal === 'addEducation' || activeModal === 'editEducation') && (
        <EducationModal existing={activeModal === 'editEducation' ? selectedItem : undefined} onClose={closeModal} />
      )}
      {(activeModal === 'addCertification' || activeModal === 'editCertification') && (
        <CertificationModal existing={activeModal === 'editCertification' ? selectedItem : undefined} onClose={closeModal} />
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl md:text-2xl font-bold font-headline" style={{ color: 'var(--on-surface)' }}>My Profile</h2>
        <button
          onClick={() => openModal('editProfile')}
          className="flex items-center gap-2 px-4 py-2 bg-[#00E5FF] text-[#001f24] font-bold rounded-xl text-sm font-label hover:opacity-90"
        >
          <Edit size={16} />
          Edit Profile
        </button>
      </div>

      {isError && (
        <div className="rounded-2xl p-4 border border-red-500/20 mb-6 flex items-center gap-3 text-sm" style={{ backgroundColor: 'var(--surface-container)' }}>
          <AlertCircle size={16} className="text-red-400 flex-shrink-0" />
          <p className="text-red-400">Failed to load profile data. Please refresh the page.</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="space-y-4">
          {/* Avatar + identity */}
          <div className="rounded-2xl p-6 text-center border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
            {isLoading ? (
              <div className="space-y-3">
                <div className="w-20 h-20 rounded-full animate-pulse mx-auto" style={{ backgroundColor: 'var(--surface-container-high)' }} />
                <div className="h-4 w-32 rounded animate-pulse mx-auto" style={{ backgroundColor: 'var(--surface-container-high)' }} />
                <div className="h-3 w-24 rounded animate-pulse mx-auto" style={{ backgroundColor: 'var(--surface-container-high)' }} />
              </div>
            ) : (
              <>
                <div className="relative w-20 h-20 mx-auto mb-4 group">
                  {profile?.avatarUrl ? (
                    <img
                      src={profile.avatarUrl}
                      alt={`${firstName} ${lastName}`}
                      className="w-20 h-20 rounded-full object-cover border-2 border-white/10"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#00E5FF] to-[#7000ff] flex items-center justify-center text-3xl font-bold text-white">
                      {initials}
                    </div>
                  )}
                  <button
                    onClick={() => avatarUploadRef.current?.click()}
                    disabled={uploadAvatarMutation.isPending}
                    className="absolute inset-0 rounded-full flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity disabled:cursor-wait"
                    aria-label="Upload profile photo"
                  >
                    {uploadAvatarMutation.isPending
                      ? <Loader2 size={20} className="text-white animate-spin" />
                      : <Camera size={20} className="text-white" />
                    }
                  </button>
                  <input
                    ref={avatarUploadRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarFileChange}
                  />
                </div>
                <h3 className="font-bold font-headline text-lg" style={{ color: 'var(--on-surface)' }}>
                  {firstName || lastName ? `${firstName} ${lastName}`.trim() : user?.email}
                </h3>
                {profile?.headline && <p className="text-sm text-slate-400 mt-0.5">{profile.headline}</p>}
                {profile?.location && <p className="text-xs text-slate-500 mt-1">{profile.location}</p>}
                {profile?.openToWork && (
                  <div className="flex items-center justify-center gap-2 mt-3">
                    <span className="text-xs bg-green-500/10 text-green-400 px-3 py-1 rounded-full">Open to Work</span>
                  </div>
                )}
                <div className="flex justify-center gap-3 mt-4">
                  {profile?.linkedinUrl && (
                    <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-[#00E5FF] transition-colors">
                      <LinkIcon size={18} />
                    </a>
                  )}
                  {profile?.website && (
                    <a href={profile.website} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-[#00E5FF] transition-colors">
                      <Globe size={18} />
                    </a>
                  )}
                  {profile?.githubUrl && (
                    <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-[#00E5FF] transition-colors">
                      <Code size={18} />
                    </a>
                  )}
                </div>
                <button
                  onClick={() => openModal('editProfile')}
                  className="mt-4 text-xs text-slate-400 hover:text-[#00E5FF] transition-colors"
                >
                  Edit profile info
                </button>
              </>
            )}
          </div>

          {/* OpenHire Score */}
          <div className="rounded-2xl p-4 border border-[#00E5FF]/20" style={{ backgroundColor: 'var(--surface-container)' }}>
            <h3 className="text-sm font-semibold font-headline mb-3 flex items-center gap-2" style={{ color: 'var(--primary)' }}>
              <Zap size={14} />
              OpenHire Score
            </h3>
            <div className="flex items-center justify-center mb-4">
              <div className="relative w-20 h-20">
                <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="#1c2026" strokeWidth="3" />
                  <circle
                    cx="18" cy="18" r="15.9"
                    fill="none" stroke="#00E5FF" strokeWidth="3"
                    strokeDasharray={`${completeness} 100`}
                    strokeLinecap="round"
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-xl font-bold font-headline" style={{ color: 'var(--primary)' }}>
                  {completeness}
                </span>
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Profile completeness</span>
                <span className="font-semibold" style={{ color: 'var(--primary)' }}>{completeness}%</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Experience entries</span>
                <span className="font-semibold" style={{ color: '#10b981' }}>{experience.length}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Skills listed</span>
                <span className="font-semibold" style={{ color: 'var(--secondary)' }}>{skills.length}</span>
              </div>
            </div>
          </div>

          {/* Account */}
          <div className="rounded-2xl p-4 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
            <h3 className="text-sm font-semibold font-headline mb-2" style={{ color: 'var(--on-surface)' }}>Account</h3>
            <div className="space-y-2 text-xs text-slate-400">
              <div className="flex justify-between">
                <span>Email</span>
                <span style={{ color: 'var(--on-surface)' }}>{user?.email}</span>
              </div>
              <div className="flex justify-between">
                <span>Member since</span>
                <span style={{ color: 'var(--on-surface)' }}>
                  {user?.createdAt
                    ? new Date((user as any).createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
                    : '—'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right columns */}
        <div className="lg:col-span-2 space-y-4">
          {/* Bio */}
          <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold font-headline" style={{ color: 'var(--on-surface)' }}>About</h3>
              <button onClick={() => openModal('editProfile')} className="text-xs hover:underline" style={{ color: 'var(--primary)' }}>Edit</button>
            </div>
            {isLoading ? (
              <div className="space-y-2">
                <div className="h-3 rounded animate-pulse" style={{ backgroundColor: 'var(--surface-container-high)' }} />
                <div className="h-3 w-4/5 rounded animate-pulse" style={{ backgroundColor: 'var(--surface-container-high)' }} />
              </div>
            ) : profile?.bio ? (
              <p className="text-sm text-slate-400 leading-relaxed">{profile.bio}</p>
            ) : (
              <p className="text-sm text-slate-500 italic">No bio added yet. <button onClick={() => openModal('editProfile')} className="text-[#00E5FF] hover:underline">Click here</button> to add one.</p>
            )}
          </div>

          {/* Skills */}
          <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold font-headline" style={{ color: 'var(--on-surface)' }}>Skills</h3>
              <button onClick={() => openModal('addSkill')} className="text-xs hover:underline" style={{ color: 'var(--primary)' }}>+ Add Skill</button>
            </div>
            {isLoading ? (
              <ProfileSkeleton />
            ) : skills.length === 0 ? (
              <p className="text-sm text-slate-500 italic">No skills added yet. <button onClick={() => openModal('addSkill')} className="text-[#00E5FF] hover:underline">Add your first skill.</button></p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {skills.map((skill: any, idx: number) => (
                  <SkillTag key={skill.id ?? idx} skill={skill} idx={idx} />
                ))}
              </div>
            )}
          </div>

          {/* Experience */}
          <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold font-headline" style={{ color: 'var(--on-surface)' }}>Experience</h3>
              <button onClick={() => openModal('addExperience')} className="text-xs hover:underline" style={{ color: 'var(--primary)' }}>+ Add</button>
            </div>
            {isLoading ? (
              <ProfileSkeleton />
            ) : experience.length === 0 ? (
              <p className="text-sm text-slate-500 italic">No experience added yet. <button onClick={() => openModal('addExperience')} className="text-[#00E5FF] hover:underline">Add your first role.</button></p>
            ) : (
              <div className="space-y-5">
                {experience.map((exp: any, i: number) => (
                  <div key={exp.id ?? i} className="relative pl-4 border-l border-white/10 group">
                    <div className="absolute -left-1.5 top-1 w-3 h-3 rounded-full border-2" style={{ borderColor: 'var(--primary)', backgroundColor: 'var(--background)' }} />
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-semibold text-sm font-headline" style={{ color: 'var(--on-surface)' }}>{exp.title ?? exp.role}</p>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-400">
                          {exp.startDate ? formatPeriod(exp.startDate, exp.endDate, exp.isCurrent) : exp.period ?? ''}
                        </span>
                        <button
                          onClick={() => openModal('editExperience', exp)}
                          className="text-xs text-slate-500 hover:text-[#00E5FF] transition-colors opacity-0 group-hover:opacity-100"
                        >
                          Edit
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-slate-400 mb-2">
                      {exp.company}{exp.location ? ` · ${exp.location}` : ''}
                    </p>
                    {exp.description && <p className="text-xs text-slate-400">{exp.description}</p>}
                    {Array.isArray(exp.bullets) && exp.bullets.length > 0 && (
                      <ul className="space-y-1 mt-1">
                        {exp.bullets.map((b: string, j: number) => (
                          <li key={j} className="text-xs text-slate-400 flex items-start gap-2">
                            <span className="w-1 h-1 rounded-full bg-slate-500 mt-1.5 flex-shrink-0" />
                            {b}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Education */}
          <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold font-headline" style={{ color: 'var(--on-surface)' }}>Education</h3>
              <button onClick={() => openModal('addEducation')} className="text-xs hover:underline" style={{ color: 'var(--primary)' }}>+ Add</button>
            </div>
            {isLoading ? (
              <ProfileSkeleton />
            ) : education.length === 0 ? (
              <p className="text-sm text-slate-500 italic">No education added yet. <button onClick={() => openModal('addEducation')} className="text-[#00E5FF] hover:underline">Add your education.</button></p>
            ) : (
              <div className="space-y-3">
                {education.map((edu: any, i: number) => (
                  <div
                    key={edu.id ?? i}
                    className="flex items-center justify-between p-3 rounded-xl border border-white/5 group cursor-pointer hover:border-white/10 transition-colors"
                    style={{ backgroundColor: 'var(--surface-container-high)' }}
                    onClick={() => edu.id && openModal('editEducation', edu)}
                  >
                    <div>
                      <p className="text-sm font-semibold font-headline" style={{ color: 'var(--on-surface)' }}>
                        {edu.degree}{edu.fieldOfStudy ? `, ${edu.fieldOfStudy}` : ''}
                      </p>
                      <p className="text-xs text-slate-400">{edu.institution ?? edu.school}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-slate-400">
                        {edu.endYear ?? edu.year ?? (edu.endDate ? new Date(edu.endDate).getFullYear() : '')}
                      </span>
                      {edu.id && <span className="text-xs text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">Edit</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Certifications */}
          <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: 'var(--surface-container)' }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold font-headline" style={{ color: 'var(--on-surface)' }}>Certifications</h3>
              <button onClick={() => openModal('addCertification')} className="text-xs hover:underline" style={{ color: 'var(--primary)' }}>+ Add</button>
            </div>
            {isLoading ? (
              <ProfileSkeleton />
            ) : certifications.length === 0 ? (
              <p className="text-sm text-slate-500 italic">No certifications added yet. <button onClick={() => openModal('addCertification')} className="text-[#00E5FF] hover:underline">Add a certification.</button></p>
            ) : (
              <div className="space-y-3">
                {certifications.map((cert: any, i: number) => {
                  const color = SKILL_COLORS[i % SKILL_COLORS.length];
                  return (
                    <div
                      key={cert.id ?? i}
                      className="flex items-center gap-3 p-3 rounded-xl border border-white/5 group cursor-pointer hover:border-white/10 transition-colors"
                      style={{ backgroundColor: 'var(--surface-container-high)' }}
                      onClick={() => cert.id && openModal('editCertification', cert)}
                    >
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0" style={{ backgroundColor: `${color}20`, color }}>
                        ✓
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold font-headline" style={{ color: 'var(--on-surface)' }}>{cert.name}</p>
                        <p className="text-xs text-slate-400">
                          {cert.issuer ?? cert.issuingOrganization}
                          {cert.year ?? (cert.issueDate ? ` · ${new Date(cert.issueDate).getFullYear()}` : '')}
                        </p>
                      </div>
                      {cert.id && <span className="text-xs text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">Edit</span>}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
