import { indexable, overview, site } from '@/lib/discovery';
import { email, phone } from '@/lib/contact';

export const dynamic = 'force-static';

export function GET() {
  const links = indexable.slice(1).map(page =>
    '- [' + page.title.split(' | ')[0] + '](' + site + page.path + ') — ' + page.description);
  const text = [
    '# 인사이트빌드 (INSIGHTBUILD)', '', '> ' + overview, '',
    '홈페이지 ' + site + '/', '프로젝트 문의 ' + email, '전화 문의 ' + phone,
    '', '## 회사와 컨설팅', '', ...links.slice(0,5),
    '', '## 의뢰 전 가이드', '', ...links.slice(5), '',
    '프로젝트 페이지는 공개 사례만 소개합니다. 회원 전용 리포트 본문은 공개 자료에 포함되지 않습니다.', '',
  ].join('\n');
  return new Response(text, { headers: { 'Content-Type':'text/plain; charset=utf-8' } });
}
