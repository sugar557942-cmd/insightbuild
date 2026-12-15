import { Storage } from '@google-cloud/storage';
import fs from 'node:fs';
import path from 'node:path';
import type { VisitHistory } from './visitor-time';

// Keep the original page views separate from daily browser counts.
const views = 'visitors.json';
const visitors = 'daily-visitors.json';
const local = process.env.NODE_ENV !== 'production' || process.env.VERCEL_ENV === 'preview' ||
  (!process.env.VERCEL && process.env.VISITOR_LOCAL_ONLY === '1');
const localFile = (name: string) => name === views
  ? path.join(process.cwd(), 'data', views)
  : path.join(process.cwd(), '.next', 'cache', visitors);

const storage = new Storage({
  projectId: process.env.GCP_PROJECT_ID,
  credentials: {
    client_email: process.env.GCP_CLIENT_EMAIL,
    private_key: process.env.GCP_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  },
});

function file(name: string) {
  const bucket = process.env.GCS_BUCKET_NAME || process.env.GCP_BUCKET_NAME;
  if (!bucket) throw new Error('Visitor storage is not configured');
  return storage.bucket(bucket).file(name);
}

function empty(): VisitHistory {
  return { history: {}, totalCount: 0 };
}

function parse(content: string): VisitHistory {
  const { history, totalCount, date, todayCount } = JSON.parse(content);
  const counts = history ?? (date ? { [date]: todayCount } : null);
  if (!counts || typeof counts !== 'object' || Array.isArray(counts) ||
      !Number.isSafeInteger(totalCount) || totalCount < 0 ||
      Object.entries(counts).some(([key, value]) =>
        !/^\d{4}-\d{2}-\d{2}$/.test(key) || typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0)) {
    throw new Error('Invalid visitor history');
  }
  return { history: counts, totalCount };
}

function localRead(name: string) {
  const location = localFile(name);
  return fs.existsSync(location) ? parse(fs.readFileSync(location, 'utf8')) : empty();
}

function hasCode(error: unknown, code: number) {
  return error instanceof Error && 'code' in error && Number(error.code) === code;
}

export async function readVisits(previous = false): Promise<VisitHistory> {
  const name = previous ? views : visitors;
  if (local) return localRead(name);
  try {
    const [body] = await file(name).download();
    return parse(body.toString('utf8'));
  } catch (error) {
    if (hasCode(error, 404)) return empty();
    throw error;
  }
}

function increment(data: VisitHistory, day: string) {
  data.history[day] = (data.history[day] ?? 0) + 1;
  data.totalCount++;
  return data;
}

export async function recordVisit(day: string): Promise<VisitHistory> {
  if (local) {
    const data = increment(localRead(visitors), day);
    const location = localFile(visitors);
    fs.mkdirSync(path.dirname(location), { recursive: true });
    fs.writeFileSync(location, JSON.stringify(data));
    return data;
  }

  // A conditional write prevents concurrent visits from overwriting one another.
  for (let attempt = 0; attempt < 6; attempt++) {
    const target = file(visitors);
    let version: string | number = 0;
    try {
      const [meta] = await target.getMetadata();
      if (!meta.generation) throw new Error('Missing visitor file generation');
      version = meta.generation;
    } catch (error) {
      if (!hasCode(error, 404)) throw error;
    }
    const data = increment(version ? await readVisits() : empty(), day);
    try {
      await target.save(JSON.stringify(data), {
        contentType: 'application/json', resumable: false,
        metadata: { cacheControl: 'private, no-store' },
        preconditionOpts: { ifGenerationMatch: version },
      });
      return data;
    } catch (error) {
      if (!hasCode(error, 412)) throw error;
      await new Promise(resolve => setTimeout(resolve, (20 + Math.random() * 40) * 2 ** attempt));
    }
  }
  throw new Error('Visitor storage is busy');
}
