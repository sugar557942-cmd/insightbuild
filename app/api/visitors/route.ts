import { NextRequest, NextResponse } from 'next/server';
import { isAdmin } from '@/lib/admin';
import { koreanDay, nextMidnight } from '@/lib/visitor-time';
import { readVisits, recordVisit } from '@/lib/visitor-store';

export const dynamic = 'force-dynamic';

const cookie = 'ib-visit-day';
const headers = { 'Cache-Control': 'private, no-store' };

async function dailyCount(request?: NextRequest) {
  const date = koreanDay();
  try {
    const count = request && request.cookies.get(cookie)?.value !== date &&
      !/bot\b|spider|crawler|slurp|yeti|headlesschrome/i.test(request.headers.get('user-agent') || '') &&
      !await isAdmin();
    const data = count ? await recordVisit(date) : await readVisits();
    const response = NextResponse.json({ date, todayCount: data.history[date] ?? 0 }, { headers });
    if (count) {
      response.cookies.set(cookie, date, {
        expires: nextMidnight(date), path: '/api/visitors',
        sameSite: 'lax', secure: request.nextUrl.protocol === 'https:', httpOnly: true,
      });
    }
    return response;
  } catch {
    console.error('Daily visitor count unavailable');
    return NextResponse.json({ error: '방문자 수를 불러오지 못했습니다.' }, { status: 503, headers });
  }
}

export async function GET() {
  return dailyCount();
}

export async function POST(request: NextRequest) {
  const source = request.headers.get('sec-fetch-site');
  if (source && source !== 'same-origin') return new NextResponse(null, { status: 403 });
  return dailyCount(request);
}
