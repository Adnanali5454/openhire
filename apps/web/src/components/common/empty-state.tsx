import React from 'react';
import { LucideIcon, Inbox } from 'lucide-react';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  action?: { label: string; onClick: () => void };
}

export function EmptyState({ icon: Icon = Inbox, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border px-4 py-12 text-center" style={{ backgroundColor: '#1c2026', borderColor: 'rgba(255,255,255,0.07)' }}>
      <div className="w-14 h-14 rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: 'rgba(0,229,255,0.08)' }}>
        <Icon size={24} style={{ color: '#00E5FF' }} />
      </div>
      <h3 className="text-base font-semibold text-white mb-1 font-headline">{title}</h3>
      <p className="text-slate-400 text-sm mb-6 max-w-xs">{description}</p>
      {action && (
        <button
          onClick={action.onClick}
          className="px-5 py-2 rounded-xl text-sm font-bold transition-opacity hover:opacity-90"
          style={{ background: 'linear-gradient(135deg, #00E5FF, #00c8e0)', color: '#001f24' }}
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
