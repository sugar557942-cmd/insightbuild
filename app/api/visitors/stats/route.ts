import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/admin';
import { koreanDay, type VisitReport } from '@/lib/visitor-time';
import { readVisits } from '@/lib/visitor-store';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!await isAdmin()) return NextResponse.json({ error: '로그인 후 다시 시도해 주세요.' }, { status: 401 });

  try {
    const date = koreanDay();
    const [data, previous] = await Promise.all([readVisits(), readVisits(true)]);
    return NextResponse.json<VisitReport>(
      { ...data, date, todayCount: data.history[date] ?? 0, previous },
      { headers: { 'Cache-Control': 'private, no-store' } },
    );
  } catch {
    return NextResponse.json({ error: '방문 통계를 불러오지 못했습니다.' }, { status: 503 });
  }
}
