/* ===== js/09-ch2-logic.js ===== */
'use strict';
/* FILE: js/09-ch2-logic.js
   Chapter 2: house loot, GPS/headlight mini-game, phone app, GPS map, ch2Update
   All js files share one global scope and must load in numbered order (see index.html and README.md). */
/* ---------- chapter 2: the house on the road (logic) ---------- */
const MG={on:false,kind:'',strikes:0,idx:0,total:0,t:0,lim:0,key:'',needle:0,dir:1,zoneA:0,zoneW:0,spd:0,ready:0};
const PH={on:false,search:0,msg:''};
const WIRES=[['KeyW','W','RED','#e0503a'],['KeyA','A','BLUE','#5a8fe0'],['KeyS','S','YELLOW','#e0c84a'],['KeyD','D','GREEN','#6fd08a']];
const ZONE_W=[0.22,0.19,0.16,0.13,0.10], ZONE_SPD=[0.85,1.0,1.2,1.4,1.65];
function hasItem(t){ return ST.bar.indexOf(t)>=0||ST.bag.indexOf(t)>=0; }
function removeItem(t){ let i=ST.bar.indexOf(t); if(i>=0) ST.bar[i]=null; else { i=ST.bag.indexOf(t); if(i>=0) ST.bag[i]=null; } if(heldType()===null) ST.sel=ST.sel; drawHud(); }
function netG(){ netSend({t:'g',g:{gps:G.gps,flash:G.flash,done:G.done,stopped:G.stopped,branch:G.branch,pol:G.pol,turn:G.turned}}); }
function gSave(){ return {got:{gps:!!G.got.gps,phone:!!G.got.phone,flash:!!G.got.flash},gps:!!G.gps,flash:!!G.flash,stopped:!!G.stopped,done:!!G.done,bat:G.bat,dead:!!G.phoneDead,searched:G.searched,end:!!G.endSaid,branch:G.branch,loot:!!G.lootGen,tc:G.torchCharge,to:!!G.torchOn,pol:!!G.pol,turn:!!G.turned,day:!!G.day,p3:!!G.passed,cs:!!G.cs3,far:!!G.far,tw:!!G.town,mo:!!G.meetOld,rn:!!G.rented,ni:G.nights|0,ow:G.owed|0,st3:!!G.sleptT,chp:!!G.chPlaced,chg:!!G.charging,chd:!!G.charged,che:!!G.chEver,pm:G.pm|0,cg:!!CAT.open,ct:CAT.st|0,ctr:CAT.tr|0,ctt:G.treats|0,tm:Math.round(G.clk),cdn:!!G.cdn,vg:!!G.vgone,bk:!!G.back,e3:!!G.end3,wl:!!G.will,sd:!!G.sedan,wn:G.wn|0,bd:!!G.bdead,cp:!!G.cop,rd:!!G.ran,c4:!!G.cs4,e4:!!G.e4,e6:!!G.e6,sn:!!G.smnote,hl:!!G.hl,hc:G.hd?0:1,bm:G.bm|0,bp:(G.bp||[]).slice(),b2:!!G.bm2,br:!!G.brev,c5:!!G.c5,pd:!!G.paid,mats:Object.assign({},G.mats||{}),hc:HS.cart.slice(),sh5:!!G.shopDone,rs:!!G.roadSkip,cm:G.camp|0,h9i:!!G.h9in,h9p:!!G.h9park,cl:(G.cl||[]).slice(0,32)}; }
function gLoad(g){
  g=g||{}; const o=g.got||{};
  G.got={gps:!!o.gps,phone:!!o.phone,flash:!!o.flash}; G.gps=!!g.gps; G.flash=!!g.flash; G.stopped=!!g.stopped; G.done=!!g.done;
  G.bat=g.bat!=null?g.bat:10; G.phoneDead=!!g.dead; G.searched=g.searched||0; G.endSaid=!!g.end; G.lootGen=!!g.loot; G.torchCharge=g.tc!=null?g.tc:35; G.torchOn=!!g.to; F.apt=0; G.pol=!!g.pol; G.turned=!!g.turn; G.polAuto=false; G.shout=!!g.pol; G.inn=!!g.day; G.day=!!g.day; G.slept=G.day; G.sleeping=G.day; G.cot=G.day; DAYK=G.day?1:0; G.passed=!!g.p3; G.cs3=!!g.cs; G.far=!!g.far; FARK=G.far?1:0; G.town=!!g.tw; G.meetOld=!!g.mo; G.rented=!!g.rn; G.nights=g.ni|0; G.owed=g.ow|0; G.sleptT=!!g.st3; G.chPlaced=!!g.chp; G.charging=!!g.chg; G.charged=!!g.chd; G.chEver=!!g.che; G.pm=g.pm|0; G.cdn=!!g.cdn; G.vgone=!!g.vg; G.back=!!g.bk; G.end3=!!g.e3; G.will=!!g.wl; G.sedan=!!g.sd; G.wn=g.wn|0; G.bdead=!!g.bd; G.cop=!!g.cp; G.ran=!!g.rd; G.cs4=!!g.c4; G.e4=!!g.e4; G.e6=!!g.e6; G.smnote=!!g.sn; G.hl=!!g.hl; G.hd=g.hc?0:1; if(G.sedan) D.sedanNeed=true; G.bm=g.bm|0; G.bp=Array.isArray(g.bp)?g.bp.slice():[]; G.bm2=!!g.b2; G.brev=!!g.br; G.c5=!!g.c5; G.paid=!!g.pd; G.mats=(g.mats&&typeof g.mats==='object')?Object.assign({},g.mats):{}; G.shopDone=!!g.sh5; G.roadSkip=!!g.rs; G.camp=g.cm|0; G.h9in=!!g.h9i; G.h9park=!!g.h9p; G.cl=Array.from({length:32},(_,i)=>(g.cl&&g.cl[i]&&IT[g.cl[i]])?g.cl[i]:null); if(G.c5){ hsEnsure(); HS.cart.length=0; HS.hold=false; if(G.paid&&Array.isArray(g.hc)&&g.hc.length){ g.hc.forEach(id=>{ if(HS.items[id]) G.mats[id]=(G.mats[id]||0)+1; }); G.paid=false; } hsCheckDone(); } D.bmNeed=true; CAT.open=!!g.cg; CAT.st=g.ct|0; CAT.tr=g.ctr|0; G.treats=g.ctt|0; G.clk=g.tm!=null?g.tm:420; G.w1=G.clk>=1260; G.w2=G.clk>=1300; CAT.bed=false; CAT.px=-8.6; CAT.pz=-3886.6; applyCat(); CS3.on=false; setBranch(g.branch||''); G.auto=false; G.flashT=0; applyG();
}

/* picking things up in the house */
function shareMoney(d){ if(NET.on) netSend({t:'money',d:d}); }
function getCash(a){
  ST.money+=a; shareMoney(a); drawHud(); tone('sine',1700,1700,0.08,0.07,0); tone('sine',2200,2200,0.1,0.07,0,0.07); toast('+$'+a,false,1800);
  if(!F.hud){ F.hud=true; $('hud').hidden=false; }
  say('Cash. It might be worth something later.','inner',3000);
}
function ch2Picked(t){
  if(t==='torch'){ say('A flashlight I can carry. The batteries will not last forever.','inner',3600); return; }
  if(t==='battery'){ say('Batteries. They will keep a light going.','inner',3000); return; }
  if(t==='watch'||t==='ring'||t==='necklace'||t==='earrings'){ say('Somebody left this behind. It must be worth something.','inner',3600); saveNow(true); return; }
  if(t==='gps'){ G.got.gps=true; say('A GPS. If I wire it into the van, I will finally have a map.','inner',4200); after(4.6,()=>say('The front of the van. Under the hood.','inner',3000)); }
  else if(t==='flash'){ G.got.flash=true; say('A flashlight. The van headlights are dead. Maybe I can wire this in.','inner',4200); }
  else if(t==='phone'){ G.got.phone=true; say('A phone. Almost no battery left. I must not waste it.','inner',4200); after(4.6,()=>toast('Hold the phone (1 to 3) and click to use it.',false,3600)); }
  else return;
  netG(); saveNow(true); checkDone();
}
function checkDone(){
  if(G.done||!(G.gps&&G.flash&&G.got.phone)) return;
  G.done=true; applyG(); netG();
  toast('The road is open',false,3200);
  after(1.6,()=>say('A map, some light, and a phone with a little battery. Back to the van.','inner',4800));
  saveNow(true);
}

/* "this part is necessary" alert */
function ch2Alert(){
  if(UI.open||MG.on||T<G.alertT) return; G.alertT=T+1.5;
  const m=[];
  if(!G.got.gps) m.push('find the GPS'); else if(!G.gps) m.push('wire the GPS into the van');
  if(!G.got.flash) m.push('find the flashlight'); else if(!G.flash) m.push('wire the flashlight into the headlights');
  if(!G.got.phone) m.push('find the phone');
  $('alText').textContent='You cannot skip this part. It is necessary to the story. Still to do: '+(m.length?m.join(', '):'get back to the van')+'.';
  UI.open=true; $('alertBox').hidden=false; try{ document.exitPointerLock(); }catch(e){} sfxClick();
}
function wallHit(c){
  if(c.sm){ somethingStrike(); return; }
  if(c.note&&!G.done){ ch2Alert(); }
  else if(c.hint&&T>G.hintT){ G.hintT=T+3; toast(c.hint,false,2400); }
}

/* automatic stop at the house */
function autoBrake(dt){
  Vn.st=0; Vn.v=Math.max(0,Vn.v-6.5*dt); const ry=van.rotation.y;
  van.position.x+=-Math.sin(ry)*Vn.v*dt; van.position.z+=-Math.cos(ry)*Vn.v*dt;
  if(Vn.v<=0.02){ Vn.v=0; G.auto=false; if(CS4.auto){ CS4.auto=false; cs4Stopped(); } else if(CAT.auto){ CAT.auto=false; catStopped(false); } else if(CHS.auto){ CHS.auto=false; chaseStopped(); } else if(G.polAuto){ G.polAuto=false; policeStopped(); } else { G.stopped=true; netG(); houseStopped(); } }
}
function houseStopped(){
  say('A house. The light is on. I should look inside.','inner',3800);
  after(3.2,()=>{ if(F.cut==='van'&&F.van&&canLeaveVan()) leaveVan(); });
}
function vanChecks(){
  if(!F.vend) return;
  if(G.done&&!G.branch&&van.position.z<-800) say('The road splits. Fog swallows both ends.','inner',3600);
  if(!G.stopped&&!G.auto&&van.position.z<-640) say('A house, off the road. A light is on inside.','inner',3600);
  if(!G.stopped&&!G.auto&&van.position.z<HZ.stopZ){ G.auto=true; }
  if(G.done&&G.branch&&!G.pol&&!G.polAuto&&van.position.z<-1300) say('Lights, far ahead. Red and blue.','inner',3600);
  if(G.done&&G.branch&&!G.pol&&!G.polAuto&&van.position.z<-1392){ G.polAuto=true; G.auto=true; }
  if(G.day&&!G.passed&&van.position.z<-1432){
    G.passed=true; tone('sine',660,1320,0.3,0.08,0); tone('sine',990,1980,0.3,0.06,0,0.12);
    say('They are gone! They are actually gone!','inner',3200);
    after(3.6,()=>say('No lights. No officers. Just an empty road. Something finally went my way.','inner',4600));
  }
  if(G.day&&G.passed&&!G.cs3&&!CS3.on&&van.position.z<-1485) cs3Start();
  if(CAT.open&&CAT.st===0&&!G.auto&&van.position.z<-4092){ CAT.auto=true; G.auto=true; }
  if(G.pol&&!G.shout&&van.position.z>-1396){ G.shout=true; say('Sir! Stop that van! Sir!','voice',3000); }
  if(G.pol&&!G.turned&&van.position.z>-1335){ G.turned=true; netG(); say('They did not follow. Not yet.','inner',3000); after(3.6,()=>say('The gas station. Maybe the old man will let me sleep there.','inner',4400)); }
}

/* wiring in the GPS and the headlights */
function hoodPos(){ const cy=van.rotation.y; return [van.position.x-2.8*Math.sin(cy),van.position.z-2.8*Math.cos(cy)]; }
function installKind(){
  if(!F.vend||!F.walk||F.van||F.store||F.locked||F.cut||UI.open||MG.on) return '';
  const g=hasItem('gps')&&!G.gps, f=hasItem('flash')&&!G.flash;
  if(!g&&!f) return '';
  const h=hoodPos(); if(Math.hypot(P.x-h[0],P.z-h[1])>1.9) return '';
  return g?'gps':'flash';
}
function nearHood(){ return !!installKind(); }
function hoodPrompt(){ return installKind()==='gps'?'E  Open the hood: wire in the GPS':'E  Open the hood: wire the headlights'; }
function startInstall(){ const k=installKind(); if(k) mgOpen(k); }
function mgFuses(){ $('mgInfo').textContent='Fuses left: '+(3-MG.strikes)+'     Progress: '+MG.idx+' / '+MG.total; }
function mgOpen(kind){
  MG.on=true; MG.kind=kind; MG.strikes=0; MG.idx=0; F.locked=true; $('prompt').hidden=true;
  sfxCreak(0.8,0.1); sfxClick();
  $('wire').hidden=false;
  if(kind==='gps'){
    MG.total=8; $('mgTitle').textContent='Wiring the GPS';
    $('mgSub').textContent='Press the key of the wire shown before the time runs out. Three sparks and the fuses blow. Q to step away.';
    $('mgTimeWrap').hidden=false; $('mgTrack').hidden=true; mgNext();
  } else {
    MG.total=5; $('mgTitle').textContent='Wiring the headlights';
    $('mgSub').textContent='Press Space when the needle is inside the green zone to make the contact. The zone shrinks. Three sparks and the fuses blow. Q to step away.';
    $('mgTimeWrap').hidden=true; $('mgTrack').hidden=false; $('mgKey').textContent='Steady...'; $('mgKey').style.color='#d9d4c3'; mgRound();
  }
  mgFuses();
}
function mgNext(){
  let w; do{ w=WIRES[(Math.random()*4)|0]; }while(w[0]===MG.key&&Math.random()<0.8);
  MG.key=w[0]; MG.lim=Math.max(0.42,0.95-MG.idx*0.07); MG.t=MG.lim;
  $('mgKey').textContent=w[2]+'  ['+w[1]+']'; $('mgKey').style.color=w[3];
}
function mgRound(){
  const di=MG.kind==='camp'?Math.min(4,Math.floor(MG.idx/3)+(MG.stage>1?1:0)):Math.min(MG.idx,4); MG.zoneW=ZONE_W[di]; MG.spd=ZONE_SPD[di];
  MG.zoneA=0.06+Math.random()*(0.88-MG.zoneW); MG.needle=0; MG.dir=1; MG.ready=0.7;
  const z=$('mgZone'); z.style.left=(MG.zoneA*100)+'%'; z.style.width=(MG.zoneW*100)+'%';
}
function mgStrike(msg){
  if(MG.kind==='camp'){ campMiss(); return; }
  MG.strikes++; ST.hp=Math.max(0,ST.hp-tough(4)); D.cause='The wires shocked you.'; drawHud();
  noise(0.25,'highpass',2500,6000,0.5,0.25,0); tone('sawtooth',300,80,0.22,0.2,0);
  toast(msg,false,1100);
  if(MG.strikes>=3){ mgClose(false); toast('The fuses blew. Let the wires cool, then try again.',false,3600); return; }
  if(MG.kind==='gps') mgNext(); else mgRound();
  mgFuses();
}
function mgGood(){
  if(MG.kind==='camp'){ campHit(); return; }
  MG.idx++; sfxClick(); tone('sine',1500,1500,0.1,0.07,0);
  if(MG.idx>=MG.total){ mgClose(true); return; }
  if(MG.kind==='gps') mgNext(); else mgRound();
  mgFuses();
}
function mgKey(e){
  if(MG.kind==='camp'){ if(e.code==='KeyQ'){ mgClose(false); toast('You take a breather. Press E at the camp when you are ready.',false,1800); } return; }
  if(e.code==='KeyQ'){ mgClose(false); toast(MG.kind==='camp'?'You take a breather. Press E at the camp when you are ready.':'You step back from the van.',false,1800); return; }
  if(MG.kind==='gps'){
    if(!WIRES.some(w=>w[0]===e.code)) return;
    if(e.code===MG.key) mgGood(); else mgStrike('Wrong wire. Spark!');
  } else {
    if(e.code!=='Space'&&e.code!=='Enter'&&e.code!=='KeyE') return;
    if(MG.ready>0) return;
    if(MG.needle>=MG.zoneA&&MG.needle<=MG.zoneA+MG.zoneW) mgGood(); else mgStrike('Missed the contact. Spark!');
  }
}
function mgUpdate(dt){
  if(MG.kind==='camp'){ cgUpdate(dt); return; }
  if(MG.kind==='gps'){
    MG.t-=dt; $('mgTime').style.width=Math.max(0,MG.t/MG.lim*100)+'%';
    if(MG.t<=0) mgStrike('Too slow. Spark!');
  } else {
    if(MG.ready>0){ MG.ready-=dt; if(MG.ready<=0){ $('mgKey').textContent='NOW'; $('mgKey').style.color='#6fd08a'; } return; }
    MG.needle+=MG.dir*MG.spd*dt;
    if(MG.needle>=1){ MG.needle=1; MG.dir=-1; } else if(MG.needle<=0){ MG.needle=0; MG.dir=1; }
    $('mgNeedle').style.left=(MG.needle*100)+'%';
  }
}
function mgClose(win){
  MG.on=false; CG.on=false; $('campGame').hidden=true; F.locked=false; $('wire').hidden=true;
  if(!win) return;
  if(MG.kind==='gps'){
    removeItem('gps'); G.gps=true; applyG(); tone('sine',880,1320,0.3,0.1,0);
    toast('GPS installed',false,2600); after(1.2,()=>say('The screen glows green. A map. Finally.','inner',3600));
  } else {
    removeItem('flash'); G.flash=true; G.flashT=T+2.6; applyG(); tone('sine',440,880,0.4,0.1,0);
    toast('Headlights working',false,2600); after(1.0,()=>say('Headlights. Weak, but they work.','inner',3400));
  }
  netG(); saveNow(true); checkDone();
}

/* the phone */
function openPhone(){
  if(G.phoneDead){ toast('The phone is dead.',false,1800); return; }
  if(UI.open) return;
  UI.open=true; PH.on=true; PH.search=0; PH.msg=''; PH.view=''; $('phoneUI').hidden=false; try{ document.exitPointerLock(); }catch(e){} sfxClick(); phoneRender();
}
function phoneSearch(){
  if(!PH.on||PH.search>0||G.phoneDead||PH.view) return;
  if(phoneSignal()){ PH.msg='Connected to the Ashby network.'; phoneRender(); return; }
  PH.search=2.6; G.bat-=2; G.searched++; PH.msg=''; tone('square',1200,1200,0.05,0.05,0); phoneRender();
}
function phoneTick(dt){
  G.bat-=0.2*dt;
  if(PH.search>0){ PH.search-=dt; if(PH.search<=0){ PH.search=0; PH.msg='No service.'; if(G.searched===1) say('Nothing. No signal out here. I cannot waste the battery.','inner',4200); } }
  if(G.bat<=0){ G.bat=0; G.phoneDead=true; PH.search=0; PH.msg='Battery dead.'; toast('The phone died.',false,3000); say('Dead. Maybe there is a charger somewhere.','inner',4000); }
  phoneRender();
}
const PHONE_MSGS=[{t:'2:14 AM',w:'Unknown',x:'You left without saying goodbye.'},{t:'2:31 AM',w:'Unknown',x:'I was only ever trying to keep you company.'},{t:'Just now',w:'Unknown',x:'Leave the light on. I will see you tonight.'}];
function phoneSignal(){ const zz=F.van?van.position.z:P.z; return !G.phoneDead&&((G.roadSkip&&(G.camp|0)>=6)||(!G.roadSkip&&zz<TOWN.z0+60&&zz>TOWN.z1-60)); }
function phEl(tag,cls,txt){ const e=document.createElement(tag); if(cls) e.className=cls; if(txt!=null) e.textContent=txt; return e; }
$('phMsgs').addEventListener('click',()=>{
  if(!phoneSignal()) return;
  PH.view='msgs'; sfxClick();
  if((G.pm|0)<3){ G.pm=3; sfxBeat(0.5); sayN('Three messages. None from anyone I know.','inner',3800); saveNow(true); }
  phoneRender();
});
$('phNotes').addEventListener('click',()=>{ PH.view='notes'; sfxClick(); phoneRender(); });
$('phBack').addEventListener('click',()=>{ PH.view=''; sfxClick(); phoneRender(); });
$('phHomeBtn').addEventListener('click',()=>{ if(PH.view){ PH.view=''; sfxClick(); phoneRender(); } });
function phoneRender(){
  const b=Math.ceil(G.bat), sig=phoneSignal(), dead=!!G.phoneDead;
  if(PH.view==='msgs'&&!sig) PH.view='';
  $('phBat').textContent=b+'%'; $('phBat').style.color=b<=4?'var(--alarm)':'var(--paper)';
  $('phBatFill').style.width=clamp(G.bat,0,100)+'%'; $('phBatFill').style.background=b<=15?'var(--alarm)':'var(--sick)';
  $('phSig').textContent=dead?'':(PH.search>0?'Searching...':(sig?'Ashby':'No service'));
  $('phBars').className='ph-bars'+(sig&&!dead?' on':'');
  $('phDead').hidden=!dead;
  $('phDay').textContent='Day '+((G.nights|0)+1); $('phSubT').textContent=G.nights>=1?fmtClock():'Ashby bound';
  $('phMsg').textContent=PH.msg||(b<=4&&!dead?'Low battery.':'');
  $('phSearch').disabled=PH.search>0||dead;
  $('phMsgs').hidden=!(sig&&G.chEver&&!dead);
  $('phHome').hidden=!!PH.view; $('phApp').hidden=!PH.view;
  $('phAppTitle').textContent=PH.view==='msgs'?'Messages':PH.view==='notes'?'Notes':'';
  const key=PH.view+'|'+(G.smnote?1:0)+'|'+(G.pm|0)+'|'+(G.nights|0)+'|'+ST.money+'|'+(G.owed|0)+'|'+(G.rented?1:0)+'|'+(G.nights>=1?Math.floor(G.clk):0);
  if(key===PH.bk) return; PH.bk=key;
  const body=$('phBody'); body.textContent='';
  if(PH.view==='msgs') PHONE_MSGS.slice(0,G.pm|0).forEach(m=>{ body.appendChild(phEl('div','ph-bt',(m.w==='Unknown'&&(G.camp|0)>=8?'The Something':m.w)+'   '+m.t)); body.appendChild(phEl('div','ph-bub',m.x)); });
  else if(PH.view==='notes'){
    const n=phEl('div','ph-note'); const L=['Day '+((G.nights|0)+1)]; if(G.nights>=1) L.push('Time: '+fmtClock()); L.push('Money: $'+ST.money);
    if(G.rented){ L.push('Rent: $5 a day'); L.push('Taken each morning.'); if(G.owed) L.push('Owed: $'+G.owed*5); }
    L.forEach((t,i)=>n.appendChild(phEl('div',null,t))); body.appendChild(n);
    if(G.smnote){ const n2=phEl('div','ph-note'); n2.appendChild(phEl('div',null,'The Something')); n2.appendChild(phEl('div',null,'Presumably the creature who made me crash my car at first, who I saw multiple times while looting the split road, who stopped me from going on both roads on the split road, maybe who even killed Barney? But no, Barney was old right? I don\'t fully know what this is for now, but it\'s not a good thing.')); body.appendChild(n2); }
  }
}

/* GPS map on the van dashboard (top right while driving) */
function drawGps(){
  const cv=$('gpsMap'), show=F.cut==='van'&&G.gps&&!F.ended;
  if(cv.hidden===show) cv.hidden=!show;
  if(!show||T<G.mapT) return; cv.style.borderRadius=G.sedan?'10px':''; cv.style.boxShadow=G.sedan?'0 0 14px rgba(74,163,255,0.55)':''; G.mapT=T+0.08;
  const g=cv.getContext('2d'), W2=cv.width, H=cv.height, sc=G.sedan?0.2:0.15, ac=G.sedan?'#4aa3ff':'#6fd08a', cx=W2/2, cy=H*0.62, vx=van.position.x, vz=van.position.z;
  const px=x=>cx+(x-vx)*sc, pz=z=>cy+(z-vz)*sc;
  g.fillStyle=G.sedan?'#06122a':'#08140c'; g.fillRect(0,0,W2,H);
  g.strokeStyle=(G.sedan?'rgba(74,163,255,0.16)':'rgba(111,208,138,0.13)'); g.lineWidth=1;
  for(let k=-5;k<=5;k++){ const z=Math.round(vz/50)*50+k*50, x=Math.round(vx/50)*50+k*50; g.beginPath(); g.moveTo(0,pz(z)); g.lineTo(W2,pz(z)); g.stroke(); g.beginPath(); g.moveTo(px(x),0); g.lineTo(px(x),H); g.stroke(); }
  g.strokeStyle=ac; g.lineWidth=3; g.beginPath(); g.moveTo(px(2),pz(-32)); g.lineTo(px(2),pz(G.roadSkip?-3720:-4800)); g.stroke();
  g.lineWidth=2; ROADS.forEach(r=>{ g.beginPath(); g.moveTo(px(r[0]),pz(r[1])); g.lineTo(px(r[2]),pz(r[3])); g.stroke(); });
  if(!G.roadSkip){ g.fillStyle='rgba(224,200,74,0.35)'; g.fillRect(px(-30),pz(TOWN.z0),60*sc,(TOWN.z0-TOWN.z1)*sc); }
  g.font='13px "VT323",monospace'; g.textAlign='center';
  [[12,-390,'GAS STATION'],[0,-32,'ASYLUM'],[2,(TOWN.z0+TOWN.z1)/2,'ASHBY']].filter(q=>!(G.roadSkip&&q[2]==='ASHBY')).forEach(p=>{ g.fillStyle='#e0c84a'; g.fillRect(px(p[0])-3,pz(p[1])-3,6,6); g.fillStyle='#d9d4c3'; g.fillText(p[2],Math.max(30,Math.min(W2-30,px(p[0]))),pz(p[1])-7); });
  g.fillStyle=ac; g.fillRect(px(HZ.x)-2,pz(HZ.z)-2,4,4);
  g.save(); g.translate(cx,cy); g.rotate(-van.rotation.y); g.fillStyle='#fff'; g.beginPath(); g.moveTo(0,-8); g.lineTo(5,6); g.lineTo(-5,6); g.closePath(); g.fill(); g.restore();
  g.strokeStyle=ac; g.lineWidth=2; g.strokeRect(1,1,W2-2,H-2);
  g.fillStyle=ac; g.textAlign='left'; g.fillText('GPS',6,14);
  g.textAlign='right'; g.fillText(G.roadSkip?'THE ROAD':((vz<TOWN.z0+20&&vz>TOWN.z1-20)?'ASHBY':'OLD ASHBY RD'),W2-6,H-8);
}
function ch2Update(dt){
  houseL.intensity=0.85*((Math.sin(T*13)*Math.sin(T*3.7)>0.92)?0.45:1);
  if(F.apt||inMansion()) houseL.position.set(P.x,2.4,P.z); else houseL.position.set(HZ.x+0.5,2.4,HZ.z);
  if(MG.on) mgUpdate(dt);
  if(CPL.on) cpUpdate(dt);
  if(PH.on) phoneTick(dt);
  if(F.cut==='van'){
    spots.forEach((l,i)=>{ l.intensity=(G.flash||G.sedan)?1.5:0.3*((i===0&&Math.sin(T*23)<-0.3)?0.15:1); l.distance=(G.flash||G.sedan)?30:8; });
    if(mySeat()===0) vanChecks();
  } else if(G.flashT>T&&!F.cut){
    const cy=van.rotation.y, cc=Math.cos(cy), ss=Math.sin(cy);
    spots.forEach((l,i)=>{ const h=i?0.6:-0.6; l.position.set(van.position.x+h*cc-3*ss,0.9,van.position.z-h*ss-3*cc); l.intensity=Math.sin(T*30)>-0.2?1.5:0.1; l.distance=30; });
  }
  branchCheck(); sightingUpdate(dt); torchUpdate(dt);
  smUpdate(dt); policeLights(); objUpdate(dt); dayUpdate(dt); hsUpdate(dt); townUpdate(dt); if(F.cut==='cs3'&&CS3.on) cs3Update(dt);
  drawGps();
}



