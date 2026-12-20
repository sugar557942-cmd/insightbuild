import type { Metadata } from 'next';
import { sceneAlt } from './scene-alt';
import { guides, guidePath } from './guides';

export const site = 'https://www.insightbuild.kr';
export const name = '인사이트빌드';
export const email = 'insightbuild@daum.net';
export const overview = '인사이트빌드는 예비창업가·스타트업·중소기업·공공기관의 시장조사, 비즈니스모델 설계, AI·AX 도입, R&D 기획과 정책연구를 돕습니다.';

export type Entry = { path: string; title: string; description: string; image: string };
export const pages = {
  home: { path:'/', title:'인사이트빌드 | 창업·사업전략, AI·AX, R&D 컨설팅', description:overview, image:'01' },
  company: { path:'/company', title:'회사소개와 대표 이력 | 인사이트빌드', description:'공학 전공, 컨설팅펌 경력 14년. 인사이트빌드 대표의 모두의 창업 1기·2기 멘토 활동과 비즈니스모델 컨설턴트, 기술거래사 이력을 소개합니다.', image:'03' },
  services: { path:'/services', title:'AI·AX 도입, 시장조사, R&D 기획 컨설팅 | 인사이트빌드', description:'AI 도입 우선순위, 사업전략, 연구개발 기획을 위한 조사 방법과 결과물을 살펴보세요. 외주 수행, 참여연구원, 컨소시엄 방식으로 협업합니다.', image:'04' },
  portfolio: { path:'/portfolio', title:'시장조사·비즈니스모델 개발·기술사업화 사례 | 인사이트빌드', description:'스마트홈 시장 전망 조사, 디지털 정책연구, 제조 공정 혁신 등 인사이트빌드가 수행한 프로젝트의 과제와 분석 방법을 검색하고 비교하세요.', image:'05' },
  trends: { path:'/trends', title:'산업 동향 리포트와 시장 전망 | 인사이트빌드', description:'시장 규모와 기술 동향, 국가 정책의 변화를 함께 분석한 인사이트빌드의 산업별 조사 자료와 리포트를 살펴보세요.', image:'02' },
  inquiry: { path:'/inquiry', title:'컨설팅·연구용역 프로젝트 문의 | 인사이트빌드', description:'창업 멘토링, 시장조사, AI 도입, 연구개발 기획과 정책연구를 문의하세요. 분야가 정해지지 않았다면 상담 후 결정할 수 있습니다.', image:'07' },
} satisfies Record<string,Entry>;

export function guideEntry(guide: typeof guides[number]): Entry {
  return { path: guidePath(guide.slug), title:guide.title + ' | ' + name, image:guide.image, description:guide.description };
}
export const indexable = [...Object.values(pages), ...guides.map(guideEntry)];
export const coverImage = (id: string) => id === '01' ? '/blueprint/media/shot-01.webp' : '/atelier/stills/' + id + '.webp';

export function searchMetadata({ path, title, description, image }: Entry): Metadata {
  const url = site + path;
  const banner = site + coverImage(image);
  return {
    title, description,
    alternates: { canonical: url },
    robots: { index:true, follow:true, 'max-image-preview':'large' },
    openGraph: {
      type: 'website', siteName: name, locale: 'ko_KR', title, description, url,
      images: [{ url:banner, alt:sceneAlt[image] ?? title, ...(image === '01' ? { width:1664,height:936 } : {}) }],
    },
    twitter: { card:'summary_large_image', title, description, images:[banner] },
  };
}
