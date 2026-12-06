(() => {
  'use strict';

  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t, start = 0, end = 1) => {
    const p = clamp((t - start) / (end - start), 0, 1);
    return p * p * (3 - 2 * p);
  };
  const px = value => value.toFixed(2) + 'px';
  const fill = frame => [0, 0, frame.width, frame.height];
  const place = (frame, x, y) => [frame.width * x, frame.height * y];

  function center(frame) {
    return [frame.offsetX + frame.nativeWidth * .5, frame.offsetY + frame.nativeHeight * .5];
  }

  function projected(frame, camera, x, y) {
    const [cx, cy] = center(frame);
    return [
      cx + (x - .5) * frame.nativeWidth * camera.scale + camera.dx,
      cy + (y - .5) * frame.nativeHeight * camera.scale + camera.dy,
    ];
  }

  function camera(frame, scale, anchor = [.5, .5], target = center(frame), bounds = fill(frame)) {
    const [cx, cy] = center(frame);
    const [left, top, right, bottom] = bounds;
    scale = Math.max(scale, (right - left) / frame.nativeWidth, (bottom - top) / frame.nativeHeight);
    const halfWidth = frame.nativeWidth * scale / 2;
    const halfHeight = frame.nativeHeight * scale / 2;
    const weight = frame.cameraWeight;
    const dx = weight * clamp(target[0] - (cx + (anchor[0] - .5) * halfWidth * 2),
      right - cx - halfWidth, left - cx + halfWidth);
    const dy = weight * clamp(target[1] - (cy + (anchor[1] - .5) * halfHeight * 2),
      bottom - cy - halfHeight, top - cy + halfHeight);
    scale = mix(1, scale, weight);
    frame.plane.style.transform = 'translate3d(' + px(dx) + ',' + px(dy) + ',0) scale(' + scale.toFixed(5) + ')';
    return { scale, dx, dy };
  }

  function layers(back, front) {
    back.el.style.zIndex = '1';
    front.el.style.zIndex = '2';
  }

  function polygon(frame, points) {
    frame.visual.style.clipPath = 'polygon(' + points.map(([x, y]) => px(x) + ' ' + px(y)).join(',') + ')';
  }

  // A foreground object and the part of the set still in view share the same
  // original photograph. Both contours use the same winding for a solid union.
  function matte(frame, contours) {
    const shapes = contours.filter(points => points.length > 2).map(points => {
      const area = points.reduce((sum, [x, y], i) => {
        const next = points[(i + 1) % points.length];
        return sum + x * next[1] - next[0] * y;
      }, 0);
      const ordered = area < 0 ? [...points].reverse() : points;
      return 'M' + ordered.map(([x,y]) => x.toFixed(2) + ' ' + y.toFixed(2)).join('L') + 'Z';
    });
    frame.visual.style.clipPath = shapes.length ? 'path("' + shapes.join('') + '")' : 'inset(50%)';
  }

  function above(points, edge) {
    const clipped = [];
    points.forEach(([x, y], i) => {
      const [lastX, lastY] = points[(i + points.length - 1) % points.length];
      if ((lastY < edge) !== (y < edge)) {
        clipped.push([mix(lastX, x, (edge - lastY) / (y - lastY)), edge]);
      }
      if (y <= edge) clipped.push([x, y]);
    });
    return clipped;
  }

  function ellipse(frame, x, y, rx, ry) {
    frame.visual.style.clipPath = 'ellipse(' + px(Math.max(.01, rx)) + ' ' + px(Math.max(.01, ry))
      + ' at ' + px(x) + ' ' + px(y) + ')';
  }

  function opening(frame, x, y, rx, ry, t) {
    if (t > .65) {
      const xDistance = Math.max(Math.abs(x), Math.abs(frame.width - x));
      const yDistance = Math.max(Math.abs(y), Math.abs(frame.height - y));
      const coverage = Math.max(1, Math.hypot(xDistance / rx, yDistance / ry) * 1.015);
      const growth = mix(1, coverage, ease(t, .65, .98));
      rx *= growth;
      ry *= growth;
    }
    ellipse(frame, x, y, rx, ry);
  }

  function reset(frame) {
    frame.visual.style.clipPath = '';
    frame.visual.style.transform = '';
    frame.plane.style.transform = '';
    frame.el.style.zIndex = '';
  }

  function cyanDoor(from, to, t) {
    layers(from, to);
    const approach = ease(t, 0, .66);
    const settle = ease(t, .62, 1);
    const pose = camera(from, 1 + .89 * approach, [.17, .46], place(from, .17 + .23 * approach, .46));
    const [x, y] = projected(from, pose, .17, .46);
    const open = ease(t, .14, .99);
    camera(to, 1 + (1 - settle) * .155, [.16, .46], place(to, .16 + .075 * (1 - settle), .46));
    opening(to, x, y, from.nativeWidth * pose.scale * .053 * open * 2 + from.width * open ** 3,
      from.nativeHeight * pose.scale * .145 * open * 2 + from.height * open ** 3, t);
  }

  function paperEdge(from, to, t) {
    layers(to, from);
    const pass = ease(t, .085, .91);
    const w = from.width;
    const h = from.height;
    // The paper's photographed edge leans left on its way down to the pencil.
    const slant = w * .19 * Math.sin(Math.PI * pass);
    const edge = w * (1 - pass) + slant * .6;
    const lift = ease(t, .27, .97);
    const pose = camera(from, 1 + .84 * lift, [.36, .78], place(from, .36, .78 - .035 * lift));
    camera(to, 1 + .13 * (1 - ease(t, .37, 1)), [.695, .53], place(to, .695, .53));
    const pencil = [[.764,.844],[.779,.846],[.817,.850],[1,.949],[1,1],[.814,.892],[.779,.863]]
      .map(([x,y]) => projected(from, pose, x, y));
    matte(from, [[[0, 0], [edge + slant, 0], [edge - slant, h], [0, h]], pencil]);
  }

  function cyanSurvey(from, to, t) {
    layers(from, to);
    const departure = ease(t, 0, .23);
    const traverse = ease(t, .23, .91);
    const settle = ease(t, .91, 1);
    const ringEnd = [1, .645];
    const mapStart = [.1915, .438];
    const identity = { scale: 1, dx: 0, dy: 0 };
    const ringHome = projected(from, identity, ...ringEnd);
    const mapHome = projected(to, identity, ...mapStart);
    const outgoing = camera(from, 1 + .20 * departure, ringEnd, [
      mix(ringHome[0], from.width, departure),
      mix(ringHome[1], from.height * .595, departure),
    ]);
    const [, railY] = projected(from, outgoing, ...ringEnd);
    // Crop precisely to the photographed end of the survey rail while the seam is on screen.
    camera(to, 1 + .43 * (1 - settle), mapStart, [mix(0, mapHome[0], settle), mix(railY, mapHome[1], settle)]);
    from.visual.style.transform = 'translate3d(' + px(-from.width * traverse) + ',0,0)';
    to.visual.style.transform = 'translate3d(' + px(to.width * (1 - traverse) - (traverse > 0 && traverse < 1 ? 1 : 0)) + ',0,0)';
  }

  function yellowBench(from, to, t) {
    layers(to, from);
    const clear = ease(t, .025, .42);
    const retreat = ease(t, .42, .78);
    const lower = ease(t, .78, .97);
    const room = camera(to, 1.28 - .28 * ease(t,.38,1), [.50,.69], place(to,.50,.69));
    const foot = [.51,.931];
    const home = projected(from, {scale:1, dx:0, dy:0}, ...foot);
    const desk = projected(to, room, .502, .692);
    const scale = Math.pow(.25, retreat);
    const target = [mix(home[0], desk[0], retreat),
      mix(home[1], desk[1], retreat) + lower * .27 * from.nativeHeight];
    const pose = camera(from, scale, foot, target, [...target, ...target]);
    // The contour is the stone relief, its cyan connector and the actual
    // stepped R&D sample. Only the physical model travels onto the workbench.
    const installation = [
      [.063,0],[.451,.043],[.455,.674],[.500,.674],[.500,.469],[.691,.376],
      [.915,.376],[.970,.402],[.970,.466],[.962,.469],[.962,.524],[.970,.527],
      [.970,.721],[.962,.728],[.962,.808],[.968,.816],[.968,.923],[.500,.923],
      [.501,.700],[.455,.699],[.455,.919],[.060,.949],[.049,.937],[.052,.750]
    ].map(([x,y]) => projected(from, pose, x, y));
    const frontEdge = projected(to, room, .50, .705)[1];
    const subject = t > .78 ? above(installation, frontEdge) : installation;
    const contours = [subject];
    if (clear < 1) {
      const y = mix(-from.height*.10, from.height*1.12, clear);
      const tilt = from.height*.09*Math.sin(Math.PI*clear);
      contours.push([[0,y+tilt],[from.width,y-tilt],[from.width,from.height],[0,from.height]]);
    }
    matte(from, contours);
  }

  function downTheAisle(from, to, t) {
    layers(to, from);
    const travel = ease(t, .12, .95);
    const pose = camera(from, 1 + 1.23 * travel, [.50,.28], place(from,.50,.28));
    camera(to, 1.17 - .17 * ease(t,.36,1), [.495,.34], place(to,.495,.34));
    const bench = [[.378,.662],[.622,.662],[.634,.700],[.634,.807],[.368,.807],[.367,.699]]
      .map(([x,y]) => projected(from, pose, x, y));
    // Let the paths open on the far side first. The same yellow workbench
    // stays in front of both spaces until it passes below the camera.
    const base = projected(from, pose, .50, .807)[1];
    const horizon = mix(-2, base+1, ease(t,.025,.49));
    const contours = [bench];
    if (horizon < from.height) {
      contours.push([[0,horizon],[from.width,horizon],[from.width,from.height],[0,from.height]]);
    }
    matte(from, contours);
  }

  function circleToDoor(from, to, t) {
    layers(from, to);
    const descend = ease(t, 0, .52);
    const drift = ease(t, .15, .77);
    const clear = ease(t, .57, .955);
    const land = ease(t, .57, 1);
    camera(from, 1 + .38 * descend, [.495, .347], place(from, .523, .347 + .085 * descend));
    const home = projected(to, { scale: 1, dx: 0, dy: 0 }, .747, .493);
    const pose = camera(to, 1 + .235 * (1 - land), [.747, .493], [
      mix(to.width * .65, home[0], land),
      mix(to.height * .482, home[1], land),
    ]);

    // The photographed rim reaches into frame from the right, like a foreground wall.
    const h = to.height;
    const w = to.width;
    const rim = [[.75, .061], [.671, .088], [.607, .148], [.552, .242],
      [.528, .358], [.519, .476], [.533, .603], [.567, .716], [.613, .798]]
      .map(([x, y]) => projected(to, pose, x, y))
      .map(([x, y]) => [mix(x, -w * .06, clear), clamp(y, 0, h)]);
    const edge = [[rim[0][0], 0], ...rim, [rim.at(-1)[0], h]];
    polygon(to, [...edge, [w, h], [w, 0]]);
    to.visual.style.transform = 'translate3d(' + px(w * .66 * (1 - drift)) + ',0,0)';
  }

  const transitions = [cyanDoor, paperEdge, cyanSurvey, yellowBench, downTheAisle, circleToDoor];

  window.blueprintHandoff = (from, to, index, progress) => {
    if (!from || !to) return;
    reset(from);
    reset(to);
    if (!(progress > 0 && progress < 1) || !transitions[index]) return;
    if ([from, to].some(frame => !frame.width || !frame.height || !frame.nativeWidth || !frame.nativeHeight)) return;
    // A wide or portrait viewport crops a different part of the native plate.
    // Start and land on the exact untransformed crop in either direction.
    from.cameraWeight = ease(progress, 0, .10);
    to.cameraWeight = 1 - ease(progress, .91, 1);
    transitions[index](from, to, progress);
  };
})();
