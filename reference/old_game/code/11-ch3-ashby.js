/* ===== js/11-ch3-ashby.js ===== */
'use strict';
/* FILE: js/11-ch3-ashby.js
   Chapter 3/4: long road, cutscenes, the town of Ashby, Barney, rent, bed, will, police visit, chapter 4 chat + jumpscare, sleep
   All js files share one global scope and must load in numbered order (see index.html and README.md). */
/* ---------- chapter 3: the road beyond the checkpoint, and the long drive away ---------- */
(function(){
  const g=new THREE.PlaneGeometry(7,5100,2,100); g.rotateX(-Math.PI/2); const uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i),uv.getY(i)*510);
  const m=new THREE.Mesh(g,mRoad); m.position.set(2,0.011,-4050); scene.add(m);
  col(-50.2,-49.8,-5100,-1500); col(49.8,50.2,-5100,-3650); col(49.8,50.2,-3602,-1500); col(49.8,80,-3650.2,-3649.8); col(49.8,80,-3602.2,-3601.8); col(79.8,80.2,-3650,-3602); col(-60,60,-3290.2,-3289.8); col(-60,60,-6700.2,-6699.8);
  let sd=424242; const r3=()=>{ sd=(sd*1664525+1013904223)>>>0; return sd/4294967296; };
  const plant=(z0,z1,n,solid)=>{
    for(let i=0;i<n;i++){
      const side=r3()<0.5?-1:1, x=2+side*(6+r3()*40), z=z0+r3()*(z1-z0), k=0.8+r3()*0.9;
      if(solid&&z<-3680&&z>-4020) continue;
      const c=new THREE.Mesh(coneGeo,treeMat); c.position.set(x,2.9*k,z); c.scale.set(k,k,k); scene.add(c);
      const t=new THREE.Mesh(trunkGeo,trunkMat); t.position.set(x,0.8*k,z); t.scale.set(k,k,k); scene.add(t);
      if(solid){ const h=0.7*k; col(x-h,x+h,z-h,z+h); }
    }
  };
  plant(-1505,-1900,90,false); plant(-3300,-4800,170,true);
  // telephone poles along the far road, a sign that people live out here
  for(let z=-3330;z>-4800;z-=45){ if(z<-3680&&z>-4020) continue; sb(F1(0x3a2e22),0.22,7.2,0.22,-9,3.6,z); sb(F1(0x3a2e22),2.2,0.16,0.16,-9,6.8,z); }
  // distant hills
  for(let i=0;i<8;i++){ const h=new THREE.Mesh(new THREE.ConeGeometry(55+r3()*30,35+r3()*25,5),F1(0x2a3a30)); h.position.set((i%2?1:-1)*(75+r3()*40),14,-3500-i*170); scene.add(h); }
})();
const CS3={on:false,t:0,s1:false,s2:false,fd:false,m4:false,cx:0,cy:0,cz:0};
var CS4={auto:false,chat:false,node:'',busy:false,box:null,body:null,opts:null};
function cs3Start(remote){
  if(CS3.on||G.cs3) return;
  if(UI.open) closeInv();
  CS3.on=true; CS3.t=0; CS3.s1=false; CS3.fd=false; F.cut='cs3'; NET.vanM=null;
  CS3.cx=van.position.x+4; CS3.cy=2.5; CS3.cz=van.position.z+8; Vn.v=Math.max(Math.abs(Vn.v),8);
  if(!remote) netSend({t:'cs3'});
}
function cs3Update(dt){
  CS3.t+=dt; const t=CS3.t;
  Vn.v=Math.min(13.5,Vn.v+3.2*dt);
  van.rotation.y*=Math.max(0,1-dt*3); van.position.x+=(2-van.position.x)*Math.min(1,dt*1.5); van.position.z-=Vn.v*dt;
  seatPos(); setEngine(Math.max(0.03,0.2*(1-t/15)),0.25+Math.min(1,t/6)*0.8);
  if(t>1.2&&!CS3.s1){ CS3.s1=true; say(CS3.m4?'Keep driving. Do not think about it.':'Further. As far as this road will take me.','inner',3800); }
  if(CS3.m4&&t>5.5&&!CS3.s2){ CS3.s2=true; say('The road is getting darker. Or I am just tired.','inner',3800); }
  if(t>(CS3.m4?9:11)&&!CS3.fd){ CS3.fd=true; const f=$('fade'); f.style.background='#000'; f.style.transition='opacity 3.4s linear'; f.style.opacity=1; }
  if(t>(CS3.m4?13:15)) cs3Finish();
}
function cs3Camera(){
  if(!CS3.on) return;
  camera.position.set(CS3.cx,CS3.cy+CS3.t*0.1,CS3.cz); camera.lookAt(van.position.x,1.4,van.position.z);
  vGlass.visible=true; vShell.forEach(m=>{ m.visible=true; });
}
function cs3Finish(){
  if(CS3.m4){ cs4Finish(); return; }
  CS3.on=false; G.cs3=true; G.far=true; FARK=1;
  van.position.set(2,0,-3330); van.rotation.y=0; Vn.v=9; F.cut='van'; seatPos();
  setEngine(0.2,0.8);
  const f=$('fade'); f.style.transition='opacity 3.6s ease'; f.style.opacity=0;
  toast('Hours later...',false,4400); netG();
  after(4.6,()=>say('I stopped counting the hours a long time ago.','inner',4200));
  after(9.4,()=>say('Nothing behind me. Nothing ahead. Just the road.','inner',4200));
}

/* ---------- chapter 3b: the town of Ashby ---------- */
const TOWN={z0:-3690,z1:-3995};
const CAT={st:0,tr:0,open:false,col:null,lim:null,sign:[],rx:2,rz:-4122,px:-8.6,pz:-3886.6,ry:0,mt:3,bed:false,vs:false,auto:false};
G.cl=new Array(32).fill(null); G.will=false; G.wn=0; G.bdead=false; G.cop=false; G.ran=false; G.cs4=false; G.e4=false; G.e6=false; G.smnote=false; G.mats={}; G.shopDone=false; G.roadSkip=false; G.camp=0; G.hd=1; G.hl=false; G.vl=false; G.sedan=false; G.bm=0; G.bp=[]; G.bm2=false; G.brev=false; G.c5=false; G.paid=false; G.town=false; G.meetOld=false; G.rented=false; G.nights=0; G.owed=0; G.sleptT=false; G.chPlaced=false; G.charging=false; G.charged=false; G.chEver=false; G.pm=0; G.treats=0; G.clk=420; G.w1=false; G.w2=false;
const townL=new THREE.PointLight(0xffd9a0,0,26,1.2); scene.add(townL);
const PAWN={x1:11,x2:23,z1:-3782,z2:-3764,cx:17,cz:-3773};
const RENT={x1:-17,x2:-7,z1:-3888,z2:-3872,cx:-12,cz:-3880,rooms:[]};
const BED={x:-15.5,z:-3874};
const GRO={x1:11,x2:23,z1:-3754,z2:-3732,cx:17,cz:-3743};
const SOCK={x:-16.8,z:-3878};
function inRect(r,x,z){ return x>r.x1-0.4&&x<r.x2+0.4&&z>r.z1-0.4&&z<r.z2+0.4; }
function inRentHouse(){ return inRect(RENT,P.x,P.z); }
function inPawn(){ return inRect(PAWN,P.x,P.z); }
function inGroc(){ return inRect(GRO,P.x,P.z); }
function sayN(txt,kind,dur){ if(TALK.mute) return; const el=$('sub'); el.textContent=txt; el.className='sub '+(kind||'inner'); el.style.opacity=1; dur=dur>100?dur/1000:dur; subUntil=T+(dur||3.2); }
function mkSign(x,y,z,ry,w,h,text,bg,fg){
  const c=document.createElement('canvas'); c.width=256; c.height=Math.max(32,Math.round(256*h/w)); const g=c.getContext('2d');
  const tex=new THREE.CanvasTexture(c); tex.magFilter=tex.minFilter=THREE.NearestFilter; tex.generateMipmaps=false;
  g.fillStyle=bg; g.fillRect(0,0,c.width,c.height); g.strokeStyle=fg; g.lineWidth=4; g.strokeRect(3,3,c.width-6,c.height-6);
  g.fillStyle=fg; g.textAlign='center'; g.textBaseline='middle';
  let fs=Math.floor(c.height*0.6); do{ g.font='bold '+fs+'px "Courier New",monospace'; fs-=2; }while(g.measureText(text).width>c.width-24&&fs>8);
  g.fillText(text,c.width/2,c.height/2+2); tex.needsUpdate=true;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),ps1(new THREE.MeshBasicMaterial({map:tex})));
  m.position.set(x,y,z); m.rotation.y=ry; scene.add(m); return m;
}
function frontWall(x,z1,z2,dz,h){
  const a=dz-0.7, b=dz+0.7;
  box(mFacade,0.3,h,a-z1,x,h/2,(z1+a)/2,{tile:8,col:true});
  box(mFacade,0.3,h,z2-b,x,h/2,(b+z2)/2,{tile:8,col:true});
  box(mFacade,0.3,h-2.3,1.4,x,(2.3+h)/2,dz,{tile:8});
}
function decor(side,za,zb,depth,h,name,bg,fg){
  const z1=Math.min(za,zb), z2=Math.max(za,zb), cz=(z1+z2)/2, w=z2-z1;
  const x1=side==='R'?11:-7-depth, cx=x1+depth/2;
  box(mFacade,depth,h,w,cx,h/2,cz,{tile:14,col:true});
  sb(mDark,depth+0.6,0.4,w+0.6,cx,h+0.2,cz);
  const fx=side==='R'?10.96:-6.96, ry=side==='R'?-Math.PI/2:Math.PI/2;
  box(mDoor,0.08,2.3,1.0,fx,1.15,cz,{tile:1});
  mkSign(fx+(side==='R'?-0.03:0.03),3.7,cz,ry,Math.min(9,w-4),1.1,name,bg||'#26262c',fg||'#d9d4c3');
}
let elder, hale, gclerk, chgPlug, chgPhone, chgLedMat; const NPCS=[];
(function(){
  const h=3.4;
  // street furniture
  box(mConc,5.5,0.08,330,-4.25,0.03,-3850,{tile:4}); box(mConc,5.5,0.08,330,8.25,0.03,-3850,{tile:4});
  for(let z=-3705;z>-3990;z-=35){ lampPost(-5.6,z); lampPost(7.2,z); }
  mkSign(9,3.6,-3697,0,7,2,'WELCOME TO ASHBY','#1d2a22','#d9d4c3');
  sb(mDark,0.2,3.6,0.2,5.7,1.8,-3697); sb(mDark,0.2,3.6,0.2,12.3,1.8,-3697); col(5.5,5.9,-3697.2,-3696.8); col(12.1,12.5,-3697.2,-3696.8);
  const endC=col(-60,60,-4000.3,-3999.7); endC.hint='The road goes no further tonight.'; CAT.col=endC; CAT.lim=col(-60,60,-4260.3,-4259.7); CAT.lim.hint='That is far enough. The town is behind me.';
  CAT.sign.push(sb(F1(0xd8d2c0),7,0.5,0.2,2,0.8,-3999.5),sb(F1(0xc4501f),7,0.18,0.22,2,0.8,-3999.5));
  // decor buildings (solid, closed for now)
  decor('R',-3816,-3786,13,6,'DINER','#4a1c1c','#f0e0c0');
  decor('R',-3846,-3820,11,6,'POST OFFICE'); decor('R',-3884,-3850,15,9,'CHURCH','#202028','#c8c8d8');
  decor('R',-3916,-3888,12,6,'LIBRARY'); decor('R',-3956,-3922,12,6,'CAR SHOP','#1a2a40','#e8e0c0');
  decor('L',-3756,-3728,12,6,'HARDWARE'); decor('L',-3790,-3760,13,6,'THE LAST CALL','#2a1a30','#e0c8f0');
  decor('L',-3820,-3794,11,6,'CLINIC','#1a2a30','#c8f0e8'); decor('L',-3850,-3824,12,8,'HOTEL','#2a2418','#e6c75a');
  decor('L',-3920,-3896,11,6,'LAUNDRY');
  // the pawn shop (walk in)
  const z1=PAWN.z1, z2=PAWN.z2, cz=PAWN.cz;
  box(mFloor,12,0.2,18,17,-0.1,cz); box(mCeil,12.6,0.2,18.6,17,h+0.1,cz); sb(mDark,13,0.4,19,17,h+0.5,cz);
  frontWall(11,z1,z2,cz,h);
  box(mFacade,0.3,h,z2-z1,23,h/2,cz,{tile:8,col:true});
  box(mFacade,12,h,0.3,17,h/2,z1,{tile:8,col:true}); box(mFacade,12,h,0.3,17,h/2,z2,{tile:8,col:true});
  mkSign(10.9,3.7,cz,-Math.PI/2,9,1.2,'PAWN SHOP','#3a2a10','#e6c75a');
  box(mWood,1.2,1.05,17.4,19,0.52,cz,{col:true}); sb(F1(0x2a2218),1.4,0.08,17.6,19,1.07,cz);
  [[-6,0xd8b848],[-4.2,0xd8dce0],[-2,0xf0ece0],[0,0xd0e8f8],[2.5,0xd8b848],[5,0x9fb8c8],[7,0xc43a30]].forEach(g=>sb(B1(g[1]),0.2,0.12,0.2,18.8,1.17,cz+g[0]));
  box(mWood,0.5,2.2,17.6,22.6,1.1,cz);
  for(let i=0;i<16;i++) sb(F1([0x6a4a2a,0x4a5a6a,0x7a2a2a,0x5a6a4a][i%4]),0.3,0.4+((i*7)%5)*0.1,0.5,22.1,1.4+(i%2)*0.6,cz-8+i*1.05);
  mkSign(22.3,2.9,cz,-Math.PI/2,6,0.9,'WE BUY GOLD','#2a2010','#e6c75a');
  [[13,z1+0.6],[16.2,z1+0.6],[13,z2-0.6],[16.2,z2-0.6]].forEach(p=>{ box(mWood,2.4,1.2,0.5,p[0],0.6,p[1],{col:true}); sb(B1(0x7a8a9a),0.5,0.3,0.3,p[0],1.35,p[1]); });
  sb(B1(0xf0d890),1,0.06,0.3,17,h-0.05,cz);
  hale=person({top:0x5a4a3a,bottom:0x2a2a30,skin:0xc4a184,hair:0x3a3a3a}); hale.g.position.set(21.2,0,cz); hale.g.rotation.y=-Math.PI/2; hale.g.visible=true;
  { // the grocery (walk in)
    const gz1=GRO.z1, gz2=GRO.z2, gcz=GRO.cz;
    box(mFloor,12,0.2,22,17,-0.1,gcz); box(mCeil,12.6,0.2,22.6,17,h+0.1,gcz); sb(mDark,13,0.4,23,17,h+0.5,gcz);
    frontWall(11,gz1,gz2,gcz,h);
    box(mFacade,0.3,h,gz2-gz1,23,h/2,gcz,{tile:8,col:true});
    box(mFacade,12,h,0.3,17,h/2,gz1,{tile:8,col:true}); box(mFacade,12,h,0.3,17,h/2,gz2,{tile:8,col:true});
    mkSign(10.9,3.7,gcz,-Math.PI/2,9,1.2,'GROCERY','#1c3a22','#e6f0c8');
    box(mWood,1.2,1.05,12,20.8,0.52,gcz,{col:true}); sb(F1(0x2a2218),1.4,0.08,12.2,20.8,1.07,gcz);
    [14.2,17.0].forEach((x,r)=>{ box(mWood,0.9,1.5,13,x,0.75,gcz,{col:true});
      for(let i=0;i<13;i++) [-0.25,0.25].forEach((o,j)=>sb(B1([0xc8603a,0x6aa04a,0xd8b848,0x4a7aa0,0xa04a7a][(i*2+j+r)%5]),0.22,0.28,0.34,x+o,1.64,gcz-6+i)); });
    sb(B1(0xf0d890),1,0.06,0.3,17,h-0.05,gcz);
    gclerk=person({top:0x3a7a4a,bottom:0x2a2a30,skin:0xc9a98d,hair:0x6a5a40}); gclerk.g.position.set(22.2,0,gcz); gclerk.g.rotation.y=-Math.PI/2; gclerk.g.visible=true;
  }
  // the rented house
  const rz1=RENT.z1, rz2=RENT.z2;
  box(mFloor,10,0.2,16,-12,-0.1,-3880); box(mCeil,10.6,0.2,16.6,-12,h+0.1,-3880); sb(mDark,11,0.4,17,-12,h+0.5,-3880);
  frontWall(-7,rz1,rz2,-3880,h);
  box(mFacade,0.3,h,rz2-rz1,-17,h/2,-3880,{tile:8,col:true});
  box(mFacade,10,h,0.3,-12,h/2,rz2,{tile:8,col:true});
  wallXG(rz1,-17,-7,[-12],true,h);
  mkSign(-6.8,2.75,-3880,Math.PI/2,1.6,0.5,'No. 7','#1a1a14','#d9d4c3');
  { const hg=new THREE.Group(); hg.position.set(-7,0,-3880.7); scene.add(hg);
    sb(F1(0x5a4630),0.07,2.25,1.4,0,1.125,0.7,hg); sb(F1(0xcfc3a0),0.05,0.08,0.08,-0.06,1.05,1.2,hg); sb(F1(0xcfc3a0),0.05,0.08,0.08,0.06,1.05,1.2,hg);
    HD={g:hg,a:G.hd?1:0}; HDC=col(-7.15,-6.85,-3880.7,-3879.3); }
  sb(F1(0x3a2a2a),3,0.02,2,-12,0.01,-3880);
  sb(mMetal,2.1,0.35,1.2,BED.x,0.18,BED.z); sb(F1(0x80887c),2.0,0.14,1.1,BED.x,0.42,BED.z); sb(F1(0xb9b6a6),0.5,0.1,0.8,BED.x-0.7,0.54,BED.z);
  col(BED.x-1.1,BED.x+1.1,BED.z-0.6,BED.z+0.6);
  sb(mWood,1.2,0.75,0.9,-10.5,0.38,-3885); col(-11.1,-9.9,-3885.45,-3884.55);
  sb(mWood,0.6,1.6,1.4,-16.6,0.8,-3884); col(-16.9,-16.3,-3884.7,-3883.3);
  sb(B1(0xf0d890),1,0.06,0.3,-12,h-0.05,-3880);
  RENT.rooms.push({x1:-17,x2:-7,z1:rz1,z2:rz2,cx:-12,cz:-3880,floor:0,win:[-12,rz1,-1],spots:[]});
  // wall socket on a nightstand by the bed (phone charging spot)
  sb(mWood,0.5,0.5,0.5,-16.5,0.25,SOCK.z); col(-16.75,-16.25,SOCK.z-0.25,SOCK.z+0.25);
  sb(B1(0xcfc8b0),0.04,0.16,0.11,-16.82,0.95,SOCK.z);
  chgPlug=new THREE.Group(); chgPlug.position.set(-16.74,0.95,SOCK.z); scene.add(chgPlug);
  sb(F1(0x2a2a2a),0.1,0.07,0.06,0,0,0,chgPlug); sb(F1(0x222222),0.02,0.42,0.02,0.02,-0.25,0,chgPlug); chgPlug.visible=false;
  chgPhone=new THREE.Group(); chgPhone.position.set(-16.5,0.515,SOCK.z); scene.add(chgPhone);
  sb(F1(0x9fb8c8),0.17,0.03,0.09,0,0,0,chgPhone); chgLedMat=B1(0xe0a040); sb(chgLedMat,0.03,0.02,0.03,0.05,0.025,0,chgPhone); chgPhone.visible=false;
  // the old man, standing in front of the house
  elder=BARNEY(person({top:0x6b5d3f,bottom:0x3a3d44,skin:0xb89a82,hair:0xd5d5d0,cap:0x5a2a22}));
  elder.g.position.set(-4.6,0,-3880); elder.g.rotation.y=Math.PI/2; elder.g.visible=true;
  // police canvassing the street
  copA=person({top:0x1d2634,bottom:0x151b25,cap:0x10151d,skin:0xc9a98d}); copB=person({top:0x1d2634,bottom:0x151b25,cap:0x10151d,skin:0xbf9a80});
  // townsfolk: [x, from z, to z, shirt, trousers, skin, hair, two lines]
  [
    [9.8,-3712,-3905,0xa05050,0x2c2c3a,0xc9a98d,0x2a2018,['Evening. You are new here. Good. New faces keep a town awake.','Ashby is quiet. That is what everyone says they like about it.']],
    [-2.6,-3722,-3862,0x4a6a8a,0x3a3a44,0x8a6448,0x1a1a1a,['Do not mind the streetlights. They flicker. They always have.','If the diner is ever open, take the pie.']],
    [9.8,-3772,-3772,0x6a8a5a,0x3a3028,0xc9a98d,0x5a4a30,['Hale at the pawn shop buys anything shiny. Ask no questions, get none.','He does not smile. It is not personal.']],
    [-2.6,-3770,-3770,0xb09a50,0x2a2a2a,0xbf9a80,0x6a6a60,['I would not go in The Last Call tonight. Not for the company.','Come back tomorrow. It is friendlier by day.']],
    [9.8,-3830,-3730,0x7a5a8a,0x2c2c3a,0xc9a98d,0x2a2018,['Nobody asks where you came from in Ashby. That is why some of us came here.','The clinic is closed till morning. Try not to bleed.']],
    [-2.6,-3900,-3800,0x8a3a3a,0x3a4a5a,0x8a6448,0x1a1a1a,['Looking for work? Not tonight. Ask around tomorrow, people pay for odd jobs.','Everyone here works for someone. Nobody remembers who.']],
    [9.8,-3860,-3940,0x4a4a5a,0x2a2a30,0xc9a98d,0xd5d5d0,['Barney at the end of the street rents rooms. Fair man.','He has been here longer than the church. Longer than the street.']],
    [-2.6,-3945,-3945,0x5a8a8a,0x3a3a3a,0xbf9a80,0x3a2a20,['The library is shut. It is always shut.','The road past here? Do not drive it at night.']],
    [9.8,-3805,-3805,0xa08a5a,0x2a3a2a,0xc9a98d,0x2a2018,['Nice van. Or it was.','You look tired. Everybody in Ashby looks tired.']],
    [-2.6,-3835,-3735,0x6a6a8a,0x2a2a2a,0x8a6448,0x2a2018,['Good evening, stranger. Mind the dark corners. Everyone says it, nobody says why.','Stay on the lit side of the street.']]
  ].forEach((d,i)=>{
    const a={p:person({top:d[3],bottom:d[4],skin:d[5],hair:d[6]}),path:[],speed:1.35,running:false,ph:i*1.7,onDone:null,wait:0,lines:d[7],li:0,talk:0,x0:d[0],zA:d[1],zB:d[2]};
    a.p.g.position.set(d[0],0,d[1]);
    if(d[1]!==d[2]){
      a.path=[{x:a.x0,z:a.zB}];
      a.onDone=function(){ a.wait=1.5+Math.random()*5; const t=a.zA; a.zA=a.zB; a.zB=t; a.path=[{x:a.x0,z:a.zB}]; };
    } else a.p.g.rotation.y=(d[0]>0?-1:1)*Math.PI/2;
    NPCS.push(a);
  });
})();

function townAction(){
  if(F.cut||F.locked||UI.open||MG.on||!F.walk||F.van||F.apt||F.store||G.roadSkip||P.z>TOWN.z0+30||P.z<TOWN.z1-30) return '';
  if(G.rented&&Math.hypot(P.x-BED.x,P.z-BED.z)<2.2&&inRentHouse()) return 'bed';
  if(G.rented&&inRentHouse()&&Math.hypot(P.x-SOCK.x,P.z-SOCK.z)<1.8&&(G.chPlaced||G.charging||G.charged||hasItem('charger'))) return 'socket';
  if(CAT.st===3&&inRentHouse()&&Math.hypot(P.x-CAT.px,P.z-CAT.pz)<2.6) return 'cat';
  if(inGroc()&&P.x>18.2) return 'groc';
  if(inPawn()&&P.x>15.5) return 'pawn';
  if(Math.hypot(P.x+7,P.z+3880)<1.7) return 'hdoor';
  if(G.meetOld&&!G.bdead&&Math.hypot(P.x-elder.g.position.x,P.z-elder.g.position.z)<2.6) return 'elder';
  if(Math.hypot(P.x-10.0,P.z+3939)<2.6) return 'carshop';
  let bi=-1, bd=2.4;
  NPCS.forEach((a,i)=>{ const d=Math.hypot(P.x-a.p.g.position.x,P.z-a.p.g.position.z); if(d<bd){ bd=d; bi=i; } });
  return bi>=0?('npc'+bi):'';
}
function townPrompt(a){ if(a==='hdoor') return G.hl?'E  The door is locked     L  Unlock':G.hd?'E  Close the door':'E  Open the door     L  Lock'; if(a==='carshop') return 'E  Talk to the car shop owner'; if(a==='socket') return G.charged?'E  Take your phone (fully charged)':G.charging?'E  The phone is charging. Sleep to finish':hasItem('phone')?'E  Plug in your phone to charge':'E  Plug in the charger (you need the phone)'; return a==='bed'?'E  Sleep until morning     N  Nap':a==='groc'?'E  Talk to the grocer':a==='cat'?(hasItem('cattreat')&&G.treats>0?'E  Give him a treat':'E  Try to approach the cat'):a==='pawn'?'E  Talk to Hale':a==='elder'?(G.chEver&&!CAT.open?'E  Tell him you are going to look ahead':'E  Talk to Barney'):'E  Talk'; }
function townDo(){
  const a=townAction();
  if(a==='hdoor') hdoorDo();
  else if(a==='bed') bedDo();
  else if(a==='socket') socketDo();
  else if(a==='groc') openPawn('groc');
  else if(a==='cat') feedCat();
  else if(a==='carshop') carShop();
  else if(a==='pawn') openPawn();
  else if(a==='elder'&&G.brev&&!G.will) elderWill();
  else if(a==='elder'&&G.chEver&&!CAT.open) elderGo();
  else if(a==='elder'&&G.will&&!G.bdead){
    const d=Math.max(0,G.nights-G.wn), L=[['Sit with me a while, son. The house is quiet and I like the company.'],['I slept badly. Do not look so worried. Tell me about the road.'],['Whatever happens, the house is yours. Keep the lights on for me.']][Math.min(d,2)];
    D.el=((D.el||0)+1)%L.length; sayN(L[D.el],'voice',4200);
  }
  else if(a==='elder'){
    const L=['Rent is five dollars a day. Pay me in the morning and I never think about you.','Hale at the pawn shop pays fair. Mostly.','Get some sleep, son. Keep the lights on.'];
    D.el=((D.el||0)+1)%L.length; sayN(L[D.el],'voice',3600);
  }
  else if(a.indexOf('npc')===0){
    const n=NPCS[+a.slice(3)]; if(!n) return;
    sayN(n.lines[n.li%n.lines.length],'voice',4200); n.li++; n.wait=5; n.talk=T+4.5; sfxClick();
  }
}
function elderWill(){
  F.locked=false; F.cut='talk'; D.t=0; D.ty=Math.atan2(-(elder.g.position.x-P.x),-(elder.g.position.z-P.z)); $('prompt').hidden=true;
  const L=(t,txt,k,d)=>after(t,()=>sayN(txt,k||'voice',d||4.4));
  L(0,'You found it. All of it. I wondered how long you would take.');
  L(5.2,'So it was him. All those mornings.','inner',3.4);
  L(9.2,'Forgive an old man his sneaking, son. I did not know another way to give it.');
  L(14.4,'I did not do it to be kind. I did it because I am running out of days.',null,4.6);
  L(19.8,'Running out? He looks tired. I did not see it until now.','inner',4.0);
  L(24.4,'The doctors say a few months. Maybe less. No wife. No son. No friends, just connections.',null,5.0);
  L(30.0,'There is a difference. You learn it late.');
  L(35.0,'And then a man walks into my gas station with nothing, and tells me the truth. Most of it.',null,5.0);
  L(40.8,'I never asked about the asylum. I did not need to. I believe you, son.',null,4.6);
  L(46.4,'Everything I own goes to you when I am gone. The house, the land. It is in my will. Signed.',null,5.2);
  L(52.4,'I cannot take that. I only needed a place to sleep.','inner',4.0);
  L(57.0,'Hush. Now listen. They know the van. They know what you are driving.');
  L(62.4,'So here. Five thousand dollars. Take it.');
  after(63.6,()=>{ ST.money+=5000; drawHud(); tone('sine',1700,1700,0.08,0.07,0); tone('sine',2200,2200,0.1,0.07,0,0.07); toast('+$5000',true,3000); });
  L(67.4,'Go and buy the sedan. Thirty-five hundred. Drive something they have never seen.',null,5.2);
  L(73.6,'I do not know what to say.','inner',3.4);
  L(77.6,'Thank you, Barney. I mean it.','inner',3.6);
  L(82.0,'Do not thank me yet. I want one thing from you.');
  L(87.0,'Stay. Not forever. Just till the end. These are my last days, and I would rather not spend them alone.',null,6.2);
  L(94.0,'He has been alone in this town longer than I was in that asylum.','inner',4.6);
  L(99.4,'I will stay.','inner',3.0);
  after(103.4,()=>{ G.will=true; G.wn=G.nights; F.cut=''; netG(); toast('Barney gave you $5000. The sedan is at the car shop.',false,5200); saveNow(false); });
}
function copVisit(){
  G.cop=true; F.locked=false; F.cut='talk'; D.t=0; $('prompt').hidden=true;
  const cx=-6.0, cz=-3880, face=(a,x,z)=>{ a.g.position.set(x,0,z); a.g.rotation.y=Math.atan2(P.x-x,P.z-z); };
  D.ty=Math.atan2(-(cx-P.x),-(cz-P.z));
  const L=(t,txt,k,d)=>after(t,()=>sayN(txt,k||'inner',d||4.2));
  L(0,'A car outside. Then doors. They are going house to house.');
  L(5,'Someone gave them my name. Not my face. Only a name and a file.');
  L(10.4,'Stay calm. Do not look like a man with something to hide.',null,4.0);
  after(15,()=>{ G.hd=0; sfxThud(0.8,0); });
  after(15.9,()=>{ sfxThud(0.8,0); });
  after(16.8,()=>{ sfxThud(0.8,0); });
  L(17.2,'Police! Open the door, please!','voice',3.0);
  L(21,'My heart is in my throat. I open the door.',null,3.6);
  after(21.4,()=>{ G.hl=false; G.hd=1; sfxCreak(0.8,0.1); });
  after(24.6,()=>{ face(copA,cx,cz); face(copB,cx+0.9,cz-1.6); copA.g.visible=true; copB.g.visible=true; });
  L(25,'Evening. We are checking every house on the street. Who lives here?','voice',4.6);
  L(30.4,'I rent it from the old man, Barney. He passed a few days ago.',null,4.4);
  L(35.4,'Sorry for your loss. Any strangers around lately? A man from the asylum up the road?','voice',5.2);
  L(41.2,'No. Ashby is quiet. I keep to myself and look after the house.',null,4.4);
  L(46.2,'Name?','voice',2.0);
  L(48.6,'I give him the name on the mailbox. Calm. Slow. Nothing else.',null,4.0);
  L(53.2,'All right. Keep your doors locked. If you see anything, call us.','voice',4.6);
  after(58.4,()=>{ copA.g.visible=false; copB.g.visible=false; G.hd=0; sfxThud(0.5,0); });
  after(60.2,()=>{ G.hl=true; sfxClick(); });
  L(59,'The door closes. I wait until the engine is gone.',null,4.0);
  L(64,'They believed me. This time.');
  L(68.8,'But they will knock again, and someone here knows my name. I cannot stay in Ashby much longer.',null,6.0);
  after(75.6,()=>{ F.cut=''; toast('You cannot stay here much longer',false,5200); saveNow(false); });
  after(80.5,()=>{ sayN('Sirens. Other streets. They are still going door to door.','inner',4200); [0,0.9,1.8].forEach(d=>tone('sawtooth',620,900,0.6,0.05,0.6,d)); });
  after(85.5,()=>sayN('Get the car. Go. Now.','inner',3600));
}
function elderTalk(){
  talkBegin(); F.cut='talk'; D.t=0; D.ty=Math.atan2(-(elder.g.position.x-P.x),-(elder.g.position.z-P.z));
  const L=(t,txt,k,d)=>after(t,()=>say(txt,k||'voice',d||3.8));
  L(0,'Well, I will be. You made it, son.');
  L(3.6,'It is him. The old man from the gas station. Standing in a town I never told him about.','inner',4.4);
  L(8.4,'Do not look so surprised. I told you I knew a few places.');
  L(12.6,'How did you get here before me? I asked him.','inner',3.4);
  L(16.4,'The short way. It gets old men places faster than vans.');
  L(20.4,'There was no short way. I drove that road for hours.','inner',3.8);
  L(24.6,'Ashby does not ask questions, and nobody here knows who you are. That is worth something.');
  L(30.0,'I own the house behind me. Empty since my sister passed. Five dollars a day.');
  L(35.0,'Name is Barney, by the way. First night is on me. After that, I collect in the morning.',null,4.4);
  L(39.6,'Five dollars a day. I could do five dollars a day. I took the key.','inner',4.0);
  L(44.2,'Hale runs the pawn shop across the street, if you have anything shiny nobody will miss.');
  L(49.4,'And keep the lights on tonight. Old habits.','voice',3.6);
  after(53.4,()=>{ G.meetOld=true; G.rented=true; F.cut=''; TALK.on=false; drawHud(); netG(); toast('You rented the house. $5 a day, first night free.',false,4800); saveNow(true); });
  talkEnd();
}
function chargerPossible(){
  if(G.chPlaced||hasItem('charger')) return true;
  let tot=ST.money; ST.bar.concat(ST.bag).forEach(t=>{ if(t&&IT[t].v) tot+=Math.round(IT[t].v*0.7); });
  return tot>=18;
}
function bedDo(){
  if(G.nights>=1&&G.clk<19*60&&!G.brev){ sayN('I am not tired. Not yet. Maybe after seven in the evening.','inner',3800); return; }
  if(!G.chEver&&!G.charging&&hasItem('phone')&&chargerPossible()){
    if(G.chPlaced||hasItem('charger')) sayN('The phone is still in my pocket. Plug it in at the socket first. It needs the whole night.','inner',4200);
    else sayN('The phone is nearly dead. I need a charger before I sleep. Hale sells them.','inner',4200);
    return;
  }
  sleepTown();
}
const NAPS=[[300,'5 hrs'],[240,'4 hrs'],[180,'3 hrs'],[120,'2 hrs'],[90,'1.5 hrs'],[60,'1 hr'],[30,'30 min'],[15,'15 min']];
function napDo(){
  const tent=campBedNear();
  if((!tent&&townAction()!=='bed')||F.cut||F.locked||UI.open) return;
  if(!tent&&G.nights<1){ sayN('I should sleep a whole night here first.','inner',3200); return; }
  if(!tent&&!G.brev&&G.clk+15>=1320){ sayN('It is too late for a nap. I should just sleep.','inner',3400); return; }
  napMenu(tent);
}
function napMenu(tent){
  UI.open=true; $('napUI').hidden=false; try{ document.exitPointerLock(); }catch(e){} sfxClick();
  $('napNow').textContent='It is '+fmtClock()+'. Health comes back in proportion to the nap. It costs a little food.';
  const box=$('napBtns'); box.textContent='';
  NAPS.forEach(n=>{
    const b=document.createElement('button'); b.className='btn sm'; b.type='button'; b.textContent=n[1];
    b.disabled=!G.brev&&!tent&&G.clk+n[0]>=1320;
    b.onclick=()=>napGo(n[0],n[1]); box.appendChild(b);
  });
  $('napNote').textContent=(!G.brev&&!tent&&G.clk+300>=1320)?'The longer naps would run past 10 PM.':'';
}
function napGo(m,label){
  closeInv();
  F.locked=true; F.cut='sleept'; $('prompt').hidden=true; sfxClick(); sfxCreak(1.0,0.1);
  const f=$('fade'); f.style.background='#000'; f.style.transition='opacity 1.2s linear'; f.style.opacity=1;
  after(1.8,()=>{ G.clk=(G.clk+m)%1440; G.w1=G.clk>=1260; G.w2=G.clk>=1300; ST.food=Math.max(0,ST.food-5*m/300); ST.hp=Math.min(maxHp(),ST.hp+8*m/300); drawHud(); });
  after(2.6,()=>{ f.style.transition='opacity 2s ease'; f.style.opacity=0; });
  after(3.6,()=>{ F.cut=''; F.locked=false; toast('You nap for '+label+'. '+fmtClock(),false,3400); saveNow(true); });
}
$('napClose').addEventListener('click',()=>closeInv());
const CLK_RATE=1; // game minutes per real second (1 hour = 1 minute)
function fmtClock(){ const c=Math.floor(G.clk)%1440, h=Math.floor(c/60), m=c%60; return ((h%12)||12)+':'+(m<10?'0':'')+m+' '+(h<12?'AM':'PM'); }
function clockDay(){ if(G.brev) return 0; const h=G.clk/60; return h<5.5?0:h<7.5?(h-5.5)/2:h<17?1:h<20?(20-h)/3:0; }
function clockTint(){ const d=clockDay(); return (d>0&&d<1)?1-Math.abs(2*d-1):0; }
function forcedSleep(){
  if(UI.open) closeInv();
  D.forced=true; F.locked=true; F.cut='pass'; $('prompt').hidden=true;
  sayN('My eyes will not stay open. The street is tilting.','inner',3000);
  const f=$('fade'); f.style.background='#000'; f.style.transition='opacity 1.6s linear'; f.style.opacity=1;
  after(1.8,()=>{
    if(F.van){ F.van=false; setEngine(0,0.2); }
    Vn.v=0; Vn.st=0; G.auto=false; CAT.auto=false; van.position.set(2,0,-3860); van.rotation.y=0; setVanCol(); spots.forEach(l=>{ l.intensity=0; });
    F.store=false; F.apt=0; man.g.visible=false;
    P.x=BED.x+1.5; P.z=BED.z; P.yaw=Math.PI/2; P.pitch=0; F.cut=''; F.locked=false; sleepTown();
  });
}
function hdoorDo(){
  if(G.hl){ sfxClick(); sayN('Locked.','inner',1600); return; }
  G.hd=G.hd?0:1; sfxClick(); sfxCreak(0.7,0.1); if(!G.hd) after(0.35,()=>sfxThud(0.4,0));
}
function lockKey(){
  if(F.cut||F.locked||UI.open||MG.on||!F.walk||F.van||F.store||F.apt) return;
  if(townAction()==='hdoor'){
    if(G.hd){ sayN('Close it first.','inner',1600); return; }
    G.hl=!G.hl; sfxThud(0.3,0); sfxClick(); toast(G.hl?'Door locked':'Door unlocked',false,1500); return;
  }
  if(G.rented&&nearVanB()){ G.vl=!G.vl; if(G.vl&&CD) CD.t=0; sfxThud(0.3,0); sfxClick(); toast(G.vl?'Car locked':'Car unlocked',false,1500); }
}
function doorUpdate(dt){
  if(HD){ HD.a+=((G.hd?1:0)-HD.a)*Math.min(1,dt*7); HD.g.rotation.y=HD.a*1.55; HDC.off=HD.a>0.4; }
  if(CD){ if(CD.t>0) CD.t-=dt; CD.a+=((CD.t>0?1:0)-CD.a)*Math.min(1,dt*8); CD.g.rotation.y=-CD.a; CD.g.visible=(CD.a>0.02||!F.van)&&!G.sedan; }
}
const SMC={
  start:{opts:[['Who are you?','who'],['What do you want from me?','want']]},
  who:{r:'I am The Something, you will never escape from me. I will be there for all your dreams, for all your nightmares, for all your life.',opts:[['What have I done to you?','done'],['How do you know everything about me?','know']]},
  done:{r:"What haven't you done to me?",end:1},
  know:{r:"Don't worry about that.",end:1},
  want:{r:"I want you to come back, to not go farther, because you'll just find nothing, and I'll keep trying, but you'll keep going.",opts:[['Keep trying what?','trying'],['Find nothing?','nothing']]},
  trying:{r:'Keep trying to make you come back.',end:1},
  nothing:{r:"You're never gonna find anything, you're just gonna get lost.",end:1}
};
function cs4Start(){
  if(CS3.on||G.cs4) return;
  if(UI.open) closeInv();
  CS3.on=true; CS3.m4=true; CS3.t=0; CS3.s1=false; CS3.s2=false; CS3.fd=false; F.cut='cs3'; NET.vanM=null;
  CS3.cx=van.position.x+4; CS3.cy=2.5; CS3.cz=van.position.z+8; Vn.v=Math.max(Math.abs(Vn.v),8);
}
function cs4Finish(){
  CS3.on=false; CS3.m4=false; G.cs4=true;
  van.position.x=2; van.rotation.y=0; Vn.v=9; F.cut='van'; seatPos(); setEngine(0.2,0.8);
  const f=$('fade'); f.style.transition='opacity 3.6s ease'; f.style.opacity=0;
  toast('Hours later...',false,4400);
  G.auto=true; CS4.auto=true;
}
function cs4Stopped(){
  setEngine(0.05,0.25);
  say('I have to stop. Just for a second.','inner',3400);
  after(3.8,()=>say('My phone keeps buzzing. Unknown.','inner',3400));
  after(7.6,cs4Open);
}
function cs4Open(){
  CS4.chat=true; UI.open=true; try{ document.exitPointerLock(); }catch(e){} sfxClick();
  const bx=document.createElement('div'); bx.style.cssText='position:fixed;left:50%;top:46%;transform:translate(-50%,-50%);width:min(430px,92vw);max-height:82vh;overflow:auto;box-sizing:border-box;background:#0a0c0e;border:2px solid #555;padding:12px;z-index:13;font:22px/1.2 var(--f-ui),monospace;color:#d9d4c3';
  const top=document.createElement('div'); top.textContent='UNKNOWN'; top.style.cssText='letter-spacing:.24em;color:#8a8576;font-size:18px;margin-bottom:8px'; bx.appendChild(top);
  CS4.body=document.createElement('div'); CS4.opts=document.createElement('div'); bx.appendChild(CS4.body); bx.appendChild(CS4.opts);
  document.body.appendChild(bx); CS4.box=bx;
  cs4Bub(G.sedan?'I told them about the van you left in Ashby. Please stop leaving.':'I told them what you drive. Please stop leaving.',false);
  cs4Show('start');
}
function cs4Bub(t,me){
  const d=document.createElement('div'); d.textContent=t; d.style.cssText='margin:6px 0;padding:6px 9px;max-width:86%;background:'+(me?'#28442f':'#1b1f23')+';'+(me?'margin-left:auto;text-align:right':'');
  CS4.body.appendChild(d); CS4.box.scrollTop=CS4.box.scrollHeight; return d;
}
function cs4Show(n){
  CS4.node=n; CS4.busy=false; CS4.opts.textContent='';
  const nd=(CS4.tree||SMC)[n]; if(!nd.opts) return;
  nd.opts.forEach((o,i)=>{ const b=document.createElement('button'); b.textContent=(i+1)+'.  '+o[0]; b.style.cssText='display:block;width:100%;margin-top:6px;padding:7px 9px;background:#11161a;color:#d9d4c3;border:1px solid #6fd08a;font:inherit;text-align:left;cursor:pointer'; b.onclick=()=>cs4Pick(i); CS4.opts.appendChild(b); });
  CS4.box.scrollTop=CS4.box.scrollHeight;
}
function cs4Pick(i){
  if(!CS4.chat||CS4.busy) return; const nd=(CS4.tree||SMC)[CS4.node]; if(!nd||!nd.opts||!nd.opts[i]) return;
  CS4.busy=true; sfxClick(); const o=nd.opts[i], nx=(CS4.tree||SMC)[o[1]];
  cs4Bub(o[0],true); CS4.opts.textContent=''; const ty=cs4Bub('...',false);
  after(1.6,()=>{ ty.textContent=nx.r; sfxBeat(0.4); CS4.box.scrollTop=CS4.box.scrollHeight; if(nx.end) after(3.4,CS4.endFn||cs4Scare); else cs4Show(o[1]); });
}
function cs4Jump(){
  ST.hp=Math.max(1,Math.round(ST.hp/2)); drawHud(); Vn.v=0;
  const W=Math.max(160,innerWidth>>2), H=Math.max(90,innerHeight>>2);
  const bg=document.createElement('div'); bg.style.cssText='position:fixed;inset:0;background:#000;z-index:13;pointer-events:none';
  const cv=document.createElement('canvas'); cv.width=W; cv.height=H;
  cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;image-rendering:pixelated;z-index:14;pointer-events:none';
  document.body.appendChild(bg); document.body.appendChild(cv);
  const sc=document.createElement('canvas'); sc.width=128; sc.height=128;
  const s=sc.getContext('2d'), g=cv.getContext('2d'), R=Math.random;
  /* The Something's face: a black head with two small white eyes. It is drawn once per frame, then warped. */
  const face=t=>{
    s.fillStyle='#000'; s.fillRect(0,0,128,128);
    const gr=s.createRadialGradient(64,54,6,64,60,72); gr.addColorStop(0,'#262626'); gr.addColorStop(0.55,'#0b0b0b'); gr.addColorStop(1,'#000');
    s.fillStyle=gr; s.beginPath(); s.moveTo(30,8); s.lineTo(98,8); s.lineTo(92,92); s.lineTo(76,124); s.lineTo(52,124); s.lineTo(36,92); s.closePath(); s.fill();
    const open=Math.min(1,Math.max(0,(t-0.25)/0.5)), ew=11+open*8, eh=4+open*14+(R()<0.1?6:0);
    s.fillStyle='#fff'; s.fillRect(46-ew/2,56-eh/2,ew,eh); s.fillRect(82-ew/2,56-eh/2,ew,eh);
    if(t>0.55){ const m=Math.min(1,(t-0.55)/0.5); s.fillStyle='#d8d4c0'; s.fillRect(48,98,32,1+m*6); for(let i=0;i<8;i++) s.fillRect(49+i*4,99+m*6,1,1+(i%3)); }
  };
  sfxScream(1,0); sfxThud(1,0); sfxBeat(0.8); noise(0.7,'highpass',1800,1800,0.5,0,0); tone('sawtooth',55,40,1.4,0.12,0);
  $('hurt').style.opacity=0.85; const t0=performance.now(); let s2=false;
  (function fr(){
    const t=(performance.now()-t0)/1000;
    g.globalAlpha=1; g.fillStyle='#000'; g.fillRect(0,0,W,H);
    if(t<1.6&&R()>0.06){
      face(t);
      const k=Math.min(1,t/0.28), zoom=0.3+k*k*1.25+(t>0.28?(t-0.28)*0.12:0), size=H*zoom, dh=size*1.28, dw=size*0.95;
      const cx=W/2+(R()-0.5)*(t>0.28?7:2), cy=H/2+(R()-0.5)*(t>0.28?5:2), amp=3+(Math.sin(t*9)>0.6?9:0);
      g.globalAlpha=0.3; g.drawImage(sc,cx-dw/2-9,cy-dh/2-3,dw*1.05,dh*1.03); g.globalAlpha=1;
      for(let y=0;y<128;y+=2){ const dx=Math.sin(y*0.22+t*16)*amp+(R()<0.03?(R()-0.5)*W*0.1:0); g.drawImage(sc,0,y,128,2,cx-dw/2+dx,cy-dh/2+y*dh/128,dw,dh/128*2+1); }
      if(t>0.8&&!s2){ s2=true; sfxScream(0.7,0); sfxThud(0.7,0); }
    }
    if(t>1.6){ cv.style.opacity=Math.max(0,1-(t-1.6)/0.4); bg.style.opacity=Math.max(0,1-(t-1.6)/0.6); $('hurt').style.opacity=0; }
    if(t<2.3) requestAnimationFrame(fr); else { cv.remove(); bg.remove(); $('hurt').style.opacity=0; }
  })();
}
function cs4Scare(){
  if(CS4.box){ CS4.box.remove(); CS4.box=null; }
  CS4.chat=false; UI.open=false;
  cs4Jump();
  after(4.6,()=>say('It was right there. Right in front of the car.','inner',3600));
  after(8.6,()=>{ G.smnote=true; sfxClick(); toast('New note: The Something',false,4000); });
  after(12.5,()=>{ G.e4=true; saveNow(false); toast('End of Chapter 4',true,5200); after(5.8,()=>ch5Start()); });
}
function runUpdate(){
  if(G.ran&&!G.cs4&&!CS3.on&&F.van&&F.cut==='van'&&!F.dead&&!F.ended&&van.position.z<-4200) cs4Start();
  if(!G.cop||G.ran||F.dead||F.ended) return;
  if(F.van&&F.cut==='van'&&van.position.z<-4060){
    G.ran=true; toast('You left Ashby',true,4200); sfxClick();
    after(1.5,()=>sayN('Do not look back. Keep the engine loud and the lights off the mirror.','inner',4600));
    after(6.5,()=>sayN('Another road. Another name. Somewhere they have never heard of me.','inner',4600));
    if(G.sedan) after(11.5,()=>sayN('The van stays behind in Ashby. It is the only thing they know. They have never seen this car.','inner',5200));
    saveNow(false);
  }
}
function clockUpdate(dt){
  doorUpdate(dt); runUpdate();
  if(D.bmNeed&&F.walk){ D.bmNeed=false; bmRespawn(); }
  if(D.sedanNeed&&F.walk){ D.sedanNeed=false; sedanLook(); }
  if(!(G.nights>=1&&G.rented)||F.ended||F.dead||CHS.on||P.z<-4150) return;
  if(F.cut==='sleept'||F.cut==='pass'||F.cut==='catx'||F.cut==='talk'||CS3.on) return;
  G.clk+=dt*CLK_RATE; if(G.clk>=1440) G.clk-=1440;
  const c=G.clk;
  if(G.bdead&&!G.cop&&G.nights>=G.wn+4&&inRentHouse()&&!F.locked&&F.cut===''&&!MG.on) copVisit();
  if(G.end3&&!G.bm2&&c>=900){ G.bm2=true; bmSpawn(); }
  if(!G.brev&&c>=1260&&c<1320&&!G.w1){ G.w1=true; sayN('It is getting late. I should head home before I fall asleep on my feet.','inner',4400); }
  if(!G.brev&&c>=1300&&c<1320&&!G.w2){ G.w2=true; toast('Get to bed. You will pass out at 10 PM.',false,3600); }
  if(!G.brev&&(c>=1320||c<300)&&!F.locked&&(F.cut===''||F.cut==='van')&&!MG.on) forcedSleep();
}
function chgSync(){
  if(!chgPlug) return;
  chgPlug.visible=!!G.chPlaced; chgPhone.visible=!!(G.charging||G.charged); chgLedMat.color.setHex(G.charged?0x6fd08a:0xe0a040);
}
function socketDo(){
  if(G.charged){ addItem('phone'); G.charged=false; sfxClick(); sayN('Fully charged. I should not waste it.','inner',3400); return; }
  if(G.charging){ sayN('It is charging. It will be full by morning. Time to sleep.','inner',3600); return; }
  if(!G.chPlaced&&hasItem('charger')){ removeItem('charger'); G.chPlaced=true; sfxClick(); }
  if(!hasItem('phone')){ sayN('The charger is in the wall. I need the phone to use it.','inner',3600); return; }
  if(!G.phoneDead&&G.bat>=99){ sayN('The battery is already full.','inner',3000); return; }
  removeItem('phone'); G.charging=true; sfxClick(); tone('sine',500,900,0.2,0.06,0);
  sayN('Plugged in. It needs a night to charge. Sleep.','inner',3800); drawHud(); saveNow(true);
}
function sleepTown(){
  if(CAT.st===4) CAT.bed=true; F.locked=true; F.cut='sleept'; $('prompt').hidden=true; sfxClick(); sfxCreak(1.2,0.1);
  const f=$('fade'); f.style.background='#000'; f.style.transition='opacity 2.2s linear'; f.style.opacity=1;
  after(3.0,()=>{
    G.bm2=false; if(G.end3) bmSpawn(); G.nights++; G.sleptT=true; D.pass=!!(G.will&&!G.bdead&&G.nights>=G.wn+3); if(D.pass) G.bdead=true; G.far=false; P.pitch=0; D.chgMsg=false; G.clk=420; G.w1=false; G.w2=false;
    if(G.charging){ G.charging=false; G.charged=true; G.chEver=true; G.bat=100; G.phoneDead=false; D.chgMsg=true; }
    ST.hp=Math.min(maxHp(),ST.hp+(D.forced?20:40)); ST.food=Math.max(0,ST.food-12); if(D.forced){ D.forced=false; D.forcedMsg=true; }
    if(G.nights<=1) D.rentMsg='The first night was on the house.';
    else if(G.bdead){ D.rentMsg=''; }
    else if(ST.money>=5){ ST.money-=5; D.rentMsg='Rent paid: $5'; }
    else { G.owed++; D.rentMsg='You could not pay the rent. He will wait.'; }
    drawHud();
  });
  after(4.4,()=>{ f.style.transition='opacity 3s ease'; f.style.opacity=0; });
  after(5.0,()=>{ toast('Day '+(G.nights+1),true,4200); });
  after(8.4,()=>{ toast(D.rentMsg||'',false,3800); });
  after(6.2,()=>{ F.cut=''; F.locked=false; say('Morning in Ashby. Nothing came for me in the night.','inner',3800); saveNow(true); });
  after(9.2,()=>{ if(D.forcedMsg){ D.forcedMsg=false; sayN('I do not remember getting into bed. The street went dark, and then it was morning.','inner',4600); } });
  after(12.5,()=>{ if(D.pass){ D.pass=false; F.locked=true; sayN('The house is too quiet. His chair is empty, and the blanket is folded.','inner',4600); } });
  after(17.5,()=>{ if(G.bdead&&F.locked&&!D.forced&&G.will) sayN('Barney passed in the night. Peacefully, I hope. He did not have to be alone.','inner',5200); });
  after(23.0,()=>{ if(G.bdead&&F.locked){ sayN('Thank you, Barney. For all of it. I will take care of the house.','inner',5000); } });
  after(28.5,()=>{ if(G.bdead&&F.locked){ F.locked=false; toast('Barney has passed away',true,5000); saveNow(false); } });
  after(7.4,()=>{ if(CAT.bed) sayN('He is still curled up on my chest. Purring.','inner',3800); });
  after(11.0,()=>{ if(D.chgMsg){ D.chgMsg=false; sayN('The phone should be at 100 percent. It is by the socket.','inner',3800); } });
}

