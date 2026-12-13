'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, Search } from 'lucide-react';
import { useAuth } from '../auth/AuthProvider';
import AuthModal from '../auth/AuthModal';
import IndustryCharts, { type Chart } from './IndustryCharts';

type Industry = { id: number; name_ko: string; market_charts: Chart[] | null };
type Report = {
  id: string; title: string; summary: string; industry_id: number; category: string;
  week_label: string; views: number; is_featured: boolean; insight_1: string;
  steep_s: string; steep_t: string; steep_e: string; steep_p: string;
  news_refs: { title: string; url: string }[];
};

export function RetryReports() {
  return <button type="button" className="ib-inline" onClick={() => location.reload()}>다시 불러오기</button>;
}

export function MemberAccess() {
  const [view, setView] = useState<'login' | 'signup' | null>(null);
  return <div className="member-access prose">
    <h3>회원 전용 리포트입니다.</h3>
    <p>로그인하면 산업별 분석과 핵심 뉴스를 읽을 수 있습니다.</p>
    <div className="member-buttons">
      <button className="ib-action" onClick={() => setView('login')}>로그인 <ArrowUpRight aria-hidden="true"/></button>
      <button className="ib-inline" onClick={() => setView('signup')}>회원가입</button>
    </div>
    {view && <AuthModal isOpen onClose={() => setView(null)} initialView={view}/>}
  </div>;
}

export function SignOut() {
  const router = useRouter();
  const { signOut } = useAuth();
  return <button className="ib-inline" onClick={async () => { await signOut(); router.refresh(); }}>로그아웃</button>;
}

export default function TrendsClient({ industries, reports, member }: {
  industries: Industry[]; reports: Report[]; member: boolean;
}) {
  const [category, setCategory] = useState('');
  const [keyword, setKeyword] = useState('');
  const [filter, setFilter] = useState('');
  const selected = industries.find(i => i.name_ko === category);
  const matches = industries.filter(i => i.name_ko.toLowerCase().includes(filter.trim().toLowerCase()));
  const visible = reports.filter(r =>
    (!selected || r.industry_id === selected.id || r.category === category) &&
    [r.title, r.summary, r.insight_1].join(' ').toLowerCase().includes(keyword.trim().toLowerCase()));
  return <div className="spread chapter reports">
    <aside>
      <h2>산업 분류</h2>
      <label className="folio-search">
        <Search size={18} aria-hidden="true"/>
        <input type="search" aria-label="산업 분류 검색" placeholder="산업 분류 검색" value={filter} onChange={e => setFilter(e.target.value)}/>
      </label>
      <div className="industry-options">
        {['', ...matches.map(i => i.name_ko)].map(name =>
          <button key={name} aria-pressed={name === category} onClick={() => setCategory(name)}>{name || '전체'}</button>)}
        {!matches.length && filter && <p>일치하는 분류가 없습니다.</p>}
      </div>
    </aside>
    <section>
      <div className="index-heading"><h2>{category || '전체 리포트'}</h2>{member && <SignOut/>}</div>
      {selected && <IndustryCharts charts={selected.market_charts || []}/>}
      {!member ? <MemberAccess/> : <>
        <label className="folio-search">
          <Search size={18} aria-hidden="true"/>
          <input aria-label="리포트 검색" type="search" placeholder="제목 또는 요약 검색" value={keyword} onChange={e => setKeyword(e.target.value)}/>
        </label>
        {!visible.length && <p className="empty" role="status">해당하는 리포트가 없습니다.</p>}
        {visible.map(r => <article key={r.id} className="report-entry prose">
          <small>{r.is_featured && <mark>이주의 주목 산업</mark>} {r.category} · {r.week_label} · 조회 {r.views || 0}</small>
          <h3><a href={'/trends/' + encodeURIComponent(r.id)}>{r.title} <ArrowUpRight aria-hidden="true"/></a></h3>
          <p>{r.summary || r.insight_1}</p>
          {r.is_featured && <details>
            <summary className="ib-inline">주요 변화와 핵심 뉴스</summary>
            {[r.steep_s,r.steep_t,r.steep_e,r.steep_p].map((text,i) => text && <p key={i}><b>{['사회','기술','경제','정책'][i]}</b> {text}</p>)}
            {(r.news_refs || []).slice(0,4).map((n,i) => <p key={i}>{/^https?:\/\//.test(n.url) ?
              <a className="underline" href={n.url} target="_blank" rel="noopener noreferrer">{n.title}<span className="sr-only"> (새 창)</span></a> : n.title}</p>)}
          </details>}
        </article>)}
      </>}
    </section>
  </div>;
}
