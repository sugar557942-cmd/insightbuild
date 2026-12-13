import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { studioContent } from '@/lib/studio-content';
import { pages, searchMetadata } from '@/lib/discovery';
import { StructuredData } from '../StructuredData';
import { Folio } from '../StudioPage';

export const dynamic = 'force-dynamic';
export const metadata = searchMetadata(pages.company);

export default async function Company() {
  const { about, stats, profile } = await studioContent();
  return <Folio page="company" cover={about}>
    <StructuredData entry={pages.company}/>
    <section className="spread chapter profile">
      <h2>대표 이력과 활동</h2>
      <dl>{profile.map(({ area, title, description }) =>
        <div key={area + title}><dt>{area}</dt><dd><h3>{title}</h3><p>{description}</p></dd></div>
      )}</dl>
    </section>
    <section className="spread chapter">
      <h2>인사이트빌드가 <br/>일하는 방식</h2>
      <div className="prose">
        <h3>같은 시장조사라도 질문은 달라집니다.</h3>
        <p>새 시장에 진출하려는 기업에는 첫 고객을 어디서 만날지가 중요합니다. 개발을 앞둔 연구팀에는 그 고객이 요구하는 성능이 핵심입니다. 그래서 먼저 고객의 표현으로 질문을 적고, 어떤 근거가 있어야 결정할 수 있는지 함께 확인합니다.</p>
        <p>한 해 {stats.yearlyValue}의 프로젝트를 수행하며 시장과 기술, 국가 정책을 함께 분석합니다. 과제에 따라 외부 전문가와 역할을 나누고, 다음 단계에서 누가 무엇을 검증할지 제안합니다.</p>
        <Link className="ib-inline" href="/services">컨설팅 분야 보기 <ArrowUpRight aria-hidden="true"/></Link>
      </div>
    </section>
  </Folio>;
}
