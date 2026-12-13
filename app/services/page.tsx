import { ArrowUpRight, Plus } from 'lucide-react';
import { studioContent } from '@/lib/studio-content';
import { pages, searchMetadata } from '@/lib/discovery';
import { StructuredData } from '../StructuredData';
import { GuideLinks } from './GuideLinks';
import { Folio } from '../StudioPage';

export const dynamic = 'force-dynamic';
export const metadata = searchMetadata(pages.services);

const fields = [
  {
    title: 'AI·AX',
    question: '어느 업무에 AI를 먼저 적용할까요?',
    approach: '현업 담당자와 업무 흐름을 짚어 보고, 반복 작업에 드는 시간과 보유 데이터의 품질을 확인합니다. 기대 효과와 검증 비용을 비교해 시범 적용 순서를 정합니다.',
    output: 'AI 적용 후보 목록, 우선순위와 시범 운영 계획',
  },
  {
    title: '시장·사업전략',
    question: '어떤 고객에게 어떤 방식으로 팔아야 할까요?',
    approach: '잠재 고객이 지금 쓰는 대안과 구매 기준을 조사합니다. 시장 규모와 경쟁사의 가격, 유통 구조를 비교해 첫 고객군과 수익모델을 구체화합니다.',
    output: '목표 시장 분석, 비즈니스모델과 시장 진입 전략',
  },
  {
    title: '기술·R&D',
    question: '우리 기술을 어떤 연구 과제로 발전시킬까요?',
    approach: '국가 정책의 투자 방향과 기술 동향, 수요 기업의 요구를 함께 분석합니다. 개발 목표를 정하고 어느 현장에서 어떤 지표로 성능을 검증할지 계획합니다.',
    output: 'R&D 기획안, 단계별 개발 목표와 실증 계획',
  },
];

export default async function Services() {
  const { hero, process, services } = await studioContent();
  return <Folio page="services" cover={hero}>
    <StructuredData entry={pages.services} services={fields.map(f=>({ name:f.title+' 컨설팅', description:f.approach }))}/>
    <section className="spread fields" aria-label="분야별 질문과 결과물">
      {fields.map(({ title, question, approach, output }, i) => <article key={title} id={["ai-ax","market","rd"][i]}>
        <h2><span aria-hidden="true" className={'gateway gate-' + i}/>{title}</h2>
        <div>
          <h3>{question}</h3>
          <p>{approach}</p>
          <p className="deliverable"><b>주요 결과물</b><span>{output}</span></p>
        </div>
      </article>)}
    </section>
    <section className="spread chapter">
      <h2>세부 과업</h2>
      <div>{services.items.map(item => <details key={item.id} className="service-item">
        <summary>{item.title}<Plus aria-hidden="true"/></summary>
        <p>{item.desc}</p>
        <ul>{item.steps.map(step => <li key={step}>{step}</li>)}</ul>
      </details>)}</div>
    </section>
    <section className="spread chapter" id="process">
      <h2>진행 방식</h2>
      <div className="prose">
        <h3>과제에 맞는 팀을 꾸립니다.</h3>
        <p>인사이트빌드는 프로젝트 전체를 맡거나 필요한 분야에 참여연구원으로 합류합니다. 공동 연구라면 외부 전문가와 컨소시엄을 구성해 기관별 역할과 일정을 정합니다.</p>
        <ol className="process">{process.steps.map(step => <li key={step}>{step}</li>)}</ol>
        <a className="ib-inline" href="/portfolio">프로젝트 사례 보기 <ArrowUpRight aria-hidden="true"/></a>
      </div>
    </section>
    <GuideLinks/>
  </Folio>;
}
