/* ===== js/22-ch6-dream.js ===== */
'use strict';
/* FILE: js/22-ch6-dream.js  (Chapter6e)
   After the first morning (G.camp=5) you have a day at the camp. At dusk the objective "Go to sleep" appears. Sleeping in the tent starts the DREAM:
   you wake, walk out, the camera pans to Barney, a dialogue (Space = next line), The Something appears behind him and says it is a dream,
   a short cutscene of you and Barney by the fire, you wake for real, and Unknown texts "You're welcome". Then G.camp=6 (saved under the old key cm).
   DR.st: idle, exit, pan, walk, talk, cut, done. */
const DR={st:'idle',day:0,night:false,i:0,at:0,px:0,pz:0,bar:null,lines:null};
const DR_DAY=150;
/* Whenever the game says 'Go to sleep' at the camp, the clock jumps to 8 PM so the sky is dark (Chapter7b). */
function nightFall(){ G.clk=1200; G.w1=false; G.w2=false; }
function drBar(){
  if(DR.bar) return DR.bar;
  DR.bar=BARNEY(person({top:0x6b5d3f,bottom:0x3a3d44,skin:0xb89a82,hair:0xd5d5d0,cap:0x5a2a22})); DR.bar.g.visible=false; return DR.bar;
}
function drReset(){
  DR.st='idle'; DR.day=0; DR.night=false; DR.i=0; if(typeof K6!=='undefined'){ K6.t=0; K6.said=false; } if(typeof B6!=='undefined') B6.t=0; if(typeof KG!=='undefined'&&KG.on){ KG.on=false; document.body.classList.remove('kg'); }
  if(DR.bar) DR.bar.g.visible=false; if(typeof ghost!=='undefined'&&ghost&&DR.on) ghost.visible=false; DR.on=false;
  const s=$('sub'); s.style.filter=''; s.style.color='';
}
function smudge(t,p){ let o=''; for(let k=0;k<t.length;k++){ const c=t[k]; o+=(c!==' '&&Math.random()<p)?'~':c; } return o; }
const DR_LINES=[
  ['p','Barney? That is Barney. He is supposed to be gone.'],
  ['b','Easy, son. You look like you have seen a ghost.'],
  ['p','I think I am looking at one.'],
  ['b','I wanted to see how you were doing. Out here on your own.'],
  ['p','I am managing. A tent, a fire. I even made an axe.'],
  ['b','Good. You always did land on your feet.'],
  ['p','I never thanked you properly. The house, the money. All of it.'],
  ['b','You did. More than once. Do not carry that, son.'],
  ['b','Listen. Whatever is out there in the dark, do not let it tell you what you are.',0.12],
  ['b','Keep going. Keep going home. And when you get there, you will...',0.4,'ghost'],
  ['b','The short way is... there was never...',0.8],
  ['s','This is a dream.'],
  ['s','I figured you would want to spend some time with him, since he was the closest thing to you.'],
  ['s','Enjoy. But I will be back. Maybe for good, maybe for bad.']
];
function drShow(){
  const L=DR_LINES[DR.i]; if(!L) return drCut();
  const s=$('sub'); sayN(L[0]==='b'?L[1].replace(/^/,''):L[1],L[0]==='p'?'inner':'voice',600000);
  let txt=L[1]; if(L[2]) txt=smudge(txt,L[2]); if(L[0]==='b') s.textContent=txt;
  s.style.filter=L[2]?'blur('+Math.round(L[2]*5)+'px)':''; s.style.color=L[0]==='s'?'#d86a5a':'';
  if(L[0]==='s'){ sfxBeat(0.7); tone('sawtooth',90,60,0.6,0.1,0); }
  if(L[3]==='ghost'){ const b=drBar().g; ghost.position.set(b.position.x+3.2,0,b.position.z); ghost.scale.setScalar(1.15); ghost.visible=true; DR.on=true; sfxBeat(0.9); sfxThud(0.4,0); }
  DR.at=T;
}
function drSleep(){
  if(!DR.night){ toast('Not tired yet.',false,2000); return; }
  if((G.camp|0)===6){ kgSleep(); return; }
  DR.night=false; F.locked=true; F.cut='sleept'; $('prompt').hidden=true; sfxClick(); sfxCreak(1.0,0.1);
  const f=$('fade'); f.style.background='#000'; f.style.transition='opacity 1.6s linear'; f.style.opacity=1;
  after(2.2,()=>{ DR.px=P.x; DR.pz=P.z; const b=drBar().g; b.position.set(CAMP.x+10.5,0,CAMP.z+0.5); b.visible=true; DR.st='exit'; });
  after(3.4,()=>{ f.style.transition='opacity 2.4s ease'; f.style.opacity=0; });
  after(4.6,()=>{ F.cut=''; F.locked=false; sayN('The fire is still burning. I only just lay down. Why does everything feel so quiet?','inner',5200); });
}
function drCut(){
  DR.st='cut'; DR.i=0; F.locked=true; F.cut='talk'; $('sub').style.opacity=0; subUntil=0; $('sub').style.filter=''; $('sub').style.color='';
  const f=$('fade'); f.style.background='#000'; f.style.transition='opacity 1.2s linear'; f.style.opacity=1;
  const fx=CAMP.x+7, fz=CAMP.z, b=drBar().g;
  after(1.6,()=>{ ghost.visible=false; DR.on=false; b.position.set(fx+1.9,0,fz+0.6); P.x=fx-2.1; P.z=fz+0.6; D.ty=Math.atan2(-(b.position.x-P.x),-(b.position.z-P.z)); P.yaw=D.ty; });
  after(2.6,()=>{ f.style.transition='opacity 1.6s ease'; f.style.opacity=0; });
  const L=(t,txt,k)=>after(t,()=>sayN(txt,k||'voice',4.4));
  L(4.5,'Funny. I spent my whole life in one town and never once slept under the stars.');
  L(9.5,'It is not bad. Cold, mostly.','inner');
  L(14,'Cold is honest. I like it.');
  L(18.5,'Tell me about home. The place you are heading to.');
  L(23.5,'A small place. A kitchen with a window. I used to drink coffee there and watch the road.','inner');
  L(29,'Then that is where you finish the road. A hot coffee and a window.');
  L(34,'Five years, Barney. I just want one ordinary morning.','inner');
  L(39,'You will get it. And when you do, drink one for me.');
  L(44,'I will. I promise.','inner');
  L(48.5,'That is all I wanted to hear, son. Go on now. Wake up.');
  after(53,()=>{ f.style.transition='opacity 1.6s linear'; f.style.opacity=1; });
  after(55.2,()=>{ b.visible=false; P.x=DR.px; P.z=DR.pz; ST.hp=Math.min(maxHp(),ST.hp+40); ST.food=Math.max(0,ST.food-10); G.clk=420; drawHud(); });
  after(56.4,()=>{ f.style.transition='opacity 2.4s ease'; f.style.opacity=0; });
  after(58,()=>{
    F.cut=''; F.locked=false; DR.st='done'; G.camp=6;
    G.pm=DR_MI+1;
    sfxBeat(0.6); tone('sine',1500,1500,0.08,0.07,0); toast('New message from Unknown',false,3400); sayN('Unknown: "You are welcome."','voice',5000);
    saveNow(false);
  });
  after(64,()=>sayN('That was not a dream, this time. Only a phone, and something that has my number.','inner',5200));
}
window.addEventListener('keydown',e=>{
  if(e.code!=='Space'||e.repeat||DR.st!=='talk'||paused||F.dead) return;
  if(T-DR.at<0.3) return; e.preventDefault(); sfxClick(); DR.i++; drShow();
});
function dreamUpdate(dt){
  if(F.dead||!(G.c5&&G.roadSkip)) return;
  if(DR.st!=='idle'&&(G.camp|0)<=8&&!F.cut&&!F.locked&&DR.st!=='exit'&&DR.st!=='pan'&&DR.st!=='walk'&&DR.st!=='talk'){ drReset(); }
  if(DR.bar&&DR.bar.g.visible&&DR.st!=='idle'){ const b=DR.bar.g; b.rotation.y=Math.atan2(P.x-b.position.x,P.z-b.position.z); }
  if(DR.on&&ghost.visible){ ghost.rotation.y=Math.atan2(P.x-ghost.position.x,P.z-ghost.position.z); }
  if(DR.st==='idle'){
    if((G.camp|0)===10){ h7Update(dt); return; }
    if((G.camp|0)===11||(G.camp|0)===12){ h8Update(dt); return; }
    if((G.camp|0)>=14){ h9Update(dt); return; }
    if((G.camp|0)===9){ w7Update(dt); return; }
    if((G.camp|0)===8){ bmUpdate(dt); return; }
    if((G.camp|0)===6){ kgUpdate(dt); return; }
    if((G.camp|0)!==5||DR.night) return;
    if(!F.cut&&!F.locked&&!UI.open&&!(typeof N6!=='undefined'&&N6.on)) DR.day+=dt;
    if(window.DR_FORCE) DR.day=DR_DAY;
    if(DR.day>DR_DAY*0.6&&!DR.said){ DR.said=true; sayN('The light is going. Another night out here.','inner',4200); }
    if(DR.day>=DR_DAY){ DR.night=true; DR.said=false; nightFall(); toast('Night',true,3500); sayN('It is dark. I should sleep while I can.','inner',4200); }
    return;
  }
  if(DR.st==='exit'&&F.walk&&!F.cut&&!F.locked&&P.x>CAMP.x+4.2){
    DR.st='pan'; F.locked=false; F.cut='talk'; const b=DR.bar.g; D.ty=Math.atan2(-(b.position.x-P.x),-(b.position.z-P.z));
    sfxBeat(0.5); sayN('Someone is standing by the fire.','inner',3200);
    after(4,()=>{ F.cut=''; DR.st='walk'; toast('Go to Barney',false,3000); });
  }
  if(DR.st==='walk'&&F.walk&&!F.cut&&!F.locked&&!UI.open&&Math.hypot(P.x-DR.bar.g.position.x,P.z-DR.bar.g.position.z)<3.2){
    DR.st='talk'; F.cut='talk'; const b=DR.bar.g; D.ty=Math.atan2(-(b.position.x-P.x),-(b.position.z-P.z));
    toast('Space: next line',false,3400); DR.i=0; drShow();
  }
}

