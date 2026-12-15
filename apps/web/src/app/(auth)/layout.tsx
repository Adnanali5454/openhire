import React from 'react';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden"
      style={{ backgroundColor: '#10141a' }}
    >
      {/* Ambient glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] pointer-events-none" style={{ background: 'radial-gradient(ellipse, rgba(0,229,255,0.06) 0%, transparent 70%)', filter: 'blur(60px)' }} />
      <div className="absolute bottom-0 right-0 w-[500px] h-[400px] pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(112,0,255,0.05) 0%, transparent 70%)', filter: 'blur(80px)' }} />

      <div className="w-full max-w-md relative z-10">
        {children}
      </div>
    </div>
  );
}
