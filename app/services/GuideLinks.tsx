import { ArrowUpRight } from 'lucide-react';
import { guides, guidePath } from '@/lib/guides';
import { overview } from '@/lib/discovery';
import './guides.css';

export function GuideLinks({ home = false }: { home?: boolean }) {
  return <section id="guides" tabIndex={-1} className="guide-links" aria-label="고객별 의뢰 가이드">
    <div>
      <h2>의뢰 전 가이드</h2>
      {home && <p>{overview}</p>}
    </div>
    <nav aria-label="고객별 컨설팅 안내">
      {guides.map(g => <a key={g.slug} href={guidePath(g.slug)}>
        <span>{g.audience}</span>
        <strong>{g.title.slice(g.audience.length + 1)}</strong>
        <ArrowUpRight aria-hidden="true"/>
      </a>)}
    </nav>
  </section>;
}
