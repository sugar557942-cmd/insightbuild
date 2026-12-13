/* The studio is measured in metres. Forward travel is along negative Z. */
window.buildStudio = function buildStudio(T, renderer) {
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(42, 16 / 9, .035, 135);
  const vec = (x, y, z) => new T.Vector3(x, y, z);
  const smooth = (value, start, end) => T.MathUtils.smoothstep(value, start, end);
  const sky = 0xfffcf7;
  scene.background = new T.Color(sky);
  scene.fog = new T.Fog(sky, 9, 39);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .71;

  // Broad softboxes, a strip light and two dark flags form the reflections
  // on the lacquer, machined aluminium and anodised brass.
  const studio = new T.Scene();
  studio.background = new T.Color(.12, .16, .23);
  const panel = new T.PlaneGeometry(1, 1);
  for (const [x,y,z,w,h,hue,intensity] of [
    [0,6,0,10,13,0xfffff8,2.3], [-6,2,-2,6,9,0xffffff,3.2],
    [4,1,6,3,11,0xffeccd,5], [5,0,-4,5,10,0x23232a,.8],
    [-2,-4,1,11,11,0xedddcb,.64], [0,1,-7,1,9,0xffffff,4],
    [-3,1,6,5,3,0x181c22,.7], [6,1,0,2,11,0xe1faff,2.5]
  ]) {
    const material = new T.MeshBasicMaterial({color: new T.Color(hue).multiplyScalar(intensity)});
    const light = new T.Mesh(panel, material);
    light.scale.set(w,h,1);
    light.position.set(x,y,z);
    light.lookAt(0,0,0);
    studio.add(light);
  }
  const pmrem = new T.PMREMGenerator(renderer);
  const reflections = pmrem.fromScene(studio, .017, .1, 20);
  scene.environment = reflections.texture;
  pmrem.dispose();
  panel.dispose();
  studio.children.forEach(light => light.material.dispose());

  const sun = new T.DirectionalLight(0xfff3df, 3.4);
  sun.castShadow = true;
  const shadow = sun.shadow;
  const compact = matchMedia('(max-width: 800px)').matches;
  shadow.mapSize.setScalar(compact ? 1024 : 2048);
  Object.assign(shadow.camera, {left:-12, right:12, bottom:-12, top:12, near:.1, far:58});
  shadow.camera.updateProjectionMatrix();
  shadow.bias = -.00013;
  shadow.normalBias = .012;
  const rim = new T.DirectionalLight(0xbde9ff, .38);
  rim.position.set(3,8,-7);
  scene.add(sun, sun.target, rim, new T.HemisphereLight(0xc5e5ff,0xf6e0c7, .38));

  function finish(color, metalness, roughness, environment = .72) {
    return new T.MeshStandardMaterial({ color, metalness, roughness, envMapIntensity: environment });
  }

  // A continuous skylight pattern in world coordinates stays fixed as the camera turns.
  function plaster(color, strength) {
    const m = finish(color, .03, .66, .52);
    m.onBeforeCompile = shader => {
      shader.vertexShader = 'varying vec3 worldPoint;\n' + shader.vertexShader.replace(
        '#include <project_vertex>', `
          vec4 localPoint = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            localPoint = instanceMatrix * localPoint;
          #endif
          worldPoint = (modelMatrix * localPoint).xyz;
          #include <project_vertex>
        `);
      shader.fragmentShader = 'varying vec3 worldPoint;\n' + shader.fragmentShader.replace(
        '#include <opaque_fragment>', `
          vec2 uvSet = vec2(worldPoint.x + worldPoint.y * .65,worldPoint.z - worldPoint.y * .39);
          float band = abs(fract((uvSet.y - uvSet.x * .34) / 3.7) - .5);
          float penumbra = smoothstep(.025,.115,band);
          float side = smoothstep(-7.,4.,uvSet.x + uvSet.y * .017);
          float shade = mix(.37, 1., penumbra) * mix(.62,1.,side);
          float grain = fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
          float base = smoothstep(0.,.78,worldPoint.y);
          outgoingLight *= mix(vec3(.86,.9,1.) * shade,vec3(1.), ${(1-strength).toFixed(3)});
          outgoingLight *= (.992 + .018 * grain) * mix(.84,1.,base);
          #include <opaque_fragment>
        `);
    };
    m.customProgramCacheKey = () => 'limestone-' + strength;
    return m;
  }
  const mat = {
    plaster: plaster(0xe0d3c1, .93), floor: plaster(0xdacfc1, .92),
    porcelain: finish(0xf9f4e9, .14, .29), ivory: finish(0xf0e3ce,.06,.48),
    brass: finish(0xffb61d,.84,.24,1.04), gold: finish(0xffbb00,.48,.19,.82),
    lemon: finish(0xffb900,.30,.21), cyan: finish(0x00cbe5,.36,.19),
    turquoise: finish(0x006578,.60,.20), midnight: finish(0x101a23,.50,.3,.56),
    steel: finish(0xa6bbc0,.94,.21,1), silver: finish(0xd7dfe5,.83,.26),
  };
  const unit = new T.BoxGeometry();
  const transform = new T.Object3D();
  const identity = [0,0,0];
  function mesh(parent, geometry, material, x=0, y=0, z=0, cast=true) {
    const node = new T.Mesh(geometry, material);
    node.position.set(x,y,z);
    node.receiveShadow = true;
    node.castShadow = cast;
    parent.add(node);
    return node;
  }
  function box(parent, material, position, size, cast=true) {
    const node = mesh(parent, unit, material, ...position, cast);
    node.scale.set(...size);
    return node;
  }
  function instances(parent, geometry, material, count, cast=true) {
    const a = new T.InstancedMesh(geometry, material, count);
    a.castShadow = cast;
    a.receiveShadow = true;
    a.frustumCulled = false;
    parent.add(a);
    return a;
  }
  function setPiece(batch, index, position, size, rotation=identity) {
    transform.position.set(...position);
    transform.scale.set(...size);
    transform.rotation.set(...rotation);
    transform.updateMatrix();
    batch.setMatrixAt(index, transform.matrix);
    batch.instanceMatrix.needsUpdate = true;
  }
  function tube(parent, points, radius, material, segments=90, sides=12) {
    const curve = new T.CatmullRomCurve3(points);
    return mesh(parent, new T.TubeGeometry(curve,segments,radius,sides,false), material);
  }
  function ring(parent, r, thickness, material, x,y,z) {
    return mesh(parent, new T.TorusGeometry(r, thickness, 12, 96), material, x,y,z);
  }
  function group(parent, x=0,y=0,z=0) {
    const node = new T.Group();
    node.position.set(x,y,z);
    parent.add(node);
    return node;
  }
  function arch(parent, x, y, z, radius, width, depth, material) {
    const profile = new T.Shape();
    profile.absarc(0,0,radius+width,0,Math.PI,false);
    profile.absarc(0,0,radius,Math.PI,0,true);
    profile.closePath();
    const archTop = new T.ExtrudeGeometry(profile, {
      depth, bevelEnabled:true, bevelSize:.035, bevelThickness:.04, bevelSegments:2, curveSegments:28,
    });
    mesh(parent,archTop,material,x,y,z-depth/2,false);
    for (const sign of [-1,1]) box(parent, material, [x+sign*(radius+width/2),y/2,z],[width,y,depth],false);
  }

  // A soft, diffuse contact pool under the rails. It grounds the moving
  // components independently of the long, directional daylight shadows.
  const blob = document.createElement('canvas');
  blob.width = blob.height = 128;
  const ctx = blob.getContext('2d');
  const falloff = ctx.createRadialGradient(64,64,0,64,64,64);
  falloff.addColorStop(0,'rgba(59,43,28,.48)');
  falloff.addColorStop(.40,'rgba(59,43,28,.23)');
  falloff.addColorStop(1,'rgba(59,43,28,0)');
  ctx.fillStyle = falloff;
  ctx.fillRect(0,0,128,128);
  const pool = new T.MeshBasicMaterial({map:new T.CanvasTexture(blob),transparent:true,depthWrite:false});
  function shade(parent,x,y,z,width,length) {
    const pad = mesh(parent,new T.PlaneGeometry(width,length),pool,x,y,z,false);
    pad.rotation.x = -Math.PI/2;
    return pad;
  }

  box(scene,mat.floor,[0,-.13,-54],[60,.25,132],false);
  for (const side of [-1,1]) {
    box(scene,mat.plaster,[side*15.3,3.2,-52],[.55,6.4,125], false);
    const fins = instances(scene,unit,mat.plaster,44,false);
    for(let i=0; i<44; i++) {
      const d = 2.64*i+3;
      const x = side*(11.55 + Math.sin(.133*d)*1.9);
      setPiece(fins,i,[x,5,-d],[1.3,10,.46],[0,side*.26,0]);
    }
  }
  const slats = instances(scene,unit,mat.plaster,27,false);
  for(let i=0;i<27;i++) setPiece(slats,i,[0,12,-5-i*3.6],[30,.42,.33],[0,.22,0]);
  for (const d of [8,20,36,52,70,87]) arch(scene,0,2.65,-d,8.38,1.45,1.75,mat.plaster);
  // A distant wall with a theatrical return to the courtyard's circular opening.
  const endWall = new T.Shape();
  endWall.moveTo(-22,0); endWall.lineTo(22,0); endWall.lineTo(22,19); endWall.lineTo(-22,19);
  const aperture = new T.Path();
  aperture.absarc(0,4.8,4.68,0,Math.PI*2,true);
  endWall.holes.push(aperture);
  mesh(scene,new T.ExtrudeGeometry(endWall,{depth:1.15,bevelEnabled:false,curveSegments:64}),mat.plaster,0,0,-102,false);
  ring(scene,4.64,.14,mat.cyan,0,4.8,-100.83);
  for(let i=0;i<7;i++) {
    box(scene,mat.porcelain,[0,.085*i,-103-i*1.15],[14,.15,1.17],false);
  }
  const horizon = new T.Color(0x6edfff);
  const distant = new T.MeshBasicMaterial({color:sky,fog:false,toneMapped:false});
  box(scene,distant,[0,10,-116],[64,24,.1],false);
  function lighting(d) {
    distant.color.copy(scene.background).lerp(horizon,smooth(d,66,87));
    const z = -d;
    sun.target.position.set(0,1.5,z);
    sun.position.set(-10,18,z+7);
  }
  return {scene,camera,vec,mat,unit,group,mesh,box,instances,setPiece,tube,ring,shade,lighting,smooth};
};
