import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Page Not Found',
  description: 'The page you are looking for does not exist.',
};

export default function NotFound() {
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
      <div
        style={{
          fontSize: '6rem',
          fontWeight: '800',
          background: 'linear-gradient(135deg, #00E5FF, #7B2FFF)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          lineHeight: 1,
        }}
      >
        404
      </div>
      <h1 style={{ fontSize: '1.75rem', fontWeight: '700', margin: 0 }}>Page not found</h1>
      <p style={{ color: 'var(--on-surface-variant)', maxWidth: '400px', margin: 0 }}>
        Sorry, we couldn&apos;t find the page you&apos;re looking for. It may have been moved or deleted.
      </p>
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <Link
          href="/"
          style={{
            padding: '0.75rem 1.5rem',
            background: 'linear-gradient(135deg, #00E5FF, #7B2FFF)',
            color: '#fff',
            borderRadius: '0.5rem',
            textDecoration: 'none',
            fontWeight: '600',
          }}
        >
          Go home
        </Link>
        <Link
          href="/jobs"
          style={{
            padding: '0.75rem 1.5rem',
            border: '1px solid var(--outline)',
            color: 'var(--on-surface)',
            borderRadius: '0.5rem',
            textDecoration: 'none',
            fontWeight: '600',
          }}
        >
          Browse jobs
        </Link>
      </div>
    </div>
  );
}
