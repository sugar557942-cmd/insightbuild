// Scroll is a reversible dolly. The target and the camera have distinct tracks,
// so the field of view can tighten on the foreground without losing the subject.
window.insightFilm = function insightFilm(canvas, plate) {
  const T = window.THREE;
  const renderer = new T.WebGLRenderer({ canvas, antialias:true, alpha:false, powerPreference:'high-performance' });
  const set = window.buildStudio(T,renderer);
  const {camera,scene,vec,smooth} = set;
  const machine = window.buildMachine(T,set);
  const passage = window.buildPassage(T,set,plate);
  const mix = T.MathUtils.lerp;
  // time, track distance, lens position, focal point, field, roll
  const keys = [
    [0,7.5,...passage.eye.toArray(),5.31,passage.eye.y,0,44,0],
    [.17,7.6,3.52,2.85,10.5,2.73,2.74,0,44,0],
    [.32,7.82,1.76,2.65,6.94,-.38,2.41,-3.4,46,0],
    [.43,8.18,.26,2.31,3.92,-2.52,2.02,-3.77,50,-.014],
    [.56,8.82,-1.43,1.9,.31,-4.40,1.68,-4.80,55,-.028],
    [.67,9.61,-2.95,1.76,-2.42,-3.84,1.65,-6.91,58,-.016],
    [.76,10.5,-3.05,1.96,-4.53,-.73,1.75,-10.28,56,.024],
    [.87,12.1,-1.28,2.89,-6.52,-.36,1.89,-12.34,51,.03],
    [1,  14, 2.96,4.47,-8.24, -1.95,1.94,-14, 46,0],
    [1.25,16.4,5.67,5.46,-12.57,-1.85,1.87,-16.6,45,.035],
    [1.52,21.6,3.6,3.79,-18.51,0,2.4,-21.7,46,.11],
    [1.79,26.1,.65,2.94,-20.27,-1.67,2.14,-26.6,44,0],
    [2,   28, 1.9,3.32,-21.82,-1.84,2.14,-28,44,0],
    [2.22,30.1,1.28,2.98,-23.92,-1.19,2.1,-28.65,49,-.065],
    [2.45,34.5,-.05,2.25,-27.91,.14,2.33,-34.1,57,-.08],
    [2.64,38.1,-.78,3.95,-32.42,.6,1.81,-38.6,50,.05],
    [2.82,42,2.51,7.01,-35.63,-2.23,1.42,-42.3,46,.034],
    [3, 44,4.45,8.27,-36.22,-2.96,1.42,-44.2,46,0],
    [3.25,47.3,7.69,7.27,-42.14,-1.98,1.48,-47.2,46,-.04],
    [3.53,52.8,4.37,6.14,-48.27,-.53,2.2,-53.42,54,-.115],
    [3.78,57.85,-.65,4.29,-50.97,-2.41,2.69,-58.9,45,0],
    [4,60,1.4,4.41,-50.97,-2.44,2.87,-60.3,44,0],
    [4.21,62.6,3.1,5.3,-54.1,-2.05,2.85,-62.48,46,.04],
    [4.52,68.5,2.55,8.24,-61.84,-.54,1.62,-68.2,57,.10],
    [4.76,73.9,-.4,5.16,-66.88,-1.8,2.31,-74.32,52,.035],
    [5,77,2.88,5.61,-69.27,-2.51,2.24,-77,47,0],
    [5.23,79.85,6.75,5.46,-75.48,-1.86,2.36,-79.62,47,-.04],
    [5.52,86.48,2.12,6.78,-81.31,0,2.14,-86.72,55,-.1],
    [5.76,91.6,-.4,4.3,-84.39,-1.88,3.95,-92.19,48,.01],
    [6,94,1.72,3.91,-84.74,-2.78,3.90,-94,44,0]
  ];
  // Non-uniform cubic Hermite interpolation, clamped at distance extrema.
  function sample(time) {
    let i = 0;
    while (i<keys.length-2 && keys[i+1][0] < time) i++;
    const a = keys[Math.max(i-1,0)], b = keys[i], c = keys[i+1], e = keys[Math.min(i+2,keys.length-1)];
    const span = c[0]-b[0];
    const u = Math.max(0,Math.min(1,(time-b[0])/span));
    return b.map((_,j) => {
      const m = (c[j]-a[j])/(c[0]-a[0])*span;
      const n = (e[j]-b[j])/(e[0]-b[0])*span;
      return mix(b[j],c[j],u*u*(3-2*u)) + u*(1-u)*((1-u)*m-u*n);
    });
  }
  const target = vec(0,0,0);
  const lettering = canvas.closest('.ib-screen')?.querySelector('.ib-signs');
  let aspect = 16/9;
  function resize(w,h,quality) {
    aspect = w/h;
    const scale = Math.min(devicePixelRatio,Math.sqrt((quality || 2200000)/(w*h)),2);
    renderer.setSize(Math.round(w*scale),Math.round(h*scale),false);
  }
  function render(p) {
    const [,d,x,y,z,tx,ty,tz,fov,bank] = sample(Math.min(6,p));
    const contact = smooth(p,6,7);
    const full = smooth(p,.04,.78);
    const mobile = (1-smooth(aspect,.68,1.43))*full;
    const point = machine.ballPoint(d);
    const intro = 2*Math.atan(10/(14*aspect))*180/Math.PI;
    const wide = Math.max(0,aspect-1.78);
    camera.aspect = aspect;
    camera.fov = mix(intro, fov+mobile*16-Math.min(wide*6,8), full);
    camera.position.set(x,y,z);
    target.set(tx,ty,tz);
    const framing = mobile*smooth(p,.70,.99);
    target.x = mix(tx,Math.min(.1,point.x),framing);
    target.y -= framing*1.63;
    target.z = mix(tz,-d,framing*.55);
    const extra = smooth(p,.85,1.16) * (1-smooth(p,2.13,2.42)+smooth(p,3.52,3.91));
    if(mobile>0) {
      camera.position.addScaledVector(camera.position.clone().sub(target),mobile*.44*extra);
      camera.position.y = Math.min(8.5,camera.position.y);
    }
    if (contact>0) {
      camera.position.addScaledVector(vec(-3.7,1.03,3.85),contact);
      target.x = mix(target.x,4.56,contact);
      target.y = mix(target.y,4.17,contact);
    }
    camera.lookAt(target);
    camera.rotateZ(bank);
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[9] = (passage.horizon-468)*aspect/832*(1-smooth(p,.09,.55));
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    passage.update(p);
    machine.animate(d);
    renderer.render(scene,camera);
    // Keep the painted lettering attached to the wall during the approach.
    if(lettering && p<.22) {
      const cy = passage.eye.y+(passage.horizon-468)/83.2;
      const centre = vec(5.31,cy,0).project(camera);
      const horizontal = vec(6.31,cy,0).project(camera);
      const vertical = vec(5.31,cy-1,0).project(camera);
      const sx = 10*(horizontal.x-centre.x);
      const sy = -10*(vertical.y-centre.y)/aspect;
      lettering.style.transform = 'translate(-50%,-50%) translate('+centre.x*50+'vw,'+(-centre.y*50)+'svh) scale('+sx+','+sy+')';
    }
  }
  function dispose() {
    scene.traverse(obj => {
      obj.geometry?.dispose();
      obj.material?.map?.dispose();
      obj.material?.dispose();
      obj.shadow?.dispose();
      if(obj.isInstancedMesh) obj.dispose();
    });
    scene.environment?.dispose();
    renderer.dispose();
  }
  return {render,resize,dispose};
};
