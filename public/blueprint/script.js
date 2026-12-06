(() => {
  'use strict';

  const gallery = document.querySelector('[data-gallery]');
  const svg = gallery.querySelector('[data-connection]');
  const route = svg.querySelector('[data-route]');
  const ink = svg.querySelector('linearGradient');
  const plates = [...gallery.querySelectorAll('[data-plate]')];
  const cameras = plates.map(plate => ({
    plane: plate.querySelector('[data-camera-plane], img'),
    stops: plate.dataset.camera.split(',').map(Number),
    scale: null,
  }));
  const links = [...gallery.querySelectorAll('[data-chapters] a')];
  const scenes = links.map(link => document.querySelector(link.hash));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = window.matchMedia('(max-width: 760px)');

  if (window.location.pathname === '/') {
    window.addEventListener('load', () => { fetch('/api/visitors').catch(() => {}); }, { once: true });
  }

  let layout = null;
  let raf = 0;
  let current = -1;

  function roundedPath(points, radius) {
    const list = points.filter(([x, y], i) => !i || x !== points[i - 1][0] || y !== points[i - 1][1]);
    const point = ([x, y]) => x.toFixed(2) + ' ' + y.toFixed(2);
    let path = 'M ' + point(list[0]);
    for (let i = 1; i < list.length - 1; i += 1) {
      const a = list[i - 1], b = list[i], c = list[i + 1];
      const previous = Math.hypot(a[0] - b[0], a[1] - b[1]);
      const next = Math.hypot(c[0] - b[0], c[1] - b[1]);
      const turn = Math.min(radius, previous / 2, next / 2);
      const inset = (p, length) => [b[0] + (p[0] - b[0]) * turn / length, b[1] + (p[1] - b[1]) * turn / length];
      path += ' L ' + point(inset(a, previous)) + ' Q ' + point(b) + ' ' + point(inset(c, next));
    }
    return path + ' L ' + point(list[list.length - 1]);
  }

  function pos(plate) {
    const rect = plate.getBoundingClientRect();
    const relative = gallery.getBoundingClientRect();
    const bounds = {
      left: rect.left - relative.left, right: rect.right - relative.left,
      top: rect.top - relative.top, bottom: rect.bottom - relative.top,
    };
    const points = plate.dataset.points.trim().split(/\s+/).map(pair => {
      const [x, y] = pair.split(',').map(Number);
      return { x, y, point: [bounds.left + x * rect.width, bounds.top + y * rect.height] };
    });
    return { bounds, points };
  }

  function connect(previous, next, index, gap) {
    const a = previous.points.at(-1), b = next.points[0];
    const [ax, ay] = a.point, [bx, by] = b.point;
    const left = Math.max(3, Math.min(previous.bounds.left, next.bounds.left) - gap);
    const right = Math.min(gallery.clientWidth - 3, Math.max(previous.bounds.right, next.bounds.right) + gap);

    if (index === plates.length - 1) {
      const bottom = next.bounds.bottom + gap;
      return [[ax, ay + gap], [right, ay + gap], [right, bottom], [bx, bottom]];
    }
    const rail = a.x === 1 ? right : left;
    return [[rail, ay], [rail, by]];
  }

  function geometry() {
    const rect = gallery.getBoundingClientRect();
    const frames = plates.map(pos);
    const gap = mobile.matches ? 9 : 21;
    const points = frames[0].points.map(entry => entry.point);
    for (let i = 1; i < frames.length; i += 1) {
      points.push(...connect(frames[i - 1], frames[i], i, gap));
      points.push(...frames[i].points.map(entry => entry.point));
    }
    svg.setAttribute('viewBox', '0 0 ' + rect.width + ' ' + rect.height);
    route.setAttribute('d', roundedPath(points, gap));
    ink.setAttribute('y2', rect.height);
    svg.querySelector('[data-cyan-end]').setAttribute('offset', (frames[5].bounds.bottom / rect.height).toFixed(4));
    svg.querySelector('[data-yellow-start]').setAttribute('offset', ((frames[5].bounds.bottom + gap) / rect.height).toFixed(4));

    const length = route.getTotalLength();
    const sampleCount = 240;
    const positions = [route.getPointAtLength(0).y];
    for (let i = 1; i <= sampleCount; i += 1) {
      const point = route.getPointAtLength(length * i / sampleCount);
      positions.push(Math.max(point.y, positions[i - 1] + length / sampleCount * .085));
    }
    layout = {
      top: rect.top + window.scrollY, length, positions,
      sceneStarts: scenes.map(scene => scene.getBoundingClientRect().top - rect.top),
      frames: frames.map(frame => frame.bounds),
    };
    route.style.strokeDasharray = String(length);
    gallery.setAttribute('data-traced', '');
    queue();
  }

  function paint() {
    raf = 0;
    if (!layout) return;
    const y = window.scrollY + window.innerHeight * .78 - layout.top;
    const { length, positions, sceneStarts } = layout;
    const last = positions.length - 1;
    let low = 0, high = last;
    while (high - low > 1) {
      const middle = Math.floor((low + high) / 2);
      if (positions[middle] <= y) low = middle;
      else high = middle;
    }
    const step = Math.max(0, Math.min(1, (y - positions[low]) / (positions[high] - positions[low])));
    route.style.strokeDashoffset = reduce.matches ? '0' : String(length * (1 - (low + step) / last));
    const scroll = window.scrollY - layout.top;
    const viewport = window.innerHeight;
    for (let i = 0; i < cameras.length; i += 1) {
      const camera = cameras[i], frame = layout.frames[i];
      const fraction = (scroll + viewport * (i ? .56 : .075) - frame.top) /
        ((frame.bottom - frame.top) * .64 + viewport * .23);
      const t = Math.max(0, Math.min(1, fraction));
      const eased = t * t * (3 - 2 * t);
      const scale = reduce.matches ? '' : (camera.stops[0] + (camera.stops[1] - camera.stops[0]) * eased).toFixed(4);
      if (scale === camera.scale) continue;
      camera.scale = scale;
      camera.plane.style.transform = scale ? 'scale(' + scale + ')' : '';
    }

    let active = sceneStarts.length - 1;
    const readingLine = window.scrollY + window.innerHeight * .36 - layout.top;
    while (active > 0 && sceneStarts[active] > readingLine) active -= 1;
    if (active === current) return;
    if (current >= 0) links[current].removeAttribute('aria-current');
    links[active].setAttribute('aria-current', 'location');
    current = active;
  }

  function queue() {
    if (!raf) raf = requestAnimationFrame(paint);
  }

  const menu = document.querySelector('.mobile-nav');
  for (const link of menu.querySelectorAll('a')) link.addEventListener('click', () => { menu.open = false; });
  menu.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !menu.open) return;
    menu.open = false;
    menu.querySelector('summary').focus();
  });
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', geometry, { passive: true });
  reduce.addEventListener('change', queue);
  if ('ResizeObserver' in window) new ResizeObserver(geometry).observe(gallery);
  geometry();
})();
