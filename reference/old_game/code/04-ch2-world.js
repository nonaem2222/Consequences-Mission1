/* ===== js/04-ch2-world.js ===== */
'use strict';
/* FILE: js/04-ch2-world.js
   World: house on the road, the fork, apartment, rich house, black walls, loot, van interior, sky
   All js files share one global scope and must load in numbered order (see index.html and README.md). */
/* ---------- chapter 2: the house on the road (world) ---------- */
const HZ={x:-15,z:-700,stopZ:-682,gateZ:-748,footZ:-775};
const G={got:{gps:false,phone:false,flash:false},gps:false,flash:false,stopped:false,auto:false,done:false,bat:10,phoneDead:false,searched:0,flashT:0,endSaid:false,alertT:0,hintT:0,mapT:0,pol:false,polAuto:false,shout:false,turned:false,inn:false,slept:false,sleeping:false,cot:false,day:false,passed:false,cs3:false,far:false};
function colK(x1,x2,z1,z2,k){ const c=col(x1,x2,z1,z2); c[k]=true; return c; }
// invisible walls: on foot you cannot go past the gas station, or past the house. Only the van gets you further.
const footWall1=colK(-34,33,-420.3,-419.7,'foot'); footWall1.hint='The road is far too long to walk. Take the van.';
const footWall2=colK(-34,33,HZ.footZ-0.3,HZ.footZ+0.3,'foot'); footWall2.hint='On foot, there is no way forward. Take the van.'; footWall2.note=true;
// the van cannot pass the house until the story part is done
const gateCol=colK(-34,33,HZ.gateZ-0.3,HZ.gateZ+0.3,'van'); gateCol.note=true;

// extra forest along the long road (own seeded generator so the original world stays identical)
(function(){
  let s=424242; const r2=()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; };
  for(let i=0;i<150;i++){
    const side=r2()>0.5?1:-1, x=2+side*(6.5+r2()*30), z=-430-r2()*400, k=0.8+r2()*0.9;
    if(x>-26&&x<-5&&z<-684&&z>-716) continue;
    const c=new THREE.Mesh(coneGeo,treeMat); c.position.set(x,2.9*k,z); c.scale.set(k,k,k); scene.add(c);
    const t=new THREE.Mesh(trunkGeo,trunkMat); t.position.set(x,0.8*k,z); t.scale.set(k,k,k); scene.add(t);
    const h=0.7*k; col(x-h,x+h,z-h,z+h);
  }
})();

// the house (door faces the road, which is to the east)
let houseL;
(function(){
  const x0=HZ.x, z0=HZ.z, xe=x0+4.5, xw=x0-4.5, zn=z0-4, zs=z0+4;
  box(mFloor,9,0.2,8,x0,-0.1,z0);
  box(mCeil,9.6,0.2,8.6,x0,3.1,z0);
  wallZ(xe,zn,z0-0.7); wallZ(xe,z0+0.7,zs); box(mWall,0.3,0.8,1.4,xe,2.6,z0);
  wallZ(xw,zn,zs); wallX(zn,xw,xe); wallX(zs,xw,xe);
  const rl=sb(mDark,5.4,0.2,9.4,x0-2.3,3.9,z0); rl.rotation.z=0.33;
  const rr=sb(mDark,5.4,0.2,9.4,x0+2.3,3.9,z0); rr.rotation.z=-0.33;
  box(mConc,3,0.05,6,xe+1.8,0.025,z0,{tile:3}); // path to the door
  // rug, desk (GPS), cabinet (flashlight), bed + nightstand (phone), couch
  sb(F1(0x3a2a2a),3,0.02,2,x0,0.01,z0);
  sb(mWood,1.8,0.8,0.9,-17.6,0.4,-697.5); col(-18.5,-16.7,-697.95,-697.05);
  sb(mWood,0.6,1.0,1.8,-19.1,0.5,-700.5); col(-19.4,-18.8,-701.4,-699.6);
  sb(mMetal,2.0,0.4,1.0,-14.5,0.2,-703.3); sb(F1(0x80887c),1.9,0.14,0.9,-14.5,0.45,-703.3); col(-15.5,-13.5,-703.8,-702.8);
  sb(mWood,0.5,0.5,0.5,-12.5,0.25,-703.4); col(-12.75,-12.25,-703.65,-703.15);
  sb(F1(0x4a3a30),2.0,0.5,0.8,-15,0.25,-696.6); sb(F1(0x4a3a30),2.0,0.5,0.15,-15,0.65,-696.28); col(-16,-14,-697,-696.2);
  // a lit window on the south wall and a warm light inside
  sb(B1(0xcfa860),1.2,0.9,0.05,x0-2,1.7,zs+0.17);
  houseL=new THREE.PointLight(0xffd9a0,0.85,13,1.3); houseL.position.set(x0+0.5,2.4,z0); scene.add(houseL);
  sb(B1(0xf0d890),0.22,0.1,0.22,x0+0.5,2.95,z0);
})();

// GPS screen and wired-in flashlight on the van dashboard (hidden until installed)
const gpsMesh=new THREE.Group(); gpsMesh.visible=false; van.add(gpsMesh);
sb(F1(0x15171a),0.3,0.2,0.05,0.18,1.27,-1.34,gpsMesh); sb(B1(0x6fd08a),0.24,0.14,0.012,0.18,1.27,-1.31,gpsMesh); sb(F1(0x15171a),0.04,0.12,0.04,0.18,1.15,-1.34,gpsMesh);
const flashMesh=new THREE.Group(); flashMesh.visible=false; van.add(flashMesh);
sb(F1(0xc9b040),0.05,0.05,0.22,-0.05,1.14,-1.28,flashMesh); sb(B1(0xc43020),0.012,0.012,0.35,-0.05,1.0,-1.45,flashMesh);
function applyG(){ gpsMesh.visible=G.gps&&!G.sedan; flashMesh.visible=G.flash&&!G.sedan; gateCol.off=G.done; }
function houseItems(){
  [['h1','gps',-17.6,0.8,-697.5],['h2','flash',-19.0,1.0,-700.2],['h3','phone',-12.5,0.5,-703.4],['h4','watch',-14.0,0.52,-703.3],['h5','ring',-14.4,0.5,-696.6]].forEach(a=>addWI({id:a[0],t:a[1],x:a[2],y:a[3],z:a[4]}));
  // 10 to 20 dollars, split across three random hiding spots
  const spots=[[-15.8,0.5,-696.5],[-17.1,0.8,-697.9],[-14.5,0.03,-702.2],[-11.2,0.03,-696.7],[-18.9,1.0,-699.2]];
  for(let i=spots.length-1;i>0;i--){ const j=(Math.random()*(i+1))|0, t=spots[i]; spots[i]=spots[j]; spots[j]=t; }
  const total=10+((Math.random()*11)|0), parts=[2,2,2];
  for(let r=total-6;r>0;r--) parts[(Math.random()*3)|0]++;
  parts.forEach((amt,i)=>addWI({id:'c'+(i+1),t:'cash',x:spots[i][0],y:spots[i][1],z:spots[i][2],amt:amt}));
}


/* ---------- chapter 2b: the fork (roads, apartment, rich house, black walls, loot) ---------- */
G.branch=''; G.lootGen=false; G.torchOn=false; G.torchCharge=35;
const FORK={z:-830,entZ:-858,tailZ:-1108,mergeZ:-1140};
const ROADS=[[2,-830,-40,-880],[-40,-880,-40,-1090],[-40,-1090,2,-1140],[2,-830,44,-880],[44,-880,44,-1090],[44,-1090,2,-1140],[2,-1140,2,-1500]];
let roadN=0;
function roadSeg(x1,z1,x2,z2,w){
  const len=Math.hypot(x2-x1,z2-z1), g=new THREE.PlaneGeometry(w,len,1,Math.max(2,Math.round(len/5))); g.rotateX(-Math.PI/2);
  const uv=g.attributes.uv; for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i),uv.getY(i)*len*0.1);
  const m=new THREE.Mesh(g,mRoad); m.position.set((x1+x2)/2,0.013+(roadN++%5)*0.0025,(z1+z2)/2); m.rotation.y=Math.atan2(x2-x1,z2-z1); scene.add(m);
}
ROADS.forEach(r=>roadSeg(r[0],r[1],r[2],r[3],r[0]===2&&r[2]===2?7:6));
[[-40,-880],[-40,-1090],[44,-880],[44,-1090]].forEach(p=>{ const m=new THREE.Mesh(new THREE.PlaneGeometry(6,6).rotateX(-Math.PI/2),mRoad); m.position.set(p[0],0.027,p[1]); scene.add(m); });
// dense forest and rock between the two roads, and the edges of the wider world
col(-12,16,FORK.tailZ,-856);
col(-110.2,-109.8,-1500,-800); col(109.8,110.2,-1500,-800); col(-110,-34,-800.2,-799.8); col(33,110,-800.2,-799.8); const endWall=col(-110,110,-1500.2,-1499.8);
const footWall3=colK(-110,110,-1170.3,-1169.7,'foot'); footWall3.hint='On foot, there is no way forward. Take the van.';
(function(){ // trees clear of roads and buildings
  let s=777001; const r2=()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; };
  const dseg=(px,pz,r)=>{ const dx=r[2]-r[0], dz=r[3]-r[1], t=Math.max(0,Math.min(1,((px-r[0])*dx+(pz-r[1])*dz)/(dx*dx+dz*dz))); return Math.hypot(px-(r[0]+t*dx),pz-(r[1]+t*dz)); };
  let n=0;
  for(let i=0;i<500&&n<190;i++){
    const x=-105+r2()*210, z=-840-r2()*650, k=0.8+r2()*0.9;
    if(ROADS.some(r=>dseg(x,z,r)<7)) continue;
    if(x>-80&&x<-48&&z>-1016&&z<-984) continue;
    if(x>50&&x<84&&z>-1016&&z<-984) continue;
    n++;
    const c=new THREE.Mesh(coneGeo,treeMat); c.position.set(x,2.9*k,z); c.scale.set(k,k,k); scene.add(c);
    const t=new THREE.Mesh(trunkGeo,trunkMat); t.position.set(x,0.8*k,z); t.scale.set(k,k,k); scene.add(t);
    const h=0.7*k; col(x-h,x+h,z-h,z+h);
  }
})();

/* wall helpers with door gaps or window holes */
function wallXG(z,x1,x2,gaps,win,h){
  h=h||3; const gw=win?1.6:1.4; let cur=x1;
  const piece=(a,b)=>{ if(b-a>0.01) box(mWall,b-a,h,0.3,(a+b)/2,h/2,z,{col:!win}); };
  gaps.slice().sort((a,b)=>a-b).forEach(c=>{
    piece(cur,c-gw/2); cur=c+gw/2;
    if(win){ box(mWall,gw,1.0,0.3,c,0.5,z); box(mWall,gw,h-2.1,0.3,c,(2.1+h)/2,z); } else box(mWall,gw,h-2.3,0.3,c,(2.3+h)/2,z);
  });
  piece(cur,x2); if(win) col(x1,x2,z-0.15,z+0.15);
}
function wallZG(x,z1,z2,gaps,h){
  h=h||3; const gw=1.4; let cur=z1;
  const piece=(a,b)=>{ if(b-a>0.01) box(mWall,0.3,h,b-a,x,h/2,(a+b)/2,{col:true}); };
  gaps.slice().sort((a,b)=>a-b).forEach(c=>{ piece(cur,c-gw/2); cur=c+gw/2; box(mWall,0.3,h-2.3,gw,x,(2.3+h)/2,c); });
  piece(cur,z2);
}
function furn(mat,w,h,d,x,z){ sb(mat,w,h,d,x,h/2,z); col(x-w/2,x+w/2,z-d/2,z+d/2); return [x,h,z]; }

/* ---- the apartment: three identical floors built far off to the side, linked by stairs ---- */
const APT={ox:[300,400,500],oz:-1000,door:[-52.2,-1000],rooms:[]};
const APT_ALL=[];
const PIECES={bed:[[2.0,0.45,1.1,F1(0x80887c)],[0.5,0.5,0.5,mWood]],kitchen:[[1.8,0.9,0.7,mMetal],[1.0,0.75,1.0,mWood]],living:[[2.0,0.5,0.8,F1(0x4a3a30)],[0.9,0.45,0.9,mWood]],bath:[[1.2,0.9,0.6,F1(0xbdbdb2)],[0.6,0.5,0.6,mMetal]]};
const PTYPES=['bed','kitchen','living','bath'];
(function(){
  box(mFacade,20,9.6,20,-64,4.8,-1000,{tile:16,col:true}); sb(mDark,20.6,0.4,20.6,-64,9.8,-1000);
  box(mConc,12,0.05,5,-46,0.025,-1000,{tile:3}); sb(B1(0xffe9a8),0.08,2.2,1.1,-53.95,1.1,-1000);
  mkPlaque(-53.9,2.9,-1000,Math.PI/2,'APARTMENTS');
  for(let fl=0;fl<3;fl++){
    const ox=APT.ox[fl], oz=APT.oz, list=[];
    box(mFloor,26,0.2,18,ox,-0.1,oz); box(mCeil,26,0.2,18,ox,3.1,oz);
    wallZ(ox-13,oz-9,oz+9); wallZ(ox+13,oz-9,oz+9);
    wallXG(oz-9,ox-13,ox+13,[ox-6.5,ox+6.5],true); wallXG(oz+9,ox-13,ox+13,[ox-6.5,ox+6.5],true);
    wallXG(oz-2,ox-13,ox+13,[ox-6.5,ox+6.5],false); wallXG(oz+2,ox-13,ox+13,[ox-6.5,ox+6.5],false);
    wallZ(ox,oz-9,oz-2); wallZ(ox,oz+2,oz+9);
    sb(F1(0x2a2e2e),26,0.02,4,ox,0.01,oz);
    [[0,0],[1,0],[0,1],[1,1]].forEach((rc,ri)=>{
      const x1=ox-13+rc[0]*13, x2=x1+13, north=rc[1]===0, z1=north?oz-9:oz+2, z2=z1+7, cx=(x1+x2)/2, cz=(z1+z2)/2;
      const P2=PIECES[PTYPES[(ri+fl)%4]];
      const a=furn(P2[0][3],P2[0][0],P2[0][1],P2[0][2],cx-3,cz), b=furn(P2[1][3],P2[1][0],P2[1][1],P2[1][2],cx+3,cz);
      const room={x1:x1,x2:x2,z1:z1,z2:z2,cx:cx,cz:cz,floor:fl,win:[cx,north?oz-9:oz+9,north?-1:1],spots:[a,b]};
      list.push(room); APT_ALL.push(room);
    });
    APT.rooms.push(list);
    mkPlaque(ox+12.8,2.3,oz-1.1,-Math.PI/2,fl<2?'STAIRS UP':'ROOF LOCKED');
    if(fl>0) mkPlaque(ox+12.8,2.3,oz+1.1,-Math.PI/2,'STAIRS DOWN');
    mkPlaque(ox-12.8,2.3,oz,Math.PI/2,fl===0?'EXIT':'FLOOR '+(fl+1));
    sb(B1(0xcfe6ff),1.2,0.06,0.3,ox-6,2.95,oz); sb(B1(0xcfe6ff),1.2,0.06,0.3,ox+6,2.95,oz);
  }
})();
function aptAction(){
  if(F.cut||F.locked||UI.open||MG.on||!F.walk||F.van) return '';
  if(!F.apt){ return (!F.store&&Math.hypot(P.x-APT.door[0],P.z-APT.door[1])<2.6)?'enter':''; }
  const ox=APT.ox[F.apt-1], oz=APT.oz;
  if(F.apt===1&&Math.hypot(P.x-(ox-12.2),P.z-oz)<1.6) return 'exit';
  if(F.apt<3&&Math.hypot(P.x-(ox+12.2),P.z-(oz-1.1))<1.15) return 'up';
  if(F.apt>1&&Math.hypot(P.x-(ox+12.2),P.z-(oz+1.1))<1.15) return 'down';
  return '';
}
function aptPrompt(a){ return {enter:'E  Go inside',exit:'E  Leave the building',up:'E  Go up the stairs',down:'E  Go down the stairs'}[a]; }
function aptDo(a){
  F.locked=true; F.cut='aptgo'; $('prompt').hidden=true; ghost.visible=false; SI.active=false; sfxClick(); sfxCreak(1.0,0.1);
  const f=$('fade'); f.style.background='#000'; f.style.transition='opacity 0.7s linear'; f.style.opacity=1;
  after(0.9,()=>{
    const oz=APT.oz;
    if(a==='enter'){ F.apt=1; P.x=APT.ox[0]-11.2; P.z=oz; P.yaw=-Math.PI/2; say('Nobody has walked these halls in a long time.','inner',3400); }
    else if(a==='exit'){ F.apt=0; P.x=-51.0; P.z=-1000; P.yaw=-Math.PI/2; }
    else if(a==='up'){ F.apt++; P.x=APT.ox[F.apt-1]+10.8; P.z=oz+1.1; P.yaw=Math.PI/2; }
    else if(a==='down'){ F.apt--; P.x=APT.ox[F.apt-1]+10.8; P.z=oz-1.1; P.yaw=Math.PI/2; }
    P.pitch=0; SI.site=''; F.cut=''; F.locked=false;
    f.style.transition='opacity 0.9s linear'; f.style.opacity=0; saveNow(true);
  });
}

/* ---- the rich house ---- */
const MAN={x0:57,x1:77,z0:-1008,z1:-992,rooms:[]};
const MAN_SPOTS={Lv:[],K:[],S:[],Bd:[]};
(function(){
  box(mFloor,20,0.2,16,67,-0.1,-1000); box(mCeil,20,0.2,16,67,3.1,-1000);
  wallZG(57,-1008,-992,[-1004]); wallZ(77,-1008,-992);
  wallXG(-1008,57,77,[62,72],true); wallXG(-992,57,77,[62,72],true);
  wallZG(67,-1008,-992,[-1004,-996]); wallXG(-1000,57,77,[62,72],false);
  sb(mDark,21,0.4,17,67,3.4,-1000); sb(mDark,21,0.9,0.3,67,3.9,-1008.4); sb(mDark,21,0.9,0.3,67,3.9,-991.6);
  box(mConc,13,0.05,2.4,50.5,0.025,-1004,{tile:3}); sb(B1(0xf0d890),0.2,0.12,0.2,56.7,2.5,-1004); mkPlaque(56.8,2.9,-1004,-Math.PI/2,'WELCOME');
  sb(F1(0x5a2a2a),8,0.02,6,62,0.01,-1004); sb(F1(0x2a3a5a),8,0.02,6,72,0.01,-1004); sb(F1(0x2a4a3a),8,0.02,6,62,0.01,-996); sb(F1(0x4a3a2a),8,0.02,6,72,0.01,-996);
  const sofa=furn(F1(0x6a2a2a),2.2,0.5,0.9,60,-1006.8), tbl=furn(mWood,1.0,0.4,1.0,63.8,-1006.2);
  const cA=furn(mMetal,4.0,0.9,0.7,72,-1007.3), isl=furn(mWood,1.6,0.8,1.0,72,-1002.8);
  const dsk=furn(mWood,2.2,0.8,0.8,60.5,-993.3), cab=furn(mWood,0.6,1.0,1.8,57.7,-996);
  const bed=furn(F1(0xb9b6a6),2.0,0.45,1.1,73.5,-993.4), ns=furn(mWood,0.5,0.5,0.5,75.4,-993.4);
  MAN_SPOTS.Lv.push(sofa,tbl); MAN_SPOTS.K.push([70.8,0.9,-1007.3],[73.2,0.9,-1007.3],isl); MAN_SPOTS.S.push([59.6,0.8,-993.3],[61.4,0.8,-993.3],cab); MAN_SPOTS.Bd.push(bed,ns);
  MAN.rooms.push({x1:57,x2:67,z1:-1008,z2:-1000,win:[62,-1008,-1]},{x1:67,x2:77,z1:-1008,z2:-1000,win:[72,-1008,-1]},{x1:57,x2:67,z1:-1000,z2:-992,win:[62,-992,1]},{x1:67,x2:77,z1:-1000,z2:-992,win:[72,-992,1]});
})();
function inMansion(){ return !F.apt&&P.x>MAN.x0-0.5&&P.x<MAN.x1+0.5&&P.z>MAN.z0-0.5&&P.z<MAN.z1+0.5; }

/* ---- the black walls with white sparks (The Something sealed the road you did not take) ---- */
const BW={L:[],R:[],on:''};
function mkBW(zone,x1,x2,z,cz1,cz2){
  // No wall to see: the road looks open. The collider is only there so The Something can stop you.
  const c=col(x1,x2,cz1,cz2); c.off=true; c.sm=true;
  BW[zone].push({g:{visible:false},c:c,pts:[]});
}
mkBW('L',-110,-12,FORK.entZ,FORK.entZ,FORK.entZ+12); mkBW('L',-110,-12,FORK.tailZ,FORK.tailZ-12,FORK.tailZ);
mkBW('R',16,110,FORK.entZ,FORK.entZ,FORK.entZ+12); mkBW('R',16,110,FORK.tailZ,FORK.tailZ-12,FORK.tailZ);
function sealZone(zone){ // zone = the road you did NOT take
  ['L','R'].forEach(z=>BW[z].forEach(b=>{ const on=z===zone; b.g.visible=false; b.c.off=!on; }));
  BW.on=zone;
}
function setBranch(b){ G.branch=b; sealZone(b==='L'?'R':b==='R'?'L':''); }

/* ---- loot (randomised) ---- */
function shuf(a){ for(let i=a.length-1;i>0;i--){ const j=(Math.random()*(i+1))|0, t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
function lootAt(id,t,s,amt){ addWI({id:id,t:t,x:s[0],y:s[1],z:s[2],amt:amt}); }
function genLoot(){
  G.lootGen=true;
  // apartment: 12 rooms, little in each room, but it adds up. $65-120 in cash, a hand flashlight, batteries, a few cans.
  const all=[]; APT_ALL.forEach(r=>r.spots.forEach(s=>all.push({s:s,fl:r.floor})));
  shuf(all);
  const take=(pred)=>{ const i=all.findIndex(pred); return all.splice(i<0?0:i,1)[0].s; };
  lootAt('ap_torch','torch',take(o=>o.fl>=1));
  for(let i=0;i<3;i++) lootAt('ap_bat'+i,'battery',take(()=>true));
  ['soup','peaches','crackers','bandage'].forEach((t,i)=>lootAt('ap_f'+i,t,take(()=>true)));
  const tot=65+((Math.random()*56)|0), parts=[5,5,5,5,5,5,5,5];
  for(let r=tot-40;r>0;r--) parts[(Math.random()*8)|0]++;
  parts.forEach((amt,i)=>lootAt('ap_c'+i,'cash',take(()=>true),amt));
  // rich house: $40-120 in cash, a few valuables, medicine and food. Fewer things, but each is worth more.
  const pool=shuf([].concat(MAN_SPOTS.Lv,MAN_SPOTS.K,MAN_SPOTS.S,MAN_SPOTS.Bd));
  const pick=(list)=>{ const c=list.filter(s=>pool.indexOf(s)>=0); const s=c.length?c[(Math.random()*c.length)|0]:pool[0]; pool.splice(pool.indexOf(s),1); return s; };
  lootAt('mn_f0','ham',pick(MAN_SPOTS.K)); lootAt('mn_f1','juice',pick(MAN_SPOTS.K));
  lootAt('mn_m0','medkit',pick([].concat(MAN_SPOTS.S,MAN_SPOTS.Bd))); lootAt('mn_m1','pills',pick([].concat(MAN_SPOTS.S,MAN_SPOTS.Bd)));
  lootAt('mn_v0','necklace',pick([].concat(MAN_SPOTS.Bd,MAN_SPOTS.S,MAN_SPOTS.Lv))); lootAt('mn_v1','earrings',pick([].concat(MAN_SPOTS.Bd,MAN_SPOTS.S,MAN_SPOTS.Lv)));
  const t2=40+((Math.random()*81)|0), p2=[6,6,6,6];
  for(let r=t2-24;r>0;r--) p2[(Math.random()*4)|0]++;
  p2.forEach((amt,i)=>lootAt('mn_c'+i,'cash',pool.splice(0,1)[0],amt));
}

// van interior: seats, dashboard, wheel, pillars, roof liner (so the cab is visible from inside)
const VSEAT=[[-0.5,-0.7],[0.5,-0.7],[-0.5,0.4],[0.5,0.4]];
const vanWheel=new THREE.Group(), vanL=new THREE.PointLight(0xffd9a0,0,4.5,1.2);
(function(){
  const dk=F1(0x2e2a24), cl=F1(0x4a4236), sm=F1(0x3a3028), blk=F1(0x141414), tape=F1(0x8a8582), bag=F1(0x4a3c2a), roll=F1(0x5c3434), cool=F1(0x33505c), coolL=F1(0x24404a);
  sb(cl,1.8,0.05,3.0,0,0.42,0,van); sb(cl,1.8,0.05,2.9,0,2.02,-0.1,van);
  sb(cl,0.05,0.7,2.8,-0.92,0.82,-0.1,van); sb(cl,0.05,0.7,2.8,0.92,0.82,-0.1,van); sb(dk,1.8,1.7,0.05,0,1.25,1.2,van);
  sb(dk,1.84,0.32,0.5,0,0.95,-1.35,van); sb(dk,1.84,0.38,0.05,0,0.6,-1.52,van);
  [-0.88,0.88].forEach(x=>{
    sb(dk,0.08,0.92,0.08,x,1.57,-1.55,van);
    sb(dk,0.06,0.06,2.8,x,1.99,-0.1,van);
    sb(dk,0.06,0.82,0.08,x,1.58,0.05,van);
    sb(dk,0.06,0.82,0.08,x,1.58,1.17,van);
  });
  sb(dk,1.84,0.08,0.2,0,1.98,-1.55,van);
  sb(blk,0.3,0.1,0.04,0,1.85,-1.5,van);
  sb(B1(0x9fd8a0),0.08,0.04,0.02,-0.65,1.0,-1.09,van); sb(B1(0xe0a040),0.08,0.04,0.02,-0.35,1.0,-1.09,van);
  VSEAT.forEach(p=>{ sb(sm,0.5,0.14,0.5,p[0],0.5,p[1]+0.1,van); sb(sm,0.5,0.62,0.12,p[0],0.88,p[1]+0.38,van); });
  [[0,0.17,0.34,0.04],[0,-0.17,0.34,0.04]].forEach(a=>sb(blk,a[2],a[3],0.04,a[0],a[1],0,vanWheel)); [-0.17,0.17].forEach(x=>sb(blk,0.04,0.34,0.04,x,0,0,vanWheel)); sb(blk,0.1,0.1,0.05,0,0,0,vanWheel);
  vanWheel.position.set(-0.5,1.15,-1.0); vanWheel.rotation.x=-0.8; van.add(vanWheel); sb(blk,0.05,0.05,0.16,-0.5,1.12,-1.06,van);
  vanL.position.set(0,1.8,-0.3); van.add(vanL);
  sb(dk,0.03,0.16,0.03,0,1.62,-1.46,van);
  sb(F1(0x15120e),0.26,0.07,0.04,0,1.73,-1.4,van);
  sb(B1(0x7c93a0),0.22,0.045,0.01,0,1.73,-1.378,van);
  sb(dk,0.01,0.16,0.01,0.1,1.62,-1.39,van);
  sb(F1(0x3a6e3a),0.05,0.08,0.02,0.1,1.5,-1.39,van);
  sb(F1(0x1a1814),0.3,0.1,0.05,0,0.9,-1.075,van);
  sb(B1(0x050505),0.2,0.02,0.01,0,0.925,-1.048,van);
  [-0.08,0,0.08].forEach(x=>sb(B1(0xcac2a8),0.025,0.02,0.012,x,0.88,-1.049,van));
  sb(F1(0xd8d2c0),0.09,0.12,0.09,0.36,1.17,-1.32,van);
  sb(B1(0x151208),0.16,0.12,0.012,0.45,0.95,-1.096,van);
  sb(B1(0xcfc3a0),0.13,0.09,0.014,0.45,0.95,-1.089,van);
  VSEAT.forEach(p=>sb(F1(0x22201a),0.42,0.02,0.42,p[0],0.458,p[1]-0.35,van));
  vJunk.push(sb(tape,0.2,0.008,0.14,-0.5,0.574,-0.68,van));
  vJunk.push(sb(tape,0.14,0.008,0.2,-0.5,0.578,-0.55,van));
  sb(dk,0.03,0.03,0.26,-0.86,1.9,-0.4,van); sb(dk,0.03,0.08,0.03,-0.86,1.94,-0.5,van); sb(dk,0.03,0.08,0.03,-0.86,1.94,-0.3,van);
  vJunk.push(sb(bag,0.5,0.22,0.3,-0.35,0.555,0.98,van));
  vJunk.push(sb(roll,0.6,0.16,0.22,0.3,0.535,1.0,van));
  vJunk.push(sb(cool,0.4,0.28,0.3,0,0.585,1.0,van));
  vJunk.push(sb(coolL,0.42,0.04,0.32,0,0.745,1.0,van)); vInM={dk:dk,cl:cl,sm:sm};
})();
// sky
const bgCol=new THREE.Color(0x0c1210);
scene.background=bgCol; scene.fog=new THREE.Fog(0x0c1210,1.5,19);
const moon=new THREE.Mesh(new THREE.CircleGeometry(7,10),new THREE.MeshBasicMaterial({color:0xdce6ff,fog:false})); scene.add(moon);
const starGeo=new THREE.BufferGeometry(); const sp=[];
for(let i=0;i<170;i++){ const a=rnd()*Math.PI*2, e=0.12+rnd()*1.3; sp.push(Math.cos(a)*Math.cos(e)*180,Math.sin(e)*180,Math.sin(a)*Math.cos(e)*180); }
starGeo.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));
const stars=new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xaab4d0,size:2,sizeAttenuation:false,fog:false})); scene.add(stars);


