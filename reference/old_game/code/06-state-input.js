/* ===== js/06-state-input.js ===== */
'use strict';
/* FILE: js/06-state-input.js
   State objects P F keys, keyboard/mouse input, settings buttons, interact(), squeeze, guard chase
   All js files share one global scope and must load in numbered order (see index.html and README.md). */
/* ---------- state ---------- */
const P={x:4,z:-4,y:1.65,yaw:Math.PI/2,pitch:0,roll:0,bob:0};
const F={hold:0,chase:false,doorOpen:false,alarm:true,workers:false,chair:false,out:false,fenceHint:false,squeezed:false,guards:false,heart:false,carHint:false,locked:false,cut:'',black:0,fenceShake:0,ended:false};
const keys={};
let T=0,running=false,paused=false,everLocked=false,dragging=false;
const sched=[];
const TALK={on:false,rec:null,list:[],mute:false};
function after(sec,fn){ const e={t:T+sec,fn:fn}; sched.push(e); if(TALK.rec) TALK.rec.push(e); }
function talkBegin(){ TALK.on=true; TALK.rec=[]; }
function talkEnd(){ TALK.list=TALK.rec||[]; TALK.rec=null; }
function skipTalk(){
  if(!TALK.on) return; TALK.on=false;
  const todo=TALK.list.filter(e=>sched.indexOf(e)>=0).sort((a,b)=>a.t-b.t); TALK.list=[];
  todo.forEach(e=>{ const k=sched.indexOf(e); if(k>=0) sched.splice(k,1); });
  TALK.mute=true; todo.forEach(e=>{ try{ e.fn(); }catch(err){} }); TALK.mute=false;
  $('sub').style.opacity=0; subUntil=0; sfxClick();
}
let subUntil=0;
// Dialogue history is stored with the save, so already-heard lines don't replay after loading.
let seenDialogue=new Set();
function say(txt,kind,dur){ if(TALK.mute||seenDialogue.has(txt)) return; seenDialogue.add(txt); const el=$('sub'); el.textContent=txt; el.className='sub '+(kind||'inner'); el.style.opacity=1; dur=dur>100?dur/1000:dur; subUntil=T+(dur||3.2); }
function spatial(x,z){
  const dx=x-P.x, dz=z-P.z, d=Math.hypot(dx,dz);
  return {pan:((dx*Math.cos(P.yaw)-dz*Math.sin(P.yaw))/Math.max(d,0.5))*0.85,vol:clamp(1.15-d/36,0,1)};
}
const SQ={t:0,dur:4.6,sx:0,sz:0};
const D={t:0,v:0,fx:0,fz:0,fy:0,fyaw:0,fpitch:0,door:false,somethingShown:false};
const handsGroup=new THREE.Group(); handsGroup.visible=false; camera.add(handsGroup);
sb(mSkinBox,0.14,0.12,0.26,-0.28,0.3,-0.65,handsGroup); sb(mSkinBox,0.14,0.12,0.26,0.28,0.3,-0.65,handsGroup);

/* ---------- input ---------- */
addEventListener('keydown',e=>{
  if(e.target&&(e.target.tagName==='TEXTAREA'||e.target.tagName==='INPUT')) return;
  if(e.code==='Space'||e.code.indexOf('Arrow')===0) e.preventDefault();
  if(e.repeat) return;
  if(F.dead){ if(e.code==='Enter') deathRetry(); return; }
  if(!$('exitConfirm').hidden){ if(e.code==='Escape') $('exCancel').click(); return; }
  if(cineOn){ if(e.code==='Space'||e.code==='Enter') cineSkip(); return; }
  if(CPL.on){ cpKey(e); return; }
  if(GYMG.on){ gymKey(e); return; }
  if(MG.on){ mgKey(e); return; }
  if(CS4.chat){ const m=/^(Digit|Numpad)([1-3])$/.exec(e.code); if(m) cs4Pick(+m[2]-1); e.preventDefault(); return; }
  keys[e.code]=true;
  if(running&&!paused){
    if(UI.open){ if(PH.on&&(e.code==='Enter'||e.code==='Space')){ phoneSearch(); return; } if(e.code==='KeyI'||e.code==='Tab'||e.code==='KeyE'||e.code==='Escape'){ e.preventDefault(); closeInv(); } }
    else if(e.code==='Tab'||e.code==='KeyI'){ e.preventDefault(); if(F.hud&&!F.cut&&!F.locked) openInv(false); }
    else if((e.code==='Space'||e.code==='Enter')&&TALK.on){ e.preventDefault(); skipTalk(); }
    else if(e.code==='KeyC'){ if(nearCatPlay()) cpOpen(); }
    else if(e.code==='KeyE') interact(); else if(e.code==='KeyL') lockKey(); else if(e.code==='KeyN') napDo();
    else if(F.hud){ if(e.code==='KeyQ') dropHeld(); const m=/^Digit([1-3])$/.exec(e.code); if(m) selSlot(+m[1]-1); }
  }
});
addEventListener('keyup',e=>{ keys[e.code]=false; });
addEventListener('blur',()=>{ for(const k in keys) keys[k]=false; });
function look(dx,dy){ const k=0.0022*OPT.sens; P.yaw-=dx*k; P.pitch=clamp(P.pitch-dy*k*(OPT.inv?-1:1),-1.4,1.4); }
document.addEventListener('mousemove',e=>{
  if(!running||paused||UI.open) return;
  if(document.pointerLockElement===canvas||dragging) look(e.movementX,e.movementY);
});
canvas.addEventListener('mousedown',e=>{ dragging=true; if(!running||paused||UI.open||F.dead) return; if(document.pointerLockElement!==canvas) lockMouse(); else if(e.button===0) useHeld(); });
addEventListener('mouseup',()=>{ dragging=false; });
function lockMouse(){ try{ const p=canvas.requestPointerLock(); if(p&&p.catch) p.catch(()=>{}); }catch(e){} }
document.addEventListener('pointerlockchange',()=>{
  if(document.pointerLockElement===canvas){ everLocked=true; if(paused) setPaused(false); }
  else if(GYMG.on){ gymClose(); toast('Exercise stopped. Click to look around.',false,2500); }
  else if(everLocked&&running&&!F.ended&&!UI.open&&!F.dead&&!MG.on) setPaused(true);
});
function setPaused(v){
  paused=v; $('pause').hidden=!v; $('saveBtn').textContent='Save game';
  if(v) for(const k in keys) keys[k]=false;
  if(AC){ if(v&&!NET.on) AC.suspend(); else AC.resume(); }
}
$('saveBtn').addEventListener('click',()=>saveNow(false));
let setFrom='intro';
function optShow(){ $('optSens').value=OPT.sens; $('optVol').value=OPT.vol; $('optInv').checked=OPT.inv; $('optSensV').textContent=OPT.sens.toFixed(1)+'x'; $('optVolV').textContent=Math.round(OPT.vol*100)+'%'; }
function optSave(){ try{ localStorage.setItem('tlwh_opts',JSON.stringify(OPT)); }catch(e){} }
function optOpen(from){ setFrom=from; $(from).hidden=true; optShow(); $('settings').hidden=false; }
$('setOpen').addEventListener('click',()=>optOpen('intro'));
$('pauseSet').addEventListener('click',()=>optOpen('pause'));
$('setBack').addEventListener('click',()=>{ $('settings').hidden=true; $(setFrom).hidden=false; });
$('optSens').addEventListener('input',e=>{ OPT.sens=+e.target.value; optShow(); optSave(); });
$('optVol').addEventListener('input',e=>{ OPT.vol=+e.target.value; if(master&&AC) master.gain.setTargetAtTime(OPT.vol,AC.currentTime,0.02); optShow(); optSave(); });
$('optInv').addEventListener('change',e=>{ OPT.inv=e.target.checked; optSave(); });
$('alOk').addEventListener('click',()=>closeInv());
$('phClose').addEventListener('click',()=>closeInv());
$('phSearch').addEventListener('click',()=>phoneSearch());
$('resume').addEventListener('click',()=>{ lockMouse(); setPaused(false); });
$('exitBtn').addEventListener('click',()=>{
  $('pause').hidden=true; $('exitConfirm').hidden=false;
  $('lastSaveNote').textContent=lastSaveTs?('Last saved '+timeAgo(lastSaveTs)+'.'):'You have not saved this session.';
});
$('exCancel').addEventListener('click',()=>{ $('exitConfirm').hidden=true; $('pause').hidden=false; });
$('exSave').addEventListener('click',()=>{ saveNow(true); doExit(); });
$('exNow').addEventListener('click',doExit);
function doExit(){ try{ document.exitPointerLock(); }catch(e){} running=false; try{ location.reload(); }catch(e){} }

/* ---------- interactions ---------- */
const DOOR_HOLD=5; // seconds of holding E to force the cell door
function nearDoor(){ return !F.doorOpen&&!F.locked&&Math.hypot(P.x-1.5,P.z+3)<1.8; }
function openDoor(remote){
  if(F.doorOpen) return;
  F.doorOpen=true; F.hold=0; cellDoorCol.off=true; sfxClick(); sfxThud(0.5,0.4); sfxCreak(1.4,0.12);
  say(remote?'Someone got the door open.':'The door. It is open.','inner',3);
  if(!remote) netSend({t:'door'});
}
function nearFence(){ return !F.squeezed&&!F.locked&&Math.abs(P.x)<1.9&&P.z<-58.4&&P.z>-61.8; }
function carDoorDist(){ return Math.hypot(P.x-0.75,P.z+69); }
function nearCar(){ return F.squeezed&&!F.locked&&!F.cut&&carDoorDist()<2.6; }
function interact(){
  if(chaseInteract()) return;
  if(hsInteract()) return;
  if(huntInteract()) return;
  if(typeof h9Do==='function'&&h9Do()) return;
  { const wi=nearItem(); if(wi>=0){ pickItem(wi); return; } if(nearRear()){ openInv(true); return; } }
  if(nearFence()) startSqueeze();
  else if(nearCar()) enterCar();
  else if(nearRoadCat()) catChoose();
  else if(townAction()) townDo();
  else if(nearGas()) enterGas();
  else if(nearExit()) leaveStore();
  else if(nearCot()) sleepNow();
  else if(aptAction()) aptDo(aptAction());
  else if(campBedNear()) campSleep();
  else if(campClosetNear()) campCloset();
  else if(campNear()) campStart();
  else if(nearHood()) startInstall();
  else if(nearVan()) boardVan();
  else if(canLeaveVan()) leaveVan();
}
function startSqueeze(){
  F.squeezed=true; F.locked=true; F.cut='squeeze'; SQ.t=0; SQ.sx=P.x; SQ.sz=P.z;
  handsGroup.visible=true; F.heart=true; sfxCreak(2.2,0.18);
  F.guards=true; F.chase=false;
  guards.forEach((a,i)=>{
    if(!a.p.g.visible){ a.p.g.visible=true; a.p.g.position.set(i?0.7:-0.5,0,-33.4); a.wait=i*0.7; }
    a.path=[{x:i?0.9:-1.1,z:-60.6}]; a.speed=5.0;
    a.onDone=function(){
      a.atFence=true;
      if(i===1){ F.fenceShake=3.5; sfxRattle(1.6,0.3,0); after(0.3,()=>{ say('Not this one... please, not this one!','voice',3600); sfxShout(150,0.9,spatial(0,-60.6).pan); }); }
    };
  });
  after(0.2,()=>{ say('HEY! He is at the fence!','voice',2200); sfxShout(135,0.9,spatial(0,-33).pan); });
  after(2.4,()=>{ say('Stop him! Do not let him reach the road!','voice',3000); sfxShout(120,1,spatial(0,-45).pan); });
}
function enterCar(){
  F.locked=true; F.cut='enter'; D.t=0; F.heart=true;
  let y=((P.yaw+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;
  D.fx=P.x; D.fz=P.z; D.fy=P.y; D.fyaw=y; D.fpitch=P.pitch; P.yaw=y;
  $('prompt').hidden=true;
}

/* ---------- guard chase ---------- */
const CHASE_SPEED=4.9; // walking is 3.3, running is 5.4: walk and they catch you, run and you keep your lead
function startChase(){
  if(F.chase||F.squeezed||F.locked) return;
  F.chase=true; F.guards=true; F.heart=true;
  guards.forEach((a,i)=>{ a.p.g.visible=true; a.p.g.position.set(i?0.5:-0.5,0,-31.2); a.wait=i*0.5; a.speed=CHASE_SPEED; a.onDone=null; });
  sfxShout(135,0.9,spatial(0,-32).pan); say('There! He is outside! Get him!','voice',2.8);
  after(3,()=>{ if(F.chase) say('Run.','inner',1.8); });
}
function caught(){
  if(F.locked) return;
  F.chase=false; F.locked=true; F.cut='caught';
  sfxShout(150,1,0); sfxThud(0.9,0); say('No! Let go! LET GO OF ME!','voice',2.4);
  const f=$('fade'); f.style.transition='opacity 0.9s ease'; f.style.opacity=1;
  after(3.0,()=>{
    guards.forEach(a=>{ a.p.g.visible=false; a.path=[]; a.running=false; });
    spots[0].intensity=0; spots[1].intensity=0;
    F.guards=false; F.heart=false;
    P.x=0; P.z=-34.2; P.yaw=0; P.pitch=0; P.roll=0;
    F.cut=''; F.locked=false;
    f.style.transition='opacity 1.4s ease'; f.style.opacity=0;
    after(1.2,()=>say('Again. Run this time.','inner',2.6));
    after(3.4,startChase);
  });
}


