import { studioContent } from '@/lib/studio-content';
import { Folio, pageMetadata } from '../StudioPage';
import ProjectIndex from './ProjectIndex';

export const dynamic = 'force-dynamic';
export const metadata = pageMetadata('portfolio', '프로젝트 사례', '산업 동향부터 비즈니스모델 개발, R&D 기획과 사업화까지 인사이트빌드가 수행한 프로젝트를 살펴보세요.');

export default async function PortfolioPage() {
  const { portfolio, stats } = await studioContent();
  return <Folio page="portfolio" cover={{
    title: '프로젝트 사례',
    subtitle: '한 해 ' + stats.yearlyValue + '의\n프로젝트.',
    description: '시장조사부터 비즈니스모델 개발, 기술 사업화까지. 기업과 공공기관이 맡긴 과제와 수행 내용을 소개합니다.',
  }}>
    <ProjectIndex projects={portfolio.items}/>
  </Folio>;
}
