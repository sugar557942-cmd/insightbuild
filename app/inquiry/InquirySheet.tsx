import { ArrowUpRight } from 'lucide-react';
import Contact from '@/components/Contact';

export default function InquirySheet({ standalone = false, content }:{ standalone?: boolean; content?: {title:string; subtitle:string} }) {
  const Title = standalone ? 'h1' : 'h2';
  return <section className="ib-sheet" id="contact" tabIndex={-1} aria-label="프로젝트 문의">
    <div className="ib-paper">
      <div className="ib-intro">
        <span className="ib-label"><i aria-hidden="true"/>{content?.title || '프로젝트 문의'}</span>
        <Title>{content?.subtitle || '어떤 고민이 있으신가요?'}</Title>
        <p>아직 정리되지 않은 질문도 좋습니다.</p>
      </div>
      <Contact content={{buttonText:'프로젝트 문의 보내기'}} showHeading={false}/>
      <a className="ib-mail" href="mailto:insightbuild@daum.net">insightbuild@daum.net <ArrowUpRight size={17} /></a>
    </div>
  </section>;
}
