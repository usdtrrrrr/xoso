'use client';

// app/_components/AutoRefresh.tsx — Client-side 60s router.refresh poller active only while pending
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface AutoRefreshProps {
  enabled: boolean;
  intervalMs?: number;
}

const DEFAULT_INTERVAL_MS = 60_000;

export function AutoRefresh({
  enabled,
  intervalMs = DEFAULT_INTERVAL_MS,
}: AutoRefreshProps) {
  const router = useRouter();

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const timer = window.setInterval(() => {
      router.refresh();
    }, intervalMs);

    return () => {
      window.clearInterval(timer);
    };
  }, [enabled, intervalMs, router]);

  return null;
}
