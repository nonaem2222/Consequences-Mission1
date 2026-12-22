/* ===== js/08-saves.js ===== */
'use strict';
/* FILE: js/08-saves.js
   Save slots, save/load, boarding/leaving the van, van driving, chUpdate
   All js files share one global scope and must load in numbered order (see index.html and README.md). */
/* ---------- saves ---------- */
const SV={mode:'solo',pick:null,from:'intro'};
let lastSaveTs=null;
function timeAgo(ts){
  const s=Math.floor((Date.now()-ts)/1000);
  if(s<5) return 'just now'; if(s<60) return s+'s ago';
  const m=Math.floor(s/60); if(m<60) return m+'m ago';
  const h=Math.floor(m/60); if(h<24) return h+'h ago';
  return Math.floor(h/24)+'d ago';
}
const myName=()=>NET.on?nameOf(NET.id):'Solo';
const slotKey=(m,i)=>'tlwh_'+m+'_'+i;
function readSlot(m,i){ try{ const r=localStorage.getItem(slotKey(m,i)); return r?JSON.parse(r):null; }catch(e){ return null; } }
function writeSlot(m,i,b){ try{ localStorage.setItem(slotKey(m,i),JSON.stringify(b)); return true; }catch(e){ return false; } }
function delSlot(m,i){ try{ localStorage.removeItem(slotKey(m,i)); }catch(e){} }
function slotLabel(b){ if(!b.stage||b.stage==='new') return 'Prologue'; if(b.g&&b.g.c5){ if((b.g.cm|0)>=16) return 'Chapter 8: The hotel'; if((b.g.cm|0)>=15) return 'Chapter 8: The long road'; if((b.g.cm|0)>=14) return 'Chapter 7: Complete'; if((b.g.cm|0)>=12) return 'Chapter 7: Leaving the camp'; if((b.g.cm|0)>=11) return 'Chapter 7: The empty house'; if((b.g.cm|0)>=10) return 'Chapter 7: The Something'; if(b.g.e6) return 'Chapter 6: Complete'; if((b.g.cm|0)>=5) return 'Chapter 6: Morning at the camp'; if((b.g.cm|0)>=4) return 'Chapter 6: The night at the fire'; if((b.g.cm|0)>=1) return 'Chapter 5: Setting up camp'; if(b.g.rs) return 'Chapter 5: The campsite'; if(b.g.sh5) return 'Chapter 5: Leaving the store'; return 'Chapter 5: The Store'; } if(b.g&&b.g.e4) return 'Chapter 4: Complete'; if(b.g&&b.g.c4) return 'Chapter 4: The Something'; if(b.g&&b.g.rd) return 'Chapter 4: On the run'; if(b.g&&b.g.cp) return 'Chapter 4: The police visit'; if(b.g&&b.g.bd) return 'Chapter 4: After Barney'; if(b.g&&b.g.wl) return "Chapter 4: Barney's last days"; if(b.g&&b.g.br) return "Chapter 4: Barney's money"; if(b.g&&b.g.e3) return 'Chapter 3: Complete'; if(b.g&&b.g.cdn) return 'Chapter 3: The escape'; if(b.g&&b.g.rn) return 'Chapter 3: Living in Ashby'; if(b.g&&b.g.tw) return 'Chapter 3: Arrived in Ashby'; if(b.g&&b.g.cs) return 'Chapter 3: Far from here'; if(b.g&&b.g.day) return 'Chapter 3: Morning'; if(b.g&&b.g.pol) return 'Chapter 2: The checkpoint'; if(b.g&&b.g.branch) return 'Chapter 2: The fork in the road'; if(b.g&&b.g.stopped) return 'Chapter 2: The house on the road'; if(b.vend) return 'Chapter 2: The dark road'; return false?'':(b.pers&&b.pers.talked)||(b.st&&b.st[myName()]&&b.st[myName()].talked)?'Chapter 1: Gas station':'Chapter 1: The road'; }
function renderSlots(){
  const box=$('slots'); box.textContent='';
  for(let i=0;i<10;i++){
    const b=readSlot(SV.mode,i), row=document.createElement('div'); row.className='slotRow';
    const m=document.createElement('button'); m.className='btn sm'; m.type='button';
    m.textContent=(i+1)+'  '+(b?slotLabel(b)+'  ·  '+new Date(b.ts).toLocaleString()+(b.host&&b.host!==myName()&&SV.mode==='coop'?'  ·  shared by '+b.host:''):'Empty  ·  new game');
    m.onclick=()=>SV.pick(i,b); row.appendChild(m);
    if(b){ const d=document.createElement('button'); d.className='btn sm del'; d.type='button'; d.textContent='Delete'; let armed=false; d.onclick=()=>{ if(!armed){ armed=true; d.textContent='Sure?'; return; } delSlot(SV.mode,i); renderSlots(); }; row.appendChild(d); }
    box.appendChild(row);
  }
}
function openSaves(mode){
  SV.mode=mode; SV.from='intro'; $(SV.from).hidden=true; $('saves').hidden=false;
  $('svTitle').textContent=mode==='solo'?'Solo saves':'Co-op saves';
  $('svNote').textContent=mode==='solo'?'A new save starts with the prologue. Loading a save continues where you left off.':'Co-op saves are shared with everyone in the lobby. Pick a slot to start or continue.';
  SV.pick=mode==='solo'?(i,b)=>startSlot(i,b):(i,b)=>startSlot(i,b);
  renderSlots();
}
function startSlot(i,b){
  const nb=b||{v:1,id:'s'+Date.now().toString(36),ts:Date.now(),stage:'new',host:myName()};
  lastSaveTs=b?b.ts:null;
  CUR={mode:SV.mode,slot:i,id:nb.id,host:nb.host,st:nb.st||{}}; if(!b) writeSlot(SV.mode,i,nb);
  $('saves').hidden=true;
  begin(nb);
}
function vanLeavePos(){ const cy=van.rotation.y, c=Math.cos(cy), sn=Math.sin(cy), lx=-2.0, lz=-0.9; return [van.position.x+lx*c+lz*sn, van.position.z-lx*sn+lz*c]; }
function setVanCol(){ vanCol.x1=van.position.x-2.4; vanCol.x2=van.position.x+2.4; vanCol.z1=van.position.z-2.4; vanCol.z2=van.position.z+2.4; vanCol.off=false; }
function saveNow(quiet,auto){
  if(!CUR||!F.walk||F.ended) { if(!quiet) $('saveBtn').textContent='Nothing to save yet'; return false; }
  let p=[P.x,P.z,P.yaw];
  if(F.store) p=[CH.doorX-1.4,CH.doorZ-0.6,Math.PI/2]; else if(F.apt) p=[-51.0,-1000,-Math.PI/2]; else if(F.van){ const q=vanLeavePos(); p=[q[0],q[1],van.rotation.y+P.yaw]; }
  const pers={ST:{money:ST.money,hp:ST.hp,food:ST.food,fit:ST.fit&&JSON.parse(JSON.stringify(ST.fit)),bar:ST.bar.slice(),bag:ST.bag.slice()},keys:!!F.keys,talked:!!F.talked,hud:!!F.hud};
  const b={v:1,id:CUR.id,ts:Date.now(),stage:'road',host:CUR.host||'',vend:!!F.vend,P:p,van:[van.position.x,van.position.z,van.rotation.y],vs:VS.slice(),g:gSave(),W:W.map(w=>({id:w.id,t:w.t,x:w.x,y:w.y,z:w.z,amt:w.amt})),dlg:{out:!!F.out,fenceHint:!!F.fenceHint,carHint:!!F.carHint,talked:!!F.talked,gasSaid:!!D.gasSaid,said1:!!D.said1,said2:!!D.said2,scare:!!D.scare,w1:!!D.w1,w2:!!D.w2,w3:!!D.w3,watch:D.watch||0,seen:Array.from(seenDialogue)}};
  if(NET.on){ CUR.st[myName()]=pers; b.st=CUR.st; } else b.pers=pers;
  if(!auto){ CP.snap=b; if(T>CP.toastT){ CP.toastT=T+25; setTimeout(()=>{ if(!F.dead) toast('Checkpoint reached',false,1500); },2600); } }
  const out=(CP.snap&&CP.snap!==b)?Object.assign({},b,{cp:CP.snap}):b;
  const ok=writeSlot(CUR.mode,CUR.slot,out); if(ok) lastSaveTs=b.ts; if(!quiet) $('saveBtn').textContent=ok?'Saved':'Could not save (storage blocked)'; return ok;
}
function loadSave(b){
  objEmpty=false; objSig=''; objT=0;
  CP.snap=b.cp||b;
  const pe=(NET.on?(b.st||{})[myName()]:b.pers)||{}, ps=pe.ST||{};
  ST.money=ps.money!=null?ps.money:(pe.talked?15:0); ST.hp=ps.hp!=null?ps.hp:55; ST.food=ps.food!=null?ps.food:42; ST.sel=-1; ST.fit=ps.fit?JSON.parse(JSON.stringify(ps.fit)):null;
  for(let i=0;i<3;i++) ST.bar[i]=(ps.bar&&ps.bar[i])||null; for(let i=0;i<5;i++) ST.bag[i]=(ps.bag&&ps.bag[i])||null;
  F.keys=!!pe.keys; F.talked=!!pe.talked; F.hud=!!pe.hud; F.vend=!!b.vend; $('hud').hidden=!F.hud;
  // Restore one-time dialogue triggers so loading a save never replays lines already heard.
  const dlg=b.dlg||{}; seenDialogue=new Set(Array.isArray(dlg.seen)?dlg.seen:[]); F.out=!!dlg.out; F.fenceHint=!!dlg.fenceHint; F.carHint=!!dlg.carHint; D.gasSaid=!!dlg.gasSaid; D.said1=!!dlg.said1; D.said2=!!dlg.said2; D.scare=!!dlg.scare; D.w1=!!dlg.w1; D.w2=!!dlg.w2; D.w3=!!dlg.w3; D.watch=dlg.watch||0;
  // Migration for saves made before dialogue history was stored: a road save has already passed the opening cell sequence.
  if(!Array.isArray(dlg.seen)){ ['Five years.','Somebody is screaming. The alarm will not stop.','The lock is old. Maybe I can force it.','Everyone is in there. This is my chance.','Not this one... please, not this one!','HEY! He is at the fence!','Stop him! Do not let him reach the road!','There! He is outside! Get him!','Run.','No! Let go! LET GO OF ME!','Again. Run this time.','Hold him! Hold him down!','Sedative, now! Somebody get the sedative!','They do not even look at me.'].forEach(x=>seenDialogue.add(x)); }
  F.doorOpen=true; F.alarm=false; F.squeezed=true; F.guards=false; F.chase=false; F.heart=false; F.walk=true; F.locked=false; F.cut=''; D.crashed=true; cellDoorCol.off=true;
  car.position.set(5.3,0,-292.5); car.rotation.y=-0.4; crumple.visible=true; smoke.visible=true; spots.forEach(l=>l.intensity=0);
  patient.g.visible=false; workers.forEach(w=>w.p.g.visible=false); guards.forEach(g=>g.p.g.visible=false);
  // Keep the dialogue progress restored from the save; don't infer/reset it from position.
  P.x=b.P[0]+(NET.on?mySeat()*0.7:0); P.z=b.P[1]; P.yaw=b.P[2]; P.pitch=0; P.y=1.65;
  // For older saves, infer one-time lines from how far the player has progressed.
  if(!Array.isArray(dlg.seen)){ if(P.z<-18.3) seenDialogue.add('Everyone is in there. This is my chance.'); if(P.z<-33.2){ seenDialogue.add('Cold air. Open sky. Nobody out here.'); F.out=true; } if(P.z<-46){ seenDialogue.add('The fence. The wire is already bent.'); F.fenceHint=true; } if(P.z<-64.5){ ['A car. The keys are still in it.','Who left it here?','...It does not matter.'].forEach(x=>seenDialogue.add(x)); F.carHint=true; } }
  van.position.set(b.van[0],0,b.van[1]); van.rotation.y=b.van[2]; setVanCol();
  for(let i=0;i<8;i++) VS[i]=(b.vs&&b.vs[i])||null;
  gLoad(b.g);
  while(W.length) rmWI(0); (b.W||[]).forEach(w=>addWI({id:w.id,t:w.t,x:w.x,y:w.y,z:w.z,amt:w.amt})); if(!b.g) houseItems(); if(!G.lootGen) genLoot();
  drawHud(); running=true;
  const f=$('fade'); f.style.transition='none'; f.style.opacity=1; void f.offsetWidth; f.style.transition='opacity 2s ease'; f.style.opacity=0;
}
function leaveStore(){
  F.locked=true; const f=$('fade'); f.style.background='#000'; f.style.transition='opacity 0.8s linear'; f.style.opacity=1; sfxClick(); sfxCreak(1.0,0.1);
  after(1.0,()=>{ F.store=false; man.g.visible=false; P.x=CH.doorX-1.4; P.z=CH.doorZ-0.6; P.yaw=Math.PI/2; F.locked=false; f.style.transition='opacity 1.2s linear'; f.style.opacity=0; say('The van is out back, behind the store.','inner',3400); saveNow(true); });
}
function boardVan(){
  if(CD) CD.t=1.3; G.vl=false;
  F.cut='vboard'; F.van=true; vanCol.off=true; NET.vanM=null; D.t=0; D.fx=P.x; D.fz=P.z; D.fy=P.y; D.fyaw=P.yaw; D.fpitch=P.pitch; sfxThud(0.8,0.3); sfxClick(); sfxCreak(1.0,0.1);
}
function leaveVan(){
  if(CD) CD.t=1.6; sfxClick(); sfxCreak(0.7,0.1);
  const cy=van.rotation.y, c=Math.cos(cy), sn=Math.sin(cy), lx=-2.0-mySeat()*0.0, lz=-0.9+mySeat()*0.7;
  P.x=van.position.x+lx*c+lz*sn; P.z=van.position.z-lx*sn+lz*c; P.yaw+=cy; P.y=1.65; P.pitch=0; F.cut=''; F.van=false; F.walk=true;
  setEngine(0,0.2); Vn.v=0; vanCol.x1=van.position.x-2.4; vanCol.x2=van.position.x+2.4; vanCol.z1=van.position.z-2.4; vanCol.z2=van.position.z+2.4; vanCol.off=false;
  sfxThud(0.6,-0.3); spots.forEach(l=>l.intensity=0); saveNow(true);
}
function vanDrive(dt){
  const fz=UI.open, thr=fz?0:(keys.KeyW?1:0)-(keys.KeyS?1:0), st=fz?0:(keys.KeyA?1:0)-(keys.KeyD?1:0); Vn.st=st;
  if(thr>0) Vn.v=Math.min(G.sedan?20:14,Vn.v+(Vn.v<0?9:(G.sedan?6.6:4.2))*dt); else if(thr<0) Vn.v=Math.max(-3.5,Vn.v-(Vn.v>0.2?10:3)*dt);
  else Vn.v-=Math.sign(Vn.v)*Math.min(Math.abs(Vn.v),2.6*dt);
  van.rotation.y+=st*1.25*clamp(Vn.v/4,-1,1)*dt; /* no constant sideways pull: the van drives straight */
  const ry=van.rotation.y; van.position.x+=-Math.sin(ry)*Vn.v*dt; van.position.z+=-Math.cos(ry)*Vn.v*dt;
  for(let it=0;it<2;it++) for(const o of [-1.4,1.4]) for(const c of colliders){
    if(c.off||c.foot) continue; const cx=van.position.x-Math.sin(ry)*o, cz=van.position.z-Math.cos(ry)*o;
    const qx=clamp(cx,c.x1,c.x2), qz=clamp(cz,c.z1,c.z2), dx=cx-qx, dz=cz-qz, d2=dx*dx+dz*dz, R=1.05;
    if(d2<R*R&&d2>1e-8){ const d=Math.sqrt(d2); van.position.x+=dx/d*(R-d); van.position.z+=dz/d*(R-d); wallHit(c); if(Math.abs(Vn.v)>3) sfxCrash(clamp(Math.abs(Vn.v)/14,0.2,0.8),0); if(Math.abs(Vn.v)>1) Vn.v*=0.4; }
  }
}
function chUpdate(dt){
  if(ghost.visible){
    const d=Math.hypot(ghost.position.x-camera.position.x,ghost.position.z-camera.position.z);
    const k=clamp(d/16,1,4); ghostEyes.scale.set(k,k,1);
    if(D.scare&&F.cut==='drive'){ ghost.position.x=2+(Math.random()-0.5)*0.07; ghostEyes.visible=Math.random()>0.05; } else ghostEyes.visible=true;
  }
  if(smoke.visible){
    smokeP.forEach(sp=>{
      const k=(T*0.35+sp.ph)%1;
      sp.m.position.set(Math.sin(sp.ph*40+T)*0.15,1.0+k*2.6,-1.6+Math.cos(sp.ph*30)*0.2);
      sp.m.scale.setScalar(0.6+k*2.2); sp.m.material.opacity=0.32*(1-k); sp.m.rotation.y=T*0.5+sp.ph;
    });
  }
  if(D.crashed&&F.cut!=='crash') spots[0].intensity=0.55*(Math.sin(T*23)>-0.35?1:0.15);
  { const vIn=F.van&&(F.cut!=='vboard'||D.t>0.85); sedanSync(); vGlass.visible=!vIn&&!G.sedan; vShell.forEach(m=>m.visible=!vIn&&!G.sedan); if(sedanG) sedanG.visible=G.sedan&&!vIn; } vanL.intensity=F.van?0.6:0; heldG.visible=!!heldType()&&!UI.open&&!F.cut||F.cut==='van'&&!!heldType(); heldG.position.y=lerp(heldG.position.y,-0.27+Math.sin(T*2)*0.004,Math.min(1,dt*10));
  if(CUR&&F.walk&&!F.ended&&T>(D.saveT||0)){ D.saveT=T+20; saveNow(true,true); }
  storeL.intensity=F.store?0.95*((Math.sin(T*47)*Math.sin(T*9)>0.88)?0.3:1):0;
  if(F.store&&man.g.visible&&F.cut!=='talk'){ man.g.rotation.y=Math.atan2(P.x-man.g.position.x,P.z-man.g.position.z); }
  if(F.hud&&!F.ended){ ST.food=clamp(ST.food-dt*0.12*(1-fit().c.lv*0.08),0,100); if(ST.food<=0){ ST.hp=Math.max(0,ST.hp-dt*0.4); D.cause='You starved.'; } else if(ST.food>40&&ST.hp<maxHp()) ST.hp=Math.min(maxHp(),ST.hp+dt*0.15*(1+fit().c.lv*0.25)); if(((T*2)|0)!==D.hudT){ D.hudT=(T*2)|0; drawHud(); } }
  if(F.store&&!F.talked&&!F.cut&&!F.locked&&T>F.talkT&&Math.hypot(P.x-man.g.position.x,P.z-man.g.position.z)<4.2) manTalk();
  if(F.store&&F.talked&&G.pol&&!G.slept&&!G.sleeping&&!F.cut&&!F.locked&&T>F.talkT&&Math.hypot(P.x-man.g.position.x,P.z-man.g.position.z)<4.2) sleepTalk();
  if(gasL){ const fl=Math.sin(T*35)>0.92?0.55:1; gasL.intensity=1.2*fl; gasSign.color.setScalar(Math.sin(T*29)>0.95?0.55:1); }
  // something behind you: it creeps closer while you are not looking at it
  if(F.walk&&!D.watch&&P.z<-344){
    D.watch=1; D.wl=0; ghost.rotation.y=Math.PI; ghost.position.set(2,0,P.z+36); ghost.visible=true; sfxBeat(0.5);
    say('Something is behind me.','inner',2600);
  }
  if(D.watch===1){
    const dx=ghost.position.x-P.x, dz=ghost.position.z-P.z, d=Math.hypot(dx,dz);
    const dot=(-Math.sin(P.yaw)*dx-Math.cos(P.yaw)*dz)/Math.max(d,0.01);
    if(dot>0.93){ D.wl+=dt; } else { D.wl=Math.max(0,D.wl-dt*0.5); ghost.position.z=Math.max(P.z+9,ghost.position.z-1.7*dt); }
    if(D.wl>0.45||P.z<-374){ D.watch=2; ghost.visible=false; sfxBeat(0.6); if(P.z>=-374) say('Nothing. There is nothing there.','inner',3000); }
  }
  if(F.walk&&!D.gasSaid&&P.z<-372){ D.gasSaid=true; say('A gas station. The lights are still on.','inner',3400); }
  ch2Update(dt);
}



