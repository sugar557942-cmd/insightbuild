type Film = {
  render: (time: number) => void;
  resize: (width: number, height: number, maxPixels?: number) => void;
  dispose: () => void;
};
declare global {
  interface Window {
    insightFilm?: (canvas: HTMLCanvasElement, plate: HTMLImageElement) => Film;
  }
}

let scripts: Promise<void[]> | undefined;
function loadStudio() {
  return scripts ??= Promise.all(['lib/three.min', 'studio', 'passage', 'machine', 'camera'].map(path =>
    new Promise<void>((resolve, reject) => {
      const tag = document.createElement('script');
      tag.src = '/atelier/' + path + '.js';
      tag.onload = () => resolve();
      tag.onerror = reject;
      document.head.appendChild(tag);
    })));
}

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const s = clamp(x); return s*s*(3-2*s); };

export function mountFilm(root: HTMLElement, onPlay: (active: boolean) => void) {
  const screen = root.querySelector<HTMLElement>('.ib-screen')!;
  const plate = root.querySelector<HTMLImageElement>('.ib-plate')!;
  const canvas = root.querySelector('canvas')!;
  const shots = [...root.querySelectorAll<HTMLElement>('.ib-shot')];
  const deck = root.querySelector<HTMLElement>('.ib-deck')!;
  const dots = [...deck.querySelectorAll('a')];
  const markers = [...root.querySelectorAll<HTMLElement>('.ib-track > div')];
  const contact = root.querySelector<HTMLElement>('#contact')!;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const last = shots.length-1;
  let film: Film | undefined;
  let raf = 0, previous = -1, lastTick = 0, tick = 0;
  let height = 1, step = 1, start = 0, end = 0;
  let destroyed = false, loading = false, playing = false;
  let until = 0, from = 0, to = 0, duration = 0;
  let playOffset = 0, cursor = 0;
  const listen = new AbortController();
  const options = { signal: listen.signal, passive:true };

  function fallback() {
    film?.dispose();
    film = undefined;
    root.dataset.mode = 'stills';
    previous = -1;
    request();
  }
  async function startStudio() {
    if (loading || film || motion.matches) return;
    loading = true;
    try {
      // HTMLImageElement.width on the visible poster follows CSS. A detached
      // image has the actual bitmap dimensions required by texStorage2D.
      const texture = new Image();
      texture.src = plate.currentSrc || plate.src;
      await Promise.all([loadStudio(), texture.decode()]);
      if (destroyed || motion.matches) return;
      film = window.insightFilm!(canvas, texture);
      measure();
      // Compile the materials once while the original full-resolution still is visible.
      film.render(0);
      root.dataset.mode = 'live';
      previous = -1;
      request();
    } catch {
      if (!destroyed) fallback();
    } finally { loading = false; }
  }
  function measure() {
    height = screen.clientHeight;
    start = markers[0].getBoundingClientRect().top + scrollY;
    step = markers[1].offsetTop - markers[0].offsetTop;
    end = contact.getBoundingClientRect().top + scrollY;
    film?.resize(screen.clientWidth, height);
    previous = -1;
    request();
  }
  function paint(y: number) {
    const v = Math.max(0,Math.min(last,(y-start)/step));
    const finish = clamp(1+(y-end)/height);
    const index = Math.round(v);
    // Longer reading time at the stations, continuous forward velocity between them.
    const time = v - .108*Math.sin(2*Math.PI*v) + finish;
    if (time===previous) return;
    previous = time;
    const opacity = film ? (index===0 ? 1-smooth((time-.015)/.146)
      : 1-smooth((Math.abs(time-index)-.17)/.22)) : finish>.5 ? 0 : 1;
    const style = screen.style;
    style.setProperty('--arrival',String(smooth((finish-.04)/.64)));
    style.setProperty('--read',String(index===0 ? 0 : opacity));
    style.setProperty('--entry',String(index===0 ? opacity : 0));
    style.setProperty('--veil',String(film ? 1-smooth(time/.45) : 1));
    root.dataset.contact = String(finish>.87);
    deck.inert = finish>.16;
    deck.style.opacity = String(1-smooth(finish/.16));
    for (const [i, shot] of shots.entries()) {
      const active = i===index;
      const show = active && opacity>.01;
      shot.inert = !show;
      shot.style.visibility = show ? 'visible' : 'hidden';
      if (active) {
        shot.style.opacity = String(opacity);
        shot.style.setProperty('--lift', (1-opacity)*(time>index?-22:30)+'px');
      }
      if (active) dots[i].setAttribute('aria-current', 'step');
      else dots[i].removeAttribute('aria-current');
    }
    if (film) {
      try {
        film.render(time);
        canvas.style.visibility = 'visible';
      } catch { fallback(); }
    }
  }
  function request() {
    if (!raf && !destroyed) raf = requestAnimationFrame(frame);
  }
  function frame(now: number) {
    raf = 0;
    if (playing) {
      tick += Math.min(65, now-lastTick);
      const position = playOffset + tick/4350;
      window.scrollTo(0, Math.min(end, start+Math.min(last,position)*step+Math.max(0,position-last)*height));
      if (position>=last+1) stop();
      else request();
    } else if (until) {
      const t = 1 - (until-now)/duration;
      window.scrollTo(0,from+(to-from)*smooth(t));
      if (t<1) request();
      else until=0;
    }
    const dt = Math.min(now-lastTick,72);
    lastTick = now;
    const y = window.scrollY;
    // Keep native scrolling and allow coarse wheel notches to travel over
    // multiple frames. Anchor jumps and direct playback stay synchronous.
    const delta = y-cursor;
    if (film && previous>=0 && !playing && !until && Math.abs(delta)>.45 &&
        Math.abs(delta)<step*.94 && y<end-height && cursor<end-height) {
      cursor += delta*(1-Math.exp(-dt/68));
      request();
    } else cursor = y;
    paint(cursor);
  }
  function stop() {
    until = 0;
    if (playing) { playing=false; onPlay(false); }
  }
  function toggle() {
    if (playing) { stop(); return; }
    if (motion.matches) return;
    until = 0;
    playOffset = Math.max(0,(scrollY-start)/step);
    tick = 0;
    lastTick = performance.now();
    playing = true;
    onPlay(true);
    request();
  }
  function go(y: number) {
    stop();
    from=scrollY;
    to=y;
    if (motion.matches || Math.abs(to-from)>step*1.45) {
      window.scrollTo(0,y);
    } else {
      duration = 1000;
      until = performance.now()+duration;
    }
    request();
  }
  function next() {
    const index = Math.round((scrollY-start)/step);
    go(index>=last ? end : start+(index+1)*step);
  }
  function reset() {
    stop();
    if (motion.matches) fallback();
    else void startStudio();
    measure();
  }
  window.addEventListener('scroll',request,options);
  window.addEventListener('resize',measure,options);
  window.addEventListener('wheel',stop,options);
  window.addEventListener('pointerdown',e=>{
    if (!(e.target as Element).closest('.ib-play')) stop();
  },options);
  window.addEventListener('keydown',e=>{
    if ([' ','Tab','ArrowDown','ArrowUp','PageDown','PageUp','Home','End','Escape'].includes(e.key)
      && !(e.target as Element).closest('.ib-play')) stop();
  },options);
  root.addEventListener('click',e=>{
    const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    e.preventDefault();
    if (location.hash!==link.hash) history.pushState(null,'',link.hash);
    const offset = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    go(target.getBoundingClientRect().top + scrollY - offset);
    if (target===contact || target===root || target.id==='guides') target.focus({preventScroll:true});
  },{signal:listen.signal});
  document.addEventListener('visibilitychange',()=>{if(document.hidden) stop();},options);
  motion.addEventListener('change',reset,options);
  canvas.addEventListener('webglcontextlost',fallback,options);
  const observer = new ResizeObserver(measure);
  observer.observe(screen);
  observer.observe(contact);
  reset();
  return {
    toggle, next,
    destroy() {
      destroyed=true;
      listen.abort();
      observer.disconnect();
      cancelAnimationFrame(raf);
      film?.dispose();
    },
  };
}
