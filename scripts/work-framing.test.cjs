const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname, '../dist/', name), 'utf8');
const source = read('hero.js');
const begin = source.indexOf('  const workTargets');
const end = source.indexOf('  const workEnvelopes', begin);
assert(begin > 0 && end > begin);
const ctx = vm.createContext({ Math, Array, Number, Infinity });
vm.runInContext(source.slice(begin, end) + '\nthis.targets=workTargets;this.envelope=frameEnvelope;this.fit=fitWorkFrame;', ctx);
let model;
test.before(async () => {
  const module = new vm.SourceTextModule(read('work-shapes.js'));
  await module.link(() => { throw new Error('Unexpected work module dependency'); });
  await module.evaluate(); model = module.namespace;
});
const tangent = Math.tan(42 * Math.PI / 360);
function projected(p, stage, frame, nodes = null, selected = -1) {
  const { width, height, distance, base, responsive, shiftX, shiftY } = stage;
  let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
  const k = base * responsive * frame.scale;
  const centers = [[-3.1,-1.82,.32],[-1.05,-.55,-.8],[1.15,.72,.9]];
  for (let i = 0; i < p.length; i += 4) {
    let [x,y,z] = p.slice(i,i+3);
    if (nodes && selected >= 0 && nodes[i/4] === selected) {
      const [a,b,c] = centers[selected]; x+=(x-a)*.16; y+=(y-b)*.16; z+=(z-c)*.16;
    }
    const f = height / (2*tangent*(distance-z*k));
    const px = width/2+(x*k+shiftX+frame.x)*f, py=height/2-(y*k+shiftY+frame.y)*f;
    left=Math.min(left,px); right=Math.max(right,px); top=Math.min(top,py); bottom=Math.max(bottom,py);
  }
  return {left,top,right,bottom,width:right-left,height:bottom-top};
}
function layout(width,height,phone) {
  const aspect=width/height,distance=aspect<1?18:15,mobile=phone||width<900||aspect<1.3;
  const base=phone?1.08:1.12,responsive=mobile?Math.min(phone?aspect<1?1.25:.95:.65,2*distance*tangent*aspect/(phone?10.3:11.5)):1;
  const inset=Math.max(12,width*.035);
  return {width,height,distance,base,responsive,shiftX:mobile?0:1.4,shiftY:mobile?phone?0:2.1:.5,
    limits:{left:!mobile?Math.min(width*.4,width*.05+Math.min(width*.32,430)+12):inset,right:width-inset,top:phone?Math.min(44,height*.14):height*.05,bottom:height-(phone?12:height*.08)}};
}
function fit(shape,i,s) { return ctx.fit(ctx.envelope(shape.positions),ctx.targets[i],s.width,s.height,s.distance,s.base,s.responsive,s.shiftX,s.shiftY,s.limits); }
test('professional default framing scales uniformly toward the project visual envelope', () => {
  for (const count of [18000,42000]) {
    const shapes=model.createWorkShapes(count);
    for (const [width,height,phone] of [[1920,1080,false],[1536,864,false],[390,426,true],[390,494,true],[390,280,true],[320,310,true],[439,300,true],[800,768,false]]) {
      const stage=layout(width,height,phone);
      for (let i=0;i<5;i++) {
        const shape=shapes[i], f=fit(shape,i,stage);
        assert(f.scale>=1&&f.scale<=ctx.targets[i]);
        assert(Number.isFinite(f.x)&&Number.isFinite(f.y));
        const before=projected(shape.positions,stage,{scale:1,x:0,y:0});
        const after=projected(shape.positions,stage,f);
        if(f.scale>1.0001) {
          assert(after.width>before.width);
          for(const selected of i===3?[0,1,2]:[-1]) {
            const p=projected(shape.positions,stage,f,shape.careerNodes,selected);
            assert(p.left>=stage.limits.left-.2&&p.right<=stage.limits.right+.2&&p.top>=stage.limits.top-.2&&p.bottom<=stage.limits.bottom+.2,JSON.stringify({count,width,height,i,selected,p,limits:stage.limits}));
          }
        }
        if(i===3&&width>=1500) assert(after.width>=before.width*1.45);
        if(i===3&&width===390&&height===426) assert(after.width>=before.width*1.25);
      }
    }
  }
});
test('Home and Projects stay neutral and interrupted morph framing captures the current scale', () => {
  assert.match(source,/if \(active < 4 \|\| active > 8\) return neutralFrame/);
  assert.match(source,/const m = uniforms\.uMorph\.value; frameFrom = frameAt\(m\)/);
  const a=source.indexOf('  function frameAt(m)'),b=source.indexOf('  function currentFrame()',a);
  const c=vm.createContext({frameFrom:{scale:1,x:0,y:0},frameTo:{scale:1.5,x:2,y:0}});
  vm.runInContext(source.slice(a,b),c);
  const prior=c.frameAt(.4); c.frameFrom=prior;c.frameTo={scale:1,x:0,y:0};
  assert.equal(c.frameAt(0).scale,prior.scale);assert.equal(c.frameAt(0).x,prior.x);
  assert.equal(c.frameAt(1).scale,1);assert.equal(c.frameAt(1).x,0);
});

test('phone payment fit reserves actual positive travel envelope', () => {
  assert.match(source, /active === 6 && phone \? envelope\.map\(e => \[e\[0\], e\[1\], e\[2\], e\[3\] \+ \.9, e\[4\], e\[5\]\]\)/);
  for (const count of [18000,42000]) {
    const shape=model.createWorkShapes(count)[2], env=ctx.envelope(shape.positions).map(e=>[e[0],e[1],e[2],e[3]+.9,e[4],e[5]]);
    const travel=shape.positions.slice();
    for(let i=0;i<travel.length;i+=4)travel[i]+=.9;
    for(const [w,h] of [[390,284],[428,366]]) {
      const stage=layout(w,h,true), f=ctx.fit(env,ctx.targets[2],w,h,stage.distance,stage.base,stage.responsive,stage.shiftX,stage.shiftY,stage.limits);
      const initial=projected(shape.positions,stage,f), advanced=projected(travel,stage,f);
      assert(f.scale>=1 && f.scale<=ctx.targets[2]);
      assert(initial.left>=stage.limits.left-.2&&advanced.right<=stage.limits.right+.2,JSON.stringify({w,h,f,initial,advanced,limits:stage.limits}));
    }
  }
});
