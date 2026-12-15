const dayMs = 86_400_000;
const kstOffset = 9 * 3_600_000;

export function koreanDay(now = Date.now()) {
  return new Date(now + kstOffset).toISOString().slice(0, 10);
}

export function nextMidnight(date: string) {
  return new Date(Date.parse(date + 'T00:00:00+09:00') + dayMs);
}

export type DailyCount = { date: string; todayCount: number };
export type VisitHistory = { history: Record<string, number>; totalCount: number };
export type VisitReport = DailyCount & VisitHistory & { previous: VisitHistory };
