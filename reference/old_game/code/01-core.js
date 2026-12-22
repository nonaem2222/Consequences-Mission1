/* ===== js/01-core.js ===== */
'use strict';
/* FILE: js/01-core.js
   Setup: renderer, camera, PS1 shader, textures, materials, box/wall helpers, lights, person() helper
   All js files share one global scope and must load in numbered order (see index.html and README.md). */
const $=id=>document.getElementById(id);
if(typeof THREE==='undefined'){ $('nogl').hidden=false; throw new Error('Three.js did not load (check your internet connection).'); }
const canvas=$('gl');
let renderer;
try{ renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:false,powerPreference:'high-performance'}); }catch(e){ $('nogl').hidden=false; throw e; }
renderer.setPixelRatio(1);
/* Chapter8p graphics: real shadows from the sun, drawn through js/90-gfx.js (multisampled target + colour grade) */
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;
const MAXANISO=Math.min(8,renderer.capabilities.getMaxAnisotropy());

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const sstep=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
let seed=90210;
function rnd(){ seed|=0; seed=seed+0x6D2B79F5|0; let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }
/* separate random stream for textures, so drawing them late never disturbs the world's seeded layout */
let tseed=1337;
function trnd(){ tseed|=0; tseed=tseed+0x6D2B79F5|0; let t=Math.imul(tseed^tseed>>>15,1|tseed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }

/* ---------- renderer, camera ---------- */
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(74,4/3,0.15,230);
camera.rotation.order='YXZ';
scene.add(camera);
/* The old low resolution (RH=240) and vertex snapping are gone. RH is now the real render height in pixels. */
let RH=720;
const SNAP={value:new THREE.Vector2(90,66)};   // kept so old code that mentions them still runs; unused now
const ZRES={value:new THREE.Vector2(320,240)};
function resize(){
  const pr=Math.min(window.devicePixelRatio||1,1.5);
  RH=Math.round(clamp(innerHeight*pr,360,1200));
  const w=Math.max(2,Math.round(RH*innerWidth/Math.max(1,innerHeight)));
  renderer.setSize(w,RH,false);
  ZRES.value.set(w,RH);
  camera.aspect=w/RH; camera.updateProjectionMatrix();
  if(typeof GFX!=='undefined') GFX.resize(w,RH);
}
addEventListener('resize',resize); resize();

/* ps1() used to snap vertices to a coarse grid. Every material still passes through it, so it stays as a do nothing function. */
function ps1(mat){ return mat; }

/* ---------- textures ---------- */
const C255=v=>Math.max(0,Math.min(255,v|0));
function texSetup(t){
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.magFilter=THREE.LinearFilter; t.minFilter=THREE.LinearMipmapLinearFilter; t.generateMipmaps=true;
  t.anisotropy=MAXANISO; if(!t.userData) t.userData={};
  return t;
}
/* small hand drawn textures: drawn 4 times larger and softened, so they are grainy instead of square blocks */
function mkTex(w,h,fn,transparent){
  const S=4, c=document.createElement('canvas'); c.width=w*S; c.height=h*S;
  const g=c.getContext('2d'); g.save(); g.scale(S,S); fn(g,w,h); g.restore();
  const c2=document.createElement('canvas'); c2.width=w*S; c2.height=h*S;
  const g2=c2.getContext('2d');
  if(!transparent&&'filter' in g2){ g2.filter='blur(1.2px)'; }
  g2.drawImage(c,0,0);
  return texSetup(new THREE.CanvasTexture(c2));
}
/* photo textures (ambientCG, CC0) live in js/00b-texdata.js as data URIs. The canvas is drawn the moment the image decodes. */
const TEXN={};
function normTex(key){
  if(typeof TEXDATA==='undefined'||!TEXDATA[key+'_n']) return null;
  if(TEXN[key]) return TEXN[key];
  const t=texSetup(new THREE.Texture()); const im=new Image();
  im.onload=()=>{ t.image=im; t.needsUpdate=true; };
  im.src=TEXDATA[key+'_n']; TEXN[key]=t; return t;
}
/* key: texture in TEXDATA, size: pixels, post(g,w,h): optional tint / overlay drawn on top, legacy: old drawing function, run on a scratch canvas only so the seeded random stream stays the same */
function photoTex(key,size,post,legacy,lw,lh){
  if(legacy){ const sc=document.createElement('canvas'); sc.width=lw; sc.height=lh; legacy(sc.getContext('2d'),lw,lh); }
  const c=document.createElement('canvas'); c.width=c.height=size;
  const g=c.getContext('2d'); g.fillStyle='#808080'; g.fillRect(0,0,size,size);
  const t=texSetup(new THREE.CanvasTexture(c));
  t.userData.normal=normTex(key);
  const im=new Image();
  im.onload=()=>{ g.drawImage(im,0,0,size,size); if(post) post(g,size,size); t.needsUpdate=true; };
  im.src=TEXDATA[key];
  return t;
}
const HAVE_PHOTO=(typeof TEXDATA!=='undefined');
function tint(g,w,h,r,gr,b){ g.globalCompositeOperation='multiply'; g.fillStyle='rgb('+r+','+gr+','+b+')'; g.fillRect(0,0,w,h); g.globalCompositeOperation='source-over'; }
function stains(g,w,h,n,col,maxw){ for(let i=0;i<n;i++){ g.fillStyle=col; const x=trnd()*w, y=trnd()*h, ww=10+trnd()*maxw, hh=10+trnd()*maxw*0.8; g.beginPath(); g.ellipse(x,y,ww,hh,0,0,6.283); g.fill(); } }
function streaks(g,w,h,n,col){ for(let i=0;i<n;i++){ g.fillStyle=col; g.fillRect((trnd()*w)|0,(trnd()*h*0.7)|0,1+(trnd()*3|0),30+trnd()*h*0.3); } }

function speckle(g,w,h,r,gr,b,v){
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const n=(rnd()-0.5)*v;
    g.fillStyle='rgb('+C255(r+n)+','+C255(gr+n)+','+C255(b+n)+')';
    g.fillRect(x,y,1,1);
  }
}
function blotches(g,w,h,n,col){ for(let i=0;i<n;i++){ g.fillStyle=col; g.fillRect((rnd()*w)|0,(rnd()*h)|0,2+(rnd()*8|0),2+(rnd()*6|0)); } }

/* every one of these keeps its old drawing as "legacy" (see photoTex) and falls back to it if the photo data is missing */
const oldWall=(g,w,h)=>{ speckle(g,w,h,122,134,114,24); g.fillStyle='rgba(28,52,44,0.5)'; g.fillRect(0,38,w,26); g.fillStyle='rgba(0,0,0,0.55)'; g.fillRect(0,38,w,1); blotches(g,w,h,9,'rgba(25,22,10,0.16)'); };
const oldFloor=(g,w,h)=>{ speckle(g,w,h,168,164,138,22); g.fillStyle='rgba(0,0,0,0.2)'; g.fillRect(0,0,32,32); g.fillRect(32,32,32,32); g.fillStyle='rgba(0,0,0,0.38)'; g.fillRect(0,0,w,1); g.fillRect(0,32,w,1); g.fillRect(0,0,1,h); g.fillRect(32,0,1,h); blotches(g,w,h,10,'rgba(30,24,10,0.18)'); };
const oldCeil=(g,w,h)=>{ speckle(g,w,h,150,152,146,16); g.fillStyle='rgba(0,0,0,0.28)'; g.fillRect(0,0,w,1); g.fillRect(0,0,1,h); g.fillRect(0,32,w,1); g.fillRect(32,0,1,h); };
const oldConc=(g,w,h)=>{ speckle(g,w,h,116,118,116,32); g.fillStyle='rgba(0,0,0,0.3)'; for(let i=0;i<14;i++) g.fillRect((rnd()*w)|0,(rnd()*h)|0,1,3+(rnd()*9|0)); };
const oldGrass=(g,w,h)=>{ speckle(g,w,h,30,46,32,30); for(let i=0;i<70;i++){ g.fillStyle=rnd()>0.5?'rgba(8,16,8,0.5)':'rgba(70,92,60,0.35)'; g.fillRect((rnd()*w)|0,(rnd()*h)|0,1,2); } };
const oldRoad=(g,w,h)=>{ speckle(g,w,h,70,62,54,30); g.fillStyle='rgba(0,0,0,0.22)'; g.fillRect(14,0,8,h); g.fillRect(42,0,8,h); for(let i=0;i<30;i++){ g.fillStyle='rgba(140,130,110,0.35)'; g.fillRect((rnd()*w)|0,(rnd()*h)|0,1,1); } };
const oldFacade=(g,w,h)=>{
  speckle(g,w,h,128,114,92,22); blotches(g,w,h,24,'rgba(20,16,8,0.18)');
  for(let r=0;r<2;r++)for(let c=0;c<4;c++){
    const x=c*32+8, y=r*64+22; const lit=rnd()>0.78;
    g.fillStyle=lit?'rgb(226,190,110)':'rgb(12,16,20)'; g.fillRect(x,y,16,24);
    g.fillStyle='rgba(0,0,0,0.85)'; for(let k=0;k<5;k++) g.fillRect(x+k*4,y,1,24);
    g.fillStyle='rgba(0,0,0,0.5)'; g.fillRect(x-1,y+23,18,2);
  }
};
/* a building front: plaster, grime, window frames, glass with a sky reflection, some windows lit. Window positions match the old 4 by 2 layout. */
function facadePost(g,w,h){
  tint(g,w,h,196,170,140);
  stains(g,w,h,10,'rgba(30,22,10,0.05)',30); streaks(g,w,h,40,'rgba(20,14,6,0.12)');
  for(let r=0;r<2;r++)for(let c=0;c<4;c++){
    const x=c*128+34, y=r*256+84, ww=60, hh=96, lit=trnd()>0.78;
    g.fillStyle='rgba(0,0,0,0.35)'; g.fillRect(x-8,y+hh+2,ww+16,10);
    g.fillStyle='#cfc7b4'; g.fillRect(x-7,y-7,ww+14,hh+14);
    g.fillStyle='#2a261f'; g.fillRect(x-3,y-3,ww+6,hh+6);
    const gr=g.createLinearGradient(0,y,0,y+hh);
    if(lit){ gr.addColorStop(0,'#f0d08a'); gr.addColorStop(1,'#c9944a'); } else { gr.addColorStop(0,'#3d4a58'); gr.addColorStop(0.5,'#171c22'); gr.addColorStop(1,'#0c0f13'); }
    g.fillStyle=gr; g.fillRect(x,y,ww,hh);
    if(!lit){ g.fillStyle='rgba(180,205,225,0.10)'; g.beginPath(); g.moveTo(x,y+hh*0.7); g.lineTo(x+ww*0.7,y); g.lineTo(x+ww,y); g.lineTo(x,y+hh); g.fill(); }
    g.fillStyle='#2a261f'; g.fillRect(x+ww/2-2,y,4,hh); g.fillRect(x,y+hh*0.4,ww,4);
  }
}
const tWall =HAVE_PHOTO?photoTex('plaster',512,(g,w,h)=>{ tint(g,w,h,163,184,171); g.fillStyle='rgba(28,52,44,0.5)'; g.fillRect(0,304,w,h-304); g.fillStyle='rgba(0,0,0,0.55)'; g.fillRect(0,304,w,5); stains(g,w,h,10,'rgba(25,22,10,0.12)',50); },oldWall,64,64):mkTex(64,64,oldWall);
const tFloor=HAVE_PHOTO?photoTex('conc2',512,(g,w,h)=>{ tint(g,w,h,215,205,170); g.fillStyle='rgba(0,0,0,0.2)'; g.fillRect(0,0,256,256); g.fillRect(256,256,256,256); g.fillStyle='rgba(0,0,0,0.45)'; g.fillRect(0,0,w,3); g.fillRect(0,254,w,3); g.fillRect(0,0,3,h); g.fillRect(254,0,3,h); stains(g,w,h,12,'rgba(30,24,10,0.14)',50); },oldFloor,64,64):mkTex(64,64,oldFloor);
const tCeil =HAVE_PHOTO?photoTex('plaster2',512,(g,w,h)=>{ tint(g,w,h,185,190,182); g.fillStyle='rgba(0,0,0,0.3)'; g.fillRect(0,0,w,3); g.fillRect(0,0,3,h); g.fillRect(0,254,w,3); g.fillRect(254,0,3,h); },oldCeil,64,64):mkTex(64,64,oldCeil);
const tConc =HAVE_PHOTO?photoTex('conc',512,(g,w,h)=>{ tint(g,w,h,150,152,150); stains(g,w,h,8,'rgba(0,0,0,0.05)',35); },oldConc,64,64):mkTex(64,64,oldConc);
const tGrass=HAVE_PHOTO?photoTex('grass',512,(g,w,h)=>{ tint(g,w,h,175,190,165); },oldGrass,64,64):mkTex(64,64,oldGrass);
const tRoad =HAVE_PHOTO?photoTex('asphalt',512,(g,w,h)=>{ tint(g,w,h,175,165,150); g.fillStyle='rgba(0,0,0,0.22)'; g.fillRect(112,0,64,h); g.fillRect(336,0,64,h); },oldRoad,64,64):mkTex(64,64,oldRoad);
const tFacade=HAVE_PHOTO?photoTex('plaster2',512,facadePost,oldFacade,128,128):mkTex(128,128,oldFacade);
/* extra photo materials for the city (not used by older chapters yet) */
const tBrick=HAVE_PHOTO?photoTex('brick',512,(g,w,h)=>{ tint(g,w,h,205,185,175); stains(g,w,h,8,'rgba(20,14,8,0.05)',30); }):null;
const tStone=HAVE_PHOTO?photoTex('stone',512):null;
const tCorr =HAVE_PHOTO?photoTex('corr',512):null;
const tAsphalt=HAVE_PHOTO?photoTex('road',512):null;
const tGravel=HAVE_PHOTO?photoTex('gravel',512):null;

const tDoor=mkTex(32,64,(g,w,h)=>{
  speckle(g,w,h,92,76,56,18);
  g.fillStyle='rgba(0,0,0,0.35)'; g.fillRect(4,28,24,1); g.fillRect(4,28,1,30); g.fillRect(27,28,1,30); g.fillRect(4,57,24,1);
  g.fillStyle='rgb(8,10,12)'; g.fillRect(10,8,12,14);
  g.fillStyle='rgba(120,120,110,0.8)'; g.fillRect(15,8,1,14); g.fillRect(10,14,12,1);
  g.fillStyle='rgb(190,170,90)'; g.fillRect(26,34,2,2);
});
const tMetal=HAVE_PHOTO?photoTex('corr',256,(g,w,h)=>{ tint(g,w,h,170,185,190); stains(g,w,h,6,'rgba(110,60,30,0.25)',30); },(g,w,h)=>{ speckle(g,w,h,86,96,100,26); blotches(g,w,h,5,'rgba(110,60,30,0.4)'); },32,32):mkTex(32,32,(g,w,h)=>{ speckle(g,w,h,86,96,100,26); blotches(g,w,h,5,'rgba(110,60,30,0.4)'); });
const tWire=mkTex(32,32,(g,w,h)=>{
  g.clearRect(0,0,w,h); g.strokeStyle='rgb(158,168,172)'; g.lineWidth=2.4;
  g.beginPath(); g.moveTo(0,16); g.lineTo(16,0); g.lineTo(32,16); g.lineTo(16,32); g.closePath(); g.stroke();
},true);
const tTally=mkTex(128,128,(g,w,h)=>{
  g.clearRect(0,0,w,h); g.strokeStyle='rgba(222,216,196,0.8)'; g.lineWidth=1;
  for(let r=0;r<12;r++)for(let c=0;c<11;c++){
    const x=4+c*11.4, y=4+r*10.4, j=(rnd()-0.5);
    for(let k=0;k<4;k++){ g.beginPath(); g.moveTo(x+k*2+0.5,y+j); g.lineTo(x+k*2+0.5,y+7+j); g.stroke(); }
    g.beginPath(); g.moveTo(x-1,y+6); g.lineTo(x+8,y+1); g.stroke();
  }
},true);

/* textured material: standard shading with a normal map when the texture has one, cheap Lambert otherwise */
const L=(map,extra)=>{
  const nm=map&&map.userData&&map.userData.normal;
  if(nm) return new THREE.MeshStandardMaterial(Object.assign({map:map,normalMap:nm,normalScale:new THREE.Vector2(0.7,0.7),roughness:0.93,metalness:0},extra||{}));
  return new THREE.MeshLambertMaterial(Object.assign({map:map},extra||{}));
};
const F1=c=>new THREE.MeshLambertMaterial({color:c});
const B1=c=>new THREE.MeshBasicMaterial({color:c});
const mWall=L(tWall), mFloor=L(tFloor), mCeil=L(tCeil), mConc=L(tConc), mGrass=L(tGrass), mRoad=L(tRoad), mFacade=L(tFacade), mDoor=L(tDoor), mMetal=L(tMetal);
const mWire=L(tWire,{transparent:true,alphaTest:0.5,side:THREE.DoubleSide});
const mTally=L(tTally,{transparent:true,alphaTest:0.4});
const mDark=F1(0x1c2024), mWood=F1(0x3a2c1e), mSkinBox=F1(0xc4a184);

/* ---------- geometry helpers ---------- */
function boxGeo(w,h,d,tile){
  const sw=Math.max(1,Math.round(w/2.5)), sh=Math.max(1,Math.round(h/2.5)), sd=Math.max(1,Math.round(d/2.5));
  const g=new THREE.BoxGeometry(w,h,d,sw,sh,sd);
  const uv=g.attributes.uv;
  const faces=[[sd,sh,d,h],[sd,sh,d,h],[sw,sd,w,d],[sw,sd,w,d],[sw,sh,w,h],[sw,sh,w,h]];
  let o=0;
  for(const f of faces){
    const n=(f[0]+1)*(f[1]+1);
    for(let i=0;i<n;i++) uv.setXY(o+i,uv.getX(o+i)*f[2]/tile,uv.getY(o+i)*f[3]/tile);
    o+=n;
  }
  return g;
}
const colliders=[];
function col(x1,x2,z1,z2){ const c={x1:x1,x2:x2,z1:z1,z2:z2,off:false}; colliders.push(c); return c; }
function box(mat,w,h,d,x,y,z,o){
  o=o||{};
  const m=new THREE.Mesh(boxGeo(w,h,d,o.tile||2),mat);
  m.position.set(x,y,z);
  scene.add(m);
  if(o.col) col(x-w/2,x+w/2,z-d/2,z+d/2);
  return m;
}
/* Chapter8e: z-fighting fix. Whenever two boxes have faces in the same plane that overlap and would look different,
   the smaller box's face is pushed out by a few millimetres so it always wins. Colliders are not touched. */
const UNZ={faces:new Map(),seen:-1,tick:0};
function unzResolve(items){
  items.sort((a,b)=>b.vol-a.vol);
  for(const it of items){
    for(let ax=0;ax<3;ax++){
      const u=(ax+1)%3, v=(ax+2)%3;
      for(let dir=-1;dir<=1;dir+=2){
        const side=dir<0?it.min:it.max;
        const step=(it.max[u]-it.min[u])*(it.max[v]-it.min[v])>20?0.006:0.0025;
        const key=it.group+'|'+ax+dir+'|';
        let grown=0;
        for(let pass=0;pass<8;pass++){
          const c=side[ax], k=Math.round(c/0.05); let hit=false;
          for(let j=k-1;j<=k+1&&!hit;j++){
            const list=UNZ.faces.get(key+j); if(!list) continue;
            hit=list.some(f=>Math.abs(f[0]-c)<0.0018 && Math.min(f[2],it.max[u])-Math.max(f[1],it.min[u])>0.004 && Math.min(f[4],it.max[v])-Math.max(f[3],it.min[v])>0.004 && (f[6]||it.tex||f[5]!==it.look));
          }
          if(!hit) break;
          side[ax]+=dir*step; grown+=step;
        }
        if(grown&&it.grow) it.grow(ax,dir,grown);
        const k=key+Math.round(side[ax]/0.05);
        let list=UNZ.faces.get(k); if(!list) UNZ.faces.set(k,list=[]);
        list.push([side[ax],it.min[u],it.max[u],it.min[v],it.max[v],it.look,it.tex]);
      }
    }
  }
}
function unzScene(){
  const items=[], q=new THREE.Quaternion(), p=new THREE.Vector3();
  scene.traverse(m=>{
    if(!m.isMesh||m.userData.unz) return;
    m.userData.unz=true;
    const g=m.geometry, mt=m.material;
    if(g.type!=='BoxGeometry'||Array.isArray(mt)||mt.transparent||!mt.visible) return;
    if(!g.boundingBox) g.computeBoundingBox();
    const bb=g.boundingBox, s=m.scale;
    q.copy(m.quaternion).invert(); p.copy(m.position).applyQuaternion(q);
    const pa=[p.x,p.y,p.z], sa=[s.x,s.y,s.z], lo=[bb.min.x,bb.min.y,bb.min.z], hi=[bb.max.x,bb.max.y,bb.max.z];
    const min=pa.map((c,i)=>c+lo[i]*sa[i]), max=pa.map((c,i)=>c+hi[i]*sa[i]);
    /* the ground is 5 cm below floor level: floors and walls that stand on it are sunk to meet it, or you can see in under them */
    if(m.parent===scene&&Math.abs(min[1])<0.006&&Math.max(max[0]-min[0],max[2]-min[2])>1){
      g.computeBoundingBox(); const h=g.boundingBox.max.y-g.boundingBox.min.y, mid=(g.boundingBox.max.y+g.boundingBox.min.y)/2, add=0.055/s.y;
      g.translate(0,-mid,0); g.scale(1,(h+add)/h,1); g.translate(0,mid-add/2,0); g.computeBoundingBox(); min[1]-=0.055;
    }
    items.push({
      group:m.parent.uuid+[m.quaternion.x,m.quaternion.y,m.quaternion.z,m.quaternion.w].map(n=>n.toFixed(3)).join(),
      min:min, max:max, vol:(max[0]-min[0])*(max[1]-min[1])*(max[2]-min[2]),
      look:mt.type+(mt.color?mt.color.getHex():0), tex:!!mt.map,
      grow:(ax,dir,a)=>{
        const add=a/sa[ax], k=[1,1,1], t=[0,0,0];
        g.computeBoundingBox(); const now=g.boundingBox, cur=[now.max.x-now.min.x,now.max.y-now.min.y,now.max.z-now.min.z][ax];
        k[ax]=(cur+add)/cur; t[ax]=dir*add/2;
        const mid=[(now.max.x+now.min.x)/2,(now.max.y+now.min.y)/2,(now.max.z+now.min.z)/2];
        g.translate(-mid[0],-mid[1],-mid[2]); g.scale(k[0],k[1],k[2]); g.translate(mid[0]+t[0],mid[1]+t[1],mid[2]+t[2]); g.computeBoundingBox();
      }
    });
  });
  if(items.length) unzResolve(items);
}
function sb(mat,w,h,d,x,y,z,parent){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  m.position.set(x,y,z); (parent||scene).add(m); return m;
}
function wallZ(x,z1,z2,h){ const a=Math.min(z1,z2),b=Math.max(z1,z2); h=h||3; box(mWall,0.3,h,b-a,x,h/2,(a+b)/2,{col:true}); }
function wallX(z,x1,x2,h){ const a=Math.min(x1,x2),b=Math.max(x1,x2); h=h||3; box(mWall,b-a,h,0.3,(a+b)/2,h/2,z,{col:true}); }

/* ---------- lights ---------- */
const hemi=new THREE.HemisphereLight(0x5f7aa8,0x1a1e24,0.4); scene.add(hemi);
const dirL=new THREE.DirectionalLight(0x9db4e8,0); dirL.position.set(-25,40,12); scene.add(dirL);
const lampZ=[-8,-18,-28];
const lamps=lampZ.map(z=>{ const l=new THREE.PointLight(0xd5e8c0,0.9,10,1.2); l.position.set(0,2.6,z); scene.add(l); return l; });
const lampMats=lampZ.map(z=>{ const m=B1(0xeef4d8); sb(m,0.9,0.06,0.3,0,2.95,z); return m; });
const roomL=new THREE.PointLight(0xa8d4ff,0.9,8,1.2); roomL.position.set(-4,2.6,-14); scene.add(roomL);
const roomLampMat=B1(0xcfe6ff); sb(roomLampMat,0.9,0.06,0.3,-4,2.95,-14);
const redL=new THREE.PointLight(0xff2418,0,12,1); scene.add(redL);
const spots=[0,1].map(()=>{ const l=new THREE.PointLight(0xffe9b0,0,14,1.2); scene.add(l); return l; });


/* ---------- shared helpers moved here so every later file can use them ---------- */
/* ---------- people (Chapter8p): rounded, painted characters. Same return value as before, so all older code keeps working ---------- */
const PGEO={};
function pg(key,mk){ return PGEO[key]||(PGEO[key]=mk()); }
const PMAT=new Map();
function pmat(c,map){ const k=c+(map?'m':''); let m=PMAT.get(k); if(!m){ m=new THREE.MeshLambertMaterial(map?{color:c,map:map}:{color:c}); PMAT.set(k,m); } return m; }
const tFabric=mkTex(32,32,(g,w,h)=>{ speckle(g,w,h,226,226,226,22); g.fillStyle='rgba(0,0,0,0.07)'; for(let y=0;y<h;y+=2) g.fillRect(0,y,w,1); });
const FACES=new Map();
/* a face painted on the front of the head sphere: the front is u=0.25 of the texture */
function faceTex(skin,o){
  const k=skin+'|'+(o.female?1:0)+'|'+(o.beard?1:0)+'|'+(o.glasses?1:0)+'|'+(o.eye||0);
  if(FACES.has(k)) return FACES.get(k);
  const W=256,H=128, c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d');
  const sc=new THREE.Color(skin), R=sc.r*255|0, G=sc.g*255|0, B=sc.b*255|0, sh=(f)=>'rgb('+C255(R*f)+','+C255(G*f)+','+C255(B*f)+')';
  g.fillStyle=sh(1); g.fillRect(0,0,W,H);
  const fx=W*0.25, fy=H*0.56;
  let gr=g.createRadialGradient(fx,fy-4,4,fx,fy,46); gr.addColorStop(0,'rgba(255,230,210,0.16)'); gr.addColorStop(1,'rgba(0,0,0,0.18)'); g.fillStyle=gr; g.fillRect(0,0,W,H);
  g.fillStyle='rgba(120,40,30,0.16)'; g.beginPath(); g.ellipse(fx-17,fy+8,8,5,0,0,6.3); g.ellipse(fx+17,fy+8,8,5,0,0,6.3); g.fill();
  g.fillStyle='rgba(0,0,0,0.12)'; g.beginPath(); g.ellipse(fx-11,fy-6,8,4,0,0,6.3); g.ellipse(fx+11,fy-6,8,4,0,0,6.3); g.fill();
  [-1,1].forEach(sd=>{
    const ex=fx+sd*11, ey=fy-5;
    g.fillStyle='#efe8dc'; g.beginPath(); g.ellipse(ex,ey,6.2,3.6,0,0,6.3); g.fill();
    g.fillStyle=o.eye?('#'+o.eye.toString(16).padStart(6,'0')):'#3a2a1c'; g.beginPath(); g.arc(ex+sd*-0.3,ey,2.9,0,6.3); g.fill();
    g.fillStyle='#050505'; g.beginPath(); g.arc(ex+sd*-0.3,ey,1.4,0,6.3); g.fill();
    g.fillStyle='rgba(255,255,255,0.8)'; g.fillRect(ex-1.5,ey-2,1.4,1.4);
    g.strokeStyle='rgba(20,10,6,0.85)'; g.lineWidth=o.female?2:1.4; g.beginPath(); g.ellipse(ex,ey-0.4,6.4,3.6,0,3.3,6.1); g.stroke();
    g.strokeStyle='rgba(30,20,12,0.9)'; g.lineWidth=2.6; g.beginPath(); g.moveTo(ex-sd*6,ey-8+sd*0.6); g.quadraticCurveTo(ex,ey-11,ex+sd*7,ey-7.5); g.stroke();
  });
  g.strokeStyle='rgba(70,35,25,0.45)'; g.lineWidth=1.4; g.beginPath(); g.moveTo(fx-2,fy-4); g.lineTo(fx-3.5,fy+9); g.quadraticCurveTo(fx,fy+12,fx+3.5,fy+9); g.stroke();
  g.fillStyle=o.female?'rgba(150,40,50,0.9)':'rgba(95,40,35,0.85)'; g.beginPath(); g.ellipse(fx,fy+19,7,o.female?3.2:2.2,0,0,6.3); g.fill();
  g.strokeStyle='rgba(40,12,10,0.8)'; g.lineWidth=1; g.beginPath(); g.moveTo(fx-7,fy+19); g.quadraticCurveTo(fx,fy+21.5,fx+7,fy+19); g.stroke();
  if(o.beard){ g.fillStyle='rgba(35,28,22,0.55)'; g.beginPath(); g.ellipse(fx,fy+25,22,11,0,0,3.14); g.fill(); g.fillRect(fx-22,fy+9,44,14); g.fillStyle=sh(1); g.beginPath(); g.ellipse(fx,fy+19,7,3,0,0,6.3); g.fill(); }
  if(o.glasses){ g.strokeStyle='rgba(10,10,10,0.9)'; g.lineWidth=1.6; [-1,1].forEach(sd=>g.strokeRect(fx+sd*11-7,fy-10,14,10)); g.beginPath(); g.moveTo(fx-4,fy-6); g.lineTo(fx+4,fy-6); g.stroke(); }
  const t=texSetup(new THREE.CanvasTexture(c)); t.wrapS=THREE.RepeatWrapping; FACES.set(k,t); return t;
}
function person(o){
  const g=new THREE.Group();
  const bd=o.build||1, fem=!!o.female, ht=o.height||1;
  const skinC=o.skin||0xc4a184, topC=o.top||0x888888, botC=o.bottom||0x333333, shoeC=o.shoe||0x1b1a19;
  const skinM=pmat(skinC), topM=pmat(topC,tFabric), botM=pmat(botC,tFabric), shoeM=pmat(shoeC);
  const faceM=new THREE.MeshLambertMaterial({map:faceTex(skinC,o)});
  const add=(par,geo,mat,x,y,z,sx,sy,sz)=>{ const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); if(sx!==undefined) m.scale.set(sx,sy,sz); par.add(m); return m; };
  const cyl=(rt,rb,h,n)=>pg('c'+rt+'_'+rb+'_'+h+'_'+n,()=>new THREE.CylinderGeometry(rt,rb,h,n||12));
  const sph=(r,w,h)=>pg('s'+r+'_'+w+'_'+h,()=>new THREE.SphereGeometry(r,w||14,h||10));
  const sw=fem?0.92:1;       // shoulder width
  /* torso group pivots at the waist; chest, neck, head and arms are inside it, so leaning bends the whole upper body */
  const torso=new THREE.Group(); torso.position.y=0.9; g.add(torso);
  add(torso,cyl(0.2*bd,0.165*bd,0.56,14),topM,0,0.29,0,1,1,0.64);                 // chest
  add(torso,sph(0.2*bd,14,8),topM,0,0.56,0,1*sw,0.28,0.64);                        // shoulder line
  add(torso,cyl(0.18*bd,0.19*bd,0.18,14),botM,0,0.02,0,1,1,0.66);                  // hips
  add(torso,cyl(0.186*bd,0.186*bd,0.04,14),pmat(0x201a14),0,0.12,0,1,1,0.67);      // belt
  if(fem) add(torso,sph(0.1,12,8),topM,0,0.36,0.04,1.5,0.8,0.6);
  add(torso,cyl(0.055,0.065,0.12,10),skinM,0,0.64,0);                                // neck
  add(torso,cyl(0.07,0.06,0.05,10),topM,0,0.6,0.005,1.15,1,1.1);                      // collar
  /* head */
  const head=new THREE.Group(); head.position.set(0,0.66,0); torso.add(head);
  const hr=fem?0.108:0.115;
  const skull=add(head,pg('skull',()=>{ const gg=new THREE.SphereGeometry(1,28,18); return gg; }),faceM,0,0.115,0,hr,hr*1.14,hr*1.06);
  add(head,sph(0.06,10,8),skinM,0,0.0,0.035,fem?1.05:1.3,1.0,1.15);                   // jaw
  add(head,sph(0.018,8,6),skinM,0,0.105,0.118,1,1.15,1.3);                            // nose
  [-1,1].forEach(sd=>add(head,sph(0.026,8,6),skinM,sd*0.112,0.105,-0.005,0.55,1.1,0.9));  // ears
  const hairC=o.hair!==undefined?o.hair:null; const nbefore=head.children.length;
  if(hairC!==null){
    const hm=pmat(hairC);
    const long=o.long;
    add(head,pg('hairtop',()=>new THREE.SphereGeometry(1,22,14,0,6.2832,0,1.62)),hm,0,0.135,-0.012,hr*1.08,hr*1.15,hr*1.1);
    if(long){ add(head,sph(1,14,10),hm,0,0.03,-0.055,hr*1.0,hr*1.5,hr*0.62); [-1,1].forEach(sd=>add(head,sph(1,10,8),hm,sd*hr*0.98,0.0,-0.01,0.03,0.12,0.075)); }
    if(o.bun) add(head,sph(0.05,10,8),hm,0,0.22,-0.11);
  }
  if(o.cap){
    const cm=pmat(o.cap);
    add(head,pg('capdome',()=>new THREE.SphereGeometry(1,20,10,0,6.2832,0,1.6)),cm,0,0.15,-0.004,hr*1.1,hr*1.1,hr*1.12);
    add(head,pg('capbrim',()=>new THREE.CylinderGeometry(1,1,0.012,18,1,false,-1.5,3.0)),cm,0,0.152,0.07,0.115,1,0.16).rotation.x=-0.05;
  }
  for(let i=nbefore;i<head.children.length;i++) head.children[i].userData.acc=true;
  /* arms: pivot at the shoulder, sleeve then forearm then hand */
  const limb=(x,y,r,len,mat)=>{ const p=new THREE.Group(); p.position.set(x,y,0); return p; };
  const mkArm=sd=>{
    const p=new THREE.Group(); p.position.set(sd*0.255*bd*sw,0.5,0); torso.add(p);
    add(p,sph(0.063*bd,10,8),(o.bareArms?skinM:topM),0,0,0);
    const bare=o.bareArms; const sleeveM=bare?skinM:topM;
    add(p,cyl(0.062*bd,0.052*bd,0.3,10),sleeveM,0,-0.16,0);
    const fore=new THREE.Group(); fore.position.set(0,-0.31,0); p.add(fore);
    add(fore,cyl(0.05*bd,0.042*bd,0.28,10),(bare||o.shortSleeve)?skinM:topM,0,-0.14,0);
    add(fore,sph(0.048,10,8),skinM,0,-0.3,0.005,1,1.25,0.8);
    return p;
  };
  const armL=mkArm(-1), armR=mkArm(1);
  /* legs: pivot at the hip */
  const mkLeg=sd=>{
    const p=new THREE.Group(); p.position.set(sd*0.095*bd,0.9,0); g.add(p);
    const lm=o.bare?skinM:botM;
    add(p,cyl(0.098*bd,0.07*bd,0.44,12),lm,0,-0.23,0);
    add(p,sph(0.068*bd,10,8),lm,0,-0.45,0.004);
    add(p,cyl(0.066*bd,0.052*bd,0.42,12),lm,0,-0.66,0);
    add(p,sph(1,12,8),shoeM,0,-0.855,0.045,0.062,0.052,0.14);
    return p;
  };
  const legL=mkLeg(-1), legR=mkLeg(1);
  if(ht!==1) g.scale.setScalar(ht);
  g.visible=false; scene.add(g);
  const pr={g:g,legL:legL,legR:legR,armL:armL,armR:armR,head:head,torso:torso,faceM:faceM};
  if(typeof RIG!=='undefined') RIG.register(pr,o);
  return pr;
}

/* declared here (not where they are first assigned) because the code is split across files */
var HD,HDC,CD,copA,copB;

