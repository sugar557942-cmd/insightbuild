'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ArrowUpRight, Menu, Pause, Play, X } from 'lucide-react';
import { mountFilm } from './mountFilm';
import './atelier.css';

const scenes = [
  { id: 'entrance', name: '시작', title: <>어떤 고민이<br />있으신가요?</> },
  {
    id: 'question', name: '경청',
    title: <>내 고민을 제대로<br />이해할 파트너.</>,
    copy: <>하고 싶은 이야기가 많아도 괜찮습니다. <br />어떤 결정을 앞두고 계신지부터 듣겠습니다.</>,
  },
  {
    id: 'about', name: '요구사항 정의',
    title: <>긴 이야기 속<br />핵심 질문 하나.</>,
    copy: <>공학을 전공하고 컨설팅펌에서 14년을 일한 대표가 <br />직접 듣고, 해결할 과제를 명확하게 정리합니다.</>,
    link: ['/company#about', '인사이트빌드 소개'],
  },
  {
    id: 'services', name: '정책과 R&D',
    title: <>정책의 방향에서<br />R&D의 기회를.</>,
    copy: <>국가 정책과 시장 수요, 기술 동향을 함께 분석해 <br />기업이 먼저 개발할 기술과 실증 계획을 제안합니다.</>,
    link: ['/company#services', '컨설팅 분야 보기'],
  },
  {
    id: 'portfolio', name: '프로젝트',
    title: <>한 해 100여 개의<br />프로젝트.</>,
    copy: <>AI·AX 도입부터 신시장 조사, 기술 사업화까지. <br />각 기업의 질문에 맞춰 조사하고 검증해 온 경험입니다.</>,
    link: ['/company#portfolio', '프로젝트 사례 보기'],
  },
  {
    id: 'collaboration', name: '협업 방식',
    title: <>함께하는 방식도<br />과제에 맞게.</>,
    copy: <>외주 수행, 참여연구원, 컨소시엄까지. <br />필요한 분야의 전문가를 연결하고 역할을 나눕니다.</>,
  },
  {
    id: 'invitation', name: '문의',
    title: <>고객의 질문에서<br />실행의 설계까지.</>,
    copy: <>인사이트빌드와 함께 첫 과제를 정해 보세요.</>,
    link: ['#contact', '프로젝트 문의하기'],
  },
];

const links = [['#about','회사소개'],['#services','컨설팅 분야'],['#portfolio','프로젝트'],['/trends','리포트']];
const first = '/blueprint/media/shot-01.webp';

export default function StudioFilm({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const controls = useRef<ReturnType<typeof mountFilm> | null>(null);
  const [running, setRunning] = useState(false);
  const [menu, setMenu] = useState(false);
  const menuToggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const film = mountFilm(root.current!, setRunning);
    controls.current = film;
    return () => { film.destroy(); controls.current = null; };
  }, []);
  useEffect(() => {
    if (!menu) return;
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') { setMenu(false); menuToggle.current?.focus(); }
    }
    function close(e: Event) {
      if (!(e.target as Element).closest('.ib-head')) setMenu(false);
    }
    window.addEventListener('keydown',escape);
    window.addEventListener('pointerdown',close);
    window.addEventListener('focusin',close);
    return () => {
      window.removeEventListener('keydown',escape);
      window.removeEventListener('pointerdown',close);
      window.removeEventListener('focusin',close);
    };
  }, [menu]);

  return <main ref={root} className="ib-site" id="top" tabIndex={-1}>
    <a href="#contact" className="ib-skip">문의 양식으로 바로 가기</a>
    <header className="ib-head" data-open={menu} onClick={e => {
      if ((e.target as Element).closest('a')) setMenu(false);
    }}>
      <a className="ib-word" href="#top" aria-label="인사이트빌드 처음으로">INSIGHTBUILD</a>
      <a className="ib-action ib-inquire" href="#contact">프로젝트 문의 <ArrowUpRight aria-hidden="true" /></a>
      <button ref={menuToggle} type="button" className="ib-menu" aria-label={menu ? '메뉴 닫기' : '메뉴 열기'}
        aria-controls="ib-navigation" aria-expanded={menu} onClick={()=>setMenu(!menu)}>
        {menu ? <X/> : <Menu/>}
      </button>
      <nav aria-label="주 메뉴" id="ib-navigation">
        {links.map(([href,text])=><a key={href} href={href}>{text}</a>)}
      </nav>
    </header>

    <div className="ib-reel" id="story">
      <div className="ib-screen">
        <div className="ib-image">
          <Image className="ib-plate" src={first} alt="" width={1664} height={936} priority unoptimized />
          <canvas aria-hidden="true" />
        </div>
        <div className="ib-wash" />
        <div className="ib-signs" aria-hidden="true">
          <span>AI·AX</span><span>시장·사업전략</span><span>기술·R&amp;D</span>
        </div>
        {scenes.map(({id,name,title,copy,link},index) =>
          <section className="ib-shot" data-shot={index} key={id} aria-label={name}>
            {index > 0 && <Image alt="" unoptimized aria-hidden="true" width={1800} height={1012} loading="lazy"
              className="ib-still" src={'/atelier/stills/0'+(index+1)+'.webp'} />}
            <div className="ib-type">
              {index===0 ? <>
                <h1>{title}</h1>
                <p className="sr-only">AI·AX, 시장·사업전략, 기술·R&amp;D 컨설팅</p>
              </> : <>
                <span className="ib-label"><i aria-hidden="true" />{name}</span>
                <h2>{title}</h2>
                <p>{copy}</p>
                {link && <a href={link[0]} className={index===6?'ib-action':'ib-inline'}>
                  {link[1]} {index===6?<ArrowDown aria-hidden="true"/>:<ArrowUpRight aria-hidden="true"/>}
                </a>}
              </>}
            </div>
          </section>
        )}
        <div className="ib-deck">
          <button type="button" className="ib-play" aria-pressed={running}
            onClick={()=>controls.current?.toggle()}>{running?<Pause/>:<Play/>}{running?'일시 정지':'자동 재생'}</button>
          <nav aria-label="장면 선택">
            {scenes.map(({id,name},index)=><a key={id} href={'#'+id}
              aria-label={(index+1)+'장 '+name} title={name}><span/></a>)}
          </nav>
          <button type="button" className="ib-next" aria-label="다음 장면으로 스크롤" onClick={()=>controls.current?.next()}>
            <ArrowDown />
          </button>
        </div>
        <div className="ib-endwash" />
      </div>

      <div className="ib-track" aria-hidden="true">
        {scenes.map(({id})=><div key={id} id={id} />)}
      </div>
      {children}
    </div>
    <footer className="ib-footer">
      <a href="#top" className="ib-word">INSIGHTBUILD</a>
      <nav aria-label="바로 가기">
        <a href="/company#about">회사소개</a>
        <a href="/company#services">컨설팅 분야</a>
        <a href="/company#portfolio">프로젝트</a>
        <Link href="/trends" prefetch={false}>리포트</Link>
      </nav>
      <a href="#top">맨 위로 <ArrowUp aria-hidden="true"/></a>
    </footer>
    <noscript><style>{'.ib-screen{position:relative!important;height:auto!important}.ib-signs{display:none}.ib-shot{position:relative!important;display:block!important;opacity:1!important;height:100svh}.ib-still{display:block!important}.ib-image{height:100svh!important}.ib-track,.ib-deck,.ib-menu{display:none!important}'}</style></noscript>
  </main>;
}
