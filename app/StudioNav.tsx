'use client';

import Link from 'next/link';
import { ArrowUp, ArrowUpRight, Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { BusinessPhone } from '@/components/ContactLinks';
import VisitCounter from './VisitCounter';

const pages = [
  ['company', '회사소개', '#about'],
  ['services', '컨설팅 분야', '#services'],
  ['portfolio', '프로젝트', '#portfolio'],
  ['trends', '리포트', '/trends'],
] as const;
export type StudioPage = typeof pages[number][0] | 'home' | 'inquiry';

export function StudioHeader({ page }: { page: StudioPage }) {
  const home = page === 'home';
  const [menu, setMenu] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!menu) return;
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') { setMenu(false); toggle.current?.focus(); }
    }
    function close(e: Event) {
      if (!(e.target as Element).closest('.ib-head')) setMenu(false);
    }
    window.addEventListener('keydown', escape);
    window.addEventListener('pointerdown', close);
    window.addEventListener('focusin', close);
    return () => {
      window.removeEventListener('keydown', escape);
      window.removeEventListener('pointerdown', close);
      window.removeEventListener('focusin', close);
    };
  }, [menu]);

  return <header className="ib-head" data-open={menu}>
    {!home && <VisitCounter/>}
    <a className="ib-word" translate="no" href={home ? '#top' : '/'} aria-label="인사이트빌드 처음으로"
      onClick={() => setMenu(false)}>INSIGHTBUILD</a>
    <a className="ib-action ib-inquire" href={page === 'inquiry' ? '/' : home ? '#contact' : '/inquiry'}
      onClick={() => setMenu(false)}>{page === 'inquiry' ? '홈으로' : '프로젝트 문의'} <ArrowUpRight aria-hidden="true" /></a>
    <button ref={toggle} type="button" className="ib-menu" aria-label={menu ? '메뉴 닫기' : '메뉴 열기'}
      aria-controls="ib-navigation" aria-expanded={menu} onClick={() => setMenu(!menu)}>
      {menu ? <X/> : <Menu/>}
    </button>
    <nav aria-label="주 메뉴" id="ib-navigation">
      {pages.map(([slug, title, scene]) => <a key={slug} href={home ? scene : '/' + slug}
        aria-current={slug === page ? 'page' : undefined} onClick={() => setMenu(false)}>{title}</a>)}
      {home ? <a href="#guides" onClick={() => setMenu(false)}>의뢰 가이드</a> :
        <Link href="/services#guides" prefetch={false} onClick={() => setMenu(false)}>의뢰 가이드</Link>}
    </nav>
  </header>;
}

export function StudioFooter({ home = false }: { home?: boolean }) {
  return <footer className="ib-footer">
    <div className="ib-brand">
      <a href={home ? '#top' : '/'} className="ib-word" translate="no">INSIGHTBUILD</a>
      <BusinessPhone/>
      {home && <VisitCounter display/>}
    </div>
    <nav aria-label="바로 가기">
      {pages.map(([slug, title]) => <a key={slug} href={'/' + slug}>{title}</a>)}
    </nav>
    <a href="#top">맨 위로 <ArrowUp aria-hidden="true"/></a>
  </footer>;
}
