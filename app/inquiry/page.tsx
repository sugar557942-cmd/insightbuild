import type { Metadata } from 'next';
import Image from 'next/image';
import Contact from '@/components/Contact';
import FitInquiryFrame from './FitInquiryFrame';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: '프로젝트 문의 | 인사이트빌드',
  description: 'AI·AX, 시장·사업전략, 기술·R&D 과제를 인사이트빌드에 문의하세요.',
};

export default async function Inquiry({ searchParams }: {
  searchParams: Promise<{ embedded?: string }>;
}) {
  const embedded = (await searchParams).embedded === '1';
  return (
    <main className={`${styles.page} ${embedded ? styles.embedded : ''}`} id="inquiry-sheet">
      {embedded ? <FitInquiryFrame /> : <>
        <a href="#contact" className={styles.skip}>문의 양식으로 이동</a>
        <header><a href="/" aria-label="인사이트빌드 홈" className={styles.wordmark}>INSIGHTBUILD</a></header>
      </>}
      <div className={styles.spread}>
        <div className={styles.intro}>
          <h1>프로젝트 <br />문의</h1>
          <p>지금 풀고 싶은 문제를 들려주세요.<br />먼저 여쭙고, 필요한 일을 함께 정하겠습니다.</p>
          {!embedded && <Image src="/blueprint/media/shot-07.webp" width={1440} height={810} unoptimized alt="" />}
        </div>
        <div className={styles.form}>
          <Contact content={{buttonText: '프로젝트 문의 보내기'}} showHeading={false} />
          <noscript>
            <style>{'#contact form {display:none}'}</style>
            <p>이메일로 문의해 주세요. <a href="mailto:insightbuild@daum.net">insightbuild@daum.net</a></p>
          </noscript>
        </div>
      </div>
    </main>
  );
}
