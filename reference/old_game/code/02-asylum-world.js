/* ===== js/02-asylum-world.js ===== */
'use strict';
/* FILE: js/02-asylum-world.js
   World: cell, corridor, patient room, yard, fence, road, forest, the car
   All js files share one global scope and must load in numbered order (see index.html and README.md). */
/* ---------- level: cell, corridor, patient room ---------- */
box(mFloor,3,0.2,34,0,-0.1,-15);
box(mFloor,5,0.2,5,4,-0.1,-4);
box(mFloor,5,0.2,8,-4,-0.1,-14);
box(mCeil,3,0.2,34,0,3.1,-15);
box(mCeil,5,0.2,5,4,3.1,-4);
box(mCeil,5,0.2,8,-4,3.1,-14);

wallZ(1.5,2,-2.5); wallZ(1.5,-3.5,-32);
box(mWall,0.3,0.8,1.0,1.5,2.6,-3);
wallZ(-1.5,2,-13); wallZ(-1.5,-15,-32);
box(mWall,0.3,0.6,2,-1.5,2.7,-14);
wallX(2,-1.5,1.5);
wallX(-1.5,1.5,6.5); wallX(-6.5,1.5,6.5); wallZ(6.5,-6.5,-1.5);
wallX(-10,-6.5,-1.5); wallX(-18,-6.5,-1.5); wallZ(-6.5,-18,-10);

// decorative ward doors
[-9,-15,-21,-27].forEach(z=>{ box(mDoor,0.08,2.3,1.0,1.31,1.15,z,{tile:1}); });
[-22,-28].forEach(z=>{ box(mDoor,0.08,2.3,1.0,-1.31,1.15,z,{tile:1}); });
[-5,-9.5].forEach(z=>{ box(mMetal,0.1,1.2,0.5,-1.3,0.7,z); });

// name plaques over the doors: "[Name]'s asylum"
function mkPlaque(x,y,z,ry,text){
  const c=document.createElement('canvas'); c.width=256; c.height=64; const g=c.getContext('2d');
  const tex=new THREE.CanvasTexture(c); tex.magFilter=tex.minFilter=THREE.NearestFilter; tex.generateMipmaps=false;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(0.95,0.24),ps1(new THREE.MeshBasicMaterial({map:tex,color:0xb8b8aa})));
  m.position.set(x,y,z); m.rotation.y=ry; scene.add(m);
  const pl={set:function(t){
    g.fillStyle='#14110d'; g.fillRect(0,0,256,64); g.strokeStyle='#8a826c'; g.lineWidth=3; g.strokeRect(2,2,252,60);
    g.textAlign='center'; g.textBaseline='middle'; g.fillStyle='#d9d4c3';
    let fs=30; do{ g.font=fs+'px "Special Elite","Courier New",monospace'; fs-=2; }while(g.measureText(t).width>232&&fs>10);
    g.fillText(t,128,34); tex.needsUpdate=true;
  }};
  pl.set(text); return pl;
}
[[-9,'Marta'],[-15,'Cornelius'],[-21,'Ines'],[-27,'Tobias']].forEach(d=>mkPlaque(1.33,2.65,d[0],-Math.PI/2,d[1]+'’s asylum'));
[[-22,'Odile'],[-28,'Wren'],[-14,'Dorian']].forEach(d=>mkPlaque(-1.33,d[0]===-14?2.7:2.65,d[0],Math.PI/2,d[1]+'’s asylum'));
const cellPlaques=[mkPlaque(1.33,2.6,-3,-Math.PI/2,'?????’s asylum'),mkPlaque(1.67,2.6,-3,Math.PI/2,'?????’s asylum')];

// cell furniture
sb(mMetal,1.0,0.35,2.0,5.7,0.18,-4.3);
sb(F1(0x6d7468),0.9,0.12,1.9,5.7,0.42,-4.3);
sb(F1(0xb9b6a6),0.6,0.1,0.35,5.7,0.52,-3.5);
sb(F1(0x8fa0a8),0.9,0.1,1.2,5.7,0.52,-4.7);
sb(F1(0xbdbdb2),0.45,0.4,0.5,2.2,0.2,-6.1);
sb(F1(0xbdbdb2),0.4,0.2,0.4,3.1,0.9,-6.15);
const tally=new THREE.Mesh(new THREE.PlaneGeometry(2.4,2.4),mTally); tally.position.set(4.6,1.45,-6.33); scene.add(tally);

// cell door (hinge on the north end of the gap, swings into the corridor)
const cellDoorPivot=new THREE.Group(); cellDoorPivot.position.set(1.5,0,-2.5); scene.add(cellDoorPivot);
sb(mDoor,0.1,2.3,1.0,0,1.15,-0.5,cellDoorPivot);
const cellDoorCol=col(1.35,1.65,-3.5,-2.5);

// exit door (propped open)
const facadeCol1=null;
box(mFacade,29.25,9,0.5,-15.375,4.5,-32,{tile:16,col:true});
box(mFacade,29.25,9,0.5,15.375,4.5,-32,{tile:16,col:true});
box(mFacade,1.5,6.6,0.5,0,5.7,-32,{tile:16});
const exitDoor=new THREE.Group(); exitDoor.position.set(-0.75,0,-32.2); scene.add(exitDoor);
sb(mDoor,1.5,2.4,0.1,0.75,1.2,0,exitDoor);
exitDoor.rotation.y=1.5;

// patient room furniture
sb(mMetal,1.0,0.4,2.0,-5.8,0.2,-16.6);
sb(F1(0x80887c),0.9,0.12,1.9,-5.8,0.46,-16.6);
sb(mMetal,0.6,2.0,0.5,-6.1,1.0,-10.5);
const floaters=[];
[[0.5,0.04,0.35,0x9ea4a2],[0.14,0.14,0.14,0xd8d4c8],[0.45,0.12,0.3,0xb9b6a6],[0.3,0.3,0.05,0x6d7468]].forEach((s,i)=>{
  const m=sb(F1(s[3]),s[0],s[1],s[2],-4+Math.cos(i*1.7)*1.4,1.4,-14+Math.sin(i*1.7)*1.4);
  floaters.push({m:m,ph:i*1.9,r:1.1+i*0.25});
});

// corridor chair (falls over when the player passes)
const chair=new THREE.Group(); chair.position.set(0.95,0,-19); scene.add(chair);
sb(mWood,0.42,0.05,0.42,0,0.45,0,chair); sb(mWood,0.42,0.5,0.05,0,0.72,-0.2,chair);
[[-0.18,-0.18],[0.18,-0.18],[-0.18,0.18],[0.18,0.18]].forEach(p=>sb(mWood,0.05,0.45,0.05,p[0],0.22,p[1],chair));
let chairFall=-1;

/* ---------- level: yard, fence, road ---------- */
const ground=new THREE.Mesh((()=>{ const g=new THREE.PlaneGeometry(240,240,60,60); g.rotateX(-Math.PI/2); const uv=g.attributes.uv; for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)*60,uv.getY(i)*60); return g; })(),mGrass);
ground.position.y=-0.05; scene.add(ground);
const road=new THREE.Mesh((()=>{ const g=new THREE.PlaneGeometry(7,770,2,154); g.rotateX(-Math.PI/2); const uv=g.attributes.uv; for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i),uv.getY(i)*77); return g; })(),mRoad);
road.position.set(2,0.01,-445); scene.add(road);
box(mConc,4,0.06,28,0,0.02,-46,{tile:4});

function wireGeo(len,h){ const g=new THREE.PlaneGeometry(len,h); const uv=g.attributes.uv; for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)*len/0.4,uv.getY(i)*h/0.4); return g; }
function fenceRun(x1,z1,x2,z2){
  const len=Math.hypot(x2-x1,z2-z1), alongX=Math.abs(z2-z1)<0.01;
  const m=new THREE.Mesh(wireGeo(len,4),mWire); m.position.set((x1+x2)/2,2,(z1+z2)/2);
  if(!alongX) m.rotation.y=Math.PI/2; scene.add(m);
  const n=Math.max(1,Math.round(len/3));
  for(let i=0;i<=n;i++){ const t=i/n; sb(mDark,0.14,4.3,0.14,lerp(x1,x2,t),2.15,lerp(z1,z2,t)); }
  sb(mDark,alongX?len:0.08,0.08,alongX?0.08:len,(x1+x2)/2,4.05,(z1+z2)/2);
}
fenceRun(-22,-62,-1.2,-62); fenceRun(1.2,-62,22,-62);
fenceRun(-22,-32.4,-22,-62); fenceRun(22,-32.4,22,-62);
col(-22,22,-62.1,-61.9); col(-22.1,-21.9,-62,-32.4); col(21.9,22.1,-62,-32.4);
const upperGap=new THREE.Mesh(wireGeo(2.4,2.1),mWire); upperGap.position.set(0,2.95,-62); scene.add(upperGap);
const flap=new THREE.Group(); flap.position.set(0,1.9,-62); scene.add(flap);
const flapMesh=new THREE.Mesh(wireGeo(2.4,1.9),mWire); flapMesh.position.y=-0.95; flap.add(flapMesh);
flap.rotation.x=-0.18;
const bentPost=sb(mDark,0.14,4.3,0.14,0,2.15,-62); bentPost.visible=false;
// invisible limits beyond the fence
col(-16.1,-15.9,-110,-62); col(15.9,16.1,-110,-62); col(-16,16,-96.1,-95.9);

// yard props
function bench(x,z,ry){ const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=ry; scene.add(g); sb(mWood,1.6,0.08,0.45,0,0.45,0,g); sb(mWood,1.6,0.4,0.06,0,0.72,-0.22,g); sb(mDark,0.08,0.45,0.4,-0.7,0.22,0,g); sb(mDark,0.08,0.45,0.4,0.7,0.22,0,g); col(x-0.9,x+0.9,z-0.4,z+0.4); }
bench(-8,-40,0.3); bench(9,-46,-0.4); bench(-12,-53,1.2);
function lampPost(x,z){ sb(mDark,0.12,4.6,0.12,x,2.3,z); sb(B1(0xe8d9a0),0.5,0.14,0.5,x,4.6,z); col(x-0.2,x+0.2,z-0.2,z+0.2); }
lampPost(-6.5,-38); lampPost(6.5,-38); lampPost(-6.5,-52); lampPost(6.5,-52);
(function deadTree(x,z){ const g=new THREE.Group(); g.position.set(x,0,z); scene.add(g); const m=F1(0x241c16); sb(m,0.5,3.2,0.5,0,1.6,0,g); const b1=sb(m,0.2,1.8,0.2,0.6,3.0,0,g); b1.rotation.z=-0.9; const b2=sb(m,0.18,1.5,0.18,-0.5,2.6,0.1,g); b2.rotation.z=0.8; col(x-0.4,x+0.4,z-0.4,z+0.4); })(-15,-45);

// forest along the road
const treeMat=F1(0x1c3125), trunkMat=F1(0x2a2018);
const coneGeo=new THREE.ConeGeometry(1.5,4.4,5), trunkGeo=new THREE.BoxGeometry(0.35,1.6,0.35);
for(let i=0;i<130;i++){
  const side=rnd()>0.5?1:-1;
  const x=2+side*(6.5+rnd()*30), z=-66-rnd()*270;
  const s=0.8+rnd()*0.9;
  const c=new THREE.Mesh(coneGeo,treeMat); c.position.set(x,2.9*s,z); c.scale.set(s,s,s); scene.add(c);
  const t=new THREE.Mesh(trunkGeo,trunkMat); t.position.set(x,0.8*s,z); t.scale.set(s,s,s); scene.add(t);
  { const h=0.7*s; col(x-h,x+h,z-h,z+h); }
}

// car (faces -z)
const car=new THREE.Group(); car.position.set(2,0,-69); scene.add(car);
(function(){
  const paint=F1(0x75867f), glass=F1(0x11171a), tire=F1(0x0d0d0d), seat=F1(0x4a3b32);
  sb(paint,1.8,0.2,4.2,0,0.4,0,car);
  sb(paint,1.8,0.45,1.3,0,0.7,-1.45,car);
  sb(paint,1.8,0.5,1.0,0,0.72,1.6,car);
  sb(paint,0.1,0.6,1.9,-0.85,0.75,0.1,car); sb(paint,0.1,0.6,1.9,0.85,0.75,0.1,car);
  sb(paint,1.7,0.08,1.9,0,1.75,0.1,car);
  [[-0.82,-0.82],[0.82,-0.82],[-0.82,1.0],[0.82,1.0]].forEach((p,i)=>sb(paint,0.07,0.92,0.07,p[0],1.3,i<2?-0.8:1.0,car));
  sb(F1(0x2a2e2e),1.7,0.3,0.5,0,0.95,-0.7,car);
  [[-0.45,0.55],[0.45,0.55]].forEach(p=>{ sb(seat,0.5,0.14,0.5,p[0],0.62,p[1],car); sb(seat,0.5,0.6,0.12,p[0],0.95,p[1]+0.28,car); });
  [[-0.9,-1.35],[0.9,-1.35],[-0.9,1.45],[0.9,1.45]].forEach(p=>sb(tire,0.2,0.62,0.62,p[0],0.31,p[1],car));
  sb(B1(0xf4ecc0),0.3,0.18,0.06,-0.6,0.75,-2.12,car); sb(B1(0xf4ecc0),0.3,0.18,0.06,0.6,0.75,-2.12,car);
  sb(B1(0x7a1810),0.3,0.14,0.06,-0.6,0.8,2.12,car); sb(B1(0x7a1810),0.3,0.14,0.06,0.6,0.8,2.12,car);
  const wheel=new THREE.Group(); wheel.position.set(-0.45,1.18,-0.38); wheel.rotation.x=-0.9; car.add(wheel);
  sb(mDark,0.46,0.04,0.04,0,0.2,0,wheel); sb(mDark,0.46,0.04,0.04,0,-0.2,0,wheel); sb(mDark,0.04,0.44,0.04,-0.22,0,0,wheel); sb(mDark,0.04,0.44,0.04,0.22,0,0,wheel);
  sb(B1(0xe6c95a),0.04,0.09,0.02,-0.36,1.08,-0.5,car);
})();
const carCol=col(1.05,2.95,-71.1,-66.9);


