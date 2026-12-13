import 'server-only';
import { createHmac, scryptSync, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { passwordHash, salt } from './admin-verifier';

export const adminCookie = 'ib-admin';
export const lifetime = 8 * 60 * 60;

export function checkPassword(value: string) {
  if (!value || value.length > 256) return false;
  const expected = process.env.ADMIN_PASSWORD
    ? scryptSync(process.env.ADMIN_PASSWORD, salt, 64)
    : Buffer.from(passwordHash, 'hex');
  return timingSafeEqual(scryptSync(value, salt, 64), expected);
}

function sign(timestamp: string) {
  const key = process.env.ADMIN_SESSION_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error('Missing admin session configuration');
  return createHmac('sha256', key).update('insightbuild/admin/session/v1')
    .update(process.env.ADMIN_PASSWORD || passwordHash).update(':' + timestamp).digest('hex');
}

export function startSession() {
  const expires = String(Date.now() + lifetime * 1000);
  return expires + '.' + sign(expires);
}

export async function isAdmin() {
  const value = (await cookies()).get(adminCookie)?.value;
  if (!value || !/^\d{13}\.[0-9a-f]{64}$/.test(value)) return false;
  const [expires, signature] = value.split('.');
  return Number(expires) > Date.now() && timingSafeEqual(Buffer.from(signature), Buffer.from(sign(expires)));
}

// Keep the existing server-to-server report publishing workflow.
export async function canManageReports(req: Request) {
  const token = process.env.REPORTS_API_SECRET;
  return (!!token && req.headers.get('Authorization') === 'Bearer ' + token) || await isAdmin();
}
