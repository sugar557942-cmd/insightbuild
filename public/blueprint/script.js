(() => {
  'use strict';

  const reel = document.querySelector('[data-reel]');
  const stage = reel.querySelector('[data-stage]');
  const frames = Array.from(stage.querySelectorAll('[data-frame]'), el => ({
    el, id: el.id,
    visual: el.querySelector('[data-visual]'),
    plane: el.querySelector('[data-plane]'),
    caption: el.querySelector('[data-caption]'),
    img: el.querySelector('img'),
    heading: el.querySelector('h1, h2'),
  }));
  const jumps = Array.from(document.querySelectorAll('[data-jump]'));
  const progressBar = stage.querySelector('[data-progress]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const usableHeight = matchMedia('(min-height: 350px)');
  const menu = document.querySelector('.mobile-nav');
  const last = frames.length - 1;
  let layout;
  let enabled = false;
  let failedImage = false;
  let active = -1;
  let drawRequest = 0;
  let resizeRequest = 0;
  let previousPair = [];

  function clamp(value, min = 0, max = 1) {
    return Math.max(min, Math.min(max, value));
  }

  function ease(value) {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  }

  function resetFrame(frame) {
    [frame.visual, frame.plane, frame.caption].forEach(layer => layer.removeAttribute('style'));
    frame.el.style.removeProperty('z-index');
  }

  function setCaption(frame, strength, shift) {
    frame.caption.style.opacity = String(strength);
    frame.caption.style.transform = 'translate3d(0,' + shift.toFixed(2) + 'px,0)';
    frame.caption.style.pointerEvents = strength > .75 ? '' : 'none';
  }

  function draw() {
    drawRequest = 0;
    if (!enabled || !layout) return;
    const s = clamp((scrollY - layout.origin) / layout.step, 0, last);
    const i = Math.floor(s);
    const t = clamp((s - i - .26) / .72);
    const next = Math.min(i + 1, last);
    const ready = frames[next].img.complete && frames[next].img.naturalWidth > 0;
    const inTransition = next !== i && t > 0 && t < 1 && ready;
    const settled = t >= 1 && ready ? next : i;
    const pair = inTransition ? [i, next] : [settled];
    const current = inTransition ? (t < .55 ? i : next) : settled;

    for (const old of previousPair) {
      if (pair.includes(old)) continue;
      frames[old].el.removeAttribute('data-visible');
      resetFrame(frames[old]);
    }
    for (const n of pair) frames[n].el.setAttribute('data-visible', '');
    previousPair = pair;

    if (inTransition) {
      window.blueprintHandoff(frames[i], frames[next], i, t);
      // On portrait screens the caption has its own reading area. Keep it
      // present through the camera move and exchange the text at the cut.
      const readingArea = frames[i].height < layout.height * .60;
      const departing = readingArea ? ease((t - .42) / .12) : ease((t - .02) / .26);
      const arriving = readingArea ? ease((t - .52) / .13) : ease((t - .72) / .27);
      setCaption(frames[i], 1 - departing, -10 * departing);
      setCaption(frames[next], arriving, 14 * (1 - arriving));
    } else {
      const frame = frames[settled];
      resetFrame(frame);
      if (settled === 0 && s < .26) {
        const opening = 1 - ease(s / .26);
        frame.visual.style.clipPath = 'inset(' + (opening * 1.8).toFixed(2) + '% ' +
          (opening * 2.4).toFixed(2) + '% round ' + (opening * 15).toFixed(2) + 'px)';
      }
    }

    if (active !== current) {
      active = current;
      frames.forEach((frame, index) => {
        frame.el.inert = index !== active;
        if (index === active) frame.el.removeAttribute('aria-hidden');
        else frame.el.setAttribute('aria-hidden', 'true');
      });
      jumps.forEach(link => {
        if (link.hash === '#' + frames[active].id) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
      reel.dataset.current = String(current + 1);
    }
    if (progressBar) progressBar.style.transform = 'scaleX(' + (s / last).toFixed(5) + ')';
    reel.dataset.progress = s.toFixed(4);
    reel.dataset.phase = inTransition ? t.toFixed(4) : '0';
  }

  function requestDraw() {
    if (enabled && !drawRequest) drawRequest = requestAnimationFrame(draw);
  }

  function measure() {
    resizeRequest = 0;
    if (!enabled) return;
    const stickyTop = parseFloat(getComputedStyle(stage).top) || 0;
    const bounds = reel.getBoundingClientRect();
    const height = stage.offsetHeight;
    const step = Math.max(465, Math.round(height * 1.12));
    const origin = bounds.top + scrollY - stickyTop;
    const oldLayout = layout;
    layout = { height, width: stage.clientWidth, step, origin };
    reel.style.height = Math.round(height + (last + .50) * step) + 'px';
    reel.dataset.step = String(step);
    frames.forEach((frame, i) => {
      frame.width = frame.visual.clientWidth;
      frame.height = frame.visual.clientHeight;
      frame.nativeWidth = frame.plane.offsetWidth;
      frame.nativeHeight = frame.plane.offsetHeight;
      frame.offsetX = (frame.width - frame.nativeWidth) / 2;
      frame.offsetY = (frame.height - frame.nativeHeight) / 2;
      frame.stop.style.top = Math.round(i * step) + 'px';
    });
    if (oldLayout && oldLayout.width !== layout.width) {
      const former = (scrollY - oldLayout.origin) / oldLayout.step;
      if (former > 0 && former < last + .50) window.scrollTo(0, origin + former * step);
    }
    draw();
  }

  function requestMeasure() {
    if (enabled && !resizeRequest) resizeRequest = requestAnimationFrame(measure);
  }

  function chapterFromHash() {
    return frames.findIndex(frame => '#' + frame.id === location.hash);
  }

  function seekChapter(index, focus = false) {
    if (!enabled || !layout || index < 0) return;
    window.scrollTo({top: layout.origin + index * layout.step, behavior: 'instant'});
    draw();
    if (focus) frames[index].heading.focus({preventScroll: true});
  }

  function configure() {
    const shouldPin = !failedImage && !motion.matches && usableHeight.matches &&
      CSS.supports('container-type', 'size') && CSS.supports('clip-path', 'ellipse(5% 5% at 50% 50%)') &&
      typeof window.blueprintHandoff === 'function';
    if (enabled === shouldPin) return;

    if (shouldPin) {
      const initial = chapterFromHash();
      enabled = true;
      frames.forEach(frame => {
        frame.img.loading = 'eager';
        frame.el.removeAttribute('id');
        frame.heading.tabIndex = -1;
        frame.stop = document.createElement('span');
        frame.stop.id = frame.id;
        frame.stop.setAttribute('aria-hidden', 'true');
        frame.stop.style.cssText = 'position:absolute;left:0;width:1px;height:1px;pointer-events:none;';
        reel.append(frame.stop);
      });
      reel.setAttribute('data-enhanced', '');
      measure();
      if (initial >= 0) seekChapter(initial);
      else if (location.hash === '#contact') document.getElementById('contact').scrollIntoView();
    } else {
      const within = layout && scrollY >= layout.origin && scrollY <= layout.origin + (last + .50) * layout.step;
      const current = active;
      enabled = false;
      layout = null;
      previousPair = [];
      active = -1;
      reel.style.removeProperty('height');
      ['enhanced', 'current', 'progress', 'phase', 'step'].forEach(key => delete reel.dataset[key]);
      frames.forEach(frame => {
        frame.stop.remove();
        frame.el.id = frame.id;
        frame.el.inert = false;
        frame.el.removeAttribute('aria-hidden');
        frame.el.removeAttribute('data-visible');
        frame.heading.removeAttribute('tabindex');
        resetFrame(frame);
      });
      jumps.forEach(link => link.removeAttribute('aria-current'));
      if (progressBar) progressBar.style.removeProperty('transform');
      if (within && current >= 0) frames[current].el.scrollIntoView();
    }
  }

  menu?.addEventListener('click', event => {
    if (event.target.closest('a')) menu.open = false;
  });
  menu?.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
  document.addEventListener('click', event => {
    if (!enabled || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.altKey || event.shiftKey) return;
    const link = event.target.closest('a[href^="#"]');
    const index = link ? frames.findIndex(frame => '#' + frame.id === link.hash) : -1;
    if (index < 0) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    seekChapter(index, event.detail === 0);
  });
  window.addEventListener('hashchange', () => seekChapter(chapterFromHash()));
  window.addEventListener('scroll', requestDraw, {passive: true});
  window.addEventListener('resize', requestMeasure, {passive: true});
  window.addEventListener('pageshow', requestMeasure);
  if ('ResizeObserver' in window) new ResizeObserver(requestMeasure).observe(stage);
  motion.addEventListener('change', configure);
  usableHeight.addEventListener('change', configure);
  for (const frame of frames) {
    frame.img.addEventListener('load', requestDraw);
    frame.img.addEventListener('error', () => { failedImage = true; configure(); });
  }
  if (location.pathname === '/') {
    window.addEventListener('load', () => fetch('/api/visitors').catch(() => {}), {once: true});
  }
  configure();
})();
