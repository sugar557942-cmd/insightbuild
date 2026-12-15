'use client';

import { useEffect, useRef, useState } from 'react';
import { koreanDay, nextMidnight, type DailyCount } from '@/lib/visitor-time';

export default function VisitCounter({ display = false }: { display?: boolean }) {
  const label = useRef<HTMLSpanElement>(null);
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    if (/^\/(auth|trends)\//.test(location.pathname)) return;
    let active = true;
    let recorded = !navigator.cookieEnabled;
    let loading = false;
    let inView = false;
    let timer: number | undefined;
    let lastRead = 0;

    async function refresh() {
      if (!active || loading || document.hidden) return;
      if (recorded && (!display || !inView || Date.now() - lastRead < 5000)) return;
      loading = true;
      try {
        // Serialize the first page loads across tabs until the date cookie arrives.
        const post = () => fetch('/api/visitors', { method: 'POST', cache: 'no-store', keepalive: true });
        const res = recorded ? await fetch('/api/visitors', { cache: 'no-store' })
          : navigator.locks ? await navigator.locks.request('ib-visit', post) : await post();
        if (!res.ok) throw new Error('Unable to read visits');
        const data: DailyCount = await res.json();
        recorded = true;
        lastRead = Date.now();
        if (active && display) setCount(data.todayCount);
      } catch {
        if (active && display) setCount(null);
      } finally {
        loading = false;
      }
    }

    function schedule() {
      window.clearTimeout(timer);
      if (!inView || document.hidden) return;
      const untilTomorrow = nextMidnight(koreanDay()).getTime() - Date.now();
      timer = window.setTimeout(() => {
        lastRead = 0;
        void refresh();
        schedule();
      }, Math.min(60_000, Math.max(100, untilTomorrow + 100)));
    }
    function onVisible() {
      schedule();
      void refresh();
    }
    const observer = display && label.current ? new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      onVisible();
    }) : null;
    if (label.current) observer?.observe(label.current);
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('pageshow', onVisible);
    void refresh();
    return () => {
      active = false;
      observer?.disconnect();
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('pageshow', onVisible);
    };
  }, [display]);

  if (!display) return null;
  return <span className="ib-visitors" data-nosnippet="" ref={label} title="한국 시간 기준 · 같은 브라우저는 하루에 한 번 집계">
    오늘 방문자
    <strong>{count === null ? <><span aria-hidden="true">—</span><span className="sr-only">집계 정보 없음</span></> : count.toLocaleString('ko-KR') + '명'}</strong>
  </span>;
}
