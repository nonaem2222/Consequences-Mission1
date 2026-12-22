/* ===== js/18-death-debug-loop.js ===== */
'use strict';
/* FILE: js/18-death-debug-loop.js
   Death screen, checkpoints, DEBUG MENU and jump points, main frame loop, GAME_VERSION
   All js files share one global scope and must load in numbered order (see index.html and README.md). */
/* ---------- death, checkpoints and the debug menu (Chapter3a) ---------- */
const GAME_VERSION='Chapter8za';
const CP={snap:null,toastT:0};
const DBG={ok:false};
D.cause='';
function policeBack(){ POL.gone=false; POL.all.forEach(o=>{ o.visible=true; }); POL.col.off=false; endWall.off=false; }
function softReset(){
  sched.length=0; TALK.on=false; TALK.list=[]; TALK.rec=null; TALK.mute=false; subUntil=0; $('sub').style.opacity=0;
  UI.cur=null; UI.open=false; PH.on=false; CPL.on=false; MG.on=false; MG.strikes=0;
  ['invUI','alertBox','phoneUI','wire','campGame','exitConfirm','pause','settings','saves','death','dbg','pawn','catUI','catPlay'].forEach(i=>{ $(i).hidden=true; });
  if(typeof n6Reset==='function') n6Reset();
  if(typeof drReset==='function') drReset();
  if(typeof w7Reset==='function') w7Reset();
  paused=false; F.dead=false; F.van=false; F.store=false; F.apt=0; F.locked=false; F.cut=''; F.hold=0;
  man.g.visible=false; ghost.visible=false; ghost.scale.setScalar(1); SI.active=false; SI.site='';
  SM.on=0; SM.live=false; SM.cool=0; $('hurt').style.opacity=0; $('greedy').style.opacity=0; $('greedy').style.transform=''; smL.intensity=0;
  CS3.on=false; Vn.v=0; Vn.st=0; NET.vanM=null; G.auto=false; G.polAuto=false; chaseReset(); handsGroup.visible=false;
  spots.forEach(l=>{ l.intensity=0; }); vanL.intensity=0; setEngine(0,0.2);
  $('prompt').hidden=true; $('hold').hidden=true; $('hud').hidden=!F.hud;
  const f=$('fade'); f.style.background='#000'; f.style.transition='none'; f.style.opacity=1; void f.offsetWidth; f.style.transition='opacity 1.6s ease'; f.style.opacity=0;
  if(AC) AC.resume();
}
function die(){
  if(F.dead) return;
  F.dead=true; F.locked=true; ST.hp=0; drawHud();
  try{ document.exitPointerLock(); }catch(e){}
  setEngine(0,0.2); sfxThud(1,0); tone('sawtooth',140,30,1.2,0.35,0,0,true); noise(0.9,'lowpass',1800,100,0.8,0.5,0);
  paused=false; UI.open=false; MG.on=false; PH.on=false;
  ['pause','invUI','alertBox','phoneUI','wire','campGame','dbg','pawn'].forEach(i=>{ $(i).hidden=true; });
  $('prompt').hidden=true; $('hold').hidden=true; $('sub').style.opacity=0;
  $('deathWhy').textContent=D.cause||'You ran out of health.';
  $('deathCp').textContent=CP.snap?('Last checkpoint: '+slotLabel(CP.snap)+'.'):'No checkpoint yet. You will restart where you fell.';
  $('death').hidden=false;
}
function deathRetry(){
  if(!F.dead) return;
  const snap=CP.snap||(CUR?readSlot(CUR.mode,CUR.slot):null);
  softReset();
  if(snap&&snap.stage&&snap.stage!=='new'){
    loadSave(snap);
    ST.hp=Math.max(ST.hp,60); ST.food=Math.max(ST.food,45); drawHud();
    toast('Back at your last checkpoint',false,3200);
  } else { ST.hp=60; ST.food=Math.max(ST.food,45); drawHud(); }
  D.cause=''; lockMouse();
}
$('deathRetry').addEventListener('click',deathRetry);
$('deathMenu').addEventListener('click',doExit);

function dbgOpen(){
  $('pause').hidden=true; $('dbg').hidden=false; $('dbgMsg').textContent='';
  $('dbgGate').hidden=DBG.ok; $('dbgPanel').hidden=!DBG.ok;
  if(!DBG.ok){ $('dbgCode').value=''; setTimeout(()=>$('dbgCode').focus(),0); }
}
function dbgTry(){
  if($('dbgCode').value.trim().toUpperCase()==='CODE'){ DBG.ok=true; dbgOpen(); }
  else $('dbgMsg').textContent='Wrong code.';
}
function dbgBack(){ $('dbg').hidden=true; $('pause').hidden=false; }
function dbgGo(fn){
  try{ fn(); }
  catch(e){ $('dbg').hidden=false; $('dbgMsg').textContent='Could not jump: '+e.message; return; }
  lockMouse(); toast('Jumped',false,1600);
}
function prologueBase(){
  softReset(); seenDialogue=new Set();
  F.walk=false; F.hud=false; $('hud').hidden=true; F.keys=false; F.talked=false; F.vend=false; F.alarm=true; F.ended=false;
  F.out=false; F.fenceHint=false; F.squeezed=false; F.guards=false; F.chase=false; F.carHint=false; F.heart=false; F.workers=false; F.chair=false; F.black=0; F.fenceShake=0;
  F.doorOpen=false; cellDoorCol.off=false; cellDoorPivot.rotation.y=0; chair.rotation.z=0; chair.position.y=0; chairFall=-1;
  workers.forEach(a=>{ a.p.g.visible=false; a.path=[]; a.running=false; a.wait=0; a.onDone=null; });
  guards.forEach(a=>{ a.p.g.visible=false; a.path=[]; a.running=false; a.wait=0; a.onDone=null; a.atFence=false; });
  patient.g.visible=true; flap.rotation.x=-0.18;
  car.position.set(2,0,-69); car.rotation.y=0; crumple.visible=false; smoke.visible=false; something.visible=false;
  ['crashed','scare','said1','said2','eyes','somethingShown','door','cb','gasSaid','w1','w2','w3'].forEach(k=>{ D[k]=false; });
  D.sw0=undefined; D.t=0; D.v=0; D.watch=0;
  ST.money=0; ST.hp=55; ST.food=42; ST.sel=-1; ST.fit=null; for(let i=0;i<3;i++) ST.bar[i]=null; for(let i=0;i<5;i++) ST.bag[i]=null; for(let i=0;i<8;i++) VS[i]=null;
  gLoad({loot:false}); initWorldItems(); P.pitch=0; P.roll=0; P.y=1.65; drawHud();
}
function dbgPrologue(kind){
  prologueBase();
  if(kind==='cell'){ startGame(); return; }
  F.doorOpen=true; cellDoorCol.off=true; cellDoorPivot.rotation.y=1.45; F.workers=true; F.chair=true; chair.rotation.z=1.52; chair.position.y=0.05; F.out=true;
  running=true;
  if(kind==='yard'){ P.x=0; P.z=-34.2; P.yaw=0; after(1.2,startChase); }
  else { F.fenceHint=true; F.squeezed=true; F.carHint=true; P.x=0.4; P.z=-66.4; P.yaw=0; say('The car. The keys are still in it.','inner',3000); }
}
function dbgRoad(o){
  const pers={ST:{money:o.money!=null?o.money:ST.money,hp:Math.max(ST.hp,60),food:Math.max(ST.food,60),bar:(o.bar||[]).slice(),bag:(o.bag||[]).slice()},keys:!!o.keys,talked:!!o.talked,hud:!!o.hud};
  const rm=o.rm||[];
  const b={v:1,id:CUR?CUR.id:'dbg',ts:Date.now(),stage:'road',host:CUR?CUR.host:'',vend:!!o.vend,P:o.P,van:[o.van[0],o.van[1],0],vs:[null,null,null,null,null,null,null,null],
    g:Object.assign({loot:true,bat:10,tc:35,searched:0},o.g||{}),
    W:W.filter(w=>rm.indexOf(w.id)<0).map(w=>({id:w.id,t:w.t,x:w.x,y:w.y,z:w.z,amt:w.amt})),
    dlg:{seen:[],out:true,fenceHint:true,carHint:true,talked:!!o.talked,gasSaid:!!o.gasSaid,watch:o.watch!=null?o.watch:2},pers:pers};
  b.st={}; b.st[myName()]=pers;
  softReset(); loadSave(b);
}
const mk=(a,c)=>Object.assign({},a,c);
const WIRED={got:{gps:true,phone:true,flash:true},gps:true,flash:true,stopped:true,done:true};
const KIT={keys:true,talked:true,hud:true,vend:true,watch:2,gasSaid:true,money:15,bar:['keys','crackers','peaches'],bag:['water']};
const WK=mk(KIT,{bag:['water','phone'],rm:['h1','h2','h3']});
const GASP=[CH.doorX-1.4,CH.doorZ-0.6,-Math.PI/2];
const DBG_PTS=[
  ['Prologue: your cell',()=>dbgPrologue('cell')],
  ['Prologue: outside, the guards chase you',()=>dbgPrologue('yard')],
  ['Prologue: the car past the fence',()=>dbgPrologue('car')],
  ['Chapter 1: the crash site',()=>dbgRoad({P:[2.6,-292.5,0],van:[30,-389],money:0,watch:0})],
  ['Chapter 1: the gas station',()=>dbgRoad({P:GASP,van:[30,-389],money:0})],
  ['Chapter 1: the van behind the store',()=>dbgRoad(mk(KIT,{vend:false,P:[24,-389,-Math.PI/2],van:[30,-389]}))],
  ['Chapter 2: the dark road',()=>dbgRoad(mk(KIT,{P:[0,-420.9,0],van:[2,-420]}))],
  ['Chapter 2: the house on the road',()=>dbgRoad(mk(KIT,{P:[-5,-700,Math.PI/2],van:[2,-682],g:{stopped:true}}))],
  ['Chapter 2: road open (GPS, lights, phone)',()=>dbgRoad(mk(WK,{P:[0,-710.9,0],van:[2,-710],g:WIRED}))],
  ['Chapter 2: the fork in the road',()=>dbgRoad(mk(WK,{P:[0,-815.9,0],van:[2,-815],g:WIRED}))],
  ['Chapter 2: left road (apartment)',()=>dbgRoad(mk(WK,{P:[-42,-900.9,0],van:[-40,-900],g:mk(WIRED,{branch:'L'})}))],
  ['Chapter 2: right road (rich house)',()=>dbgRoad(mk(WK,{P:[42,-900.9,0],van:[44,-900],g:mk(WIRED,{branch:'R'})}))],
  ['Chapter 2: the police checkpoint',()=>dbgRoad(mk(WK,{P:[0,-1370.9,0],van:[2,-1370],g:mk(WIRED,{branch:'L'})}))],
  ['Chapter 2: turn the van around',()=>dbgRoad(mk(WK,{P:[0,-1388.9,0],van:[2,-1388],g:mk(WIRED,{branch:'L',pol:true})}))],
  ['Chapter 2: ask to sleep at the gas station',()=>dbgRoad(mk(WK,{P:GASP,van:[30,-389],g:mk(WIRED,{branch:'L',pol:true,turn:true})}))],
  ['Chapter 3: morning, the police are gone',()=>dbgRoad(mk(WK,{P:GASP,van:[30,-389],g:mk(WIRED,{branch:'L',pol:true,turn:true,day:true})}))],
  ['Chapter 3: past the old checkpoint',()=>dbgRoad(mk(WK,{P:[0,-1450.9,0],van:[2,-1450],g:mk(WIRED,{branch:'L',pol:true,turn:true,day:true,p3:true})}))],
  ['Chapter 3: far from here (latest scene)',()=>dbgRoad(mk(WK,{P:[0,-3330.9,0],van:[2,-3330],g:mk(WIRED,{branch:'L',pol:true,turn:true,day:true,p3:true,cs:true,far:true})}))],
  ['Chapter 3: the edge of Ashby',()=>dbgRoad(mk(WK,{P:[0,-3670.9,0],van:[2,-3670],g:TG}))],
  ['Chapter 3: the old man by the house',()=>dbgRoad(mk(WK,{P:[-0.5,-3876,Math.PI/2],van:[2,-3860],g:mk(TG,{tw:true})}))],
  ['Chapter 3: house rented (pawn shop, bed)',()=>dbgRoad(mk(WK,{P:[-2,-3880,Math.PI/2],van:[2,-3860],g:mk(TG,{tw:true,mo:true,rn:true})}))],
  ['Chapter 3: dead phone + charger (house rented)',()=>dbgRoad(mk(WK,{P:[-2,-3880,Math.PI/2],van:[2,-3860],money:30,bar:['keys','crackers','charger'],g:mk(TG,{tw:true,mo:true,rn:true,dead:true,bat:0})}))],
  ['Chapter 3: 9:30 PM in Ashby (forced sleep at 10)',()=>dbgRoad(mk(WK,{P:[3,-3800,Math.PI/2],van:[2,-3860],money:30,g:mk(TG,{tw:true,mo:true,rn:true,ni:1,st3:true,far:false,chp:true,che:true,chd:true,bat:100,tm:1290})}))],
  ['Chapter 3: ask the old man to look ahead',()=>dbgRoad(mk(WK,{P:[-0.5,-3876,Math.PI/2],van:[2,-3860],money:30,g:mk(TG,{tw:true,mo:true,rn:true,ni:1,st3:true,far:false,chp:true,che:true,chd:true,bat:100})}))],
  ['Chapter 3: the stranded cat (road ahead)',()=>dbgRoad(mk(WK,{P:[0,-4040.9,0],van:[2,-4040],money:30,g:mk(TG,{tw:true,mo:true,rn:true,ni:1,st3:true,far:false,chp:true,che:true,chd:true,bat:100,cg:true})}))],
  ['Chapter 3: shy cat at home, need treats',()=>dbgRoad(mk(WK,{P:[-2,-3880,Math.PI/2],van:[2,-3860],money:30,g:mk(TG,{tw:true,mo:true,rn:true,ni:1,st3:true,far:false,chp:true,che:true,chd:true,bat:100,cg:true,ct:3})}))],
  ['Chapter 3: cat trusts you (companion)',()=>dbgRoad(mk(WK,{P:[-2,-3880,Math.PI/2],van:[2,-3860],money:30,g:mk(TG,{tw:true,mo:true,rn:true,ni:1,st3:true,far:false,chp:true,che:true,chd:true,bat:100,cg:true,ct:4,ctr:3})}))],
  ['Chapter 3: before the ambush (drive past the bend)',()=>dbgRoad(mk(WK,{P:[0,-4400.9,0],van:[2,-4400],money:30,g:mk(TG,{tw:true,mo:true,rn:true,ni:1,st3:true,far:false,chp:true,che:true,chd:true,bat:100,cg:true,ct:4,ctr:3})}))],
  ['Chapter 3: back in Ashby, car shop (escaped)',()=>dbgRoad(mk(WK,{P:[9.4,-3939,-Math.PI/2],van:[2,-4700],money:30,g:mk(TG,{tw:true,mo:true,rn:true,ni:1,st3:true,far:false,chp:true,che:true,chd:true,bat:100,cg:true,ct:4,ctr:3,cdn:true,vg:true,bk:true,pm:4})}))],
  ['Chapter 3: phone charged (Messages)',()=>dbgRoad(mk(WK,{P:[-12,-3878,0],van:[2,-3860],g:mk(TG,{tw:true,mo:true,rn:true,ni:1,st3:true,far:false,chp:true,che:true,chd:true,bat:100})}))],
  ['Chapter 3: day 2 in Ashby',()=>dbgRoad(mk(WK,{P:[-12,-3878,0],van:[2,-3860],g:mk(TG,{tw:true,mo:true,rn:true,ni:1,st3:true,far:false})}))],
  ['Chapter 4: car bought, back at the house',()=>dbgRoad(mk(WK,{P:[-12,-3878,0],van:[2,-3932],money:30,g:mk(C4,{ni:1})}))],
  ['Chapter 4: Barney gives you money (the reveal)',()=>dbgRoad(mk(WK,{P:[-12,-3878,0],van:[2,-3932],money:30,g:mk(C4,{ni:2,br:true,b2:true})}))],
  ['Chapter 4: Barney the last days (the will)',()=>dbgRoad(mk(WK,{P:[-12,-3878,0],van:[2,-3932],money:30,g:mk(C4,{ni:3,wn:3,br:true,b2:true,wl:true})}))],
  ['Chapter 4: the police visit (Barney is gone)',()=>dbgRoad(mk(WK,{P:[-12,-3878,0],van:[2,-3932],money:30,g:mk(C4,{ni:7,wn:3,br:true,b2:true,wl:true,bd:true})}))],
  ['Chapter 4: the run (drive out of Ashby)',()=>dbgRoad(mk(WK,{P:[0,-3990.9,0],van:[2,-3990],money:30,g:mk(C4,{ni:7,wn:3,br:true,b2:true,wl:true,bd:true,cp:true})}))],
  ['Chapter 4: The Something (drive a little further)',()=>dbgRoad(mk(WK,{P:[0,-4170.9,0],van:[2,-4170],money:30,g:mk(C4,{ni:7,wn:3,br:true,b2:true,wl:true,bd:true,cp:true,rd:true})}))],
  ['Chapter 5: the big home store (parking lot)',()=>dbgRoad(mk(WK,{P:[SX-18.4,SZ+47,0],van:[SX-16,SZ+47],money:3500,g:mk(C4,{ni:7,wn:3,br:true,b2:true,wl:true,bd:true,cp:true,rd:true,c4:true,e4:true,c5:true})}))],
  ['Chapter 5: parking lot road (shopping done, gate open)',()=>dbgRoad(mk(WK,{P:[SX+60,SZ+80,-Math.PI/2],van:[SX+62,SZ+84,-Math.PI/2],money:3500,g:mk(C4,{ni:7,wn:3,br:true,b2:true,wl:true,bd:true,cp:true,rd:true,c4:true,e4:true,c5:true,sh5:true})}))],
  ['Chapter 5: store, unpaid item in the cart (test the jumpscare)',()=>{ dbgRoad(mk(WK,{P:[SX+12.4,SZ+27,0],van:[SX-16,SZ+47],money:3500,g:mk(C4,{ni:7,wn:3,br:true,b2:true,wl:true,bd:true,cp:true,rd:true,c4:true,e4:true,c5:true})})); HS.cart.push('test'); }],
  ['Chapter 5: the campsite (empty road, set up the tent)',()=>dbgRoad(mk(WK,{P:[11,-3638,Math.PI/2],van:[2,-3600],money:3500,g:mk(C4,{ni:7,wn:3,br:true,b2:true,wl:true,bd:true,cp:true,rd:true,c4:true,e4:true,c5:true,sh5:true,rs:true,cm:0,mats:{canvas:1,tentpoles:1,tentstakes:1,matches:1,rope:1,hammer:1,firewood:1,kindling:1,firestones:1}})}))],
  ['Chapter 6: the night at the fire starts here',()=>dbgRoad(mk(WK,{P:[21,-3636,Math.PI/2],van:[2,-3600],money:3500,g:mk(C4,{ni:7,wn:3,br:true,b2:true,wl:true,bd:true,cp:true,rd:true,c4:true,e4:true,c5:true,sh5:true,rs:true,cm:4,mats:{canvas:1,tentpoles:1,tentstakes:1,matches:1,rope:1,hammer:1,firewood:1,kindling:1,firestones:1}})}))],
  ['Chapter 6: camp finished, night survived',()=>dbgRoad(mk(WK,{P:[21,-3636,Math.PI/2],van:[2,-3600],money:3500,g:mk(C4,{ni:7,wn:3,br:true,b2:true,wl:true,bd:true,cp:true,rd:true,c4:true,e4:true,c5:true,sh5:true,rs:true,cm:5,mats:{canvas:1,tentpoles:1,tentstakes:1,matches:1,rope:1,hammer:1,firewood:1,kindling:1,firestones:1}})}))],
  ['Chapter 6e: day after the night, dusk (go to sleep)',()=>{ window.DR_FORCE=true; return dbgRoad(mk(WK,{P:[21,-3636,Math.PI/2],van:[2,-3600],money:3500,g:mk(C4,{ni:7,wn:3,br:true,b2:true,wl:true,bd:true,cp:true,rd:true,c4:true,e4:true,c5:true,sh5:true,rs:true,cm:5,mats:{canvas:1,tentpoles:1,tentstakes:1,matches:1,rope:1,hammer:1,firewood:1,kindling:1,firestones:1}})})); }],
  ['Chapter 6f: after the dream, clue texts then kindergarten dream',()=>{ window.DR_FORCE=true; return dbgRoad(mk(WK,{P:[21,-3636,Math.PI/2],van:[2,-3600],money:3500,g:mk(C4,{ni:7,wn:3,br:true,b2:true,wl:true,bd:true,cp:true,rd:true,c4:true,e4:true,c5:true,sh5:true,rs:true,cm:6,mats:{canvas:1,tentpoles:1,tentstakes:1,matches:1,rope:1,hammer:1,firewood:1,kindling:1,firestones:1}})})); }],
  ['Chapter 6i: The Something is renamed, chat about Barney',()=>{ window.DR_FORCE=true; return dbgRoad(mk(WK,{P:[21,-3636,Math.PI/2],van:[2,-3600],money:3500,g:mk(C4,{ni:7,wn:3,br:true,b2:true,wl:true,bd:true,cp:true,rd:true,c4:true,e4:true,c5:true,sh5:true,rs:true,cm:8,mats:{canvas:1,tentpoles:1,tentstakes:1,matches:1,rope:1,hammer:1,firewood:1,kindling:1,firestones:1}})})); }],
  ['Chapter 7: The Something shows itself (after the Barney chat)',()=>{ window.DR_FORCE=true; return dbgRoad(mk(WK,{P:[21,-3636,Math.PI/2],van:[2,-3600],money:3500,g:mk(C4,{ni:7,wn:3,br:true,b2:true,wl:true,bd:true,cp:true,rd:true,c4:true,e4:true,c5:true,sh5:true,rs:true,cm:9,mats:{canvas:1,tentpoles:1,tentstakes:1,matches:1,rope:1,hammer:1,firewood:1,kindling:1,firestones:1}})})); }],
  ['Chapter 7c: the empty house in the woods (east of camp)',()=>{ window.H7_FORCE=true; return dbgRoad(mk(WK,{P:[40,-3626,-Math.PI/2],van:[2,-3600],money:3500,g:mk(C4,{ni:7,wn:3,br:true,b2:true,wl:true,bd:true,cp:true,rd:true,c4:true,e4:true,c5:true,sh5:true,rs:true,cm:10,mats:{canvas:1,tentpoles:1,tentstakes:1,matches:1,rope:1,hammer:1,firewood:1,kindling:1,firestones:1}})})); }],
  ['Chapter 7e: back at the camp after the cabin (rest, then leave)',()=>{ return dbgRoad(mk(WK,{P:[21,-3636,Math.PI/2],van:[2,-3600],money:3500,g:mk(C4,{ni:7,wn:3,br:true,b2:true,wl:true,bd:true,cp:true,rd:true,c4:true,e4:true,c5:true,sh5:true,rs:true,cm:11,mats:{canvas:1,tentpoles:1,tentstakes:1,matches:1,rope:1,hammer:1,firewood:1,kindling:1,firestones:1}})})); }],
  ['Chapter 8a: the text message (just after the phone scene)',()=>{ return dbgRoad(mk(WK,{P:[5,-3604,Math.PI/2],van:[2,-3600],money:3500,g:mk(C4,{ni:7,wn:3,br:true,b2:true,wl:true,bd:true,cp:true,rd:true,c4:true,e4:true,c5:true,sh5:true,rs:true,cm:14,mats:{canvas:1,tentpoles:1,tentstakes:1,matches:1,rope:1,hammer:1,firewood:1,kindling:1,firestones:1}})})); }],
  ['Chapter 8a: at the hotel (van outside, text received)',()=>{ return dbgRoad(mk(WK,{P:[7,-4960,0],van:[2,-4955],money:3500,g:mk(C4,{ni:7,wn:3,br:true,b2:true,wl:true,bd:true,cp:true,rd:true,c4:true,e4:true,c5:true,sh5:true,rs:true,cm:15,mats:{canvas:1,tentpoles:1,tentstakes:1,matches:1,rope:1,hammer:1,firewood:1,kindling:1,firestones:1}})})); }],
  ['Chapter 8m: the city (start of Main Avenue)',()=>{ return dbgRoad(mk(WK,{P:[5,-5150,Math.PI],van:[2,-5145],money:3500,g:mk(C4,{ni:7,wn:3,br:true,b2:true,wl:true,bd:true,cp:true,rd:true,c4:true,e4:true,c5:true,sh5:true,rs:true,cm:15,mats:{canvas:1,tentpoles:1,tentstakes:1,matches:1,rope:1,hammer:1,firewood:1,kindling:1,firestones:1}})})); }]
];
const TG=mk(WIRED,{branch:'L',pol:true,turn:true,day:true,p3:true,cs:true,far:true});
const C4=mk(TG,{tw:true,mo:true,rn:true,st3:true,far:false,chp:true,che:true,chd:true,bat:100,cg:true,ct:4,ctr:3,cdn:true,bk:true,pm:4,e3:true,sd:true});
(function(){
  const box=$('dbgPts');
  DBG_PTS.forEach(pt=>{
    const row=document.createElement('div'); row.className='slotRow';
    const b=document.createElement('button'); b.className='btn sm'; b.type='button'; b.textContent=pt[0]; b.onclick=()=>dbgGo(pt[1]);
    row.appendChild(b); box.appendChild(row);
  });
})();
$('dbgBtn').addEventListener('click',dbgOpen);
$('dbgTry').addEventListener('click',dbgTry);
$('dbgCode').addEventListener('keydown',e=>{ if(e.key==='Enter') dbgTry(); });
$('dbgBack').addEventListener('click',dbgBack);
$('dbgFull').addEventListener('click',()=>{ ST.hp=maxHp(); ST.food=100; drawHud(); $('dbgMsg').textContent='Health and food are full.'; });
$('dbgGive').addEventListener('click',()=>{ const n=Math.floor(Number($('dbgMoney').value)); if(!(n>0)){ $('dbgMsg').textContent='Type an amount first.'; return; } ST.money+=n; drawHud(); $('dbgMsg').textContent='Added $'+n+'. You now have $'+ST.money+'.'; });
$('dbgNone').addEventListener('click',()=>{ D.cause='Debug: health set to zero.'; die(); });

/* ---------- loop ---------- */
let last=0;
function frame(now){
  requestAnimationFrame(frame);
  const dt=Math.min(0.05,(now-last)/1000||0.016); last=now;
  if(running&&(!paused||NET.on)&&!F.dead) update(dt);
  if(typeof kgRender==='function') kgRender();
  if(scene.children.length!==UNZ.seen||++UNZ.tick>=30){ UNZ.seen=scene.children.length; UNZ.tick=0; unzScene(); }
  GFX.frame(now);
}


