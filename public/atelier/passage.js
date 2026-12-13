// Project the courtyard from the approved opening viewpoint, onto a portal
// with a separate floor, a plaster facade and a curved, traversable tunnel.
window.buildPassage = function buildPassage(T, set, source) {
  const {group, scene, mesh, mat, smooth} = set;
  const foyer = group(scene);
  const texture = new T.Texture(source);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  const ink = new T.MeshBasicMaterial({map:texture,side:T.DoubleSide,toneMapped:false,fog:false});
  const x0 = 5.31, y0 = 1.66, focal = 14;
  const radius = 2.44;
  const height = 2.18;
  const facade = new T.Shape();
  facade.moveTo(-25,0);
  facade.lineTo(-25,18);
  facade.lineTo(25,18);
  facade.lineTo(25,0);
  const stop = Math.asin(height / 2.75);
  const rim = [];
  for (let i=0; i<=120; i++) {
    const angle = -stop + i*(Math.PI+2*stop)/120;
    const x = radius*Math.cos(angle);
    const y = height+2.75*Math.sin(angle);
    facade.lineTo(x,y);
    rim.push([x,y]);
  }
  facade.closePath();

  function project(geometry, material) {
    const vertex = geometry.getAttribute('position');
    const uv = [];
    for(let i=0; i<vertex.count; i++) {
      const scale = focal/(focal-vertex.getZ(i));
      uv.push(.5+(vertex.getX(i)-x0)*scale/20, .5+(vertex.getY(i)-y0)*scale/11.25);
    }
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    const node = mesh(foyer,geometry,material,0,0,0,false);
    node.receiveShadow = false;
    return node;
  }
  project(new T.ShapeGeometry(facade),ink);
  // The floor uses projective texture coordinates so it cannot shear during entry.
  const floor = new T.PlaneGeometry(50,19.85,2,160);
  floor.rotateX(-Math.PI/2);
  floor.translate(0,.004,4);
  const ground = project(floor,ink.clone());
  ground.material.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec3 groundPt;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\ngroundPt=position;');
    shader.fragmentShader = 'varying vec3 groundPt;\n' + shader.fragmentShader.replace(
      '#include <map_fragment>', `
        vec2 floorUV = .5 + (groundPt.xy-vec2(5.31,1.66)) * (14./(14.-groundPt.z)) / vec2(20.,11.25);
        // Continue the floor into a tall viewport. The stripe follows
        // the vanishing point of the approved yellow corridor.
        float extension = min(0.,floorUV.y);
        float centre = .54;
        floorUV.x = centre + (floorUV.x - centre) / (1.-extension*2.60);
        vec4 stone = texture2D(map, floorUV);
        float shade = smoothstep(.08,.18,abs(fract((groundPt.z-groundPt.x*.34)*.75)-.5));
        stone.rgb *= mix(1.,.87+.13*shade,smoothstep(.04,.56,-extension));
        diffuseColor *= stone;
      `);
  };
  const skin = mat.cyan.clone();
  skin.side = T.DoubleSide;
  skin.metalness = .18;
  skin.roughness = .32;
  const coords = [], indices = [];
  for(let j=0;j<=32;j++) {
    const u = j/32;
    for(let k=0;k<rim.length;k++) {
      const [x,y] = rim[k];
      coords.push(x-.36*Math.sin(u*Math.PI),y,-6*u);
      const n = j*rim.length+k;
      if (j>0 && k>0) indices.push(n-1,n,n-rim.length, n-1,n-rim.length,n-rim.length-1);
    }
  }
  const shell = new T.BufferGeometry();
  shell.setAttribute('position',new T.Float32BufferAttribute(coords,3));
  shell.setIndex(indices);
  shell.computeVertexNormals();
  const tube = mesh(foyer,shell,skin,0,0,0,false);
  tube.receiveShadow = false;
  // The original light on the tunnel gives way to the studio light as the
  // camera crosses the facade. The projection never covers the next room.
  const lining = ink.clone();
  lining.transparent = true;
  lining.polygonOffset = true;
  lining.polygonOffsetFactor = -2;
  lining.polygonOffsetUnits = -2;
  lining.depthWrite = false;
  project(shell,lining);
  const tread = new T.MeshStandardMaterial({color:0x00dfea,metalness:.34,roughness:.31});
  const walkway = mesh(foyer,new T.PlaneGeometry(4.2,10.12),tread,-.18,.001,-.97,false);
  walkway.rotation.x = -Math.PI/2;
  tread.transparent = true;
  walkway.renderOrder = -1;
  const door = new T.PlaneGeometry(5.8,5.6,8,8);
  door.translate(0,2.75,-5.99);
  const slide = project(door,mat.plaster);
  const original = ink.clone();
  original.transparent = true;
  original.depthWrite = false;
  const inset = project(door,original);
  inset.position.z = .005;
  ground.material.transparent = true;
  ground.material.depthWrite = false;
  return progress => {
    foyer.visible = progress < 1.13;
    if (!foyer.visible) return;
    slide.position.x = -5.63*smooth(progress,.20,.58);
    original.opacity = 1-smooth(progress,.005,.06);
    inset.visible = progress < .06;
    lining.opacity = 1-smooth(progress,.008,.06);
    ground.material.opacity = 1-smooth(progress,.16,.47);
    tread.opacity = smooth(progress,.16,.39);
    slide.visible = progress < .58;
  };
};
