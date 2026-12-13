import { supabaseAdmin } from '@/lib/supabase/server';
import { studioContent } from '@/lib/studio-content';
import { createClient } from '@/lib/supabase/server-client';
import { Folio, pageMetadata } from '../StudioPage';
import { ArrowUpRight } from 'lucide-react';
import TrendsClient, { RetryReports, SignOut } from '@/components/trends/TrendsClient';

export const metadata = pageMetadata('trends', '산업 동향 리포트', '산업별 시장 전망과 기술 동향, 주요 정책 변화를 살펴보세요.');

export default async function TrendsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const [industries, reports] = await Promise.all([
    supabaseAdmin.from('industries').select('id,name_ko,market_charts').order('id'),
    user ? supabaseAdmin.from('reports')
      .select('id,title,summary,industry_id,category,week_label,views,is_featured,steep_s,steep_t,steep_e,steep_p,news_refs,insight_1')
      .order('is_featured', {ascending: false, nullsFirst: false}).order('published_at', { ascending: false }) : null,
  ]);
  if (industries.error || reports?.error) {
    const { portfolio } = await studioContent();
    const research = portfolio.items.filter(p => /스마트홈 산업|디지털 전략|공정 혁신 컨설팅/.test(p.title));
    return <Folio page="trends" cover={{
      title: '산업 동향 리포트',
      subtitle: '산업의 변화,\n어디서 시작될까요?',
      description: '시장 규모와 고객 수요, 기술 변화와 정책 방향을 함께 살펴봅니다. 실제 조사에서 어떤 자료를 어떻게 활용했는지 확인하세요.',
    }}>
      <section className="spread chapter">
        <h2>공개 조사 사례</h2>
        <div>{research.map(p => <article className="research-example prose" key={p.id}>
          <h3>{p.title}</h3><p>{p.detail}</p>
        </article>)}
        <a className="ib-inline" href="/portfolio">프로젝트 사례 보기 <ArrowUpRight aria-hidden="true"/></a></div>
      </section>
      <section className="spread chapter">
        <h2>회원 전용 리포트</h2>
        <div className="prose">
          <p role="status">지금은 리포트 서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.</p>
          <RetryReports/>
          {user && <SignOut/>}
        </div>
      </section>
    </Folio>;
  }
  return <Folio page="trends" cover={{
    title: '산업 동향 리포트',
    subtitle: '산업의 변화,\n어디서 시작될까요?',
    description: '새로운 기술과 정책이 시장에 미치는 영향을 산업별로 짚어 봅니다. 분석에 사용한 주요 뉴스와 시장 전망도 함께 살펴보세요.',
  }}>
    <TrendsClient industries={industries.data || []} reports={reports?.data || []}
      member={!!user}/>
  </Folio>;
}
