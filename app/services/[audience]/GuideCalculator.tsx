'use client';

import { useState } from 'react';
import type { guides } from '@/lib/guides';

type Kind = NonNullable<typeof guides[number]['exercise']>['kind'];
type Field = [label: string, unit: string, example: number];
const fields: Record<Kind, Field[]> = {
  sales: [
    ['독립 매장 접촉 수', '곳', 120], ['매장 계약 전환율', '%', 10], ['매장 계약 단가', '만원', 30],
    ['본사 접촉 수', '곳', 15], ['본사 계약 전환율', '%', 20], ['본사 계약 단가', '만원', 150],
  ],
  process: [['월 검사 건수', '건', 3000], ['기존 검사 시간', '분/건', 3], ['AI 도입 후 시간', '분/건', 2.2]],
  outcome: [['전체 지원 기업', '곳', 100], ['응답 기업', '곳', 60], ['활용 확인 기업', '곳', 45]],
};

const format = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 });
function results(kind: Kind, values: string[]) {
  const numbers = values.map(Number);
  for (const [i, [label, unit]] of fields[kind].entries()) {
    if (!values[i].trim() || !Number.isFinite(numbers[i])) return label + ' 항목을 입력해 주세요.';
    if (numbers[i] < 0 || (unit === '%' && numbers[i] > 100)) {
      return unit === '%' ? '전환율은 0~100 사이로 입력해 주세요.' : '0 이상의 값을 입력해 주세요.';
    }
    if ((unit === '건' || unit === '곳') && !Number.isSafeInteger(numbers[i])) return '건수와 기업 수는 정수로 입력해 주세요.';
  }
  const [a,b,c,d,e,f] = numbers;
  if (kind === 'sales') {
    return [['독립 매장', format.format(a*b*c/100) + '만원'], ['프랜차이즈 본사', format.format(d*e*f/100) + '만원']];
  }
  if (kind === 'process') {
    const change = a*(b-c)/60;
    return [['월 작업 시간', change === 0 ? '변동 없음' : format.format(Math.abs(change)) + '시간 ' + (change > 0 ? '절감' : '증가')]];
  }
  if (!a || !b) return '전체 지원 기업과 응답 기업이 각각 한 곳 이상이어야 비교할 수 있습니다.';
  if (b > a) return '응답 기업 수는 전체 지원 기업 수를 넘을 수 없습니다.';
  if (c > b) return '활용 확인 기업 수는 응답 기업 수를 넘을 수 없습니다.';
  return [['응답 기업 기준', format.format(c/b*100) + '%'], ['전체 기업 중 확인', format.format(c/a*100) + '%']];
}

export default function GuideCalculator({ kind }: { kind: Kind }) {
  const items = fields[kind];
  const initial = items.map(item=>String(item[2]));
  const [values, setValues] = useState(initial);
  const result = results(kind,values);
  return <fieldset className="guide-calc">
    <legend>가상 수치로 계산한 예시</legend>
    <div className="calc-values">{items.map(([label, unit],i) =>
      <label key={label}>{label}
        <span><input type="number" min={0} max={unit === '%' ? 100 : undefined}
          inputMode={unit === '곳' || unit === '건' ? 'numeric' : 'decimal'}
          step={unit === '곳' || unit === '건' ? 1 : 'any'} value={values[i]}
          onChange={e=>setValues(values.map((value,j)=>i===j ? e.target.value : value))}/>
        {unit}</span>
      </label>)}</div>
    <output aria-live="polite" aria-atomic="true">
      {typeof result === 'string' ? result : result.map(([name,value]) =>
        <span key={name}>{name} <b>{value}</b></span>)}
    </output>
    <div className="calc-actions">
      <span>입력한 숫자는 이 화면에서만 계산합니다.</span>
      <button type="button" onClick={()=>setValues(initial)}>예시로 되돌리기</button>
    </div>
  </fieldset>;
}
