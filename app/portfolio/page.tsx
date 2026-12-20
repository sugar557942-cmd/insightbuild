import { studioContent } from '@/lib/studio-content';
import { guidePath, guides } from '@/lib/guides';
import { pages, site, searchMetadata } from '@/lib/discovery';
import { StructuredData } from '../StructuredData';
import { Folio } from '../StudioPage';
import ProjectIndex from './ProjectIndex';

export const dynamic = 'force-dynamic';
export const metadata = searchMetadata(pages.portfolio);

export default async function PortfolioPage() {
  const { portfolio, stats } = await studioContent();
  return <Folio page="portfolio" cover={{
    title: '프로젝트 사례',
    subtitle: '한 해 ' + stats.yearlyValue + '의\n프로젝트.',
    description: '시장조사부터 비즈니스모델 개발, 기술 사업화까지. 기업과 공공기관이 맡긴 과제와 수행 내용을 소개합니다.',
  }}>
    <StructuredData entry={pages.portfolio} projects={portfolio.items.map(p=>({
      name:p.title,description:p.desc,url:site+'/portfolio#project-'+p.id,
    }))}/>
    <ProjectIndex projects={portfolio.items} relatedGuides={guides.map(guide => ({
      ids: guide.related, title: guide.title, url: guidePath(guide.slug),
    }))}/>
  </Folio>;
}
