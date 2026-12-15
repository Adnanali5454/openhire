'use client';

import Script from 'next/script';
import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense, useEffect } from 'react';

// ─────────────────────────────────────────────────────────────────────────────
// Google Analytics 4 (gtag.js)
//
// The measurement ID is read at *runtime* from NEXT_PUBLIC_GA_ID inside the
// server `layout.tsx` and passed in as a prop, so it works on platforms like
// Railway that inject env vars at runtime (no rebuild needed). When the ID is
// absent, nothing is rendered — analytics is simply disabled.
//
// We disable gtag's automatic page_view (send_page_view:false) and fire our own
// page_view on every App Router navigation so client-side route changes are
// tracked (Next.js does not do full page loads between routes).
// ─────────────────────────────────────────────────────────────────────────────

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
    dataLayer?: any[];
  }
}

function PageviewTracker({ gaId }: { gaId: string }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
    const query = searchParams?.toString();
    const path = query ? `${pathname}?${query}` : pathname;
    window.gtag('event', 'page_view', {
      page_path: path,
      page_location: window.location.href,
      page_title: document.title,
      send_to: gaId,
    });
  }, [pathname, searchParams, gaId]);

  return null;
}

export function GoogleAnalytics({ gaId }: { gaId?: string }) {
  if (!gaId) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
        strategy="afterInteractive"
      />
      <Script id="ga-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('js', new Date());
          gtag('config', '${gaId}', { send_page_view: false });
        `}
      </Script>
      <Suspense fallback={null}>
        <PageviewTracker gaId={gaId} />
      </Suspense>
    </>
  );
}

// Helper for firing custom conversion / interaction events from anywhere in the app.
export function trackEvent(action: string, params: Record<string, any> = {}) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', action, params);
}

export default GoogleAnalytics;
