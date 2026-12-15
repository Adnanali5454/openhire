'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Brain, CheckCircle2, XCircle, Play, Award, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { profileApi } from '@/lib/api';

// Assessment content (static, like a course's questions). Passing one adds the
// validated skill to your real profile via the skills API — a persisted outcome.
const ASSESSMENTS = [
  {
    id: 'ux', title: 'UX Design Fundamentals', skill: 'UX Design', difficulty: 'Beginner', color: '#6ee7b7',
    questions: [
      { q: 'Which principle ensures a design is usable by people with disabilities?', options: ['Accessibility', 'Affordance', 'Hierarchy', 'Contrast'], answer: 0 },
      { q: 'What does a high contrast ratio improve?', options: ['Load time', 'Readability', 'SEO', 'Caching'], answer: 1 },
      { q: 'Which tool is best for prototyping?', options: ['Excel', 'Figma', 'Notepad', 'Terminal'], answer: 1 },
      { q: 'What is the primary goal of UX research?', options: ['Aesthetics', 'Understanding users', 'Faster code', 'More features'], answer: 1 },
      { q: 'Which is a qualitative research method?', options: ['A/B testing', 'User interviews', 'Analytics', 'Heatmaps'], answer: 1 },
    ],
  },
  {
    id: 'coaching', title: 'Career Coaching', skill: 'Career Coaching', difficulty: 'Intermediate', color: '#00E5FF',
    questions: [
      { q: 'A powerful coaching question is usually…', options: ['Closed (yes/no)', 'Open-ended', 'Leading', 'Rhetorical'], answer: 1 },
      { q: 'The GROW model stands for Goal, Reality, Options and…', options: ['Will', 'Work', 'Worth', 'Win'], answer: 0 },
      { q: 'Active listening primarily requires…', options: ['Giving advice', 'Full attention', 'Interrupting', 'Note grading'], answer: 1 },
      { q: 'A SMART goal must be…', options: ['Sudden', 'Measurable', 'Secret', 'Subjective'], answer: 1 },
      { q: 'Accountability in coaching means…', options: ['Blaming', 'Follow-through', 'Ignoring', 'Delegating'], answer: 1 },
    ],
  },
  {
    id: 'negotiation', title: 'Salary Negotiation', skill: 'Salary Negotiation', difficulty: 'Advanced', color: '#fb923c',
    questions: [
      { q: 'BATNA stands for Best Alternative To a Negotiated…', options: ['Amount', 'Agreement', 'Asset', 'Audit'], answer: 1 },
      { q: 'You should generally reveal your salary number…', options: ['First', 'After research & anchoring', 'Never', 'Randomly'], answer: 1 },
      { q: 'Anchoring refers to…', options: ['The first number set', 'Ending a call', 'A contract clause', 'A benefit'], answer: 0 },
      { q: 'Total compensation includes…', options: ['Only base', 'Base + equity + benefits', 'Only bonus', 'Only equity'], answer: 1 },
      { q: 'A good negotiation outcome is…', options: ['Win–lose', 'Mutual value', 'Walking away always', 'Lowballing'], answer: 1 },
    ],
  },
];

const PASS_PCT = 70;

export default function AssessmentsPage() {
  const queryClient = useQueryClient();
  const { data: skillsData } = useQuery({
    queryKey: ['profile-skills'],
    queryFn: () => profileApi.getSkills().then((r: any) => {
      const d = r.data?.data ?? r.data ?? [];
      return Array.isArray(d) ? d : [];
    }).catch(() => []),
    staleTime: 60_000,
  });
  const skills: any[] = skillsData ?? [];
  const hasSkill = (name: string) => skills.some((s) => String(s.name).toLowerCase() === name.toLowerCase());

  const addSkillMutation = useMutation({
    mutationFn: (name: string) => profileApi.addSkill({ name, proficiency: 'ADVANCED' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['profile-skills'] }),
  });

  const [active, setActive] = useState<any | null>(null);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<{ pct: number; passed: boolean } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const start = (a: any) => { setActive(a); setStep(0); setAnswers([]); setResult(null); };

  const choose = (optIdx: number) => {
    const next = [...answers];
    next[step] = optIdx;
    setAnswers(next);
  };

  const finish = async () => {
    if (!active) return;
    const correct = active.questions.reduce((n: number, q: any, i: number) => n + (answers[i] === q.answer ? 1 : 0), 0);
    const pct = Math.round((correct / active.questions.length) * 100);
    const passed = pct >= PASS_PCT;
    setResult({ pct, passed });
    if (passed && !hasSkill(active.skill)) {
      try {
        setSubmitting(true);
        await addSkillMutation.mutateAsync(active.skill);
        toast.success(`Passed! "${active.skill}" added to your profile.`);
      } catch {
        toast.error('Passed, but we could not update your profile. Try again from your profile page.');
      } finally {
        setSubmitting(false);
      }
    } else if (passed) {
      toast.success(`Passed with ${pct}%!`);
    } else {
      toast.error(`Scored ${pct}%. ${PASS_PCT}% needed to pass.`);
    }
  };

  const passedCount = ASSESSMENTS.filter((a) => hasSkill(a.skill)).length;

  // ── Quiz view ──
  if (active && !result) {
    const q = active.questions[step];
    const answered = answers[step] != null;
    const last = step === active.questions.length - 1;
    return (
      <div className="px-4 md:px-10 pt-6 md:pt-8 pb-16 max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold font-headline text-white">{active.title}</h2>
          <button onClick={() => setActive(null)} className="text-slate-400 hover:text-white text-sm">Exit</button>
        </div>
        <div className="h-1.5 rounded-full mb-6 overflow-hidden" style={{ backgroundColor: '#1c2026' }}>
          <div className="h-full rounded-full" style={{ width: `${((step + 1) / active.questions.length) * 100}%`, backgroundColor: active.color }} />
        </div>
        <div className="rounded-2xl p-6 border border-white/5" style={{ backgroundColor: '#1c2026' }}>
          <p className="text-xs text-slate-500 mb-2">Question {step + 1} of {active.questions.length}</p>
          <p className="text-white font-medium mb-5">{q.q}</p>
          <div className="space-y-2">
            {q.options.map((opt: string, i: number) => (
              <button
                key={i}
                onClick={() => choose(i)}
                className="w-full text-left text-sm px-4 py-3 rounded-xl border transition-all"
                style={{ backgroundColor: answers[step] === i ? 'rgba(0,229,255,0.1)' : '#0a0e14', borderColor: answers[step] === i ? 'rgba(0,229,255,0.4)' : 'rgba(255,255,255,0.06)', color: '#dfe2eb' }}
              >
                {opt}
              </button>
            ))}
          </div>
          <div className="flex justify-between mt-6">
            <button disabled={step === 0} onClick={() => setStep((s) => s - 1)} className="text-sm text-slate-400 disabled:opacity-40">Back</button>
            {last ? (
              <button disabled={!answered || submitting} onClick={finish} className="text-sm px-5 py-2 rounded-xl font-bold disabled:opacity-50 flex items-center gap-2" style={{ background: 'linear-gradient(135deg, #00E5FF, #00c8e0)', color: '#001f24' }}>
                {submitting ? <><Loader2 size={14} className="animate-spin" /> Scoring…</> : 'Submit'}
              </button>
            ) : (
              <button disabled={!answered} onClick={() => setStep((s) => s + 1)} className="text-sm px-5 py-2 rounded-xl font-bold disabled:opacity-50" style={{ background: 'linear-gradient(135deg, #00E5FF, #00c8e0)', color: '#001f24' }}>Next</button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── Result view ──
  if (active && result) {
    return (
      <div className="px-4 md:px-10 pt-6 md:pt-8 pb-16 max-w-2xl mx-auto">
        <div className="rounded-2xl p-8 border border-white/5 text-center" style={{ backgroundColor: '#1c2026' }}>
          {result.passed ? <CheckCircle2 size={40} className="mx-auto text-green-400 mb-3" /> : <XCircle size={40} className="mx-auto text-red-400 mb-3" />}
          <h2 className="text-2xl font-bold text-white">{result.passed ? 'Passed!' : 'Not quite'}</h2>
          <p className="text-4xl font-extrabold my-3" style={{ color: active.color }}>{result.pct}%</p>
          <p className="text-sm text-slate-400">
            {result.passed
              ? `"${active.skill}" is now verified on your profile.`
              : `You need ${PASS_PCT}% to verify "${active.skill}". Review and try again.`}
          </p>
          <div className="flex gap-3 justify-center mt-6">
            <button onClick={() => start(active)} className="text-sm px-5 py-2 rounded-xl font-bold border border-white/10 text-slate-300">Retake</button>
            <button onClick={() => setActive(null)} className="text-sm px-5 py-2 rounded-xl font-bold" style={{ background: 'linear-gradient(135deg, #00E5FF, #00c8e0)', color: '#001f24' }}>Done</button>
          </div>
        </div>
      </div>
    );
  }

  // ── Catalog view ──
  return (
    <div className="px-4 md:px-10 pt-6 md:pt-8 pb-16">
      <div className="mb-6">
        <h2 className="text-2xl md:text-3xl font-bold font-headline text-white">Skill Assessments</h2>
        <p className="text-slate-400 mt-1 font-label">Pass an assessment to add a verified skill to your profile.</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
        <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: '#1c2026' }}>
          <p className="text-2xl font-bold text-white">{passedCount}/{ASSESSMENTS.length}</p>
          <p className="text-xs text-slate-500 mt-1">Verified</p>
        </div>
        <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: '#1c2026' }}>
          <p className="text-2xl font-bold text-white">{skills.length}</p>
          <p className="text-xs text-slate-500 mt-1">Profile Skills</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {ASSESSMENTS.map((a) => {
          const passed = hasSkill(a.skill);
          return (
            <div key={a.id} className="rounded-2xl p-6 border border-white/5 flex flex-col" style={{ backgroundColor: '#1c2026' }}>
              <div className="flex items-center justify-between mb-3">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${a.color}1a` }}>
                  <Brain size={18} style={{ color: a.color }} />
                </div>
                {passed && <span className="text-xs flex items-center gap-1 text-green-400"><Award size={12} /> Verified</span>}
              </div>
              <h3 className="font-bold text-white text-sm">{a.title}</h3>
              <p className="text-xs text-slate-500 mt-1 mb-4 flex-1">{a.questions.length} questions · {a.difficulty}</p>
              <button
                onClick={() => start(a)}
                className="w-full text-sm py-2.5 rounded-xl font-bold flex items-center justify-center gap-2"
                style={passed ? { backgroundColor: '#262a31', color: '#6ee7b7' } : { background: 'linear-gradient(135deg, #00E5FF, #00c8e0)', color: '#001f24' }}
              >
                <Play size={13} /> {passed ? 'Retake' : 'Start Assessment'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
