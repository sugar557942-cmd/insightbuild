import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/admin';
import { saveContent } from '@/lib/content-store';
import { studioContent } from '@/lib/studio-content';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
  return NextResponse.json(await studioContent());
}

export async function POST(request: Request) {
  if (!await isAdmin()) return NextResponse.json({ error: '로그인 후 다시 시도해 주세요.' }, { status: 401 });
  return saveContent(request);
}
