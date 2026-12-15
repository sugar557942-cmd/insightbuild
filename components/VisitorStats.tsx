'use client';

import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { koreanDay, nextMidnight, type VisitReport } from '@/lib/visitor-time';

const periods = ['일별', '주별', '월별', '연별'] as const;
type Period = typeof periods[number];

function series(history: VisitReport['history'], period: Period, today?: string) {
  const dates = Object.keys(history).sort();
  if (!dates.length) return [];
  const totals = new Map<string, number>();
  const end = Date.parse(today ?? dates[dates.length - 1]);
  for (let t = Date.parse(dates[0]); t <= end; t += 86_400_000) {
    const day = new Date(t);
    const date = day.toISOString().slice(0, 10);
    // Group by Monday's date, including weeks that straddle two years.
    if (period === '주별') day.setUTCDate(day.getUTCDate() - (day.getUTCDay() + 6) % 7);
    const key = day.toISOString().slice(0, period === '연별' ? 4 : period === '월별' ? 7 : 10);
    totals.set(key, (totals.get(key) ?? 0) + (history[date] ?? 0));
  }
  return Array.from(totals, ([date, count]) => ({ date, count }));
}

export default function VisitorStats() {
  const [report, setReport] = useState<VisitReport>();
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);
  const [previous, setPrevious] = useState(false);
  const [period, setPeriod] = useState<Period>('일별');

  useEffect(() => {
    const controller = new AbortController();
    let timer: number;
    let pending = false;
    async function load() {
      clearTimeout(timer);
      if (document.hidden || pending) return;
      pending = true;
      try {
        const res = await fetch('/api/visitors/stats', { cache: 'no-store', signal: controller.signal });
        if (!res.ok) {
          setError(res.status === 401 ? '관리자 로그인이 만료되었습니다. 다시 로그인해 주세요.' : '방문 통계를 불러오지 못했습니다.');
          return;
        }
        setReport(await res.json());
        setError('');
      } catch {
        if (!controller.signal.aborted) setError('방문 통계를 불러오지 못했습니다.');
      } finally {
        pending = false;
        if (!document.hidden && !controller.signal.aborted) {
          const untilTomorrow = nextMidnight(koreanDay()).getTime() - Date.now();
          timer = window.setTimeout(load, Math.min(60_000, Math.max(100, untilTomorrow + 100)));
        }
      }
    }
    document.addEventListener('visibilitychange', load);
    void load();
    return () => {
      controller.abort();
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', load);
    };
  }, [refresh]);

  if (error) return <div role="alert">{error}
    <button className="ml-3 underline" onClick={() => setRefresh(n => n + 1)}>다시 시도</button>
  </div>;
  if (!report) return <p role="status">방문 통계를 불러오는 중입니다…</p>;

  const data = previous ? report.previous : report;
  const chart = series(data.history, period, previous ? undefined : report.date);
  const unit = previous ? '회' : '명';

  return <section className="space-y-6 tabular-nums break-keep" aria-label="홈페이지 방문 통계">
    <div className="border-y border-gray-800 py-5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-bold">오늘 방문자</h3>
        <button className="flex items-center gap-2 p-2 text-sm text-gray-300 hover:text-white"
          onClick={() => setRefresh(n => n + 1)}><RefreshCw size={15} aria-hidden/>새로고침</button>
      </div>
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
        <strong className="text-5xl tracking-tight text-[#00F0FF]">{report.todayCount.toLocaleString('ko-KR')}명</strong>
        <span className="text-sm text-gray-300">{report.date} · 한국 시간</span>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-gray-400">같은 브라우저는 하루 한 번 집계합니다. 관리자 로그인 중에는 집계에서 제외합니다.</p>
    </div>
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="집계 기준" className="flex gap-5">
          {[false, true].map(legacy =>
            <button key={String(legacy)} aria-pressed={previous === legacy} onClick={() => setPrevious(legacy)}
              className="py-2 font-semibold text-gray-400 aria-pressed:text-white aria-pressed:shadow-[inset_0_-2px_0_#FFD300]">{legacy ? '이전 조회수' : '방문자'}</button>)}
        </div>
        <div role="group" aria-label="조회 단위" className="flex bg-[#222] rounded p-1 text-sm">
          {periods.map(p => <button key={p} aria-pressed={period === p} onClick={() => setPeriod(p)}
            className="rounded px-3 py-2 text-gray-300 aria-pressed:text-black aria-pressed:font-bold aria-pressed:bg-[#FFD300]">{p}</button>)}
        </div>
      </div>
      <div className="text-sm text-gray-300">
        {previous ? '이전 조회수 합계' : '일별 방문자 합계'} <b className="text-white">{data.totalCount.toLocaleString('ko-KR')}{unit}</b>
        {period === '주별' && ' · 월요일 시작'}
      </div>
      {chart.length ? <div className="h-60 w-full overflow-clip">
        <ResponsiveContainer>
          <BarChart data={chart} accessibilityLayer>
            <CartesianGrid stroke="#333" vertical={false}/>
            <XAxis dataKey="date" stroke="#aaa" tick={{ fontSize: 12 }} minTickGap={18}/>
            <YAxis width={40} stroke="#aaa" tick={{ fontSize: 12 }} allowDecimals={false}/>
            <Tooltip isAnimationActive={false} cursor={{ fill: '#ffffff0c' }} contentStyle={{ background: '#222', borderColor: '#444' }}
              itemStyle={{ color: '#fff' }} formatter={(value: number) => [value.toLocaleString('ko-KR') + unit, previous ? '조회수' : '방문자']}/>
            <Bar dataKey="count" maxBarSize={56} fill={previous ? '#FFD300' : '#00F0FF'} radius={[4, 4, 0, 0]} isAnimationActive={false}/>
          </BarChart>
        </ResponsiveContainer>
      </div> : <p className="py-8 text-center text-gray-400">아직 집계된 기록이 없습니다.</p>}
      <p className="text-sm leading-relaxed text-gray-400">{previous
        ? '집계 방식 변경 전 기록입니다. 페이지 이동과 새로고침도 조회수에 포함됩니다.'
        : '여러 날 방문하면 날짜마다 한 번씩 더해집니다. 기기나 브라우저가 바뀌거나 쿠키를 지우면 새 방문으로 집계될 수 있습니다.'}</p>
    </div>
  </section>;
}
