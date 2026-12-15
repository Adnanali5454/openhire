import React from 'react';

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <div className="flex items-start justify-between border-b pb-6 mb-6" style={{ borderColor: 'rgba(255,255,255,0.07)' }}>
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-white font-headline mb-1">{title}</h1>
        {description && <p className="text-slate-400 text-sm">{description}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
