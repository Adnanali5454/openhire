'use client';

import React, { useState, useRef, useCallback } from 'react';
import { Upload, FileText, Video, Link as LinkIcon, Download, Eye, Loader2, X } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';

const DEFAULT_RESOURCES = [
  { id: '1', title: 'STAR Method Interview Guide', type: 'PDF', size: '2.4 MB', uses: 8, color: '#00E5FF', icon: FileText, tag: 'Interview Prep', tagStyle: { bg: 'rgba(0,229,255,0.1)', text: '#00E5FF' } },
  { id: '2', title: 'Salary Negotiation Framework', type: 'PDF', size: '1.8 MB', uses: 12, color: '#d1bcff', icon: FileText, tag: 'Negotiation', tagStyle: { bg: 'rgba(209,188,255,0.1)', text: '#d1bcff' } },
  { id: '3', title: 'Design System Review Template', type: 'Figma', size: '—', uses: 5, color: '#6ee7b7', icon: LinkIcon, tag: 'Design', tagStyle: { bg: 'rgba(16,185,129,0.1)', text: '#6ee7b7' } },
  { id: '4', title: 'Career Pivot Roadmap', type: 'PDF', size: '3.1 MB', uses: 6, color: '#fb923c', icon: FileText, tag: 'Career Planning', tagStyle: { bg: 'rgba(251,146,60,0.1)', text: '#fb923c' } },
  { id: '5', title: 'Mock Interview Recording — Sample Session', type: 'Video', size: '145 MB', uses: 1, color: '#f59e0b', icon: Video, tag: 'Session Recording', tagStyle: { bg: 'rgba(245,158,11,0.1)', text: '#fcd34d' } },
  { id: '6', title: 'Portfolio Review Checklist', type: 'PDF', size: '0.9 MB', uses: 9, color: '#a78bfa', icon: FileText, tag: 'Portfolio', tagStyle: { bg: 'rgba(167,139,250,0.15)', text: '#a78bfa' } },
];

interface UploadedResource { id: string; title: string; fileName: string; size: string; url?: string; }

export default function ResourcesPage() {
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadTitle, setUploadTitle] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedResources, setUploadedResources] = useState<UploadedResource[]>([]);
  const [previewResource, setPreviewResource] = useState<typeof DEFAULT_RESOURCES[0] | null>(null);

  const RESOURCE_CONTENT: Record<string, string> = {
    '1': 'STAR Method Interview Guide\n\nSituation: Describe the context\nTask: Explain your responsibility\nAction: Detail what you did\nResult: Share the outcome\n\nTips:\n- Be specific with examples\n- Quantify results when possible\n- Practice common behavioral questions\n- Keep answers to 2-3 minutes',
    '2': 'Salary Negotiation Framework\n\n1. Research market rates\n2. Know your value proposition\n3. Let them make the first offer\n4. Counter with data, not emotions\n5. Consider total compensation\n6. Get everything in writing\n\nKey phrases:\n- "Based on my research and experience..."\n- "I\'d like to discuss the total package..."',
    '3': 'Design System Review Template\n\nAudit Checklist:\n- Component inventory\n- Token consistency\n- Accessibility compliance\n- Documentation coverage\n- Version management\n- Cross-platform parity',
    '4': 'Career Pivot Roadmap\n\nPhase 1: Self-Assessment (2 weeks)\nPhase 2: Market Research (2 weeks)\nPhase 3: Skill Gap Analysis (1 week)\nPhase 4: Learning Plan (4-8 weeks)\nPhase 5: Network Building (ongoing)\nPhase 6: Application Strategy (4 weeks)',
    '5': 'Mock Interview Recording - Sample Session\n\nThis is a video resource. Preview is not available for video files.\n\nContents: 45-minute mock behavioral interview with feedback.',
    '6': 'Portfolio Review Checklist\n\n- Clear project descriptions\n- Process documentation\n- Before/after comparisons\n- Metrics and impact\n- Mobile responsiveness\n- Loading performance\n- Accessibility\n- Contact information',
  };

  const handlePreview = useCallback((res: typeof DEFAULT_RESOURCES[0]) => {
    setPreviewResource(res);
  }, []);

  const handleDownload = useCallback((res: typeof DEFAULT_RESOURCES[0]) => {
    const content = RESOURCE_CONTENT[res.id] ?? `${res.title}\n\nContent for this resource is not available for download.`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${res.title.replace(/[^a-zA-Z0-9 ]/g, '')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(`"${res.title}" downloaded.`);
  }, []);

  const handleUpload = async () => {
    if (!selectedFile) { toast.error('Please select a file.'); return; }
    const title = uploadTitle.trim() || selectedFile.name;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('title', title);
      const res = await api.post('/upload/document', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      const data = (res.data as any)?.data ?? res.data;
      setUploadedResources(prev => [...prev, {
        id: data?.id ?? `upload-${Date.now()}`,
        title,
        fileName: selectedFile.name,
        size: `${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB`,
        url: data?.url ?? data?.fileUrl,
      }]);
      toast.success(`"${title}" uploaded successfully.`);
    } catch {
      toast.error('Upload failed. Please try again.');
    } finally {
      setUploading(false);
      setShowUploadForm(false);
      setSelectedFile(null);
      setUploadTitle('');
    }
  };

  return (
    <div className="px-4 md:px-10 pt-6 md:pt-8 pb-16">
      <div className="mb-8 flex flex-col sm:flex-row sm:justify-between sm:items-end gap-3">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold font-headline text-white tracking-tight">
            Resource <span style={{ color: '#d1bcff' }}>Library</span>
          </h2>
          <p className="text-slate-400 mt-1 font-label">Templates, guides, and AI-generated prep materials for your mentees.</p>
        </div>
        <button
          onClick={() => setShowUploadForm(true)}
          className="flex items-center gap-2 text-sm py-2.5 px-5 rounded-xl font-bold self-start sm:self-auto"
          style={{ background: 'linear-gradient(135deg, #00E5FF, #00daf3)', color: '#001f24' }}
        >
          <Upload size={15} /> Upload Resource
        </button>
      </div>

      {/* Upload Form */}
      {showUploadForm && (
        <div className="rounded-2xl p-6 border border-[#00E5FF]/30 mb-6" style={{ backgroundColor: '#1c2026' }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold font-headline text-white">Upload New Resource</h3>
            <button onClick={() => { setShowUploadForm(false); setSelectedFile(null); setUploadTitle(''); }} className="text-slate-400 hover:text-white"><X size={16} /></button>
          </div>
          <input
            type="text"
            placeholder="Resource title (optional)"
            value={uploadTitle}
            onChange={(e) => setUploadTitle(e.target.value)}
            className="w-full px-4 py-2.5 text-sm rounded-xl border border-white/10 outline-none text-slate-200 placeholder-slate-500 mb-3"
            style={{ backgroundColor: '#0a0e14' }}
          />
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.mp4,.mov,.png,.jpg,.jpeg"
            className="hidden"
            onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-6 text-sm rounded-xl border-2 border-dashed border-white/10 text-slate-400 hover:border-[#00E5FF]/30 hover:text-slate-300 transition-all mb-3"
          >
            {selectedFile ? (
              <span className="text-white">{selectedFile.name} ({(selectedFile.size / (1024*1024)).toFixed(1)} MB)</span>
            ) : (
              <><Upload size={16} className="inline mr-2" />Click to select a file</>
            )}
          </button>
          <button
            onClick={handleUpload}
            disabled={uploading || !selectedFile}
            className="w-full py-2.5 text-sm rounded-xl font-bold disabled:opacity-50 hover:opacity-90"
            style={{ background: 'linear-gradient(135deg, #00E5FF, #00b8cc)', color: '#001f24' }}
          >
            {uploading ? <Loader2 size={14} className="animate-spin mx-auto" /> : 'Upload'}
          </button>
        </div>
      )}

      {/* Uploaded Resources */}
      {uploadedResources.length > 0 && (
        <>
          <h3 className="text-sm font-semibold font-headline text-white mb-3">Your Uploads</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
            {uploadedResources.map((res) => (
              <div key={res.id} className="rounded-2xl p-6 border border-[#00E5FF]/20 hover:-translate-y-0.5 transition-all" style={{ backgroundColor: '#1c2026' }}>
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'rgba(0,229,255,0.15)' }}>
                    <FileText size={18} style={{ color: '#00E5FF' }} />
                  </div>
                  <span className="text-xs font-medium px-2.5 py-0.5 rounded-full" style={{ backgroundColor: 'rgba(0,229,255,0.1)', color: '#00E5FF' }}>Uploaded</span>
                </div>
                <h3 className="font-headline font-semibold text-white mb-1">{res.title}</h3>
                <p className="text-xs text-slate-400 mb-4">{res.fileName} · {res.size}</p>
              </div>
            ))}
          </div>
        </>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {DEFAULT_RESOURCES.map((res) => {
          const Icon = res.icon;
          return (
            <div key={res.id} className="rounded-2xl p-6 border border-white/5 hover:-translate-y-0.5 transition-all cursor-pointer" style={{ backgroundColor: '#1c2026' }}>
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${res.color}20` }}>
                  <Icon size={18} style={{ color: res.color }} />
                </div>
                <span className="text-xs font-medium px-2.5 py-0.5 rounded-full" style={{ backgroundColor: res.tagStyle.bg, color: res.tagStyle.text }}>
                  {res.tag}
                </span>
              </div>
              <h3 className="font-headline font-semibold text-white mb-1">{res.title}</h3>
              <p className="text-xs text-slate-400 mb-4">{res.type} {res.size !== '—' ? `· ${res.size}` : ''} · Used by {res.uses} mentees</p>
              <div className="flex gap-2">
                <button onClick={() => handlePreview(res)} className="flex-1 flex items-center justify-center gap-1.5 text-xs py-2 rounded-lg" style={{ backgroundColor: 'rgba(0,229,255,0.1)', color: '#00E5FF' }}>
                  <Eye size={11} /> Preview
                </button>
                <button onClick={() => handleDownload(res)} className="flex-1 flex items-center justify-center gap-1.5 text-xs py-2 rounded-lg border border-white/10 text-slate-300 hover:border-white/30 transition-all">
                  <Download size={11} /> Download
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Preview Modal */}
      {previewResource && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ backgroundColor: 'rgba(0,0,0,0.78)', backdropFilter: 'blur(6px)' }}>
          <div className="rounded-3xl p-8 w-full max-w-lg max-h-[80vh] overflow-y-auto border" style={{ backgroundColor: '#31353c', borderColor: 'rgba(0,229,255,0.2)', boxShadow: '0 40px 80px rgba(0,0,0,0.8)' }}>
            <div className="flex justify-between items-center mb-5">
              <div>
                <h3 className="font-headline text-lg font-bold text-white">{previewResource.title}</h3>
                <p className="text-xs text-slate-400 mt-0.5">{previewResource.type} {previewResource.size !== '\u2014' ? `\u00b7 ${previewResource.size}` : ''}</p>
              </div>
              <button onClick={() => setPreviewResource(null)} className="text-slate-400 hover:text-white text-xl">\u00d7</button>
            </div>
            <div className="p-4 rounded-xl border border-white/5 whitespace-pre-wrap text-sm text-slate-300 leading-relaxed font-mono" style={{ backgroundColor: '#0a0e14' }}>
              {RESOURCE_CONTENT[previewResource.id] ?? 'Content preview not available.'}
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => { handleDownload(previewResource); }} className="flex-1 py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2" style={{ background: 'linear-gradient(135deg, #00E5FF, #00daf3)', color: '#001f24' }}>
                <Download size={14} /> Download
              </button>
              <button onClick={() => setPreviewResource(null)} className="px-4 py-2.5 rounded-xl text-sm border border-white/10 text-slate-400 hover:text-white transition-all">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
