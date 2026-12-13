window.buildMachine = function buildMachine(T, set) {
  const {scene, vec, mat, unit, group, mesh, box, tube, ring, instances, setPiece, shade, smooth} = set;
  const tau = Math.PI*2;
  const stations = [0,14,28,44,60,77,94];
  const sets = [];
  function station(index) {
    const workshop = group(scene,0,0,-stations[index]);
    sets.push({workshop, at:stations[index]});
    return workshop;
  }
  function profile(width, height, radius, depth, bevel) {
    const p = new T.Shape();
    const x = width/2-radius, y = height/2-radius;
    p.absarc(x,y,radius,0,Math.PI/2);
    p.absarc(-x,y,radius,Math.PI/2,Math.PI);
    p.absarc(-x,-y,radius,Math.PI,1.5*Math.PI);
    p.absarc(x,-y,radius,1.5*Math.PI,tau);
    p.closePath();
    const geometry = new T.ExtrudeGeometry(p,{
      depth,curveSegments:4,bevelThickness:bevel,bevelSize:bevel,bevelSegments:3,
    });
    geometry.translate(0,0,-depth/2);
    return geometry;
  }
  function plinth(parent, x,y,z, radius, thickness, material) {
    const cylinder = new T.CylinderGeometry(radius, radius, thickness, 80);
    return mesh(parent,cylinder,material,x,y,z);
  }
  function ballPoint(d) {
    const angle = (d-14)*.23;
    const side = .93*Math.sin(angle) * Math.sin((d-14)*Math.PI/16);
    const rise = .59*Math.sin((d-14)*Math.PI/14);
    return vec(side,2.10+rise, -d);
  }
  const traveller = group(scene);
  const enamel = new T.MeshPhysicalMaterial({
    color:0xffb400,metalness:.56,roughness:.147,clearcoat:1,clearcoatRoughness:.11,envMapIntensity:.87,
  });
  mesh(traveller,new T.SphereGeometry(.565,64,44),enamel);
  const seam = ring(traveller,.564,.009,mat.brass,0,0,0);
  seam.rotation.y = .68;
  const ballShadow = shade(scene,0,.015,0,2.32,2.65);

  // Long twin rails share a centreline with the ball. Supports, rails and
  // stations are grouped spatially so that distant rooms can be culled.
  const start = 7.5, end = 94;
  for(let section=0; section<6; section++) {
    const d0 = start+section*(end-start)/6;
    const d1 = start+(section+1)*(end-start)/6;
    const segment = group(scene);
    sets.push({workshop:segment, at:(d1+d0)/2});
    for(const side of [-1,1]) {
      const path = [];
      for(let j=0;j<=40;j++) {
        const pt = ballPoint(T.MathUtils.lerp(d0,d1,j/40));
        pt.x += side*.31;
        pt.y -= .534;
        path.push(pt);
      }
      tube(segment,path,.057,side===1 ? mat.cyan : mat.turquoise,110);
    }
    for(let j=0;j<5;j++) {
      const p = ballPoint(T.MathUtils.lerp(d0,d1,(j+.5)/5));
      const h = p.y-.67;
      box(segment,mat.silver,[p.x,h/2,p.z],[.14,h,.145]);
      box(segment,mat.steel,[p.x,h,p.z],[.83,.095,.17]);
      box(segment,mat.ivory,[p.x,.055,p.z],[.51,.11,.52]);
    }
  }

  // Two banks of ceramic keys form a travelling waveform.
  const listening = station(1);
  const keyShape = profile(.23,1,.108,.29,.024);
  const keys = instances(listening,keyShape,mat.porcelain,96);
  const voice = [mat.midnight,mat.cyan,mat.turquoise,mat.porcelain,mat.lemon];
  for(let k=0;k<96;k++) {
    keys.setColorAt(k,voice[k%13===0 ? 4 : k%4].color);
  }
  for(const sign of [-1,1]) {
    shade(listening,sign*2,.009,0,5.3,13);
    for(const r of [1.63,2.5]) {
      const arc = [];
      for(let j=0;j<56;j++) {
        const z = j/55*12-6;
        arc.push(vec(sign*(r+.75*Math.sin(.65*z)), .18,z));
      }
      tube(listening,arc,.075,mat.silver);
    }
  }
  function articulateVoice(d) {
    for(let i=0; i<48; i++) {
      const z = (i-23.5)*.267;
      const wave = Math.cos(z*2.18 + d*.82);
      const energy = Math.exp(-Math.pow((14-z-d)/5.2,2));
      const h = .52 + energy*(2.45 + wave*1.47+.40*Math.sin(4.3*z));
      for(let side=0;side<2;side++) {
        const sign = side ? 1 : -1;
        const x = sign*(1.85+.65*Math.sin(.65*z));
        // Keep the sightline to the ball clear as it leaves the curved passage.
        const height = side===0 ? h*1.12*(1-.82*smooth(z,2.6,4.5)*(1-smooth(d,11.4,13.6))) : h*.74;
        setPiece(keys,i+side*48,[x+sign*.16*height,.26+height*.51,z],
          [1.47,height,.62],[0,.26,-sign*.28]);
      }
    }
  }

  // Independent bearing races contract around the same rolling question.
  const focus = station(2);
  const gimbal = group(focus,0,2.22,0);
  const bearings = [];
  const pinGeometry = new T.CylinderGeometry(.045,.045,.21,10);
  for(let i=0;i<4;i++) {
    const diameter = 2.17-i*.31;
    const race = group(gimbal,0,0,(i-1.5)*.31);
    const metal = [mat.porcelain,mat.brass,mat.steel,mat.lemon][i];
    const crossSection = new T.Shape();
    crossSection.absarc(0,0,diameter,0,tau,false);
    const hole = new T.Path();
    hole.absarc(0,0,diameter-.18,0,tau,true);
    crossSection.holes.push(hole);
    mesh(race,new T.ExtrudeGeometry(crossSection,{
      depth:.20,bevelSize:.028,bevelThickness:.028,bevelSegments:3,curveSegments:72,
    }),metal,0,0,-.10);
    ring(race,diameter-.09,.012,i%2 ? mat.midnight : mat.cyan,0,0,.13);
    const pins = instances(race,pinGeometry,i%2 ? mat.silver : mat.brass,36,false);
    for(let j=0;j<36;j++) {
      const angle = tau*j/36;
      setPiece(pins,j,[(diameter-.09)*Math.cos(angle),(diameter-.09)*Math.sin(angle),.14],
        [.72,.14,.72],[Math.PI/2,0,0]);
    }
    bearings.push(race);
  }
  shade(focus,0,.012,0,7,5);
  plinth(focus,0,.12,0,2.85,.22, mat.porcelain);
  plinth(focus,0,.26,0,2.41,.075, mat.steel);
  function align(d) {
    gimbal.position.x = ballPoint(28).x;
    const lock = 1 - Math.exp(-Math.pow((d-28)/3,2));
    bearings.forEach((race, i) => {
      const theta = (d-28)*.17;
      race.rotation.set(Math.sin(theta+i)*.63*lock,Math.cos(theta*1.5+i)*.75*lock,(i+1)*theta*.52);
    });
  }

  // Three offset cartographic layers rise beneath an architectural model.
  const research = station(3);
  const layers = [];
  for(let l=0;l<4;l++) {
    const shape = new T.Shape();
    for(let k=0;k<=96;k++) {
      const t = tau*k/96;
      const r = 5.15-.40*l + .54*Math.sin(3*t-l*.13)+.36*Math.cos(5*t);
      const x = r*Math.cos(t), y = r*Math.sin(t)*.82;
      if(k) shape.lineTo(x,y); else shape.moveTo(x,y);
    }
    const model = mesh(research,new T.ExtrudeGeometry(shape,{
      depth:.19,bevelThickness:.05,bevelSize:.05,bevelSegments:3,
    }),[mat.steel,mat.cyan,mat.porcelain,mat.ivory][l]);
    model.rotation.x = -Math.PI/2;
    layers.push(model);
  }
  const city = [];
  for(let j=-5;j<=5;j++) for(let i=-6;i<=6;i++) {
    if (Math.abs(i)<2 || (i*i/39 + j*j/26)>1) continue;
    const x = i*.61, z = j*.56;
    const random = (Math.sin(23.79*i+7.31*j)*12647.12)%1;
    const h = .26 + Math.pow(Math.abs(random),2)*3.85*(1-Math.abs(j)*.1)*(i>0 && j>=-1 ? .30 : 1);
    city.push({x,z,h});
  }
  const blocks = instances(research,unit,mat.porcelain,city.length);
  const caps = instances(research,unit,mat.silver,city.length);
  const windows = instances(research,unit,mat.turquoise,city.length*6,false);
  const masts = instances(research,unit,mat.steel,city.length,false);
  city.forEach(({h},i) => {
    blocks.setColorAt(i, h>2.4 ? mat.turquoise.color : i%3===1 ? mat.ivory.color : mat.porcelain.color);
    caps.setColorAt(i,h>2.4 ? mat.lemon.color : mat.silver.color);
  });
  shade(research,0,.012,0,14,11);
  function buildCity(d) {
    const approach = smooth(d,34,43);
    layers.forEach((part,i) => { part.position.y = .06+i*(.32+.12*(1-approach)); });
    city.forEach(({x,z,h},i) => {
      const height = h*(.05+.95*smooth(d,36-z*.65,44-z*.6));
      const level = layers[3].position.y + .23;
      setPiece(blocks,i,[x,level+height/2,z],[.48,height,.465]);
      setPiece(caps,i,[x,level+height+.023,z],[.49,.05,.473]);
      setPiece(masts,i,[x-.09,level+height+.06,z-.06],[.135,.09,.22]);
      for(let floor=0;floor<6;floor++){
        const inset = h<.81 ? .42 : .487;
        setPiece(windows,6*i+floor,[x,level+height*(floor+.62)/6.5,z],[inset,height*.045,inset-.012]);
      }
    });
  }

  // One hundred numbered project modules open in a ripple around the rail.
  const archive = station(4);
  const fileShape = profile(.74,1.2,.08,.109,.028);
  const files = instances(archive,fileShape,mat.porcelain,100);
  const stripes = instances(archive,unit,mat.turquoise,100,false);
  const tabs = instances(archive,unit,mat.brass,100);
  const text = instances(archive,unit,mat.steel,400,false);
  for(let i=0;i<100;i++) {
    files.setColorAt(i,[mat.porcelain,mat.cyan,mat.ivory,mat.porcelain,mat.lemon][i%5].color);
  }
  shade(archive,0,.014,0,16,16);
  function openFiles(d) {
    for(let i=0; i<100; i++) {
      const row = Math.floor(i/10), col = i%10;
      const z = (row-4.5)*1.35, x = (col-4.5)*1.04 + (col<5 ? -.61 : .61);
      const t = smooth(d,50-z*.6+Math.abs(x)*.38,58.4-z*.45+Math.abs(x)*.31);
      const angle = -(1-t)*1.48 - .16 + Math.cos(d*.54+z)*.08;
      const y = .14 + .54*t + t*Math.abs(x)*.24 + t*.33*Math.sin(x*.8+z*.56+d*.55);
      const rotation = [angle,0,0];
      setPiece(files,i,[x,y,z],[1,1,1],rotation);
      setPiece(stripes,i,[x-.09,y+.355*Math.cos(angle)-.09*Math.sin(angle),z+.355*Math.sin(angle)+.09*Math.cos(angle)],
        [.39,.043,.012],rotation);
      setPiece(tabs,i,[x-.19,y+.625*Math.cos(angle),z+.625*Math.sin(angle)],[.29,.1,.073],rotation);
      for(let k=0;k<4;k++) {
        const offset = .14-k*.09;
        const width = k===3 ? .236 : .55;
        setPiece(text,i*4+k,[x-.28+width/2,y+offset*Math.cos(angle)-.09*Math.sin(angle),z+offset*Math.sin(angle)+.09*Math.cos(angle)],[width,.024,.012],rotation);
      }
    }
  }
  // Sculptural numerals with a front chamfer, extruded in real depth.
  const number = group(archive,0,3.69,-1.8);
  function digit(shape, x) {
    const geo = new T.ExtrudeGeometry(shape,{
      depth:.48,bevelThickness:.052,bevelSize:.045,bevelSegments:4,curveSegments:32,
    });
    mesh(number,geo,mat.lemon,x,0,-.24);
  }
  const one = new T.Shape();
  one.moveTo(-.5,.88); one.lineTo(.07,1.33); one.lineTo(.55,1.33);
  one.lineTo(.55,-1.32); one.lineTo(-.07,-1.32); one.lineTo(-.07,.56);
  one.lineTo(-.5,.27); one.closePath();
  digit(one,-2.48);
  for(const x of [-.44,1.84]) {
    const zero = new T.Shape();
    zero.absellipse(0,0,1.04,1.39,0,tau,false);
    const hole = new T.Path();
    hole.absellipse(0,0,.435,.853,0,tau,true);
    zero.holes.push(hole);
    digit(zero,x);
  }
  // Three distinct lanes physically diverge and meet above a common hub.
  const partners = station(5);
  const paths = [];
  const beads = [];
  for(let i=0;i<3;i++) {
    const samples = [];
    for(let j=0;j<=84;j++) {
      const t = j/84;
      const fan = Math.sin(Math.PI*t);
      const angle = t*tau*.74+i*tau/3+.7;
      const centre = ballPoint(69+16*t);
      samples.push(vec(centre.x+fan*Math.sin(angle)*3.10,2.46+fan*Math.cos(angle)*1.87,8-16*t));
    }
    const material = [mat.cyan,mat.lemon,mat.midnight][i];
    const curve = new T.CatmullRomCurve3(samples);
    paths.push(curve);
    mesh(partners,new T.TubeGeometry(curve,120,.145,16),material);
    const clamps = instances(partners,new T.SphereGeometry(1,18,12),mat.steel,17);
    for(let k=0;k<17;k++) setPiece(clamps,k,curve.getPoint(k/16).toArray(),[.173,.173,.173]);
    beads.push(mesh(partners,new T.SphereGeometry(.298,36,24),material));
  }
  function movePartners(d) {
    beads.forEach((bead,i) => {
      const t = smooth(d,67+i*.70,85+i*.70);
      bead.position.copy(paths[i].getPoint(t));
      bead.visible = t>.025 && t<.975;
    });
  }

  const finish = station(6);
  const dot = ballPoint(end);
  const question = group(finish,dot.x,dot.y,0);
  const path = [[-1.41,3.35],[-1.27,3.90],[-.83,4.36],[-.15,4.55],[.61,4.42],
    [1.15,4.01],[1.35,3.35],[1.19,2.69],[.62,2.19],[.12,1.75],[0,1.21]];
  const bent = path.map(([x,y])=>vec(x,y,0));
  tube(question,bent,.39,enamel,128,32);
  const tips = bent.filter((_,i)=>i===0 || i===bent.length-1);
  tips.forEach(p=>mesh(question,new T.SphereGeometry(.39,36,24),enamel,...p.toArray()));
  plinth(finish,dot.x,.18,0,2.4,.36,mat.porcelain);
  plinth(finish,dot.x,.41,0,2.1,.11,mat.cyan);
  plinth(finish,dot.x,.51,0,1.96,.12,mat.porcelain);
  shade(finish,dot.x,.012,0,8,6);
  function animate(d) {
    for(const {workshop,at} of sets) workshop.visible = d>at-41 && d<at+27;
    traveller.visible = d>7;
    ballShadow.visible = traveller.visible;
    traveller.position.copy(ballPoint(d));
    traveller.rotation.x = -d/.565;
    traveller.rotation.z = Math.sin(d*.29)*.51;
    ballShadow.position.set(traveller.position.x,.018,-d);
    if(listening.visible) articulateVoice(d);
    if(focus.visible) align(d);
    if(research.visible) buildCity(d);
    if(archive.visible) {
      openFiles(d);
      const reveal = smooth(d,51,58);
      number.position.y = .26+3.68*reveal;
      number.scale.setScalar(smooth(d,50,56));
      number.rotation.x = (1-reveal)*1.45;
      number.rotation.y = (d-60)*.084;
    }
    if(partners.visible) movePartners(d);
    if(finish.visible) {
      question.scale.setScalar(smooth(d,84,91));
      question.rotation.y = (1-smooth(d,84,94))*3.3;
      question.position.y = dot.y+1.82*(1-smooth(d,86,94));
    }
    set.lighting(d);
  }
  return { animate, ballPoint, stations };
};
