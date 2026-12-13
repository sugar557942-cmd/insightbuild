import Image from 'next/image';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { StudioHeader, StudioFooter, type StudioPage } from './StudioNav';
import './atelier.css';
import './folio.css';

type Page = Exclude<StudioPage, 'home' | 'inquiry'>;
const shots = { company: '03', services: '04', portfolio: '05', trends: '02' };
const image = (page: Page) => '/atelier/stills/' + shots[page] + '.webp';

export function pageMetadata(page: Page, title: string, description: string): Metadata {
  const url = 'https://www.insightbuild.kr/' + page;
  title += ' | 인사이트빌드';
  return { title, description, alternates: { canonical: url },
    openGraph: { title, description, url, siteName: '인사이트빌드', locale: 'ko_KR',
      images: ['https://www.insightbuild.kr' + image(page)] } };
}

type Cover = { title: string; subtitle: string; description: string };
export function Folio({ page, cover, children }: { page: Page; cover?: Cover; children: ReactNode }) {
  return <div className="ib-site folio" id="top" data-page={page}>
    <a className="ib-skip" href="#read">본문으로 바로 가기</a>
    <StudioHeader page={page}/>
    <main id="read" tabIndex={-1}>
      {cover && <div className="cover">
        <div className="cover-art">
          <Image src={image(page)} fill priority unoptimized alt="" />
        </div>
        <div className="spread">
          <h1 className="ib-label"><i aria-hidden="true"/>{cover.title}</h1>
          <p className="cover-title">{cover.subtitle}</p>
          <p className="cover-lede">{cover.description}</p>
        </div>
      </div>}
      {children}
    </main>
    <aside className="invitation">
      <div className="spread">
        <h2>어떤 고민이 있으신가요?</h2>
        <a className="ib-action" href="/inquiry">프로젝트 문의 <ArrowUpRight aria-hidden="true"/></a>
      </div>
    </aside>
    <StudioFooter/>
  </div>;
}
