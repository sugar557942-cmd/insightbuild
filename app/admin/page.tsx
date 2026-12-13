import { isAdmin } from '@/lib/admin';
import { studioContent } from '@/lib/studio-content';
import { Login, Editor } from './Editor';
import '../atelier.css';

export const metadata = { title: '관리자 | 인사이트빌드', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function Admin() {
  if (!await isAdmin()) return <Login/>;
  const content = await studioContent(true).catch(() => null);
  if (!content) return <main className="ib-site ib-inquiry min-h-screen grid place-content-center gap-4">
    <p>저장된 자료를 불러오지 못해 편집을 일시 중단했습니다.</p>
    <a className="ib-inline" href="/admin">다시 불러오기</a>
  </main>;
  return <Editor initial={content}/>;
}
