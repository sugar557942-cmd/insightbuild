import type { Metadata } from 'next';
import StudioFilm from './StudioFilm';
import InquirySheet from './inquiry/InquirySheet';

const title = '인사이트빌드 | AI·AX, 시장·사업전략, 기술·R&D 컨설팅';
const description = '고객의 질문에서 실행의 설계까지. 인사이트빌드는 시장과 기술, 국가 정책을 함께 분석해 기업의 다음 과제를 구체화합니다.';
const url = 'https://www.insightbuild.kr/';

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: url },
  openGraph: {
    title, description, url, siteName: '인사이트빌드', type: 'website', locale: 'ko_KR',
    images: [{ url: url + 'blueprint/media/shot-01.webp', width: 1664, height: 936 }],
  },
};

export default function Home() {
  return <StudioFilm><InquirySheet /></StudioFilm>;
}
