/* ===== js/19-cinematic-start.js ===== */
'use strict';
/* FILE: js/19-cinematic-start.js
   Single-player stubs, opening cinematic, begin()/startGame(), startup
   All js files share one global scope and must load in numbered order (see index.html and README.md). */
/* ---------- single-player stub (co-op was removed in Chapter4s; these keep the old call sites working) ---------- */
const NET={on:false,host:false,id:0,vanM:null,doorRemote:false,save:null};
const SEAT=[[-0.45,0.25],[0.45,0.25],[-0.45,1.05],[0.45,1.05]];
const SPAWN=[[4,-4]];
const mySeat=()=>0;
const nameOf=id=>'Solo';
const netSend=()=>{}, netTick=()=>{}, netUpdate=()=>{}, csCheck=()=>{};
const allInCar=()=>true;
const chaseTarget=g=>({x:P.x,z:P.z});
const cellTitle=()=>'?????’s asylum';
function cineSkip(){ endCine(); }

/* ---------- opening cinematic ---------- */
const TRIAL_VIDEO=''; // optional: path or URL of your own trial clip (mp4/webm). Empty = built-in scene.
const cine=$('cine'), ct=$('ct'), cap=$('cap'), tcv=$('trial'), tg=tcv.getContext('2d'), tvid=$('trialvid');
let cineOn=false, cineTimers=[], cineRaf=0, trialAt=0, murT=0;
function cAt(ms,fn){ cineTimers.push(setTimeout(()=>{ if(cineOn) fn(); },ms)); }
function cCard(txt,at,len,red){
  cAt(at,()=>{ ct.textContent=txt; ct.classList.toggle('red',!!red); ct.style.opacity=1; });
  cAt(at+len,()=>{ ct.style.opacity=0; });
}
function cLine(txt,at,len,cls,hz){
  cAt(at,()=>{ cap.textContent=txt; cap.className='cap '+(cls||''); cap.style.opacity=1; if(hz) sfxShout(hz,0.6,0); });
  cAt(at+len,()=>{ cap.style.opacity=0; });
}
function drawTrial(t){
  const g=tg, W=320, H=180, R=(c,x,y,w,h)=>{ g.fillStyle=c; g.fillRect(x,y,w,h); };
  R('#0d0c0a',0,0,W,H); R('#1d1812',0,0,W,96);
  for(let x=0;x<W;x+=20) R('#120f0b',x,0,2,96);
  R('#2b2216',0,60,W,2); R('#3a3020',150,12,20,20); R('#1d1812',154,16,12,12);
  for(let i=0;i<5;i++){ [20+i*18,236+i*18].forEach(x=>{ R('#08070a',x,70,10,10); R('#08070a',x-2,80,14,16); }); }
  const sh=t>10.9?Math.round((Math.random()-0.5)*2):0;
  R('#0a0a0c',146+sh,62,28,22); R('#b89a80',153+sh,46,14,14); R('#cfcab8',152+sh,43,16,5);
  R('#1a1410',157+sh,52,2,2); R('#1a1410',163+sh,52,2,2); R('#3a1a14',158+sh,57,4,1);
  R('#3a2a1a',100,80,120,32); R('#523b24',98,78,124,4); R('#2c2014',100,112,120,24);
  for(let x=108;x<220;x+=24) R('#1e150c',x,114,1,20);
  const up=t>10.5&&t<10.9;
  R('#2a1c10',184,74,14,4); R('#6a4a2a',186,up?60:70,10,4); R('#6a4a2a',190,up?64:74,2,up?10:4);
  R('#1a2230',96,122,22,58); R('#c9a98d',100,108,12,13); R('#10151d',98,104,16,5);
  R('#1a2230',202,122,22,58); R('#bf9a80',206,108,12,13); R('#10151d',204,104,16,5);
  const sx=t>9.7?Math.round((Math.random()-0.5)*3):0, bow=t<9.7?3:0;
  R('#c9cfd0',138+sx,142,44,38); R('#aab2b3',138+sx,142,44,3);
  R('#2a2220',150+sx,118+bow,20,22); R('#caa98f',156+sx,139,8,4);
  const gr=g.createRadialGradient(160,70,10,160,90,190);
  gr.addColorStop(0,'rgba(255,236,190,0.10)'); gr.addColorStop(1,'rgba(0,0,0,0.75)'); g.fillStyle=gr; g.fillRect(0,0,W,H);
  if(Math.sin(t*37)>0.96) R('rgba(0,0,0,0.35)',0,0,W,H);
  for(let i=0;i<50;i++) R('rgba(255,255,255,0.07)',(Math.random()*W)|0,(Math.random()*H)|0,1,1);
  if(t>10.9&&t<11.2) R('rgba(255,255,255,'+(0.85*(1-(t-10.9)/0.3)).toFixed(2)+')',0,0,W,H);
  if(t<0.6) R('rgba(0,0,0,'+(1-t/0.6).toFixed(2)+')',0,0,W,H);
}
function trialLoop(now){
  if(!cineOn) return;
  const t=(now-trialAt)/1000; drawTrial(t);
  tcv.style.transform='scale('+(1+t*0.012).toFixed(4)+')';
  if(AC&&t>murT){ murT=t+0.45; noise(0.5,'bandpass',420+Math.random()*200,260,1.6,0.05,Math.random()*1.6-0.8); }
  cineRaf=requestAnimationFrame(trialLoop);
}
function playTrial(done){
  function builtin(){
    tcv.hidden=false; void tcv.offsetWidth; tcv.style.opacity=1;
    trialAt=performance.now(); murT=0; cineRaf=requestAnimationFrame(trialLoop);
    cLine('Order! Order in the court.',500,2300,'',110);
    cLine('Having heard the evidence, this court finds the defendant unfit to stand trial.',3200,3600,'',105);
    cLine('He will be committed to psychiatric care. Indefinitely.',7000,2400,'',100);
    cLine('I am not sick! Please, listen to me!',9700,1900,'def');
    cAt(9700,()=>sfxShout(210,0.8,0));
    cAt(10900,()=>{ sfxThud(1,0); sfxClick(); });
    cAt(11300,()=>{ tcv.style.opacity=0; });
    cAt(12000,()=>{ cancelAnimationFrame(cineRaf); tcv.hidden=true; done(); });
  }
  if(TRIAL_VIDEO){
    tvid.hidden=false; void tvid.offsetWidth; tvid.style.opacity=1; tvid.src=TRIAL_VIDEO;
    tvid.onended=()=>{ tvid.hidden=true; done(); };
    tvid.onerror=()=>{ tvid.hidden=true; builtin(); };
    const pr=tvid.play(); if(pr&&pr.catch) pr.catch(()=>{ tvid.hidden=true; builtin(); });
    return;
  }
  builtin();
}
function playCine(){
  cineOn=true; cine.hidden=false; ct.style.opacity=0; cap.style.opacity=0;
  $('skipTxt').textContent='Space to skip';
  if(AC) droneG.gain.setTargetAtTime(0.07,AC.currentTime,0.8);
  cCard('5 years ago',600,2200);
  cCard('You were diagnosed with a mental disorder',3500,3200);
  cAt(7400,()=>playTrial(()=>{
    cCard('Now is your chance',800,2200);
    cCard('Prove you’re not ill',3000,2600,true);
    cAt(6200,endCine);
  }));
}
function hideTrial(){
  cancelAnimationFrame(cineRaf);
  tcv.hidden=true; tcv.style.opacity=0; tcv.style.transform='';
  try{ tvid.pause(); }catch(e){} tvid.hidden=true; tvid.style.opacity=0;
  ct.style.opacity=0; cap.style.opacity=0; ct.classList.remove('red');
}
function endCine(){
  if(!cineOn) return;
  cineOn=false; cineTimers.forEach(clearTimeout); cineTimers=[]; hideTrial();
  try{ tvid.pause(); }catch(e){}
  cine.hidden=true; startGame();
}

function begin(b){
  initAudio(); if(AC&&AC.state==='suspended') AC.resume();
  $('intro').hidden=true; $('settings').hidden=true; $('saves').hidden=true; lockMouse();
  if(b&&b.stage&&b.stage!=='new') loadSave(b); else playCine();
}
function startGame(){
  const sp=SPAWN[mySeat()]||SPAWN[0]; P.x=sp[0]; P.z=sp[1]; F.hold=0;
  cellPlaques.forEach(pl=>pl.set(cellTitle()));
  const f=$('fade'); f.style.transition='none'; f.style.opacity=1; void f.offsetWidth; f.style.transition='opacity 2.4s ease'; f.style.opacity=0;
  running=true;
  after(1.6,()=>say('Five years.','inner',2800));
  after(5.0,()=>say('Somebody is screaming. The alarm will not stop.','inner',3400));
  after(9.0,()=>{ if(!F.doorOpen) say('The lock is old. Maybe I can force it.','inner',3.4); });
}
$('begin').addEventListener('click',()=>openSaves('solo'));
$('again').addEventListener('click',()=>{ try{ location.reload(); }catch(e){} });
try{ if(matchMedia('(pointer:coarse)').matches) $('begin').textContent='Begin anyway'; }catch(e){}
camera.position.set(P.x,P.y,P.z); camera.rotation.set(P.pitch,P.yaw,0);
requestAnimationFrame(frame);

