/* ===== js/17-town-chase-update.js ===== */
'use strict';
/* FILE: js/17-town-chase-update.js
   Buying the sedan, car shop, police chase update, townUpdate
   All js files share one global scope and must load in numbered order (see index.html and README.md). */
function buyCar(){
  F.locked=true; ST.money-=3500; shareMoney(-3500); drawHud(); sfxClick();
  sayN('The man in coveralls counts the bills twice. \"Pleasure. She is out front. Keys are in her.\"','voice',5000);
  after(5.6,()=>{ toast('-$3500',false,2200); G.sedan=true; G.vgone=false; van.position.set(2,0,-3932); van.rotation.y=0; sedanLook(); setVanCol(); });
  after(6.2,()=>sayN('A sleek sports sedan. Leather seats, air conditioning, a blue GPS. Nothing like the van. Whoever told them what I drive just lost me.','inner',5000));
  after(11.8,()=>sayN('Barney wanted me to stay. I will not go far.','inner',4200));
  after(16.4,()=>{ F.locked=false; toast('You bought the sedan',true,4200); saveNow(false); });
}
function carShop(){
  if(G.sedan){ sayN('\"She runs sweet. Take care of her.\"','voice',3600); return; }
  if(G.end3&&ST.money>=3500){ buyCar(); return; }
  if(G.end3){ sayN('"Thirty-five hundred. Cash. The sedan does not get cheaper."','voice',4200); return; }
  if(G.cdn&&!G.vgone){ sayN('The car shop. I still have the van, for now.','inner',3600); return; }
  if(!G.cdn){ sayN('Dark windows. A card on the door: "Cars bought and sold."','inner',3800); return; }
  F.locked=true;
  sayN('A man in coveralls looks up. "Need a car? Clean sedan. Thirty-five hundred. Cash."','voice',4800);
  after(5.4,()=>sayN('Thirty-five hundred dollars. I have $'+ST.money+'.','inner',4000));
  after(9.8,()=>sayN('Unknown knew exactly what I drove. Whoever they are, they want me to stay here.','inner',5000));
  after(15.4,()=>sayN('How am I ever going to get that kind of money?','inner',4200));
  after(20.2,()=>{ G.end3=true; F.locked=false; saveNow(false); toast('End of Chapter 3',true,6500); after(6.8,()=>toast('Chapter 4',true,4600)); });
}
function chaseUpdate(dt){
  if(F.dead) return;
  CHS.wall.off=!!(F.van||G.cdn||CHS.on||(G.camp|0)>=14);
  const ph=((T*4)|0)%2, vx=van.position.x, vz=van.position.z;
  CHS.cops.forEach(c=>{ const on=c.st!=='wait'&&c.st!=='gone'; c.bars[0].visible=on&&ph===0; c.bars[1].visible=on&&ph===1; });
  if(!CHS.on){
    CHS.lr.intensity=0; CHS.lb.intensity=0;
    if(G.cdn){ CHS.cops.forEach(c=>{ if(c.st==='wait'||c.st==='chase'||c.st==='hunt'||c.st==='leave'||c.st==='doom'){ c.st='gone'; c.g.visible=false; } });
      if(!G.back&&(F.walk||F.van)&&!F.locked&&P.z>-3998){ G.back=true; G.pm=Math.max(G.pm|0,4); sfxClick(); toast('Your phone buzzes',false,2600); after(2.8,()=>sayN('Unknown. "I told them what you drive. Please stop leaving."','inner',5200));
        if(!G.vgone) after(9.5,()=>{ G.end3=true; saveNow(false); toast('End of Chapter 3',true,6500); after(6.8,()=>toast('Chapter 4',true,4600)); }); } }
    else if(CAT.st>=2&&F.van&&F.cut==='van'){
      if(vz<-4300&&!CHS.cp){ CHS.cp=true; saveNow(false); }
      if(vz<-4485) chaseStart();
    }
    return;
  }
  CHS.t+=dt; CHS.rc-=dt;
  let near=null, nd=1e9, hunting=false;
  CHS.cops.forEach(c=>{
    if(c.st==='wait'||c.st==='gone'||c.st==='wreck') return;
    let tx=vx, tz=vz, vt=0; const d=Math.hypot(tx-c.x,tz-c.z);
    if(c.st==='chase'){ vt=clamp(Math.max(Vn.v,0)+d*0.5,5,16); if(CHS.t>c.doom){ c.st='doom'; const s=c.x>2?1:-1; c.tx=2+s*8; c.tz=c.z-16;
        const t=new THREE.Group(); t.position.set(c.tx,0,c.tz); const k=1.2, cn=new THREE.Mesh(coneGeo,treeMat), tr=new THREE.Mesh(trunkGeo,trunkMat);
        cn.position.y=2.9*k; cn.scale.setScalar(k); tr.position.y=0.8*k; tr.scale.setScalar(k); t.add(cn,tr); scene.add(t); c.tree=t; } }
    if(c.st==='doom'){ tx=c.tx; tz=c.tz; vt=13; if(Math.hypot(tx-c.x,tz-c.z)<2.2){ c.st='wreck'; c.v=0; c.ry+=0.7; c.g.rotation.y=c.ry; const s=spatial(c.x,c.z); sfxCrash(clamp(s.vol,0.3,1),s.pan); toast('A police car slams into the trees',false,2400); return; } }
    if(c.st==='hunt'){ hunting=true; vt=d>6?clamp(d*0.9,4,14):0; }
    if(c.st==='leave'){ hunting=true; tx=2; tz=c.z-300; vt=15; if(c.z<vz-240){ c.st='gone'; c.g.visible=false; return; } }
    const want=Math.atan2(-(tx-c.x),-(tz-c.z)); let da=want-c.ry; da=Math.atan2(Math.sin(da),Math.cos(da)); const mt=2.2*dt*Math.max(0.4,c.v/8); c.ry+=clamp(da,-mt,mt);
    c.v+=(vt-c.v)*Math.min(1,dt*(vt>c.v?1.2:3)); c.x+=-Math.sin(c.ry)*c.v*dt; c.z+=-Math.cos(c.ry)*c.v*dt; c.g.position.set(c.x,0,c.z); c.g.rotation.y=c.ry;
    if(c.st==='chase'&&F.van&&d<3.6&&CHS.rc<=0){ CHS.rc=2.0; Vn.v*=0.7; c.v*=0.35; ST.hp=Math.max(0,ST.hp-tough(5)); drawHud(); sfxCrash(0.9,0); $('hurt').style.opacity=0.5; setTimeout(()=>{ $('hurt').style.opacity=0; },250); van.position.x+=(vx>=c.x?0.8:-0.8);
      if(ST.hp<=0){ D.cause='The police ran you off the road.'; die(); } }
    const dd=Math.hypot(vx-c.x,vz-c.z); if(dd<nd){ nd=dd; near=c; }
  });
  if(F.dead) return;
  if(CHS.mode==='run'){
    const nc=CHS.cops.some(c=>(c.st==='chase'||c.st==='doom')&&Math.hypot(c.x-vx,c.z-vz)<7);
    if(Vn.v<1.5&&nc) CHS.stall+=dt; else CHS.stall=Math.max(0,CHS.stall-dt);
    if(CHS.stall>2.6){ D.cause='They boxed the van in. Back to the asylum.'; die(); return; }
    if(CHS.cops.every(c=>c.st==='wreck'||c.st==='gone')){ CHS.mode='won'; G.auto=true; CHS.auto=true; sayN('That was the last one. I lost them.','inner',3200); }
  } else if(CHS.mode==='hide'){
    CHS.hideT+=dt;
    if(CHS.coast){ CHS.cv=Math.max(0,CHS.cv-3*dt); const ry=van.rotation.y; van.position.x+=-Math.sin(ry)*CHS.cv*dt; van.position.z+=-Math.cos(ry)*CHS.cv*dt;
      if(CHS.cv<=0){ CHS.coast=false; CHS.vs=true; setVanCol(); const s=spatial(van.position.x,van.position.z); sfxCrash(clamp(s.vol,0.3,0.8),s.pan); } }
    if(CHS.vs){ CHS.parkT+=dt; if(CHS.parkT>10) CHS.cops.forEach(c=>{ if(c.st==='hunt') c.st='leave'; }); }
    if(!CHS.safe&&CHS.vs&&CHS.cops.every(c=>c.st==='wreck'||c.st==='gone')){ CHS.safe=true; sayN('The sirens fade. Silence.','inner',3600); }
  }
  if(near&&(near.st==='chase'||near.st==='doom'||near.st==='hunt'||near.st==='leave')){
    CHS.lr.position.set(near.x,2.6,near.z); CHS.lb.position.set(near.x,2.6,near.z); CHS.lr.intensity=ph===0?2.4:0; CHS.lb.intensity=ph===1?2.4:0;
    CHS.sirT-=dt; if(CHS.sirT<=0){ CHS.sirT=0.7; const s=spatial(near.x,near.z); tone('sawtooth',620,900,0.6,0.06*s.vol,s.pan); }
  } else { CHS.lr.intensity=0; CHS.lb.intensity=0; }
}
$('catTake').addEventListener('click',()=>{ closeInv(); takeCat(); });
$('catLeave').addEventListener('click',()=>{ closeInv(); leaveCat(); });
const walkAnim=a=>{ const p=a.p, s=Math.sin(T*6+a.ph); p.legL.rotation.x=s*0.55; p.legR.rotation.x=-s*0.55; p.armL.rotation.x=-s*0.4; p.armR.rotation.x=s*0.4; p.torso.rotation.x=0; p.g.position.y=0; };
function townUpdate(dt){
  chgSync(); catUpdate(dt); chaseUpdate(dt); clockUpdate(dt); n6Update(dt); if(typeof dreamUpdate==='function') dreamUpdate(dt);
  const zz=F.van?van.position.z:P.z;
  const near=!G.roadSkip&&!F.apt&&!F.store&&zz<TOWN.z0+60&&zz>TOWN.z1-60;
  if(!G.town&&F.walk&&!F.apt&&!F.store&&zz<TOWN.z0&&zz>TOWN.z1){
    G.town=true; toast('Ashby',true,4200); saveNow(true);
    after(0.8,()=>say('Lights. Real windows. A town.','inner',3600));
    after(4.8,()=>say('Nobody here knows who I am.','inner',3600));
    after(8.8,()=>say('I need somewhere to stay. And someone who will not ask questions.','inner',4400));
  }
  townL.intensity=(near&&zz<TOWN.z0+10&&zz>TOWN.z1-10)?0.85:0;
  townL.position.set(P.x,(inRentHouse()||inPawn()||inGroc())?2.6:4.6,P.z);
  elder.g.visible=near&&!G.bdead; hale.g.visible=near; gclerk.g.visible=near;
  if(!near){ NPCS.forEach(a=>{ a.p.g.visible=false; }); return; }
  NPCS.forEach(a=>{
    const g=a.p.g; g.visible=true;
    if(a.talk>T){ g.rotation.y=Math.atan2(P.x-g.position.x,P.z-g.position.z); }
    moveActor(a,dt);
    if(a.running&&a.talk<=T) walkAnim(a);
    else { const p=a.p; p.legL.rotation.x=0; p.legR.rotation.x=0; p.armL.rotation.x=Math.sin(T*1.3+a.ph)*0.06; p.armR.rotation.x=-Math.sin(T*1.3+a.ph)*0.06; p.g.position.y=0; }
  });
  const ed=Math.hypot(P.x-elder.g.position.x,P.z-elder.g.position.z);
  if(ed<9) elder.g.rotation.y=Math.atan2(P.x-elder.g.position.x,P.z-elder.g.position.z);
  elder.head.rotation.x=Math.sin(T*1.3)*0.04;
  hale.head.rotation.x=Math.sin(T*0.9)*0.03;
  if(inPawn()) hale.g.rotation.y=Math.atan2(P.x-hale.g.position.x,P.z-hale.g.position.z);
  if(inGroc()) gclerk.g.rotation.y=Math.atan2(P.x-gclerk.g.position.x,P.z-gclerk.g.position.z);
  if(!G.meetOld&&F.walk&&!F.van&&!F.cut&&!F.locked&&!UI.open&&!MG.on){
    if(ed<26&&!D.eldSaw){ D.eldSaw=true; say('Someone is standing in front of that house. That cap. That coat.','inner',4200); }
    if(ed<5.2) elderTalk();
  }
}


