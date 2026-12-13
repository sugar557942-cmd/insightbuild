'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { adminCookie, checkPassword, lifetime, startSession } from '@/lib/admin';

export async function login(_: string, form: FormData) {
  const value = form.get('password');
  if (typeof value !== 'string' || !checkPassword(value)) return '관리자 비밀번호를 확인해 주세요.';
  (await cookies()).set(adminCookie, startSession(), {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: lifetime,
  });
  redirect('/admin');
}

export async function logout() {
  (await cookies()).delete(adminCookie);
  redirect('/admin');
}
