// Reconstruct the courtyard from the 1664 x 936 opening plate. The two
// silhouettes are distinct sections of ONE stationary, left-sloping passage.
window.buildPassage = function buildPassage(T, set, source) {
  const {group,scene,mesh,box,mat,vec} = set;
  const foyer = group(scene);
  const eye = vec(5.31,(594-353)/83.2,14);
  const lens = 14*83.2;
  const horizon = 353;
  const depth = eye.z*((594-horizon)/(540-horizon)-1);
  function unproject(px,py,z) {
    const s = (eye.z-z)/lens;
    return vec(eye.x+(px-832)*s,eye.y+(horizon-py)*s,z);
  }
  const texture = new T.Texture(source);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  const ink = new T.MeshBasicMaterial({map:texture,side:T.DoubleSide,toneMapped:false,fog:false});

  // Pixel coordinates along each rim, from the right sill over the crown to
  // the left sill. Interpolate corresponding edges, not a second centred hole.
  function contour(points,z) {
    return new T.CatmullRomCurve3(points.map(([x,y])=>unproject(x,y,z))).getPoints(160);
  }
  const front = contour([[505,594],[531,580],[562,540],[581,500],[592,450],[591,400],
    [576,340],[550,290],[517,250],[476,220],[431,203],[390,198],[348,203],[304,220],
    [263,250],[230,290],[204,340],[190,400],[188,450],[202,500],[221,540],[254,580],[270,594]],0);
  const rear = contour([[363,540],[370,520],[376,495],[376,468],[372,445],[361,416],
    [347,392],[330,370],[308,350],[278,332],[240,320],[203,316],[165,320],[128,332],
    [98,350],[76,370],[59,392],[45,416],[34,445],[30,468],[30,495],[36,520],[43,540]],-depth);
  const facade = new T.Shape();
  facade.moveTo(-25,0);
  facade.lineTo(-25,28);
  facade.lineTo(25,28);
  facade.lineTo(25,0);
  for(const point of front) facade.lineTo(point.x,point.y);
  facade.closePath();

  function project(geometry, material) {
    const vertices = geometry.getAttribute('position');
    const uv = [];
    for(let i=0; i<vertices.count; i++) {
      const s = lens/(eye.z-vertices.getZ(i));
      uv.push(.5+(vertices.getX(i)-eye.x)*s/1664, 1-(horizon+(eye.y-vertices.getY(i))*s)/936);
    }
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    const node = mesh(foyer,geometry,material,0,0,0,false);
    node.receiveShadow = false;
    return node;
  }
  // Above the photograph, continue the plaster instead of stretching the
  // top row of skylight pixels while a portrait camera moves forward.
  ink.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `
      #include <map_fragment>
      diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.956,.939,.888),smoothstep(.94,1.,vMapUv.y));
    `);
  };
  project(new T.ShapeGeometry(facade),ink);

  const coords = [], indices = [], shades = [];
  const tone = new T.Color();
  const reflected = new T.Color(0x10e9ef);
  for(let j=0; j<=48; j++) {
    const u = j/48;
    for(let k=0; k<front.length; k++) {
      const point = front[k].clone().lerp(rear[k],u);
      coords.push(...point.toArray());
      const t = k/(front.length-1);
      const light = .26 + .38*Math.pow(2*u-1,2) + .36*Math.pow(Math.cos(t*Math.PI),4);
      tone.set(0x007e93).lerp(reflected,light);
      shades.push(...tone.toArray());
      const n = j*front.length+k;
      if(j && k) indices.push(n-1,n,n-front.length,n-1,n-front.length,n-front.length-1);
    }
  }
  const shell = new T.BufferGeometry();
  shell.setAttribute('position',new T.Float32BufferAttribute(coords,3));
  shell.setAttribute('color',new T.Float32BufferAttribute(shades,3));
  shell.setIndex(indices);
  const lining = ink.clone();
  lining.vertexColors = true;
  // Keep the captured cyan light on the visible wall. The previously
  // occluded side uses the same lacquer, never a projection of the exit.
  lining.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `
      vec3 paint = texture2D(map,vMapUv).rgb;
      vec2 pixel = vec2(vMapUv.x,1.-vMapUv.y)*vec2(1664.,936.);
      float outside = length((pixel-vec2(390.,428.))/vec2(202.,230.));
      float inside = length((pixel-vec2(203.,479.))/vec2(173.,163.));
      float cyan = smoothstep(233.,305.,pixel.x) * smoothstep(1.035,1.19,inside)
        * (1.-smoothstep(.94,.992,outside)) * (1.-smoothstep(510.,560.,pixel.y));
      diffuseColor.rgb = mix(vColor.rgb,paint,cyan);
    `).replace('#include <color_fragment>','');
  };
  project(shell,lining);

  // A physical return wall catches the skylight. As the eye rounds the bend
  // its right edge reveals the studio solely by parallax.
  const wall = new T.MeshBasicMaterial({color:0xebe4dc,fog:false,toneMapped:false});
  wall.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
      float beam = vUv.x*10. + (1.-vUv.y)*8.*.92;
      float band = smoothstep(13.42,13.56,beam)*(1.-smoothstep(15.20,15.45,beam));
      float ao = smoothstep(0.,.13,vUv.y);
      outgoingLight *= (.94+.37*band)*(.81+.19*ao);
      #include <opaque_fragment>
    `);
  };
  wall.defines = {USE_UV:''};
  mesh(foyer,new T.PlaneGeometry(10,8),wall,-8.28,4,-8.2,false);
  box(foyer,mat.plaster,[-8.28,4,-8.52],[10,8,.63],false);

  // Same projector for the courtyard and the threshold. The material joins
  // the studio floor in world space so reversing the camera retraces it.
  const floor = new T.PlaneGeometry(50,20.45,1,1);
  floor.rotateX(-Math.PI/2);
  floor.translate(0,.003,3.7);
  const ground = ink.clone();
  ground.transparent = true;
  ground.depthWrite = false;
  ground.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec3 groundPt;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\ngroundPt=position;');
    shader.fragmentShader = 'varying vec3 groundPt;\n' + shader.fragmentShader.replace(
      '#include <map_fragment>', `
        float s = ${lens.toFixed(4)}/(14.-groundPt.z);
        vec2 floorUV = vec2(.5+(groundPt.x-5.31)*s/1664.,1.-(353.+${eye.y.toFixed(6)}*s)/936.);
        float extension = min(0.,floorUV.y);
        floorUV.x = .54 + (floorUV.x - .54) / (1.-extension*2.60);
        vec4 stone = texture2D(map, floorUV);
        float shade = smoothstep(.08,.18,abs(fract((groundPt.z-groundPt.x*.34)*.75)-.5));
        stone.rgb *= mix(1.,.87+.13*shade,smoothstep(.04,.56,-extension));
        float channel = smoothstep(.02,.94,-groundPt.z);
        vec3 trail = mix(vec3(.012,.61,.70),vec3(.075,.89,.97),smoothstep(-4.,-.1,groundPt.z));
        stone.rgb = mix(stone.rgb,trail,channel);
        stone.a *= 1.-smoothstep(4.,5.75,-groundPt.z);
        diffuseColor *= stone;
      `);
  };
  project(floor,ground);

  return { eye, horizon, update(p) { foyer.visible = p < 1.10; } };
};
