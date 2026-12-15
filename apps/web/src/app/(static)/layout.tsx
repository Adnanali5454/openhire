import React from 'react';

export default function StaticLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen" style={{ backgroundColor: '#10141a', color: '#dfe2eb' }}>
      {children}
    </div>
  );
}
