import type { Metadata } from 'next';
import Link from 'next/link';
import FitInquiryFrame from './FitInquiryFrame';
import InquirySheet from './InquirySheet';
import '../atelier.css';

export const metadata: Metadata = {
  title: '프로젝트 문의 | 인사이트빌드',
  description: 'AI·AX, 시장·사업전략, 기술·R&D 과제를 인사이트빌드에 문의하세요.',
};

export default async function Inquiry({ searchParams }: {
  searchParams: Promise<{ embedded?: string }>;
}) {
  const embedded = (await searchParams).embedded === '1';
  return (
    <main className="ib-site ib-inquiry" id="inquiry-sheet">
      {embedded ? <FitInquiryFrame/> :
        <header className="ib-head">
          <Link className="ib-word" href="/" aria-label="인사이트빌드 홈">INSIGHTBUILD</Link>
          <Link className="ib-inline" href="/">홈으로</Link>
        </header>}
      <InquirySheet standalone/>
    </main>
  );
}
