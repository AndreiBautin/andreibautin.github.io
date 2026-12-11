const canvas = document.querySelector('.hero-tech'), status = document.getElementById('field-status');
try {
  const [THREE, { createShapes, createNameShape, hash, interpolateInto }, { default: marks }] = await Promise.all([
    import('./vendor/three.hero.min.js?v=a8b1155d25'), import('./particle-shapes.js?v=8e41c1fd6c'), import('./tech-marks.js?v=2d5d1716e2'),
  ]);
  for (const name of ['csharp', 'dotnet', 'react', 'azure']) {
    const image = document.createElement('img'); image.alt = name === 'csharp' ? 'C#' : name === 'dotnet' ? '.NET' : name === 'react' ? 'React' : 'Azure'; image.width = image.height = 25;
    image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(marks[name].replace('<svg ', '<svg fill="#83b89a" ')); document.getElementById('stack-strip').append(image);
  }
  const count = innerWidth < 700 || navigator.connection?.saveData ? 18000 : 42000;
  const shapes = createShapes(count);
  await document.fonts.load('700 240px Manrope');
  const raster = document.createElement('canvas'); raster.width = 1536; raster.height = 768;
  const ink = raster.getContext('2d', { willReadFrequently: true }); if (!ink) throw new Error('Name raster unavailable');
  ink.font = '700 240px Manrope'; ink.textAlign = 'center'; ink.textBaseline = 'middle'; ink.letterSpacing = '4px'; ink.fillStyle = '#fff';
  ink.fillText('ANDREI', 768, 260); ink.fillText('BAUTIN', 768, 500);
  const pixels = ink.getImageData(0, 0, 1536, 768).data, mask = new Uint8Array(1536 * 768);
  for (let i = 0; i < mask.length; i++) mask[i] = pixels[i * 4 + 3];
  shapes[0] = createNameShape(mask, 1536, 768, count);
  // Renderer identities are fixed slots: name and creative 0-3, professional
  // 4-8, backend 9-11. Each optional module fills only its own complete slots,
  // so one failing never renumbers another or lends it a different model.
  const place = (base, list, size) => {
    if (!Array.isArray(list) || list.length !== size || !list.every(shape => shape?.positions?.length === count * 4 && shape.colors?.length === count * 3)) return;
    list.forEach((shape, i) => { shapes[base + i] = shape; });
  };
  const [work, backend] = await Promise.allSettled([import('./work-shapes.js?v=ddab16c567'), import('./backend-shapes.js?v=dd879fb748')]);
  try { if (work.status === 'fulfilled') place(4, work.value.createWorkShapes(count), 5); } catch {}
  try { if (backend.status === 'fulfilled') place(9, backend.value.createBackendShapes(count), 3); } catch {}
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' }); renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.debug.onShaderError = () => { throw new Error('Particle shader unavailable'); };
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(42, 1, .1, 100), geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(count * 3), 3));
  for (const [name, data, size] of [['aFrom', shapes[0].positions, 4], ['aTo', shapes[0].positions, 4], ['aColorFrom', shapes[0].colors, 3], ['aColorTo', shapes[0].colors, 3]]) geometry.setAttribute(name, new THREE.Float32BufferAttribute(data.slice(), size));
  geometry.setAttribute('aSeed', new THREE.Float32BufferAttribute(Float32Array.from({ length: count }, (_, i) => hash(i, 33)), 1));
  geometry.setAttribute('aCareerNode', new THREE.Float32BufferAttribute(shapes[7]?.careerNodes ?? new Float32Array(count).fill(-1), 1));
  const uniforms = {
    uTime: { value: 0 }, uMorph: { value: 1 }, uArrival: { value: 0 }, uY: { value: 2.1 }, uPointer: { value: new THREE.Vector2(100, 100) }, uForce: { value: 0 },
    uWave: { value: new THREE.Vector3(100, 100, -100) }, uRatio: { value: 1 }, uLight: { value: document.body.classList.contains('light') ? 1 : 0 }, uMotion: { value: 1 }, uMobile: { value: innerWidth < 900 ? 1 : 0 }, uNameScale: { value: 1 }, uShapeScale: { value: 1 }, uSpin: { value: 0 }, uJelly: { value: 0 }, uNameWeight: { value: 1 }, uFlow: { value: 0 }, uFlowWork: { value: 0 },
  };
  const material = new THREE.ShaderMaterial({ uniforms, transparent: true, depthWrite: false, blending: uniforms.uLight.value ? THREE.NormalBlending : THREE.AdditiveBlending,
    vertexShader: `
      attribute vec4 aFrom;attribute vec4 aTo;attribute vec3 aColorFrom;attribute vec3 aColorTo;attribute float aSeed,aCareerNode;
      uniform float uTime,uMorph,uArrival,uForce,uRatio,uMotion,uMobile,uNameScale,uShapeScale,uY,uSpin,uJelly,uNameWeight,uFlow,uFlowWork,uZoom,uCareerStep,uPresentation;uniform vec2 uPointer,uInspect;uniform vec3 uWave;
      varying vec3 vColor;varying float vAlpha;
      mat2 turn(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
      vec3 careerCenter(float n){return n<.5?vec3(-3.1,-1.82,.32):(n<1.5?vec3(-1.05,-.55,-.8):vec3(1.15,.72,.9));}
      vec2 laneCenter(float y){if(y>1.08)return vec2(1.62,.57);if(y>0.)return vec2(.54,.19);if(y<-1.08)return vec2(-1.62,-.57);return vec2(-.54,-.19);}
      vec4 experienceFlow(float work,vec3 p,float part,float seed,float jt){
        vec3 d=vec3(0.);float energy=0.;
        if(work<.5||work>5.5)return vec4(d,0.);
        float travel=fract(jt*.16+seed*2.7);
        float gate=smoothstep(0.,.1,travel)*(1.-smoothstep(.82,1.,travel));
        if(work<1.5){
          float r=length(p.xy);
          if(part<.5){
            if(r<1.45){float ang=jt*(r<.85?.22:.08);d.xy=(turn(ang)*p.xy)-p.xy;energy=.04+.18*clamp(.5+p.z,0.,1.);}
            else d.z=sin(jt*.5+p.x*1.7)*.016;
          }else if(part<1.5){
            vec3 fwd=normalize(-p+vec3(.001,.0004,.0002));
            d=fwd*travel*.62;energy=gate;
          }else{
            float span=length(p);
            energy=smoothstep(0.,.08,fract(jt*.2+span*.16))*(1.-smoothstep(.06,.34,fract(jt*.2+span*.16)));
            d=normalize(-p+vec3(.001))*sin(jt*.55+seed*8.)*.02;
          }
        }else if(work<2.5){
          vec2 center=laneCenter(p.y);vec2 rel=p.yz-center;
          if(part<.5){
            if(p.x<-2.15){d.yz=(turn(jt*.32)*p.yz)-p.yz;energy=.3+.7*(.5+.5*sin(jt*1.15+p.x*2.4));}
            else{d.yz=(turn(jt*.4)*rel)-rel;energy=.25+.25*sin(jt*1.1-p.x*.8);}
          }else if(part<1.5){
            d.x=travel*.7;d.yz=(turn(travel*6.28318)*rel)-rel;energy=gate;
          }else if(p.x>3.6){
            d.yz=(turn(jt*.45)*rel)-rel;energy=.35+.65*abs(sin(atan(rel.y,rel.x)-jt*1.2));
          }else energy=pow(max(0.,sin(p.x*1.35-jt*1.45)),2.);
        }else if(work<3.5){
          float clock=atan(p.y,p.x);
          if(part<.5){
            float sweep=fract((clock+3.14159)/6.28318-jt*.045);
            energy=smoothstep(0.,.015,sweep)*(1.-smoothstep(.02,.14,sweep));
            d.z=sin(jt*.65+clock)*.028;
          }else if(part<1.5){d.x=travel*.9;energy=gate;}
          else{
            vec2 knot=p.xy-vec2(-.82,.04);
            if(p.z>.28&&length(p.xy)> .85&&length(p.xy)<1.65){d.xy=(turn(-jt*.1)*p.xy)-p.xy;energy=.4+.6*abs(sin(clock-jt*.9));}
            else{energy=pow(max(0.,sin(atan(knot.y,knot.x)*2.-jt*1.5)),2.);d.xy=normalize(vec2(-knot.y,knot.x)+vec2(.001))*sin(jt*.45+atan(knot.y,knot.x))*.018;}
          }
        }else if(work<4.5){
          float node=aCareerNode;
          vec3 center=careerCenter(node);
          vec3 rel=p-center;
          if(node>=0.){
            float speed=part>.5?.4:.23;
            vec3 q=rel;q.yz=turn(jt*speed+node*.45)*q.yz;q.xz=turn(sin(jt*.35+node)*.4)*q.xz;
            d=q-rel;d.y+=sin(jt*.7+node*1.4)*.12;
            energy=.05+.2*pow(max(0.,sin(atan(rel.y,rel.x)-jt*.9+node)),3.);
          }else{
            float journey=clamp((p.x+3.1)/4.25,0.,1.);
            float pulse=fract((p.x+3.1)/4.25-jt*.12);
            energy=smoothstep(0.,.025,pulse)*(1.-smoothstep(.045,.2,pulse));
            d.y=sin(jt*.7+journey*4.2)*.12;d.z=sin(jt*.6+journey*6.)*.08;
          }
          vec3 q=p+d;q.xz=turn(sin(jt*.28)*.14)*q.xz;q.xy=turn(sin(jt*.2)*.018)*q.xy;d=q-p;
        }else{
          float radius=length(p.xy);
          if(part<.5){
            if(radius<1.1){d.xy=turn(jt*.3)*p.xy-p.xy;d.z=sin(jt*.7+atan(p.y,p.x))*.06;}
            else{
              vec3 center=p.x< -1.5?vec3(-3.15,1.2,.72):(p.x>1.5?vec3(3.25,1.02,-.58):vec3(.15,-2.05,.9));
              vec3 rel=p-center;vec3 q=rel;q.yz=turn(jt*.35)*q.yz;d=q-rel;
            }
            energy=.25+.4*pow(max(0.,sin(atan(p.y,p.x)-jt*.9)),2.);
          }else if(part<1.5){
            vec3 dest=p.y< -.2?vec3(.15,-2.05,.9):(p.x<0.?vec3(-3.15,1.2,.72):vec3(3.25,1.02,-.58));
            float start=clamp(dot(p.xy,dest.xy)/dot(dest.xy,dest.xy),0.,1.);
            float next=mix(start,1.,travel);
            float z0=2.*(1.-start)*start*.4+start*start*dest.z;
            vec3 q=vec3(dest.xy*next+(p.xy-dest.xy*start)*(1.-travel),2.*(1.-next)*next*.4+next*next*dest.z+(p.z-z0)*(1.-travel));
            d=q-p;energy=gate;
          }else{
            float pulse=fract(radius*.28-jt*.18);
            energy=smoothstep(0.,.035,pulse)*(1.-smoothstep(.07,.24,pulse));
            d.z=sin(jt*.6+p.x*.4)*.04;
          }
          vec3 q=(p+d)*(1.+sin(jt*.75)*.035);
          q.xz=turn(sin(jt*.32)*.32)*q.xz;q.xy=turn(sin(jt*.23)*.16)*q.xy;
          q.y+=sin(jt*.6)*.12;d=q-p;
        }
        return vec4(d,energy);
      }
      mat3 pose(float yaw,float pitch){float cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch);return mat3(cy,sy*sp,-sy*cp,0.,cp,sp,sy,-cy*sp,cy*cp);}
      vec4 backendFlow(float work,vec3 p,float part,float seed,float jt){
        mat3 m=work<6.5?pose(-.3,.28):(work<7.5?pose(-.42,.42):pose(-.26,.16));
        vec3 l=p*m,d=vec3(0.);float energy=0.;
        float travel=fract(jt*.16+seed*2.7);
        float gate=smoothstep(0.,.1,travel)*(1.-smoothstep(.82,1.,travel));
        if(work<6.5){
          vec3 g=vec3(0.,.3,0.);
          if(part<.5){
            if(abs(l.x)>1.55){float s=sign(l.x);vec2 rel=vec2(l.x-s*2.75,l.z);d.xz=turn(sin(jt*.3+s)*.08)*rel-rel;d.y=sin(jt*.55+s*1.6)*.09;energy=.18*pow(max(0.,sin(l.y*3.-jt*1.2+l.x)),4.);}
            else if(l.y>-1.5){vec2 rel=l.yz-g.yz;float r=length(rel);d.yz=turn(jt*(r>.8?.22:-.4))*rel-rel;energy=.25+.5*pow(max(0.,sin(atan(rel.y,rel.x)*2.-jt*1.3)),2.);}
            else{d.y=(l.y+2.45)*sin(jt*.8)*.06;energy=.15+.25*smoothstep(.6,1.,sin(jt*.9-l.y*6.));}
          }else if(part<1.5){d=((l.y<.22?vec3(0.,-1.78,.55):g)-l)*travel;energy=gate;}
          else{float scan=mix(-1.7,2.3,fract(jt*.12));energy=.5*exp(-pow((l.y-scan)*3.,2.));d.x=sin(jt*.9+l.y*2.+l.z*1.5)*.03;}
        }else if(work<7.5){
          float wave=fract((l.x+l.z*.6)*.12-jt*.14);
          float front=smoothstep(0.,.03,wave)*(1.-smoothstep(.05,.22,wave));
          if(part<.5){
            if(l.x<-2.95)energy=.3+.6*pow(max(0.,sin(l.y*2.5-jt*1.6)),3.);
            else if(l.y>.9){d.y=sin(jt*.9+l.x*1.3+l.z)*.06;energy=.2+.15*sin(jt*1.1+l.x*2.);}
            else{energy=front;d.y=(l.y+1.3)*sin(jt*.7+l.x*.8+l.z)*.05;}
          }else if(part<1.5){d.x=min(travel*1.1,max(0.,2.55-l.x));energy=gate;}
          else{d.y=sin(jt*.5+l.x*.4+l.z*.3)*.03*step(0.,l.y);energy=.5*front*step(l.y,0.);}
        }else{
          if(part<.5){
            if(l.x< -1.05){float pulse=fract((l.x+3.75)*.22-jt*.16);energy=smoothstep(0.,.03,pulse)*(1.-smoothstep(.05,.2,pulse));d.y=sin(jt*.7+l.x*1.2+l.z)*.03;}
            else if(l.x<1.2){d.xz=turn(jt*.2)*l.xz-l.xz;d.y=sin(jt*.6)*.04;float inner=step(length(l.xz),.42)*step(abs(l.y),.64);energy=mix(.55*pow(max(0.,sin(atan(l.z,l.x)*3.-jt*1.1+l.y*2.)),6.),.35+.45*pow(max(0.,sin(jt*1.8)),8.),inner);}
            else{d.y=sin(jt*.6+l.y*1.7)*.05;d.z=sin(jt*.45+l.y)*.03;energy=.1+.3*pow(max(0.,sin(jt*.8-l.y*2.+l.z)),4.);}
          }else if(part<1.5){d=l.x<0.?-l*travel*.92:normalize(l+vec3(.001))*min(travel*.9,max(0.,3.4-length(l)));energy=gate;}
          else{d.y=sin(jt*.7+l.x*1.2+l.z)*.03*clamp(-l.x*.3,0.,1.);energy=.25*pow(max(0.,sin(l.x*1.5-jt*1.3)),4.);}
        }
        vec3 q=l+d;q.xz=turn(sin(jt*.22)*.14)*q.xz;q.y+=sin(jt*.5)*.07;
        return vec4(m*(q-l),energy);
      }
      void main(){
        float m=uMorph;vec3 p=mix(aFrom.xyz,aTo.xyz,m);vec3 direction=normalize(vec3(sin(aSeed*125.),cos(aSeed*73.),sin(aSeed*53.)));
        float born=smoothstep(aSeed*.3,aSeed*.3+.65,uArrival);p+=direction*(1.-born)*1.4;
        float nt=uTime*uMotion;
        p.yz=turn((.08+sin(nt*.48)*.12)*uNameWeight)*p.yz;
        p.xz=turn(uSpin+(-.12+sin(nt*.65)*.38)*uNameWeight)*p.xz;
        p.xy=turn(sin(nt*.38)*.025*uNameWeight)*p.xy;
        p.y+=sin(nt*.8)*.18*uNameWeight;
        float part=mix(aFrom.w,aTo.w,m);float jt=uTime*uMotion;
        float career=(1.-step(.5,abs(uFlowWork-4.)))*uFlow;
        float nodeBody=step(-.5,aCareerNode);
        float selected=nodeBody*(1.-step(.5,abs(aCareerNode-uCareerStep)));
        float focus=career*selected;
        p+=(p-careerCenter(aCareerNode))*focus*.22;
        vec4 flow=uFlowWork>5.5?backendFlow(uFlowWork,p,part,aSeed,jt):experienceFlow(uFlowWork,p,part,aSeed,jt);
        float alive=uFlow*uMotion;p+=flow.xyz*alive;
        float contrast=(1.-step(.5,min(abs(uFlowWork-4.),abs(uFlowWork-1.))))*uFlow;
        if(part<2.5){p.xz*=1.+sin(jt*1.6)*.04*uJelly;if(part>.5&&part<1.5){float l=max(0.,1.6-p.y);p.x+=sin(l*1.4+jt*.8+atan(p.z,p.x)*2.)*l*.09*uJelly;p.z+=cos(l*1.1+jt*.6)*l*.06*uJelly;}p.y+=sin(jt*.45)*.12*uJelly;}
        p.yz=turn(uInspect.y)*p.yz;p.xz=turn(uInspect.x)*p.xz;
        p*=uZoom*uPresentation;
        p*=mix(1.,mix(uShapeScale,uNameScale,uNameWeight),uMobile);p.x+=mix(1.4,0.,uMobile);p.y+=mix(.5,uY,uMobile);
        float t=uTime*uMotion;p+=vec3(sin(p.y*1.4+t*.45+aSeed*5.),cos(p.x*1.1+t*.3+aSeed*5.),sin(t*.4+p.x))*.035*uMotion;
        vec2 delta=p.xy-uPointer;float influence=exp(-dot(delta,delta)*.65)*uForce*uMotion;p.xy+=vec2(delta.y,-delta.x)*influence*.65;p.z+=influence*1.4;
        float age=uTime-uWave.z;float ring=exp(-pow((length(p.xy-uWave.xy)-age*5.)*1.8,2.))*exp(-max(0.,age)*.8)*step(0.,age)*uMotion;p+=direction*ring*.8;
        vec4 view=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*view;gl_PointSize=clamp((1.7+aSeed*1.8)*(1.+.28*flow.w*alive+focus*.38)*(1.-contrast*.15)*uRatio*16./max(5.,-view.z),1.,5.);
        float depth=clamp(.76+p.z*.24, .52, 1.22);
        vColor=mix(aColorFrom,aColorTo,m)*mix(1.,depth,uFlow)+vec3(.2,.38,.18)*flow.w*alive+ring*.2;
        vColor*=1.-career*nodeBody*(1.-selected)*.35;
        vColor+=vec3(.22,.3,.16)*focus;
        vAlpha=mix(.52,.85,aSeed)*born*mix(1.,.75,contrast);if(mix(aFrom.w,aTo.w,m)>2.5)vAlpha*=.4;
        if(part>.5&&part<1.5)vAlpha*=mix(1.,flow.w,alive);
      }`,
    fragmentShader: `precision highp float;uniform float uLight;varying vec3 vColor;varying float vAlpha;void main(){float radius=length(gl_PointCoord-.5);float alpha=(1.-smoothstep(.15,.5,radius))*vAlpha;if(alpha<.015)discard;gl_FragColor=vec4(mix(vColor,vColor*.2,uLight),alpha);}`,
  });
  const field = new THREE.Points(geometry, material); field.frustumCulled = false; scene.add(field);
  uniforms.uInspect = { value: new THREE.Vector2(0, 0) };
  uniforms.uZoom = { value: 1 };
  uniforms.uPresentation = { value: 1.12 };
  const selectedCareerTab = document.querySelector('.work-milestones [aria-selected="true"]');
  uniforms.uCareerStep = { value: Number(selectedCareerTab?.id.slice(-1) ?? 0) };
  const motion = matchMedia('(prefers-reduced-motion: reduce)'), pointer = new THREE.Vector2(100, 100);
  let active = 0, transitionStart = null, frame = 0, last = null, time = 0, overlay = false, lowFrames = 0, effectiveCount = count;
  function render() { renderer.render(scene, camera); }
  // Shader flow identities: professional 1-5 and backend 6-8 (targets 4-11).
  function syncFlow() {
    const id = active >= 4 && active <= 11 ? active - 3 : 0;
    uniforms.uFlowWork.value = id; uniforms.uFlow.value = id ? 1 : 0;
  }
  function resize() {
    const width = canvas.clientWidth, height = canvas.clientHeight, phone = innerWidth <= 600 || innerWidth <= 1000 && innerHeight <= 500; camera.aspect = width / Math.max(1, height); camera.position.set(0, 0, camera.aspect < 1 ? 18 : 15); camera.updateProjectionMatrix();
    renderer.setSize(width, height, false); uniforms.uRatio.value = renderer.getPixelRatio(); uniforms.uMobile.value = phone || width < 900 || camera.aspect < 1.3 ? 1 : 0;
    uniforms.uPresentation.value = phone ? 1.08 : 1.12;
    const worldWidth = 2 * camera.position.z * Math.tan(42 * Math.PI / 360) * camera.aspect;
    uniforms.uY.value = phone ? 0 : 2.1;
    uniforms.uNameScale.value = Math.min(phone ? 1.15 : .8, worldWidth / (phone ? 11.8 : 17));
    uniforms.uShapeScale.value = Math.min(phone ? camera.aspect < 1 ? 1.25 : .95 : .65, worldWidth / (phone ? 10.3 : 11.5)); render();
  }
  function change(index, instant = false) {
    if (!Number.isInteger(index) || !shapes[index] || (index === active && !instant)) return;
    uniforms.uInspect.value.set(0, 0); uniforms.uZoom.value = 1; endDrag();
    if (index !== 0) uniforms.uArrival.value = 1;
    const m = uniforms.uMorph.value;
    for (const [fromName, toName] of [['aFrom', 'aTo'], ['aColorFrom', 'aColorTo']]) {
      const from = geometry.getAttribute(fromName), to = geometry.getAttribute(toName);
      interpolateInto(from.array, to.array, m);
      from.needsUpdate = true; to.array.set(toName === 'aTo' ? shapes[index].positions : shapes[index].colors); to.needsUpdate = true;
    }
    active = index; uniforms.uMorph.value = motion.matches ? 1 : 0; transitionStart = time;
    if (motion.matches || instant) { uniforms.uMorph.value = 1; transitionStart = null; uniforms.uNameWeight.value = index === 0 ? 1 : 0; uniforms.uJelly.value = index === 3 ? 1 : 0; syncFlow(); render(); }
  }
  function draw(now) {
    if (document.hidden || document.body.classList.contains('model-unavailable')) { frame = 0; last = null; return; }
    const elapsed = last === null ? 0 : (now - last) / 1000, dt = Math.min(elapsed, .05); last = now; time += dt; uniforms.uTime.value = time;
    uniforms.uArrival.value = Math.min(1, uniforms.uArrival.value + dt * 1.05);
    const follow = 1 - Math.exp(-dt * 4);
    uniforms.uNameWeight.value += ((active === 0 ? 1 : 0) - uniforms.uNameWeight.value) * follow;
    uniforms.uJelly.value += ((active === 3 ? 1 : 0) - uniforms.uJelly.value) * follow;
    const flowing = active >= 4 && active <= 11;
    if (uniforms.uFlow.value < 0.04 && transitionStart === null) uniforms.uFlowWork.value = flowing ? active - 3 : 0;
    uniforms.uFlow.value += ((flowing && transitionStart === null ? 1 : 0) - uniforms.uFlow.value) * follow;
    if (active === 1 || active === 2) uniforms.uSpin.value += dt * .08;
    else uniforms.uSpin.value += (Math.round(uniforms.uSpin.value / (Math.PI * 2)) * Math.PI * 2 - uniforms.uSpin.value) * follow;
    if (transitionStart !== null) { const t = Math.min(1, (time - transitionStart) / 1.45); uniforms.uMorph.value = t * t * (3 - 2 * t); if (t === 1) transitionStart = null; }
    uniforms.uPointer.value.lerp(pointer, Math.min(1, dt * 9)); uniforms.uForce.value += ((overlay ? 0 : 1) - uniforms.uForce.value) * Math.min(1, dt * 7);
    render(); if (elapsed > .028) lowFrames++; else lowFrames = Math.max(0, lowFrames - 1);
    if (lowFrames > 90 && effectiveCount > 18000) { effectiveCount = effectiveCount > 24000 ? 24000 : 18000; geometry.setDrawRange(0, effectiveCount); renderer.setPixelRatio(1); resize(); lowFrames = 0; }
    frame = motion.matches ? 0 : requestAnimationFrame(draw);
  }
  function resume() {
    cancelAnimationFrame(frame); last = null; uniforms.uMotion.value = motion.matches ? 0 : 1; if (motion.matches) syncFlow();
    if (motion.matches) { uniforms.uArrival.value = 1; uniforms.uMorph.value = 1; transitionStart = null; render(); }
    else if (!document.hidden) frame = requestAnimationFrame(draw);
  }
  // A requested identity without a target (its optional module failed) shows
  // the honest fallback; it never keeps or substitutes another scene's model.
  function markModel(index) {
    const missing = Number.isInteger(index) && !shapes[index];
    document.body.classList.toggle('model-unavailable', missing);
    if (!document.body.classList.contains('field-unavailable')) status.textContent = missing ? 'Model unavailable. Project links remain available.' : '';
  }
  addEventListener('portfolio:scene', event => { markModel(event.detail?.index); change(event.detail?.index, event.detail?.instant === true); resume(); });
  addEventListener('portfolio:career-step', event => {
    const index = event.detail?.index;
    if (!Number.isInteger(index) || index < 0 || index > 2) return;
    uniforms.uCareerStep.value = index; render();
  });
  addEventListener('portfolio:theme', event => { uniforms.uLight.value = event.detail?.light ? 1 : 0; material.blending = uniforms.uLight.value ? THREE.NormalBlending : THREE.AdditiveBlending; render(); });
  addEventListener('portfolio:overlay', event => { overlay = !!event.detail?.open; pointer.set(100, 100); });
  function projectPointer(event) { const box = canvas.getBoundingClientRect(), height = 2 * camera.position.z * Math.tan(42 * Math.PI / 360); pointer.set(((event.clientX - box.left) / box.width - .5) * height * camera.aspect, (.5 - (event.clientY - box.top) / box.height) * height); }
  const drags = new Map();
  function endDrag() {
    const ids = [...drags.keys()]; drags.clear();
    for (const id of ids) if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
  }
  function rotate(dx, dy) {
    const angle = uniforms.uInspect.value;
    angle.x = (angle.x + dx) % (Math.PI * 2);
    angle.y = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, angle.y + dy));
    render();
  }
  function zoom(delta) {
    if (overlay || !Number.isFinite(delta)) return;
    uniforms.uZoom.value = Math.max(.65, Math.min(1.5, uniforms.uZoom.value * Math.exp(-delta * .0015)));
    render();
  }
  canvas.addEventListener('pointermove', event => {
    if (!Number.isFinite(event.clientX) || !Number.isFinite(event.clientY)) return;
    projectPointer(event);
    const drag = drags.get(event.pointerId); if (!drag) return;
    if (event.pointerType !== 'touch' && !(event.buttons & drag.button)) { endDrag(); return; }
    const x = event.clientX - drag.x, y = event.clientY - drag.y;
    const other = [...drags.values()].find(item => item !== drag);
    const distance = other && Math.hypot(drag.x - other.x, drag.y - other.y);
    drag.moved ||= Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 3;
    drag.x = event.clientX; drag.y = event.clientY;
    if (!other) rotate(x * .008, y * .008);
    else if (distance > 0) { const next = Math.hypot(drag.x - other.x, drag.y - other.y); if (next > 0) zoom(-Math.log(next / distance) / .0015); }
  });
  canvas.addEventListener('pointerleave', () => pointer.set(100, 100));
  canvas.addEventListener('pointerdown', event => {
    if (![0, 2].includes(event.button) || overlay || drags.size >= 2 || (drags.size && (event.pointerType !== 'touch' || ![...drags.values()][0].touch)) || !Number.isFinite(event.clientX) || !Number.isFinite(event.clientY)) return;
    const pinch = drags.size > 0;
    for (const item of drags.values()) item.moved = true;
    drags.set(event.pointerId, { button: event.button === 2 ? 2 : 1, touch: event.pointerType === 'touch', wave: event.button === 0, x: event.clientX, y: event.clientY, startX: event.clientX, startY: event.clientY, moved: pinch });
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointerup', event => {
    const drag = drags.get(event.pointerId); if (!drag) return;
    if (drag.wave && !drag.moved && !motion.matches) { projectPointer(event); uniforms.uWave.value.set(pointer.x, pointer.y, time); }
    drags.delete(event.pointerId);
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('lostpointercapture', event => { if (drags.has(event.pointerId)) endDrag(); });
  addEventListener('blur', endDrag);
  document.addEventListener('visibilitychange', () => { if (document.hidden) endDrag(); });
  canvas.addEventListener('contextmenu', event => event.preventDefault());
  canvas.addEventListener('wheel', event => {
    if (overlay || event.ctrlKey || event.metaKey || !Number.isFinite(event.deltaY)) return;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? canvas.clientHeight : 1;
    event.preventDefault(); zoom(Math.max(-160, Math.min(160, event.deltaY * unit)));
  }, { passive: false });
  canvas.addEventListener('keydown', event => {
    if (overlay || event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key;
    if (key === 'Home') { uniforms.uInspect.value.set(0, 0); uniforms.uZoom.value = 1; render(); }
    else if (key === '+' || key === '=' || key === '-') zoom(key === '-' ? 100 : -100);
    else if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(key)) rotate(key === 'ArrowLeft' ? -.15 : key === 'ArrowRight' ? .15 : 0, key === 'ArrowUp' ? -.15 : key === 'ArrowDown' ? .15 : 0);
    else return;
    event.preventDefault();
  });
  new ResizeObserver(resize).observe(canvas); motion.addEventListener('change', resume); document.addEventListener('visibilitychange', resume);
  canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); endDrag(); cancelAnimationFrame(frame); document.body.classList.remove('field-ready'); document.body.classList.add('field-unavailable'); status.textContent = 'Graphics paused. Project links remain available.'; });
  canvas.addEventListener('webglcontextrestored', () => location.reload());
  addEventListener('pagehide', event => { cancelAnimationFrame(frame); if (!event.persisted) { geometry.dispose(); material.dispose(); renderer.dispose(); } }); addEventListener('pageshow', resume);
  const initialMode = document.querySelector('#work-panel')?.getAttribute('data-work-mode');
  const initialRoute = location.hash.slice(1).replace(/^work-/, '');
  const routeMode = initialRoute === 'resume' ? 'career' : initialRoute === 'experience' ? 'knowledge' : initialRoute;
  const initialWork = ['knowledge', 'replication', 'payments', 'career', 'contact'].indexOf(initialMode === 'projects' || !initialMode ? routeMode : initialMode);
  const initialIndex = initialWork >= 0 ? 4 + initialWork : Number(document.querySelector('[data-renderer-scene][aria-pressed="true"]')?.dataset.rendererScene ?? 0);
  uniforms.uArrival.value = initialIndex === 0 && !motion.matches ? 0 : 1;
  resize(); markModel(initialIndex); change(initialIndex, true); render(); document.body.classList.add('field-ready'); resume(); dispatchEvent(new CustomEvent('portfolio:graphics-ready'));
} catch { document.body.classList.remove('field-ready'); document.body.classList.add('field-unavailable'); status.textContent = 'Explore a project below.'; }
