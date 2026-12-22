/* ===== js/03-ch1-world-items.js ===== */
'use strict';
/* FILE: js/03-ch1-world-items.js
   World: crash site, black figure, gas station, store, old rusty van, item list IT, ST, world items W
   All js files share one global scope and must load in numbered order (see index.html and README.md). */
/* ---------- chapter 1: "What was that?" ---------- */
const CH={treeX:6.6,treeZ:-294.5,ghostZ:-298,doorX:16.9,doorZ:-396};
const crumple=sb(F1(0x56625d),1.7,0.8,0.5,0,1.0,-2.0,car); crumple.rotation.x=-0.7; crumple.visible=false;
const smoke=new THREE.Group(); smoke.visible=false; car.add(smoke);
const smokeP=[];
for(let i=0;i<7;i++){
  const m=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.5,0.5),new THREE.MeshBasicMaterial({color:0x8a9490,transparent:true,opacity:0.3,depthWrite:false}));
  smoke.add(m); smokeP.push({m:m,ph:i/7});
}
// the black figure with white eyes (faces +z, toward the oncoming car)
const ghost=new THREE.Group(); ghost.visible=false; scene.add(ghost);
const ghostEyes=new THREE.Group();
(function(){
  const m=ps1(new THREE.MeshBasicMaterial({color:0x000000}));
  const add=(g,mat,x,y,z,to)=>{ const o=new THREE.Mesh(g,mat); o.position.set(x,y,z); (to||ghost).add(o); return o; };
  /* tapered limb from point a to point b, radius r0 at a and r1 at b */
  const limb=(a,b,r0,r1)=>{ const A=new THREE.Vector3(...a), d=new THREE.Vector3(...b).sub(A), o=add(new THREE.CylinderGeometry(r1,r0,d.length(),8),m,0,0,0);
    o.position.copy(A).addScaledVector(d,0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()); add(new THREE.SphereGeometry(r1,8,6),m,...b); };
  const torso=add(new THREE.CylinderGeometry(0.3,0.15,1.3,10),m,0,1.95,0); torso.scale.z=0.55;
  add(new THREE.SphereGeometry(0.3,10,8),m,0,2.58,0).scale.set(1,0.45,0.55);
  limb([0,2.6,0],[0,2.75,0.03],0.08,0.07);
  add(new THREE.SphereGeometry(0.2,14,12),m,0,2.9,0.02).scale.set(0.9,1.3,0.95);
  [-1,1].forEach(q=>{
    limb([q*0.12,1.35,0],[q*0.17,0.7,0.04],0.12,0.07); limb([q*0.17,0.7,0.04],[q*0.19,0.02,0],0.07,0.04);
    limb([q*0.29,2.55,0],[q*0.45,1.75,-0.03],0.075,0.05); limb([q*0.45,1.75,-0.03],[q*0.5,0.95,0.08],0.05,0.035);
    for(let i=0;i<4;i++) limb([q*0.5,0.95,0.08],[q*(0.44+i*0.05),0.55+Math.abs(i-1.5)*0.07,0.12],0.022,0.006); });
  const em=ps1(new THREE.MeshBasicMaterial({color:0xffffff,fog:false}));
  const halo=new THREE.MeshBasicMaterial({color:0xcfe4ff,transparent:true,opacity:0.22,fog:false,depthWrite:false,blending:THREE.AdditiveBlending});
  [-1,1].forEach(q=>{ const e=add(new THREE.SphereGeometry(0.045,10,8),em,q*0.072,0,0.02,ghostEyes); e.scale.set(1.25,0.6,0.6); e.rotation.z=q*0.25;
    add(new THREE.SphereGeometry(0.085,10,8),halo,q*0.072,0,0.02,ghostEyes).scale.set(1.3,0.8,0.6); });
  ghostEyes.position.set(0,2.93,0.17); ghost.add(ghostEyes);
})();
// the tree
(function(){
  const bark=F1(0x2a2018), leaf=F1(0x15261c);
  sb(bark,1.2,11,1.2,CH.treeX,5.5,CH.treeZ);
  col(CH.treeX-0.6,CH.treeX+0.6,CH.treeZ-0.6,CH.treeZ+0.6);
  const c1=new THREE.Mesh(new THREE.ConeGeometry(4.2,8,6),leaf); c1.position.set(CH.treeX,12,CH.treeZ); scene.add(c1);
  const c2=new THREE.Mesh(new THREE.ConeGeometry(3.2,6,6),leaf); c2.position.set(CH.treeX,16,CH.treeZ); scene.add(c2);
})();
// more forest around the end of the road (no random calls, so the earlier scenery is unchanged)
for(let i=0;i<46;i++){
  const side=i%2?1:-1, x=2+side*(9+((i*53)%25)), z=-340-((i*29)%130), s2=0.8+((i*17)%9)/10;
  if(x>5.5&&x<34&&z<-372&&z>-416) continue;
  const c=new THREE.Mesh(coneGeo,treeMat); c.position.set(x,2.9*s2,z); c.scale.set(s2,s2,s2); scene.add(c);
  const t=new THREE.Mesh(trunkGeo,trunkMat); t.position.set(x,0.8*s2,z); t.scale.set(s2,s2,s2); scene.add(t);
  { const h=0.7*s2; col(x-h,x+h,z-h,z+h); }
}
// the gas station
let gasL, gasSign;
(function(){
  box(mConc,18,0.06,26,16,0.03,-392,{tile:4});
  const roofY=4.6;
  sb(F1(0x8a2a22),9,0.4,7.4,12,roofY+0.2,-390);
  sb(B1(0xeef3d6),8.4,0.06,6.8,12,roofY-0.02,-390);
  [[8.2,-393.2],[15.8,-393.2],[8.2,-386.8],[15.8,-386.8]].forEach(p=>{ sb(mDark,0.3,roofY,0.3,p[0],roofY/2,p[1]); col(p[0]-0.2,p[0]+0.2,p[1]-0.2,p[1]+0.2); });
  [[10,-390],[14,-390]].forEach(p=>{
    sb(F1(0xa8322a),0.8,1.6,0.5,p[0],0.8,p[1]); sb(B1(0x9fd8a0),0.5,0.25,0.04,p[0],1.25,p[1]+0.27); sb(B1(0x9fd8a0),0.5,0.25,0.04,p[0],1.25,p[1]-0.27);
    col(p[0]-0.5,p[0]+0.5,p[1]-0.35,p[1]+0.35);
  });
  sb(F1(0x6c6a5c),9,3.6,7,22.5,1.8,-398); sb(mDark,9.4,0.3,7.4,22.5,3.95,-398);
  col(18,27,-401.5,-394.5);
  sb(B1(0xdcd29a),0.08,1.6,4.2,17.96,1.9,-399.4);
  sb(B1(0xffe9a8),0.08,2.2,1.1,17.96,1.1,CH.doorZ); sb(mDark,0.12,2.3,0.12,17.95,1.15,CH.doorZ-0.65); sb(mDark,0.12,2.3,0.12,17.95,1.15,CH.doorZ+0.65);
  sb(mDark,0.3,10,0.3,6.8,5,-381); col(6.6,7.0,-381.2,-380.8);
  const tex=mkTex(128,64,(g,w,h)=>{
    g.fillStyle='#e9b94a'; g.fillRect(0,0,w,h); g.fillStyle='#b3261e'; g.fillRect(0,0,w,14); g.fillRect(0,h-8,w,8);
    g.fillStyle='#1a1410'; g.font='bold 34px "Courier New",monospace'; g.textAlign='center'; g.fillText('GAS',64,46);
    g.fillStyle='#f4ecc0'; g.font='bold 11px "Courier New",monospace'; g.fillText('OPEN',64,11);
  });
  gasSign=ps1(new THREE.MeshBasicMaterial({map:tex,fog:false}));
  sb(gasSign,4.2,2.4,0.35,6.8,10.8,-381);
  gasL=new THREE.PointLight(0xfff0c8,1.2,26,1.2); gasL.position.set(12,4.0,-390); scene.add(gasL);
  // edges of the walkable world
  col(-34.2,-33.8,-800,-249); col(32.8,33.2,-800,-249); col(-34,33,-249.2,-248.8);
})();

// the thing that stands by the road
const something=new THREE.Group(); something.visible=false; scene.add(something);
(function(){ const m=B1(0x000000); sb(m,0.34,1.5,0.2,0,1.1,0,something); sb(m,0.22,0.3,0.2,0,2.0,0,something); sb(m,0.07,1.5,0.07,-0.3,1.0,0,something); sb(m,0.07,1.5,0.07,0.3,1.0,0,something); sb(m,0.12,0.8,0.12,-0.1,0.4,0,something); sb(m,0.12,0.8,0.12,0.1,0.4,0,something); })();

// the store interior (built far off to the side so it never shows from the road)
const S={x:200,z:-396}; let storeL;
const man=BARNEY(person({top:0x6b5d3f,bottom:0x3a3d44,skin:0xb89a82,hair:0xd5d5d0,cap:0x5a2a22}));
(function(){
  const x0=S.x,z0=S.z;
  box(mConc,12,0.06,8,x0,0.03,z0,{tile:3}); box(mDark,12,0.1,8,x0,3,z0);
  wallX(z0-4,x0-6,x0+6); wallX(z0+4,x0-6,x0+6); wallZ(x0-6,z0-4,z0+4); wallZ(x0+6,z0-4,z0+4);
  [[-1.5,-3.2],[1.5,-3.2],[-1.5,0.4],[1.5,0.4]].forEach((p,i)=>{ const w=i<2?3:2.6; sb(mWood,w,1.7,0.5,x0+p[0],0.85,z0+p[1]); col(x0+p[0]-w/2,x0+p[0]+w/2,z0+p[1]-0.3,z0+p[1]+0.3); sb(B1(0x8a6a40),w*0.8,0.2,0.3,x0+p[0],1.4,z0+p[1]+0.25); sb(B1(0x6a8a6a),w*0.6,0.2,0.3,x0+p[0],0.8,z0+p[1]+0.25); });
  box(mWood,1,1.05,4.6,x0+3.6,0.52,z0,{col:true}); sb(mDark,0.5,0.3,0.45,x0+3.6,1.2,z0-1.2); sb(B1(0x9fd8a0),0.3,0.1,0.02,x0+3.4,1.3,z0-1.2);
  sb(F1(0x2a2a2a),0.35,0.22,0.5,x0+3.6,1.16,z0+1);
  sb(B1(0xffe9a8),0.06,2.2,1.1,x0-5.9,1.1,z0); sb(F1(0x8a2a22),0.1,0.5,4,x0-5.9,2.7,z0+2.5);
  sb(B1(0xeef3d6),1.6,0.06,0.3,x0,2.93,z0);
  storeL=new THREE.PointLight(0xffe6b0,0,17,1.1); storeL.position.set(x0,2.6,z0); scene.add(storeL);
  man.g.position.set(x0+4.9,0,z0-0.6); man.g.rotation.y=-Math.PI/2;
})();
// the old man's backup van (parked behind the store, front toward -z)
let vGlass,vHood,sedanG=null,sedanIn=null,sedanOn=false,vInM=null; const vShell=[],vJunk=[]; const van=new THREE.Group(); van.position.set(30,0,-389); scene.add(van);
(function(){
  const r=F1(0x7a4a2a), r2=F1(0x4a2a18);
  vHood=sb(r,2.0,0.75,0.7,0,0.725,-1.95,van); // hood: always visible, seen through the windshield
  // exterior shell: hidden while sitting inside so the interior is visible
  vShell.push(sb(r,2.0,0.9,3.9,0,0.8,0.35,van), sb(r,1.9,0.8,1.6,0,1.65,-0.8,van), sb(r,2.0,1.1,2.8,0,1.75,1.0,van));
  vGlass=sb(B1(0x0a1214),1.7,0.5,0.05,0,1.6,-1.62,van); vShell.push(sb(r2,0.6,0.3,0.05,0.6,1.3,2.42,van)); vShell.push(sb(r2,0.9,0.25,2.0,-1.01,1.0,0.8,van));
  [[-1,-1.4],[1,-1.4],[-1,1.4],[1,1.4]].forEach(w=>sb(mDark,0.3,0.7,0.7,w[0],0.35,w[1],van));
  sb(B1(0xfff2c0),0.3,0.2,0.05,-0.7,0.85,-2.32,van); sb(B1(0xfff2c0),0.3,0.2,0.05,0.7,0.85,-2.32,van);
})();
const vanCol=col(28.7,31.3,-391.4,-386.6);
{ const cg=new THREE.Group(); cg.position.set(-1.04,0,-1.2); van.add(cg);
  sb(vShell[1].material,0.06,1.45,1.1,0,1.18,0.55,cg); sb(B1(0x0a1214),0.07,0.34,0.85,0,1.72,0.55,cg); sb(F1(0x15171a),0.08,0.05,0.16,-0.02,1.2,0.95,cg);
  CD={g:cg,a:0,t:0}; }
const IT={keys:{n:'Van keys',c:0xb8b09a,d:[0.05,0.03,0.12]},peaches:{n:'Canned peaches',c:0xd8a040,d:[0.1,0.12,0.1],f:26,h:6},crackers:{n:'Crackers',c:0xc9a45a,d:[0.14,0.04,0.2],f:14,h:0},water:{n:'Water',c:0x6a9ab8,d:[0.08,0.2,0.08],f:8,h:3},soup:{n:'Tomato soup',c:0xa83228,d:[0.1,0.12,0.1],f:22,h:4},choc:{n:'Chocolate bar',c:0x4a2a1a,d:[0.08,0.02,0.18],f:10,h:2},bandage:{n:'Bandage',c:0xe0dcd0,d:[0.14,0.03,0.08],f:0,h:20},cash:{n:'Cash',c:0x5a8a4a,d:[0.16,0.02,0.09],f:0,h:0},watch:{n:'Gold watch',c:0xd8b848,d:[0.06,0.02,0.06],f:0,h:0,v:30},ring:{n:'Silver ring',c:0xd8dce0,d:[0.03,0.02,0.03],f:0,h:0,v:20},torch:{n:'Hand flashlight',c:0xd8c040,d:[0.05,0.05,0.2],f:0,h:0},battery:{n:'Batteries',c:0x4a7a9a,d:[0.08,0.04,0.08],f:0,h:0},medkit:{n:'Medkit',c:0xc43a30,d:[0.2,0.08,0.14],f:0,h:50},pills:{n:'Painkillers',c:0xe0e0d8,d:[0.06,0.1,0.06],f:0,h:25},ham:{n:'Canned ham',c:0xd08090,d:[0.12,0.1,0.12],f:30,h:6},juice:{n:'Bottled juice',c:0xe08830,d:[0.07,0.2,0.07],f:12,h:4},necklace:{n:'Pearl necklace',c:0xf0ece0,d:[0.1,0.02,0.1],f:0,h:0,v:35},earrings:{n:'Diamond earrings',c:0xd0e8f8,d:[0.04,0.02,0.04],f:0,h:0,v:25},gps:{n:'GPS unit',c:0x6fb07a,d:[0.14,0.05,0.1],f:0,h:0},flash:{n:'Flashlight',c:0xd8c040,d:[0.05,0.05,0.22],f:0,h:0},phone:{n:'Phone',c:0x9fb8c8,d:[0.09,0.03,0.17],f:0,h:0},charger:{n:'Phone charger',c:0x2e2e32,d:[0.08,0.04,0.1],f:0,h:0},cattreat:{n:'Cat treats',c:0xd05a7a,d:[0.1,0.14,0.07],f:0,h:0}};
const ST={money:0,hp:55,food:42,bar:[null,null,null],bag:[null,null,null,null,null],sel:-1,fit:null};
/* fitness: s = strength, c = cardio (levels 0-4) */
function newFit(){ const a=()=>({lv:0,prog:0,done:[],left:0,rest:0}); return {s:a(),c:a(),sta:100,ran:0,tired:false}; }
function fit(){ return ST.fit||(ST.fit=newFit()); }
function maxHp(){ return 100+20*fit().s.lv; }
function maxSta(){ return 100+25*fit().c.lv; }
function tough(d){ return d*(1-fit().s.lv*0.07); }
function fitRun(dt){ if((G.camp|0)<14) return true; const f=fit(); if(f.tired) return false; f.ran=T; f.sta-=8*dt; if(f.sta<=0){ f.sta=0; f.tired=true; } return true; }
function fitText(){
  if((G.camp|0)<14) return '';
  const f=fit(), mmss=v=>Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0');
  return [['STRENGTH',f.s],['CARDIO',f.c]].map(a=>{ const q=a[1]; return a[0]+' LV '+q.lv+(q.lv<4?'  ('+q.prog+'/'+fitNeed(q)+' workouts)':'  MAX')+'\n  '+(q.rest>0?'resting '+mmss(q.rest):q.left>0?q.done.length+'/3 done, '+mmss(q.left)+' left':'window open'); }).join('\n');
}
function fitNeed(q){ return q.lv<2?2:3; }
const VS=[null,null,null,null,null,null,null,null];
const UI={open:false,cur:null,van:false}, W=[]; let CUR=null;
function addWI(w){ const d=IT[w.t].d; w.m=sb(F1(IT[w.t].c),d[0],d[1],d[2],w.x,w.y+d[1]/2,w.z); W.push(w); }
function rmWI(k){ scene.remove(W[k].m); W.splice(k,1); }
function initWorldItems(){ while(W.length) rmWI(0); [['a1','soup',S.x+3.6,1.05,S.z+0.4],['a2','choc',S.x-1.5,1.7,S.z-2.95],['a3','bandage',S.x+1.5,1.7,S.z+0.15]].forEach(a=>addWI({id:a[0],t:a[1],x:a[2],y:a[3],z:a[4]})); houseItems(); genLoot(); }


