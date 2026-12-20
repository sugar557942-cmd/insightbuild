'use client';

import { useEffect, useState } from 'react';
import { ArrowUpRight, Plus, Search } from 'lucide-react';
import Image from 'next/image';
import type { Project } from '@/lib/studio-content';

function ProjectArt({ project }: { project: Project }) {
  const [failed, setFailed] = useState(false);
  if (failed || !/^(https:\/\/|\/(?!\/))/.test(project.image || '')) return null;
  return <Image src={project.image} width={640} height={420} alt="" unoptimized onError={() => setFailed(true)}/>;
}

type RelatedGuide = { ids: number[]; title: string; url: string };

export default function ProjectIndex({ projects, relatedGuides }: {
  projects: Project[]; relatedGuides: RelatedGuide[];
}) {
  const [search, setSearch] = useState('');
  useEffect(() => {
    function showLinkedCase() {
      if (!/^#project-\d+$/.test(location.hash)) return;
      const target = document.getElementById(location.hash.slice(1));
      if (target instanceof HTMLDetailsElement) {
        target.open = true;
        target.scrollIntoView({block:'start'});
      }
    }
    showLinkedCase();
    window.addEventListener('hashchange',showLinkedCase);
    return () => window.removeEventListener('hashchange',showLinkedCase);
  }, []);
  const terms = search.trim().toLowerCase().split(/\s+/);
  const visible = projects.filter(p => {
    const text = [p.title, p.desc, p.detail, ...p.tags].join(' ').toLowerCase();
    return terms.every(term => text.includes(term));
  });
  return <section className="spread project-index" aria-label="공개 프로젝트">
    <div className="index-heading">
      <h2>주요 사례 <small aria-live="polite">{visible.length}건</small></h2>
      <label className="folio-search">
        <Search aria-hidden="true" size={19}/>
        <input aria-label="프로젝트 검색" type="search" placeholder="프로젝트명 또는 키워드 검색"
          value={search} onChange={e => setSearch(e.target.value)}/>
      </label>
    </div>
    {visible.map(p => {
      const links = relatedGuides.filter(g => g.ids.includes(p.id));
      return <details className="project" key={p.id} id={'project-' + p.id}>
      <summary>
        <span>{p.tags[0] || '프로젝트'}</span>
        <h3>{p.title}</h3>
        <Plus aria-hidden="true"/>
      </summary>
      <div className="project-details">
        <ProjectArt project={p}/>
        <div>
          <h4>과제</h4><p>{p.desc}</p>
          {p.detail && <><h4>수행 내용</h4><p>{p.detail}</p></>}
          <p className="keywords">{p.tags.join(' · ')}</p>
          {links.length > 0 && <div className="case-guides">
            <h4>관련 의뢰 가이드</h4>
            {links.map(link => <a key={link.url} href={link.url}>
              {link.title} <ArrowUpRight size={18} aria-hidden="true"/>
            </a>)}
          </div>}
          <a href="/inquiry" className="ib-inline">비슷한 과제 문의하기 <ArrowUpRight aria-hidden="true"/></a>
        </div>
      </div>
    </details>})}
    {!visible.length && <div className="empty" role="status">{search ?
      <>일치하는 사례가 없습니다. <button type="button" onClick={() => setSearch('')}>전체 사례 보기</button></>
      : '공개된 사례가 없습니다.'}</div>}
  </section>;
}
