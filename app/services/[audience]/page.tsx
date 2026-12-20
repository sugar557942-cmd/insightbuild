import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight, ArrowLeft } from 'lucide-react';
import { guides, guidePath } from '@/lib/guides';
import { guideEntry, searchMetadata } from '@/lib/discovery';
import { studioContent } from '@/lib/studio-content';
import { Folio } from '../../StudioPage';
import { StructuredData } from '../../StructuredData';
import GuideCalculator from './GuideCalculator';
import './audience.css';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ audience: string }> };

async function readGuide(params: Props['params']) {
  const { audience } = await params;
  const guide = guides.find(item=>item.slug===audience);
  if (!guide) notFound();
  return guide;
}

export async function generateMetadata({params}: Props) {
  return searchMetadata(guideEntry(await readGuide(params)));
}

export default async function Guide({params}: Props) {
  const guide = await readGuide(params);
  const { portfolio } = await studioContent();
  const related = portfolio.items.filter(p=>guide.related.includes(p.id));
  return <Folio page="services" cover={{
    title:guide.title, subtitle:guide.headline, image:guide.image, description:guide.description,
  }}>
    <StructuredData entry={guideEntry(guide)} services={[{
      name:guide.title, description:guide.description, audience:guide.audience,
    }]}/>
    <section className="spread chapter">
      <h2>상담 전 생각해 볼 질문</h2>
      <div className="prose">
        <h3>{guide.scenario}</h3>
        <p>{guide.example}</p>
      </div>
    </section>
    {guide.exercise && <section className="spread chapter" id="example">
      <h2>{guide.exercise.title}</h2>
      <div className="prose">
        <h3>{guide.exercise.question}</h3>
        <p>{guide.exercise.intro}</p>
        <p className="guide-formula">{guide.exercise.formula}</p>
        <GuideCalculator key={guide.slug} kind={guide.exercise.kind}/>
        <p>{guide.exercise.interpretation}</p>
      </div>
    </section>}
    <section className="spread chapter">
      <h2>과업과 결과물</h2>
      <div>
        <table className="scope-table">
          <caption className="sr-only">{guide.audience} 컨설팅 과업별 예상 결과물</caption>
          <thead><tr><th scope="col">과업</th><th scope="col">확인할 내용</th><th scope="col">결과물 예시</th></tr></thead>
          <tbody>{guide.tasks.map(([task, approach, output]) => <tr key={task}>
            <th scope="row">{task}</th><td>{approach}</td><td>{output}</td>
          </tr>)}</tbody>
        </table>
        <p className="scope-note">실제 조사 범위와 결과물은 상담에서 정합니다.</p>
      </div>
    </section>
    {related.length>0 && <section className="spread chapter" id="cases">
      <h2>관련 프로젝트</h2>
      <div>{guide.caseNote && related.length === guide.related.length && <p className="case-note">{guide.caseNote}</p>}
      {related.map(project => <article className="research-example prose" key={project.id}>
        <h3><a className="case-jump" href={'/portfolio#project-'+project.id}>{project.title} <ArrowUpRight aria-hidden="true"/></a></h3>
        <p>{project.desc}</p>
      </article>)}</div>
    </section>}
    <section className="spread chapter">
      <h2>자주 묻는 질문</h2>
      <div>{guide.questions.map(([question,answer]) => <article className="research-example prose" key={question}>
        <h3>{question}</h3><p>{answer}</p>
      </article>)}
      <a className="ib-inline" href="/company">대표 이력과 활동 보기 <ArrowUpRight aria-hidden="true"/></a>
      </div>
    </section>
    <section className="spread chapter">
      <h2>문의 작성 예시</h2>
      <div className="prose">
        <blockquote className="brief-example">“{guide.sample}”</blockquote>
        <p>진행을 원하는 시점과 결정해야 할 내용을 함께 적어 주세요.</p>
        <a className="ib-inline" href="/inquiry">프로젝트 문의하기 <ArrowUpRight aria-hidden="true"/></a>
      </div>
    </section>
    <nav className="spread other-guides" aria-label="다른 고객별 가이드">
      <Link href="/services"><ArrowLeft aria-hidden="true"/> 컨설팅 분야</Link>
      {guides.filter(g=>g !== guide).map(g=><a key={g.slug} href={guidePath(g.slug)}>{g.audience} 가이드</a>)}
    </nav>
  </Folio>;
}
