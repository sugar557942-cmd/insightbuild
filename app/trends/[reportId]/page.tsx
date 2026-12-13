import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { supabaseAdmin } from '@/lib/supabase/server';
import { createClient } from '@/lib/supabase/server-client';
import IndustryCharts from '@/components/trends/IndustryCharts';
import { MemberAccess, RetryReports, SignOut } from '@/components/trends/TrendsClient';
import { Folio } from '../../StudioPage';

export const metadata = { title: '산업 리포트 | 인사이트빌드', robots: {index:false,follow:false} };

export default async function ReportDetailPage({ params }: { params: Promise<{ reportId: string }> }) {
  const { reportId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: report, error } = await supabaseAdmin
    .from('reports').select('*, industries(market_charts)').eq('id', reportId).single();
  if (error && error.code !== 'PGRST116') return <Folio page="trends">
    <article className="spread article-body prose">
      <h1>산업 동향 리포트</h1>
      <p role="status">지금은 리포트 서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.</p>
      <RetryReports/>
      <Link className="ib-inline" href="/trends">리포트 목록으로</Link>
    </article>
  </Folio>;
  if (!report) notFound();

  const industry = Array.isArray(report.industries) ? report.industries[0] : report.industries;
  const analysis = [
    ['사회',report.steep_s], ['기술',report.steep_t], ['경제',report.steep_e],
    ['환경',report.steep_e2], ['정책',report.steep_p],
  ].filter(([,copy]) => !!copy);
  const insights = [report.insight_1,report.insight_2].filter(Boolean);
  return <Folio page="trends">
    <article className="spread article-body">
      <div className="index-heading">
        <Link className="ib-inline" href="/trends"><ArrowLeft aria-hidden="true"/>리포트 목록</Link>
        {user && <SignOut/>}
      </div>
      <p>{report.category} · {report.week_label} · 조회 {report.views || 0}</p>
      <h1>{user ? report.title : '산업 동향 리포트'}</h1>
      {!user ? <MemberAccess/> : <>
        {report.summary && <p>{report.summary}</p>}
        {report.tags?.length > 0 && <p>{report.tags.join(' · ')}</p>}
        {report.image_url && /^https?:\/\//.test(report.image_url) &&
          <Image width={1200} height={600} src={report.image_url} alt="" unoptimized/>}
        {analysis.length > 0 && <section><h2>산업 환경 분석</h2>
          {analysis.map(([name,copy]) => <div key={name}><h3>{name}</h3><p>{copy}</p></div>)}
        </section>}
        <IndustryCharts charts={industry?.market_charts?.length ? industry.market_charts : report.market_charts || []}/>
        {!!insights.length && <section><h2>핵심 인사이트</h2>
          {insights.map((copy,i) => <p key={i}>{copy}</p>)}
        </section>}
        {report.news_refs?.length > 0 && <section><h2>주요 뉴스</h2>
          {report.news_refs.map(({title,url}: {title:string;url:string},i:number) => <p key={i}>
            {/^https?:\/\//.test(url) ? <a href={url} rel="noopener noreferrer" target="_blank">
              {title} <ArrowUpRight aria-hidden="true"/><span className="sr-only"> (새 창)</span></a> : title}
          </p>)}
        </section>}
      </>}
    </article>
  </Folio>;
}
