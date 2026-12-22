/* ===== js/12-ch4-money-cat.js ===== */
'use strict';
/* FILE: js/12-ch4-money-cat.js
   Chapter 4 money from Barney, pawn shop, stray cat, playing with the cat
   All js files share one global scope and must load in numbered order (see index.html and README.md). */
/* ---------- Chapter 4: money Barney leaves in the house ---------- */
const BM_SPOTS=[
  ['Under the pillow',-16.3,0.6,-3873.7],['Under your phone',-16.5,0.52,-3878.2],['On the cabinet',-16.6,1.62,-3884],
  ['On the table',-10.5,0.78,-3885],['In a coat pocket',-7.7,1.0,-3873.5],['By the window',-12,0.02,-3887.3],
  ['On the rug',-12,0.04,-3880],['Under the doormat',-6.2,0.02,-3880],['Beside the bed',-15.5,0.02,-3872.6]
];
sb(F1(0x4a4a3a),0.5,1.1,0.2,-7.6,1.25,-3873.3); // the coat on its hook
let BM_ID=0;
function bmPlace(i,a,id){ const sp=BM_SPOTS[i]; addWI({id:id,t:'cash',x:sp[1],y:sp[2],z:sp[3],amt:a,bm:true,lab:sp[0],si:i}); }
function bmSpawn(){
  if(!G.bp) G.bp=[];
  const used=G.bp.map(e=>e.i), free=BM_SPOTS.map((_,i)=>i).filter(i=>used.indexOf(i)<0); if(!free.length) return;
  const i=free[Math.floor(Math.random()*free.length)], a=5+Math.floor(Math.random()*16), id='bm'+(Date.now()%1e7)+'_'+(BM_ID++);
  G.bp.push({i:i,a:a,id:id}); bmPlace(i,a,id);
}
function bmRespawn(){
  for(let k=W.length-1;k>=0;k--) if(W[k].bm) rmWI(k);
  (G.bp||[]).forEach(e=>bmPlace(e.i,e.a,e.id));
}
function bmGot(w){
  G.bp=(G.bp||[]).filter(e=>e.id!==w.id); G.bm=(G.bm|0)+(w.amt||0);
  sayN(w.lab+'. Who left this?','inner',3000);
  if(G.bm>=50&&!G.brev){ G.brev=true;
    after(3.6,()=>sayN('Fifty dollars. Money does not grow in a coat pocket.','inner',4200));
    after(8.2,()=>sayN('One man has a key to this house. Barney.','inner',4200));
    after(12.8,()=>sayN('He never asked about the asylum. I never told him. He knows, and he is helping anyway.','inner',5600));
    after(19.0,()=>sayN('He believes me. He does not think I am sick.','inner',4600));
    after(24.0,()=>{ toast('Chapter 4',true,5200); saveNow(false); });
  }
}
/* pawn shop */
let SHOPK='pawn'; const GROC=[['cattreat',6],['soup',4],['water',2],['crackers',3],['juice',5],['peaches',6]];
const SHOP=[['battery',10],['soup',5],['bandage',6],['water',3],['crackers',3],['charger',18]];
function hasRoom(){ return ST.bar.indexOf(null)>=0||ST.bag.indexOf(null)>=0; }
function openPawn(k){ SHOPK=k||'pawn'; $('shopTitle').textContent=SHOPK==='groc'?'Pell’s Grocery':'Hale’s Pawn';
  if(UI.open) return; D.pawnMsg=''; $('shopSellL').textContent='Sell (he pays about 70 percent)'; UI.open=true; $('pawn').hidden=false; try{ document.exitPointerLock(); }catch(e){} sfxClick(); pawnRender();
  sayN(SHOPK==='groc'?'Fresh today. Mostly. Take your time.':'Let me see what you have.','voice',2800);
}
function pawnRender(){
  $('pawnMoney').textContent='Money: $'+ST.money+(D.pawnMsg?'     '+D.pawnMsg:'');
  const sell=$('pawnSell'); sell.textContent=''; $('shopSellL').hidden=sell.hidden=(SHOPK==='groc');
  const items=[]; ST.bar.concat(ST.bag).forEach(t=>{ if(t&&IT[t].v) items.push(t); });
  if(!items.length){ const p=document.createElement('p'); p.className='fine'; p.textContent='Nothing you are carrying interests him.'; sell.appendChild(p); }
  items.forEach(t=>{
    const price=Math.round(IT[t].v*0.7), b=document.createElement('button'); b.className='btn sm'; b.type='button'; b.textContent=IT[t].n+'  +$'+price;
    b.onclick=()=>{ removeItem(t); ST.money+=price; shareMoney(price); drawHud(); tone('sine',1700,1700,0.08,0.07,0); tone('sine',2200,2200,0.1,0.07,0,0.07); toast('+$'+price,false,1400); pawnRender(); };
    sell.appendChild(b);
  });
  const buy=$('pawnBuy'); buy.textContent='';
  (SHOPK==='groc'?GROC:SHOP).forEach(it=>{
    const b=document.createElement('button'); b.className='btn sm'; b.type='button'; const owned=it[0]==='charger'&&(hasItem('charger')||G.chPlaced); b.textContent=IT[it[0]].n+'  $'+it[1]+(owned?'  (owned)':''); b.disabled=ST.money<it[1]||owned;
    b.onclick=()=>{ if(!hasRoom()){ toast('Your pockets are full.',false,1600); return; } ST.money-=it[1]; shareMoney(-it[1]); if(it[0]==='cattreat'&&hasItem('cattreat')){ G.treats+=4; toast('+4 cat treats',false,1400); } else { addItem(it[0]); if(it[0]==='cattreat') G.treats=4; } if(it[0]==='charger') D.pawnMsg='Hale: Needs a wall socket. Your rented room has one.'; drawHud(); pawnRender(); };
    buy.appendChild(b);
  });
}
$('pawnClose').addEventListener('click',()=>closeInv());

function applyCat(){ if(CAT.col) CAT.col.off=!!CAT.open||(G.camp|0)>=14; CAT.sign.forEach(s=>{ s.visible=!CAT.open; }); }
function sfxMeow(){ tone('triangle',620,980,0.16,0.09,0); tone('triangle',980,560,0.28,0.08,0,0.15); }
const catM=(function(){
  const g=new THREE.Group(); g.visible=false; scene.add(g);
  const or=F1(0xd9873a), lo=F1(0xe8a45a), wh=F1(0xf6f1e6), ey=B1(0xa8e8a0), nz=B1(0xe8a0a8);
  const body=new THREE.Group(); body.position.set(0,0.22,-0.18); g.add(body);
  sb(or,0.18,0.18,0.48,0,0.08,0.18,body); sb(lo,0.215,0.15,0.34,0,0.07,0.16,body); sb(or,0.2,0.16,0.16,0,0.06,-0.02,body);
  sb(wh,0.2,0.18,0.13,0,0.05,0.44,body);
  const head=new THREE.Group(); head.position.set(0,0.2,0.5); body.add(head);
  sb(or,0.2,0.17,0.16,0,0,0,head); sb(lo,0.235,0.09,0.11,0,-0.03,0.01,head); sb(wh,0.2,0.09,0.09,0,-0.1,-0.04,head); sb(wh,0.1,0.06,0.02,0,-0.035,0.082,head);
  sb(or,0.05,0.07,0.04,-0.07,0.11,0,head); sb(or,0.05,0.07,0.04,0.07,0.11,0,head);
  sb(ey,0.035,0.035,0.01,-0.045,0.01,0.085,head); sb(ey,0.035,0.035,0.01,0.045,0.01,0.085,head); sb(nz,0.03,0.02,0.01,0,-0.025,0.086,head);
  const legs=[[-0.06,0.15,0.26,0.26,0.055],[0.06,0.15,0.26,0.26,0.055],[-0.07,-0.2,0.24,0.24,0.07],[0.07,-0.2,0.24,0.24,0.07]].map(p=>{ const pv=new THREE.Group(); pv.position.set(p[0],p[2],p[1]); g.add(pv); sb(or,p[4],p[3],p[4],0,-p[3]/2,0,pv); pv.userData.y=p[2]; return pv; });
  const tail=new THREE.Group(); tail.position.set(0,0.12,-0.1); body.add(tail); sb(or,0.075,0.36,0.075,0,0.18,0,tail); sb(lo,0.1,0.2,0.1,0,0.15,0,tail);
  return {g:g,body:body,head:head,legs:legs,tail:tail};
})();
function nearRoadCat(){ return CAT.open&&CAT.st<=2&&F.walk&&!F.van&&!F.locked&&!F.cut&&!UI.open&&Math.hypot(P.x-CAT.rx,P.z-CAT.rz)<2.3; }
function catStopped(foot){
  if(CAT.st!==0) return; CAT.st=1;
  sayN('Something small is sitting in the middle of the road.','inner',3600);
  after(3.8,()=>sayN('Not tall. Not black. Eyes that catch the light... green, not white.','inner',4400));
  after(8.6,()=>sayN('A cat. A little orange cat with a white bib, thin as a rail.','inner',3800));
  if(!foot) after(3.4,()=>{ if(F.cut==='van'&&F.van&&canLeaveVan()) leaveVan(); });
}
function catChoose(){ UI.open=true; $('catUI').hidden=false; try{ document.exitPointerLock(); }catch(e){} sfxMeow(); }
function takeCat(){
  F.locked=true; F.cut='catx'; $('prompt').hidden=true; sfxMeow(); sayN('Come here. I have got you.','inner',2400);
  const f=$('fade'); f.style.background='#000'; f.style.transition='opacity 1.4s linear'; f.style.opacity=1;
  after(1.8,()=>{ CAT.st=3; CAT.tr=0; CAT.px=-8.6; CAT.pz=-3886.6; P.x=-2; P.z=-3880; P.yaw=Math.PI/2; P.pitch=0; van.position.set(2,0,-3860); van.rotation.y=0; setVanCol(); Vn.v=0; });
  after(3.2,()=>{ f.style.transition='opacity 1.6s ease'; f.style.opacity=0; F.cut=''; F.locked=false; sayN('He cried the whole way back. Now he is hiding in the corner of the house.','inner',4800); saveNow(true); });
  after(8.6,()=>sayN('He is starving, and he will not come near me. The grocery must sell something he likes.','inner',5000));
}
function leaveCat(){ CAT.st=2; sfxMeow(); sayN('I cannot look after anything. I can barely look after myself.','inner',4200); after(4.6,()=>sayN('He watches me go. The town is behind me.','inner',3800)); saveNow(true); }
function elderGo(){
  sayN('I am going to drive a little further up the road. See what is out there.','inner',4200);
  after(4.4,()=>sayN('Hm. Do not go far, son. Be back before it is late. And keep the lights on.','voice',4600));
  after(9.4,()=>{ CAT.open=true; applyCat(); toast('The road out of Ashby is open',false,3600); saveNow(true); });
}
function feedCat(){
  if(!(hasItem('cattreat')&&G.treats>0)){ sayN('He flinches when I step closer. Hungry, but too scared. Treats might help. The grocery sells them.','inner',4800); sfxMeow(); return; }
  G.treats--; if(G.treats<=0) removeItem('cattreat'); CAT.tr++; sfxClick(); tone('sine',300,260,0.5,0.05,0); toast('Cat treats left: '+Math.max(0,G.treats),false,1600);
  if(CAT.tr>=3){ CAT.st=4; toast('He trusts you',false,3600); sayN('He walks right up and climbs into my lap. I think he is staying.','inner',5000); after(5.6,()=>toast('Press C near him to play',false,3800)); }
  else sayN(['He sniffs it, then gobbles it down. He does not run.','He lets me stay close this time. A tiny, rusty purr.'][CAT.tr-1],'inner',3800);
  saveNow(true);
}
function stepCat(tx,tz,sp,dt){ const ex=tx-CAT.px, ez=tz-CAT.pz, e=Math.hypot(ex,ez); if(e<0.08) return 0; const s=Math.min(e,sp*dt); CAT.px+=ex/e*s; CAT.pz+=ez/e*s; CAT.ry=Math.atan2(ex,ez); return 1; }
function nearCatPlay(){ return CAT.st===4&&!CAT.bed&&running&&F.walk&&!F.van&&!F.locked&&!F.cut&&!UI.open&&!MG.on&&!PH.on&&Math.hypot(P.x-CAT.px,P.z-CAT.pz)<3.2; }
function catUpdate(dt){
  const m=catM.g; let vis=false, walk=0, y=0, sc=1, ts=0; CAT.dance=false; if(CAT.lim) CAT.lim.off=CAT.st>=2||(G.camp|0)>=14;
  CAT.still=Math.hypot(P.x-(CAT.lx||0),P.z-(CAT.lz||0))/Math.max(dt,0.001)<0.4?(CAT.still||0)+dt:0; CAT.lx=P.x; CAT.lz=P.z;
  if(CAT.hop>0) CAT.hop-=dt;
  if(CAT.st<=2){
    const dx=P.x-CAT.rx, dz=P.z-CAT.rz, d=Math.hypot(dx,dz); vis=(CAT.open||CAT.st>0)&&d<140; ts=1;
    CAT.px=CAT.rx+(Math.random()-0.5)*0.004; CAT.pz=CAT.rz; CAT.ry=d<40?Math.atan2(dx,dz):Math.PI;
    if(CAT.open&&CAT.st===0&&!F.van&&F.walk&&!F.cut&&!F.locked&&P.z<-4095) catStopped(true);
    CAT.mt-=dt; if(vis&&d<14&&CAT.mt<=0){ CAT.mt=6+Math.random()*4; sfxMeow(); }
  } else if(CAT.st===3){
    const hx=-8.6, hz=-3886.6, d=Math.hypot(P.x-CAT.px,P.z-CAT.pz), inH=inRentHouse(); vis=Math.hypot(P.x-hx,P.z-hz)<90;
    if(inH&&hasItem('cattreat')&&G.treats>0){ if(d>1.1) walk=stepCat(P.x-(P.x-CAT.px)/d*1.0,P.z-(P.z-CAT.pz)/d*1.0,1.5,dt); }
    else walk=stepCat(hx,hz,(inH&&d<2.4)?2.6:1.2,dt);
    CAT.px=clamp(CAT.px,-16.2,-7.6); CAT.pz=clamp(CAT.pz,-3887.4,-3872.8);
    if(!walk) CAT.ry=Math.atan2(P.x-CAT.px,P.z-CAT.pz);
    CAT.mt-=dt; if(inH&&d<7&&CAT.mt<=0){ CAT.mt=7+Math.random()*5; sfxMeow(); }
  } else {
    vis=true;
    if(CAT.bed&&(Math.hypot(P.x-BED.x,P.z-BED.z)>2.5||!inRentHouse())) CAT.bed=false;
    if(CAT.bed){ CAT.px=BED.x+0.15; CAT.pz=BED.z; CAT.ry=Math.PI/2; y=0.29; sc=0.8; }
    else if(F.van){ const p=seatXZ(van,VSEAT,1); CAT.px=p[0]; CAT.pz=p[1]; CAT.ry=van.rotation.y+Math.PI; y=0.37; ts=1; CAT.dance=true;
      if(!CAT.vs){ CAT.vs=true; sayN('He hops onto the passenger seat like he owns it.','inner',3600); } }
    else {
      const idle=CAT.still>0.7||CPL.on;
      const tx=idle?P.x+Math.sin(P.yaw)*0.1+Math.cos(P.yaw)*0.65:P.x+Math.sin(P.yaw)*1.3+Math.cos(P.yaw)*0.5, tz=idle?P.z+Math.cos(P.yaw)*0.1-Math.sin(P.yaw)*0.65:P.z+Math.cos(P.yaw)*1.3-Math.sin(P.yaw)*0.5, d=Math.hypot(tx-CAT.px,tz-CAT.pz);
      if(d>14){ CAT.px=tx; CAT.pz=tz; } else if(d>(idle?0.15:0.45)) walk=stepCat(tx,tz,Math.min(d*3,5.2),dt);
      else if(idle){ CAT.ry=P.yaw+Math.PI; ts=1; } else CAT.ry=Math.atan2(P.x-CAT.px,P.z-CAT.pz);
    }
  }
  CAT.sit=(CAT.sit||0)+(ts-(CAT.sit||0))*Math.min(1,dt*7); const s=CAT.sit;
  m.visible=vis; if(!vis) return;
  if(CAT.hop>0) y+=Math.abs(Math.sin(T*9))*0.22;
  m.position.set(CAT.px,y+(walk?Math.abs(Math.sin(T*14))*0.02:0)+(CAT.dance?Math.abs(Math.sin(T*7))*0.012:0),CAT.pz); m.rotation.y=CAT.ry; m.scale.set(1,sc,1);
  const b=catM.body; b.rotation.x=-0.85*s; b.position.set(0,0.22-0.09*s,-0.18-0.04*s);
  catM.legs.forEach((l,i)=>{
    const sw=walk?Math.sin(T*14+(i%2?Math.PI:0)+(i>1?Math.PI/2:0))*0.7:0;
    if(i<2){ l.rotation.x=sw; l.position.y=l.userData.y+0.02*s; l.scale.y=1+0.1*s; }
    else { l.rotation.x=sw*(1-s)-1.35*s; l.position.y=l.userData.y-0.17*s; l.scale.y=1-0.35*s; }
  });
  catM.tail.rotation.z=Math.sin(T*(walk?6:2.3))*0.35; catM.tail.rotation.x=-1.2*s;
  catM.head.rotation.x=Math.sin(T*1.7)*0.05+0.7*s;
  const dn=Math.sin(T*4.2); catM.head.rotation.y=CAT.dance?dn*0.12:Math.sin(T*0.9)*0.2*s; catM.head.rotation.z=CAT.dance?dn*0.5:0; if(CAT.dance){ catM.head.rotation.x+=Math.abs(Math.cos(T*4.2))*0.12; catM.body.rotation.z=dn*0.06; } else catM.body.rotation.z=0;
}
/* ---------- playing with the cat (3i) ---------- */
const CPL={on:false,k:'',i:0,miss:0,t:0,lim:0,tgt:'',pos:0,dir:1,spd:0,seq:[],sh:0,ph:'',inp:0,wins:0};
const CPN={L:'◀ LEFT',U:'▲ UP',R:'▶ RIGHT',D:'▼ DOWN'}, CPK={ArrowLeft:'L',KeyA:'L',ArrowUp:'U',KeyW:'U',ArrowRight:'R',KeyD:'R',ArrowDown:'D',KeyS:'D'};
function cpMenu(msg){ CPL.k=''; $('cpMenu').hidden=false; $('cpTitle').textContent='Play with him'; $('cpMsg').textContent=msg||'What does he want to play?'; $('cpBig').textContent=''; $('cpInfo').textContent='Press 1, 2 or 3.  Esc to stop.'; }
function cpOpen(){ CPL.on=true; UI.open=true; $('catPlay').hidden=false; try{ document.exitPointerLock(); }catch(e){} sfxMeow(); cpMenu(); }
function cpClose(){ CPL.on=false; CPL.k=''; UI.open=false; $('catPlay').hidden=true; lockMouse(); sfxClick(); }
function cpEnd(win){
  if(win){ CPL.wins++; CAT.hop=1.4; sfxMeow(); tone('sine',180,240,0.8,0.05,0); toast('He loved that.',false,2200); cpMenu('He purrs and bumps your hand. Play again?'); }
  else cpMenu('He loses interest and stretches. Try again?');
}
function cpStart(k){
  CPL.k=k; CPL.i=0; CPL.miss=0; $('cpMenu').hidden=true; sfxClick();
  if(k==='feather'){ $('cpTitle').textContent='Feather chase'; $('cpMsg').textContent='Press the way the feather moves. 8 times, 3 misses and he gives up.'; cpFeather(); }
  else if(k==='laser'){ $('cpTitle').textContent='Laser dot'; $('cpMsg').textContent='Press Space when the dot is in the middle. Catch it 5 times.'; CPL.pos=0; CPL.dir=1; CPL.spd=5; }
  else { $('cpTitle').textContent='Paw pattern'; $('cpMsg').textContent='Watch his paws, then repeat them with Left / Right (A / D).'; cpPaws(); }
  cpDraw();
}
function cpFeather(){ CPL.tgt='LURD'[(Math.random()*4)|0]; CPL.lim=Math.max(0.55,1.3-CPL.i*0.09); CPL.t=CPL.lim; }
function cpPaws(){ CPL.seq=[]; for(let j=0;j<2+CPL.i;j++) CPL.seq.push(Math.random()<0.5?'L':'R'); CPL.sh=0; CPL.t=0.8; CPL.ph='show'; CPL.inp=0; }
function cpMiss(msg){
  CPL.miss++; tone('square',200,120,0.15,0.06,0); $('cpMsg').textContent=msg;
  if(CPL.miss>=3||CPL.k==='paws'){ cpEnd(false); return; }
  if(CPL.k==='feather') cpFeather();
}
function cpGood(){
  CPL.i++; sfxClick(); tone('sine',1200,1500,0.1,0.06,0);
  if(CPL.k==='feather'){ if(CPL.i>=8){ cpEnd(true); return; } cpFeather(); }
  else if(CPL.k==='laser'){ if(CPL.i>=5){ cpEnd(true); return; } CPL.spd+=1.3; }
  else { if(CPL.i>=4){ cpEnd(true); return; } cpPaws(); }
}
function cpDraw(){
  if(!CPL.k) return; let big='', info='';
  if(CPL.k==='feather'){ big=CPN[CPL.tgt]; info='Feathers: '+CPL.i+' / 8     Misses: '+CPL.miss+' / 3'; }
  else if(CPL.k==='laser'){ const p=Math.round(CPL.pos); for(let c=0;c<11;c++) big+=c===5?(p===5?'[●]':'[ ]'):(p===c?' ● ':' · '); info='Caught: '+CPL.i+' / 5     Misses: '+CPL.miss+' / 3'; }
  else { big=CPL.ph==='show'?(CPL.t>0.3&&CPL.sh<CPL.seq.length?CPN[CPL.seq[CPL.sh]]:'·'):'?'; info=CPL.ph==='show'?'Watch…':'Your turn: '+CPL.inp+' / '+CPL.seq.length; }
  $('cpBig').textContent=big; $('cpInfo').textContent=info;
}
function cpUpdate(dt){
  if(!CPL.k) return;
  if(CPL.k==='feather'){ CPL.t-=dt; if(CPL.t<=0) cpMiss('Too slow.'); }
  else if(CPL.k==='laser'){ CPL.pos+=CPL.dir*CPL.spd*dt; if(CPL.pos>=10){ CPL.pos=10; CPL.dir=-1; } else if(CPL.pos<=0){ CPL.pos=0; CPL.dir=1; } }
  else if(CPL.ph==='show'){ CPL.t-=dt; if(CPL.t<=0){ CPL.sh++; CPL.t=0.8; if(CPL.sh>=CPL.seq.length){ CPL.ph='in'; $('cpMsg').textContent='Your turn.'; } } }
  cpDraw();
}
function cpKey(e){
  if(e.code==='Escape'||(!CPL.k&&(e.code==='KeyE'||e.code==='KeyC'))){ if(CPL.k) cpMenu(); else cpClose(); return; }
  if(!CPL.k){ const m=/^Digit([0-3])$/.exec(e.code); if(m){ if(m[1]==='0') cpClose(); else cpStart(['feather','laser','paws'][m[1]-1]); } return; }
  const d=CPK[e.code];
  if(CPL.k==='feather'&&d){ if(d===CPL.tgt) cpGood(); else cpMiss('Wrong way.'); }
  else if(CPL.k==='laser'&&e.code==='Space'){ if(Math.round(CPL.pos)===5) cpGood(); else cpMiss('Missed.'); }
  else if(CPL.k==='paws'&&CPL.ph==='in'&&(d==='L'||d==='R')){ if(d===CPL.seq[CPL.inp]){ CPL.inp++; sfxClick(); if(CPL.inp>=CPL.seq.length) cpGood(); } else cpMiss('Wrong paw.'); }
  cpDraw();
}
['cp1','cp2','cp3'].forEach((id,i)=>$(id).addEventListener('click',()=>{ if(CPL.on&&!CPL.k) cpStart(['feather','laser','paws'][i]); }));
$('cp0').addEventListener('click',()=>{ if(CPL.on) cpClose(); });


