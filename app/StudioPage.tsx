import Image from 'next/image';
import { coverImage, pages } from '@/lib/discovery';
import { sceneAlt } from '@/lib/scene-alt';
import { StructuredData } from './StructuredData';
import type { ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { StudioHeader, StudioFooter, type StudioPage } from './StudioNav';
import './atelier.css';
import './folio.css';

type Page = Exclude<StudioPage, 'home' | 'inquiry'>;
type Cover = { title: string; subtitle: string; description: string; image?: string };
export function Folio({ page, cover, children }: { page: Page; cover?: Cover; children: ReactNode }) {
  const image = cover?.image || pages[page].image;
  return <div className="ib-site folio" id="top" data-page={page}>
    {page === 'trends' && cover && <StructuredData entry={pages.trends}/>}
    <a className="ib-skip" href="#read">본문으로 바로 가기</a>
    <StudioHeader page={page}/>
    <main id="read" tabIndex={-1}>
      {cover && <div className="cover">
        <div className="cover-art">
          <Image src={coverImage(image)} fill priority unoptimized alt={sceneAlt[image] ?? ''}/>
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
