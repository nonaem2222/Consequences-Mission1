
'use strict';
/* FILE: js/00d-rig.js (Chapter8z)
   100 NPC recipes: head, torso and legs mixed from the five characters (js/00c-models.js), plus body shape,
   colours, outfit, hair, hat, beard, glasses and backpack. Each person() takes the next one. The simple box body is hidden once the model loads. */
const RIG=(function(){
  const base={}, list=[];
  const META={"alexandro": [0.49023, 0.97168, 0.5452, 0.5452], "marcus": [0.49121, 0.9707, 0.54799, 0.54799], "mako": [0.49121, 0.98047, 0.55022, 0.55022], "andy": [0.47754, 0.9502, 0.52065, 0.52065], "barney": [0.49219, 0.96777, 0.54185, 0.54185]};
  const C=new THREE.Vector3(), V=new THREE.Vector3(), Q=new THREE.Quaternion();
  const b64=s=>{ const b=atob(s), u=new Uint8Array(b.length); for(let i=0;i<b.length;i++) u[i]=b.charCodeAt(i); return u.buffer; };
  const img=src=>new Promise((ok,no)=>{ const i=new Image(); i.onload=()=>ok(i); i.onerror=no; i.src=src; });
  const pixels=i=>{ const c=document.createElement('canvas'); c.width=c.height=512; const g=c.getContext('2d'); g.drawImage(i,0,0,512,512); return g.getImageData(0,0,512,512); };
  let seed=0, next=0;
  const MEN=['alexandro','marcus','mako','barney'], LEGS=['alexandro','marcus','mako','barney','andy'];
  const SKIN=[0xf1c9a5,0xe0ac86,0xc99470,0xb07a55,0x8d5c3f,0x6b432f,0x4e3023];
  const HAIR=[0x17110d,0x2f1d12,0x54321c,0x7a4a22,0xb98a45,0xd9b978,0x8d2f1b,0x9a9a96,0xe4e2da,0x2a4f8f];
  const TOPS=[0xb83227,0xd9731f,0xd8b42a,0x4f8a3a,0x1f7a6d,0x2e6fb0,0x26356b,0x6b3f8f,0xc4527a,0xe8e4da,0x8a8d91,0x2a2a2e,0x7a4b2b,0x8fae6b,0x84b8d6,0x6e1f2a];
  const BOTS=[0x2b3a55,0x4a6a94,0x1c1c20,0x6b6250,0xa8916a,0x4a5238,0x77777c,0x5a3a28,0xd8d2c4];
  const HSTYLE=['own','own','afro','long','tail','bun','bald','own'], HAT=['','','','cap','beanie','brim',''], OUT=['plain','tee','stripes','check','jacket','tank','band'];
  /* recipe i: different primes per trait, so no two of the 100 match */
  function recipe(i){
    const a=(list,m,c)=>list[(i*m+(c||0)+(i/list.length|0))%list.length], fem=i%4===2;
    return {fem:fem, head:fem?'andy':a(MEN,1), torso:fem?'andy':a(MEN,3,1), legs:fem?(i%8===2?'andy':a(LEGS,2)):a(LEGS,3,2),
      skin:a(SKIN,3), hair:a(HAIR,7,1), top:a(TOPS,5), bot:a(BOTS,4,3), style:fem?a(['own','long','afro','bun','own','tail'],5):a(HSTYLE,3,2),
      hat:a(HAT,5,3), hatC:a(TOPS,11,4), out:a(OUT,2,1), shorts:i%6===4, beard:!fem&&i%5<2, glasses:i%7===3, pack:i%9===5,
      tall:0.92+((i*37)%17)/100, wide:0.9+((i*11)%7)*0.025, belly:((i*13)%10>6)?((i*3)%3+1)*0.11:0, chest:0.92+((i*23)%9)*0.025, headS:0.95+((i*29)%7)*0.018};
  }
  const UNIFORM=[0x1d2634,0xf08a24,0x5f93b0,0xe2e6e4,0xcdd4d6,0x1a1a22,0x1a2a4a,0xa02a3a,0xf2efe8,0x27a39d,0x7a5a3a,0x6b5d3f];
  function lookFor(o,i){
    const L=recipe(i%100);
    if(UNIFORM.includes(o.top)){ L.top=o.top; L.bot=o.bottom; L.out='plain'; L.shorts=false; L.pack=false; L.hat=''; }
    if(o.top===0x1d2634){ L.torso=L.legs='mako'; L.fem=false; L.head=MEN[i%4]; L.style='own'; L.hat='cap'; L.hatC=o.cap||0x10151d; }
    if(o.top===0x7a5a3a||o.top===0x6b5d3f){ Object.assign(L,{head:'barney',torso:'barney',legs:'barney',fem:false,style:'own',hair:o.hair,skin:o.skin,hat:'',beard:false,glasses:false,belly:0}); }
    return L;
  }
  /* mask values/40: 1 skin, 2 top, 3 bottom, 4 shoe, 5 hair, 6 top of head */
  function paint(name,L,o){
    const B=base[name], src=B.tex.data, m=B.mask.data, M=META[name], N=256, c=document.createElement('canvas'); c.width=c.height=N;
    const g=c.getContext('2d'), out=g.createImageData(N,N), d=out.data, uni=L.torso==='mako'&&o.top===0x1d2634;
    for(let y=0;y<N;y++) for(let x=0;x<N;x++){
      const i=(y*2*512+x*2)*4; let r=Math.round(m[i]/40), R=src[i], G=src[i+1], Bl=src[i+2];
      const X=Math.abs((x+0.5)/N-M[0])/M[2], Z=(M[1]-(y+0.5)/N)/M[3];
      let w=r===1?L.skin:r===2?L.top:r===3?L.bot:r===4?o.shoe:(r===5||r===6)?L.hair:undefined, k=1;
      if(r===1&&(name==='alexandro'||name==='barney')&&Z>0.95&&Z<1.45&&X<0.13){ r=2; w=0xe8e4da; }   // undershirt, not bare skin
      if(r===6&&L.head==='barney'&&!L.hat) w=L.hatC;                       // his painted cap
      if((r===5||r===6)&&L.style==='bald') w=L.skin;
      if(uni&&(r===2||r===3)) w=undefined;
      if(r===2&&w!==0xe8e4da){
        if((L.out==='tee'&&X>0.2&&Z<1.22)||(L.out==='tank'&&X>0.17)) w=L.skin;
        else if(L.out==='stripes'&&Math.floor(Z*22)%2) k=1.6;
        else if(L.out==='check') k=(Math.floor(Z*20)%2?0.7:1.15)*(Math.floor(X*20)%2?0.75:1.15);
        else if(L.out==='jacket'&&X<0.055) w=0xe8e4da;
        else if(L.out==='band'&&Z>1.24&&Z<1.34&&X<0.16) w=0xf0efe8;
      }
      if(r===3&&L.shorts&&Z<0.56) w=L.skin;
      if(L.orig) w=undefined;
      if(w!==undefined&&w!==null){
        const lum=R*0.3+G*0.59+Bl*0.11, ref=B.avg[r]; k*=Math.max(0.55,Math.min(1.45,lum/ref));
        if(w===L.skin&&r!==1&&r!==5&&r!==6) k=Math.max(0.8,Math.min(1.1,k));
        R=(w>>16&255)*k; G=(w>>8&255)*k; Bl=(w&255)*k;
      }
      if(L.beard&&r===1&&X<0.075&&Z>1.5&&Z<1.585){ R=(R+(L.hair>>16&255))/2.3; G=(G+(L.hair>>8&255))/2.3; Bl=(Bl+(L.hair&255))/2.3; }
      const j=(y*N+x)*4; d[j]=R; d[j+1]=G; d[j+2]=Bl; d[j+3]=255;
    }
    g.putImageData(out,0,0);
    if(L.orig&&name==='mako'){ g.fillStyle='#ddd'; g.font='bold 5px sans-serif'; g.textAlign='center'; g.fillText('MAKO',108,66); }
    const t=new THREE.CanvasTexture(c); t.flipY=false;
    if(typeof renderer!=='undefined') t.encoding=renderer.outputEncoding;
    return t;
  }
  /* one body part cut from a character, reshaped for this person (positions are metres, y up) */
  function cut(name,lo,hi,L){
    const src=base[name].mesh.geometry, p0=src.attributes.position, idx=src.index.array, keep=[];
    for(let i=0;i<idx.length;i+=3){
      const a=idx[i],b=idx[i+1],c=idx[i+2], y=(p0.getY(a)+p0.getY(b)+p0.getY(c))/3, x=Math.abs(p0.getX(a)+p0.getX(b)+p0.getX(c))/3;
      const arm=x>0.21&&y>0.66&&y<1.5;                                     // arms and hands always go with the torso
      if(lo===0.9?(arm||(y>lo&&y<hi)):(!arm&&y>=lo&&y<hi)) keep.push(a,b,c);
    }
    const geo=src.clone(), p=geo.attributes.position; geo.setIndex(keep);
    for(let i=0;i<p.count;i++){
      let x=p.getX(i), y=p.getY(i), z=p.getZ(i);
      if(y>1.52&&Math.abs(x)<0.2){ x*=L.headS; z*=L.headS; y=1.52+(y-1.52)*L.headS; }
      else if(Math.abs(x)<0.21&&y>0.85&&y<1.45){
        const b=1+L.belly*Math.max(0,1-Math.abs(y-1.1)/0.25), ch=y>1.25?L.chest:1; x*=ch*(1+(b-1)*0.6); z*=ch*(z>0?b:1);
      }
      p.setXYZ(i,x,y,z);
    }
    return geo;
  }
  /* hair pieces, hats, glasses, backpack: placed in model space, then fixed to a bone */
  function extras(model,bone,geo,L){
    const p=geo.attributes.position, ix=geo.index.array; let top=0, x0=1, x1=-1, z0=1, z1=-1;
    for(const i of ix) top=Math.max(top,p.getY(i));
    for(const i of ix){ if(p.getY(i)<top-0.11) continue; x0=Math.min(x0,p.getX(i)); x1=Math.max(x1,p.getX(i)); z0=Math.min(z0,p.getZ(i)); z1=Math.max(z1,p.getZ(i)); }
    if(L.head==='andy') top-=0.07;                                          // her ponytail sticks up
    const cz=(z0+z1)/2, r=Math.min(0.12,Math.max(0.085,(x1-x0)/2));
    const add=(b,g,col,x,y,z,sx,sy,sz)=>{ const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:col,side:THREE.DoubleSide})); m.position.set(x,y,z); m.scale.set(sx,sy,sz); m.userData.gfx=1; m.castShadow=true; model.add(m); model.updateMatrixWorld(true); bone[b].attach(m); };
    const ball=new THREE.SphereGeometry(1,12,9), dome=new THREE.SphereGeometry(1,14,8,0,6.2832,0,1.5), disc=new THREE.CylinderGeometry(1,1,1,16), box=new THREE.BoxGeometry(1,1,1);
    const H=(g,c,x,y,z,sx,sy,sz)=>add('Head',g,c,x,y,z,sx,sy,sz);
    if(L.style==='afro'&&!L.hat) H(ball,L.hair,0,top-0.03,cz-0.035,r*1.45,r*1.15,r*1.3);
    if(L.style==='long') H(ball,L.hair,0,top-0.16,cz-0.075,r*1.15,r*1.7,r*0.65);
    if(L.style==='tail') H(ball,L.hair,0,top-0.14,cz-0.14,0.035,0.11,0.045);
    if(L.style==='bun') H(ball,L.hair,0,top-0.03,cz-0.1,0.055,0.055,0.055);
    if(L.hat){ H(dome,L.hatC,0,top-0.065,cz,r*1.12,L.hat==='beanie'?0.11:0.085,r*1.22);
      if(L.hat==='cap') H(box,L.hatC,0,top-0.055,cz+r*1.35,r*1.3,0.014,0.09);
      if(L.hat==='brim') H(disc,L.hatC,0,top-0.058,cz,r*1.8,0.012,r*1.85); }
    if(L.glasses){ [-1,1].forEach(s=>H(box,0x111114,s*0.033,top-0.107,z1+0.008,0.042,0.024,0.008)); H(box,0x111114,0,top-0.103,z1+0.008,0.03,0.006,0.006); }
    if(L.pack) add('Spine2',box,L.hatC,0,1.24,-0.19,0.27,0.34,0.13);
  }
  function attach(p){
    if(p.rig||p.barney||Object.keys(base).length<5) return;
    const o=p.opts, L=p.look||(p.look=lookFor(o,p.seed)), B=base[L.torso];
    const model=THREE.SkeletonUtils.clone(B.scene), bone={}; let body;
    model.traverse(n=>{ if(n.isBone) bone[n.name.replace(/^mixamorig:?/,'')]=n; if(n.isSkinnedMesh) body=n; });
    const mats={}, mat=n=>mats[n]||(mats[n]=new THREE.MeshLambertMaterial({map:paint(n,L,o),skinning:true,side:THREE.DoubleSide}));
    const dress=(m,geo,n)=>{ m.geometry=geo; m.material=mat(n); m.userData.gfx=1; m.frustumCulled=false; m.castShadow=m.receiveShadow=true; };
    model.updateMatrixWorld(true);
    let headGeo;
    [[L.head,1.5,9],[L.legs,-1,1.03]].forEach(a=>{
      const src=base[a[0]].mesh, geo=cut(a[0],a[1],a[2],L), m=new THREE.SkinnedMesh(geo,body.material);
      body.parent.add(m); m.position.copy(body.position); m.quaternion.copy(body.quaternion); m.scale.copy(body.scale);
      m.bind(new THREE.Skeleton(src.skeleton.bones.map(b=>bone[b.name.replace(/^mixamorig:?/,'')]),src.skeleton.boneInverses),src.bindMatrix);
      dress(m,geo,a[0]); if(a[2]===9) headGeo=geo;
    });
    dress(body,cut(L.torso,0.9,1.53,L),L.torso);
    const D=[['LeftUpLeg','legL',1],['RightUpLeg','legR',1],['LeftLeg','legL',2],['RightLeg','legR',2],['LeftArm','armL',0],['RightArm','armR',0]].map(a=>{
      const b=bone[a[0]]; if(!b) return null; const Wp=b.parent.getWorldQuaternion(new THREE.Quaternion());
      return {b:b,q0:b.quaternion.clone(),Wp:Wp,Wi:Wp.clone().invert(),side:a[1],kind:a[2],left:a[0].indexOf('Left')===0};
    }).filter(Boolean);
    extras(model,bone,headGeo,L);
    const tall=o.height||L.tall, wide=(o.build||L.wide)*(L.fem?0.94:1);
    model.scale.set(wide*tall,tall,wide*tall);
    p.body.forEach(n=>{ n.visible=false; });
    p.g.add(model);
    const mix=new THREE.AnimationMixer(model), act={}; B.clips.forEach(c=>{ act[c.name]=mix.clipAction(c); });
    act.Idle.play(); mix.update((p.seed%50)/10);
    p.g.getWorldPosition(V);
    p.rig={out:L.torso==='andy'?0.22:0,model:model,D:D,mix:mix,act:act,cur:act.Idle,last:V.clone(),v:0};
  }
  let t0=performance.now();
  function tick(t){
    requestAnimationFrame(tick);
    const dt=Math.min(0.1,Math.max(0.001,(t-t0)/1000)); t0=t;
    for(const p of list){
      const R=p.rig; if(!R) continue;
      if(typeof camera!=='undefined'){ R.model.visible=p.g.getWorldPosition(V).distanceTo(camera.getWorldPosition(C))<90; if(!R.model.visible) continue; }
      let n=p.g; while(n&&n.visible) n=n.parent; if(n) continue;           // hidden: skip
      p.g.getWorldPosition(V); const s=V.distanceTo(R.last)/dt; R.last.copy(V); R.v+=((s>12?0:s)-R.v)*Math.min(1,dt*8);
      const sit=p.legL.rotation.x<-0.9;
      const next=sit?R.act.Idle:R.v>2.8?R.act.Running:R.v>0.2?R.act.Walking:R.act.Idle;
      if(next!==R.cur){ next.reset().play(); R.cur.crossFadeTo(next,0.25,false); R.cur=next; }
      R.mix.update(dt);
      if(R.out) for(const d of R.D){ if(d.kind) continue;                // Andy: hold the arms clear of her wide trousers
        Q.setFromAxisAngle(V.set(0,0,1),d.left?R.out:-R.out);
        d.b.quaternion.premultiply(d.Wp).premultiply(Q).premultiply(d.Wi); }
      for(const d of R.D){
        const x=p[d.side].rotation.x;
        if(d.kind ? !sit : Math.abs(x)<0.7) continue;
        if(d.kind===2) Q.setFromAxisAngle(V.set(1,0,0),-p[d.side].rotation.x); else Q.copy(p[d.side].quaternion);
        d.b.quaternion.copy(d.Wi).multiply(Q).multiply(d.Wp).multiply(d.q0);
      }
    }
  }
  requestAnimationFrame(tick);
  function register(p,o){
    p.opts=o; p.seed=next++; p.body=[]; p.g.traverse(n=>{ if(n.isMesh) p.body.push(n); });
    list.push(p); attach(p);
  }
  Object.keys(typeof MODELS==='undefined'?{}:MODELS).forEach(k=>{
    const M=MODELS[k];
    Promise.all([new Promise((ok,no)=>new THREE.GLTFLoader().parse(b64(M.glb),'',ok,no)),img('data:image/jpeg;base64,'+M.tex),img('data:image/png;base64,'+M.mask)]).then(a=>{
      const tex=pixels(a[1]), mask=pixels(a[2]), sum=[0,0,0,0,0,0,0], n=[0,0,0,0,0,0,0];
      for(let i=0;i<tex.data.length;i+=4){ const r=Math.round(mask.data[i]/40); sum[r]+=tex.data[i]*0.3+tex.data[i+1]*0.59+tex.data[i+2]*0.11; n[r]++; }
      let mesh; a[0].scene.traverse(n=>{ if(n.isSkinnedMesh) mesh=n; });
      base[k]={mesh:mesh,scene:a[0].scene,clips:a[0].animations,tex:tex,mask:mask,avg:sum.map((s,i)=>Math.max(20,s/(n[i]||1)))};
      list.forEach(attach);
    }).catch(e=>console.error('model '+k,e));
  });
  return {recipe:recipe,register:register,sync:function(){},list:list,base:base};
})();

