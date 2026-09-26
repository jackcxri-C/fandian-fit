'use client';

import { useEffect } from 'react';

const endpoint = 'https://fandian-fit.pages.dev/visit';

export function VisitTracker() {
  useEffect(() => {
    const host = window.location.hostname;
    if (host !== 'fandian-fit.pages.dev' && host !== 'xghqqde.github.io') return;
    if (host === 'xghqqde.github.io' && !window.location.pathname.startsWith('/fandian-fit')) return;

    const url = `${endpoint}?path=${encodeURIComponent(window.location.pathname)}`;
    navigator.sendBeacon?.(url);
  }, []);

  return null;
}
