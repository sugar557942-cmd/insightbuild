import { readContent } from './content-store';
import defaults from '@/data/content.json';

export type Project = typeof defaults.portfolio.items[number] & { hidden?: boolean };
export type StudioContent = Omit<typeof defaults, 'portfolio'> & {
  portfolio: { items: Project[] };
  profile: { area: string; title: string; description: string }[];
  stats: typeof defaults.stats & { annualCountRevised?: boolean };
};

// Migrate only the original template values. Preserve edits, including future saves.
const wording = {
  hero: {
    title: '컨설팅 분야',
    subtitle: '어떤 결정을\n앞두고 계신가요?',
    description: 'AI 도입부터 신시장 진출, R&D 기획까지. 결정에 필요한 근거를 찾고, 무엇부터 실행할지 함께 정합니다.',
  },
  about: {
    title: '인사이트빌드 소개',
    subtitle: '대표가 직접 듣고,\n핵심을 짚습니다.',
    description: '공학을 전공하고 컨설팅펌에서 14년간 일한 대표가 고객의 이야기를 듣고, 먼저 답해야 할 질문과 필요한 결과물을 정리합니다.',
  },
  contact: { title: '프로젝트 문의', subtitle: '어떤 고민이 있으신가요?' },
};

export async function studioContent(forEditor = false): Promise<StudioContent> {
  const response = await readContent();
  if (!response.ok && forEditor) throw Error('저장된 자료를 불러오지 못했습니다.');
  const data: StudioContent = response.ok ? await response.json() : structuredClone(defaults);
  for (const key of ['hero', 'about', 'contact'] as const) {
    const section: Record<string, unknown> = data[key];
    const original: Record<string, unknown> = defaults[key];
    for (const [field, value] of Object.entries(wording[key])) {
      if (section[field] === original[field]) section[field] = value;
    }
  }
  if (data.stats.yearlyValue === '30+' && !data.stats.annualCountRevised && data.about.stats.yearly === '30+') {
    data.stats.yearlyValue = data.about.stats.yearly = defaults.stats.yearlyValue;
    data.stats.annualCountRevised = true;
  }
  data.profile ??= [
    { area: '창업 멘토링', title: '모두의 창업 1기·2기 멘토', description: '창업자와 함께 아이디어를 구체화하고, 첫 고객에게 무엇을 물어봐야 할지 정리합니다.' },
    { area: '사업 설계', title: '비즈니스모델 컨설턴트', description: '고객이 기꺼이 비용을 지불할 이유를 찾고, 가격과 판매 방식에 따라 수익이 어떻게 달라지는지 비교합니다.' },
    { area: '기술 사업화', title: '기술거래사', description: '기술을 필요로 하는 기업과 활용 분야를 조사해 기술이전과 사업화 방안을 검토합니다.' },
    { area: '평가 경험', title: '사업·과제 평가위원 활동', description: '사업의 필요성부터 목표와 성과지표까지, 평가자가 확인할 근거를 짚습니다.' },
  ];
  for (const project of data.portfolio.items) {
    project.desc = project.desc.replace(/성과 관리 시스템 구축 컨설$/, '성과 관리 시스템 구축 컨설팅');
    project.hidden ??= /^새 프로젝트\d*$/.test(project.title.trim()) && project.desc === '프로젝트 설명' && project.detail === '상세 내용';
  }
  if (!forEditor) data.portfolio.items = data.portfolio.items.filter(p => !p.hidden && p.title.trim());
  return data;
}
