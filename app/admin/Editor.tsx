'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useActionState, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { StudioContent } from '@/lib/studio-content';
import { login, logout } from './actions';

const Dashboard = dynamic(() => import('@/components/AdminDashboard'), {
  loading: () => <p className="p-12">편집 화면을 불러오고 있습니다…</p>,
});

export function Login() {
  const [error, action, busy] = useActionState(login, '');
  return <main className="ib-site ib-inquiry min-h-screen flex items-center justify-end">
    <header className="ib-head"><Link className="ib-word" href="/">INSIGHTBUILD</Link></header>
    <form className="ib-paper ib-intro" action={action}>
      <h1>관리자 로그인</h1>
      <label htmlFor="admin-password" className="block mt-10 font-semibold">관리자 비밀번호</label>
      <input id="admin-password" name="password" type="password" required maxLength={256}
        className="block bg-transparent border-b border-black w-full max-w-md py-3 text-lg" autoComplete="current-password"/>
      {error && <p role="alert" className="text-red-800">{error}</p>}
      <button className="ib-action mt-8" disabled={busy}>{busy ? '확인 중…' : '로그인'} <ArrowUpRight aria-hidden="true"/></button>
    </form>
  </main>;
}

export function Editor({ initial }: { initial: StudioContent }) {
  const [content, setContent] = useState(initial);
  return <main className="text-white"><Dashboard content={content} onSave={setContent} onClose={() => logout()}/></main>;
}
