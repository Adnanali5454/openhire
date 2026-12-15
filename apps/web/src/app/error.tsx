'use client';

import { useEffect } from 'react';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error('Global error:', error);
  }, [error]);

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'var(--background)',
        color: 'var(--on-surface)',
        textAlign: 'center',
        padding: '2rem',
        gap: '1.5rem',
      }}
    >
      <div style={{ fontSize: '4rem' }}>⚠️</div>
      <h1 style={{ fontSize: '1.75rem', fontWeight: '700', margin: 0 }}>Something went wrong</h1>
      <p style={{ color: 'var(--on-surface-variant)', maxWidth: '400px', margin: 0 }}>
        An unexpected error occurred. Please try again or contact support if the problem persists.
      </p>
      {error.digest && (
        <code
          style={{
            fontSize: '0.75rem',
            color: 'var(--on-surface-variant)',
            background: 'var(--surface-variant)',
            padding: '0.25rem 0.5rem',
            borderRadius: '0.25rem',
          }}
        >
          Error ID: {error.digest}
        </code>
      )}
      <button
        onClick={reset}
        style={{
          padding: '0.75rem 1.5rem',
          background: 'linear-gradient(135deg, #00E5FF, #7B2FFF)',
          color: '#fff',
          borderRadius: '0.5rem',
          border: 'none',
          cursor: 'pointer',
          fontWeight: '600',
          fontSize: '1rem',
        }}
      >
        Try again
      </button>
    </div>
  );
}
