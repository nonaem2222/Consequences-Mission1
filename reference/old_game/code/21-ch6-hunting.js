/* ===== js/21-ch6-hunting.js ===== */
'use strict';
/* FILE: js/21-ch6-hunting.js
   Chapter 6: hunting at the camp. Craft an axe at the chopping stump (E), hit animals (axe in hotbar, click), cook raw meat at the fire (E).
   Rabbits and deer run, a boar charges. Needs G.camp>=4 (fire lit). Items: axe, rawmeat, cookedmeat. */
IT.axe={n:'Axe',c:0x8a6a4a,d:[0.06,0.3,0.06],f:0,h:0};
IT.rawmeat={n:'Raw meat',c:0xb0404a,d:[0.12,0.05,0.1],f:10,h:-4};
IT.cookedmeat={n:'Cooked meat',c:0x7a4a2a,d:[0.12,0.05,0.1],f:35,h:8};
const HU={an:[],spawn:2,built:false,sw:0,cd:0,hint:0,boarT:0};
const HU_TYPES={rabbit:{hp:1,meat:1},deer:{hp:3,meat:2},boar:{hp:4,meat:3}};
function huFire(){ return [CAMP.x+7,CAMP.z]; }
function huMake(type){
  const g=new THREE.Group(); scene.add(g);
  if(type==='rabbit'){ const m=F1(0x9a8a78); sb(m,0.3,0.28,0.5,0,0.25,0,g); sb(m,0.2,0.2,0.2,0,0.38,0.3,g); sb(m,0.05,0.2,0.04,-0.06,0.58,0.3,g); sb(m,0.05,0.2,0.04,0.06,0.58,0.3,g); sb(F1(0xe8e4dc),0.12,0.12,0.1,0,0.3,-0.28,g); }
  else if(type==='deer'){ const m=F1(0x8a5a32); sb(m,0.5,0.6,1.3,0,1.0,0,g); [[-0.17,0.5],[0.17,0.5],[-0.17,-0.5],[0.17,-0.5]].forEach(p=>sb(m,0.1,0.7,0.1,p[0],0.35,p[1],g)); sb(m,0.18,0.5,0.2,0,1.45,0.6,g); sb(m,0.2,0.2,0.36,0,1.7,0.8,g); sb(F1(0xd8c8a0),0.08,0.3,0.05,-0.08,1.95,0.75,g); sb(F1(0xd8c8a0),0.08,0.3,0.05,0.08,1.95,0.75,g); }
  else { const m=F1(0x4a3a30); sb(m,0.7,0.65,1.2,0,0.6,0,g); sb(m,0.5,0.45,0.5,0,0.6,0.75,g); [[-0.2,0.4],[0.2,0.4],[-0.2,-0.4],[0.2,-0.4]].forEach(p=>sb(m,0.12,0.35,0.12,p[0],0.18,p[1],g)); sb(F1(0xe8e0c8),0.05,0.05,0.2,-0.18,0.5,1.02,g); sb(F1(0xe8e0c8),0.05,0.05,0.2,0.18,0.5,1.02,g); }
  return {g:g,type:type,hp:HU_TYPES[type].hp,tx:0,tz:0,wt:0,ag:0,atk:0,ph:Math.random()*6};
}
function huSpawn(){
  const r=Math.random(), type=r<0.55?'rabbit':r<0.85?'deer':'boar';
  if(type==='boar'&&HU.an.some(a=>a.type==='boar')) return;
  const ang=Math.random()*6.28, d=22+Math.random()*16, a=huMake(type);
  a.g.position.set(CAMP.x+Math.cos(ang)*d,0,CAMP.z+Math.sin(ang)*d); HU.an.push(a);
}
function huKill(a){
  scene.remove(a.g); const k=HU.an.indexOf(a); if(k>=0) HU.an.splice(k,1);
  for(let i=0;i<HU_TYPES[a.type].meat;i++) addItem('rawmeat');
  toast('You killed a '+a.type+' ('+HU_TYPES[a.type].meat+' raw meat)',false,2400);
}
function huHas(t){ return ST.bar.indexOf(t)>=0||ST.bag.indexOf(t)>=0; }
function huMat(id){ return (G.mats&&G.mats[id])|0; }
function huntSwing(){
  if(T<HU.cd||F.cut||F.locked) return; HU.cd=T+0.55; HU.sw=1; noise(0.12,'bandpass',1200,500,0.8,0.1,0);
  const fx=-Math.sin(P.yaw), fz=-Math.cos(P.yaw); let best=null, bd=2.8;
  HU.an.forEach(a=>{ const dx=a.g.position.x-P.x, dz=a.g.position.z-P.z, d=Math.hypot(dx,dz); if(d<bd&&(dx*fx+dz*fz)/Math.max(d,0.01)>0.45){ bd=d; best=a; } });
  if(!best) return;
  sfxThud(0.5,0); best.hp--; if(best.type==='boar') best.ag=1;
  if(best.hp<=0) huKill(best); else if(best.type!=='boar') best.wt=-1;
}
function huNearStump(){ return Math.hypot(P.x-(CAMP.x+9.5),P.z-(CAMP.z-3))<2.4; }
function huNearFire(){ return Math.hypot(P.x-huFire()[0],P.z-huFire()[1])<3.4; }
function huntOn(){ return !!(G.c5&&G.roadSkip&&CAMP.built&&(G.camp|0)>=4); }
function huntInteract(){
  if(!huntOn()||!F.walk||F.van||F.cut||F.locked||UI.open||MG.on) return false;
  if(huNearStump()){
    if(huHas('axe')){ toast('You already have an axe. Select it (1-3) and click to swing.',false,2800); return true; }
    const need=[['hammer','hammer'],['rope','rope'],['firewood','firewood']].filter(n=>huMat(n[0])<1);
    if(need.length){ toast('To make an axe you need: '+need.map(n=>n[1]).join(', '),false,3000); return true; }
    ['hammer','rope','firewood'].forEach(id=>{ G.mats[id]--; });
    sfxClick(); tone('sine',300,500,0.15,0.06,0); addItem('axe'); sayN('A hammer head, rope and a split log. It will do.','inner',3600); saveNow(true); return true;
  }
  if(huNearFire()){
    if(typeof N6!=='undefined'&&N6.on&&N6.fuel<=0){ toast('The fire is out.',false,2000); return true; }
    let n=0; [ST.bar,ST.bag].forEach(arr=>{ for(let i=0;i<arr.length;i++) if(arr[i]==='rawmeat'){ arr[i]='cookedmeat'; n++; } });
    if(!n){ if(HU.hint<T){ HU.hint=T+4; toast('Bring raw meat to the fire to cook it.',false,2400); } return false; }
    noise(0.8,'bandpass',2500,1500,0.8,0.1,0); drawHud(); toast('Cooked '+n+' meat. It smells like food.',false,2600); return true;
  }
  return false;
}
function huntUpdate(dt){
  if(F.dead) return;
  if(heldType()==='axe'&&heldG.children.length===1&&!heldG.children[0].userData.head){ const m=heldG.children[0]; m.userData.head=1; sb(F1(0x9a9a98),0.3,0.18,0.06,0.15,0.17,0,m); sb(F1(0x6a4a2a),0.07,0.1,0.07,0.02,0.17,0,m); }
  if(HU.sw>0){ HU.sw=Math.max(0,HU.sw-dt*4); heldG.rotation.x=-HU.sw*1.0; }
  if(!huntOn()){ HU.an.forEach(a=>scene.remove(a.g)); HU.an.length=0; return; }
  if(!HU.built){ HU.built=true; sb(F1(0x5a4028),0.9,0.5,0.9,CAMP.x+9.5,0.25,CAMP.z-3); sb(F1(0x8a8a88),0.5,0.14,0.2,CAMP.x+9.5,0.57,CAMP.z-3); }
  const px=F.van?van.position.x:P.x, pz=F.van?van.position.z:P.z;
  if(Math.hypot(px-CAMP.x,pz-CAMP.z)<120){ HU.spawn-=dt; if(HU.spawn<=0){ HU.spawn=5+Math.random()*6; if(HU.an.length<8) huSpawn(); } }
  if(F.walk&&!F.van&&!F.cut&&!F.locked&&!UI.open&&HU.hint<T&&huNearStump()&&!huHas('axe')){ HU.hint=T+8; toast('E: make an axe (hammer, rope, firewood)',false,3000); }
  for(let i=HU.an.length-1;i>=0;i--){
    const a=HU.an[i], g=a.g, x=g.position.x, z=g.position.z, dp=Math.hypot(px-x,pz-z);
    if(Math.hypot(x-CAMP.x,z-CAMP.z)>110){ scene.remove(g); HU.an.splice(i,1); continue; }
    let tx=a.tx, tz=a.tz, sp=1.3;
    if(a.type==='boar'){
      if(dp<9&&a.ag<=0) a.ag=1; if(a.ag>0&&dp>32) a.ag=0;
      if(a.ag>0){ tx=px; tz=pz; sp=4.4; a.atk-=dt;
        if(dp<1.7&&a.atk<=0&&F.hud){ a.atk=1.2; ST.hp=Math.max(0,ST.hp-tough(12)); D.cause='A boar gored you.'; drawHud(); sfxThud(0.9,0); $('hurt').style.opacity=0.5; setTimeout(()=>{ $('hurt').style.opacity=0; },250); } }
    } else if(dp<8||a.wt<0){ const dx=x-px, dz=z-pz, d=Math.hypot(dx,dz)||1; tx=x+dx/d*10; tz=z+dz/d*10; sp=a.type==='rabbit'?4.2:5; if(dp>=8) a.wt=0; }
    if(sp<=1.3){ a.wt-=dt; if(a.wt<=0||Math.hypot(a.tx-x,a.tz-z)<1){ a.wt=3+Math.random()*4; const ang=Math.random()*6.28; a.tx=x+Math.cos(ang)*10; a.tz=z+Math.sin(ang)*10; if(Math.hypot(a.tx-CAMP.x,a.tz-CAMP.z)>60){ a.tx=CAMP.x; a.tz=CAMP.z+30; } } tx=a.tx; tz=a.tz; if(a.wt>2.5) sp=0; }
    const dx=tx-x, dz=tz-z, d=Math.hypot(dx,dz);
    if(d>0.05&&sp>0){ const st=Math.min(d,sp*dt); g.position.x+=dx/d*st; g.position.z+=dz/d*st; g.rotation.y=Math.atan2(dx,dz); }
    const dc=Math.hypot(g.position.x-CAMP.x,g.position.z-CAMP.z); if(dc<12&&dc>0.1){ g.position.x=CAMP.x+(g.position.x-CAMP.x)/dc*12; g.position.z=CAMP.z+(g.position.z-CAMP.z)/dc*12; }
    g.position.y=(a.type==='rabbit'&&sp>1.3)?Math.abs(Math.sin(T*14+a.ph))*0.25:0;
  }
}

