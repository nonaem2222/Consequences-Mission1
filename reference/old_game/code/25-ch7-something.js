/* ===== js/25-ch7-something.js ===== */
'use strict';
/* FILE: js/25-ch7-something.js  (Chapter7a)
   CHAPTER 7 opens (G.camp=9 -> 10). About 22 free seconds after the Barney chat, THE SOMETHING walks out of the dark and stands in front of you
   (not hunting). Dialogue, Space = next line (same style as the dream in js/22). It is calm: behave and it leaves you alone, run and it will make
   your life hell. Then it vanishes, G.camp=10 and the game saves. W7.st: idle, talk, done. */
const W7={st:'idle',t:0,i:0,at:0};
const W7_LINES=[
  ['s','Do not run. Not yet. Let me finish first.'],
  ['p','You. Standing there in the light, like it is nothing.'],
  ['s','I have stood near your fire for days. Tonight I decided to be seen.'],
  ['p','What do you want from me?'],
  ['s','Nothing you have not already given. Five years, and you are still here. That counts for something.'],
  ['p','Are you going to hurt me?'],
  ['s','Not unless you give me a reason. Behave, and I am only a shadow at the edge of your fire.'],
  ['p','And if I do not behave?'],
  ['s','Then I stop being polite. Every road you take ends in the same place. Every door stays shut. You have felt a little of it. That was not the worst of me.'],
  ['s','I do not want that. Barney asked me not to.'],
  ['p','Barney asked you.'],
  ['s','He asks for a lot of things. This is the one I mean to keep.'],
  ['s','So listen. Do not run. Not from the camp, not from the road, not from me.'],
  ['p','And if I walk away anyway?'],
  ['s','Then you will find nothing. Ahead of you, I mean. Nothing at all.'],
  ['s','Eat. Sleep. Keep the fire alive. I will be watching.']
];
function w7Show(){
  const L=W7_LINES[W7.i]; if(!L) return w7End();
  const s=$('sub'); sayN(L[1],L[0]==='p'?'inner':'voice',600000);
  s.style.color=L[0]==='s'?'#d86a5a':''; s.style.filter='';
  if(L[0]==='s'){ sfxBeat(0.5); tone('sawtooth',80,60,0.5,0.08,0); }
  W7.at=T;
}
function w7Start(){
  W7.st='talk'; W7.i=0; F.locked=true; F.cut='talk'; $('prompt').hidden=true;
  const fx=-Math.sin(P.yaw), fz=-Math.cos(P.yaw);
  ghost.position.set(P.x+fx*3.6,0,P.z+fz*3.6); ghost.scale.setScalar(1); ghost.visible=true;
  D.ty=Math.atan2(-(ghost.position.x-P.x),-(ghost.position.z-P.z));
  sfxBeat(0.8); sfxThud(0.3,0); toast('Space: next line',false,3400);
  after(1.2,()=>{ if(W7.st==='talk') w7Show(); });
}
function w7End(){
  W7.st='done'; const s=$('sub'); s.style.color=''; s.style.filter=''; s.style.opacity=0; subUntil=0;
  sfxBeat(0.6); tone('sawtooth',70,30,0.7,0.1,0);
  after(0.6,()=>{ ghost.visible=false; ghost.scale.setScalar(1); F.cut=''; F.locked=false; G.camp=10; saveNow(false); });
  after(3.5,()=>sayN('A monster that makes rules. And the strangest part is that I believe it.','inner',5200));
  after(9.5,()=>sayN('Barney asked it not to hurt me. What did he give it in return?','inner',5200));
}
window.addEventListener('keydown',e=>{
  if(e.code!=='Space'||e.repeat||W7.st!=='talk'||paused||F.dead) return;
  if(T-W7.at<0.3) return; e.preventDefault(); sfxClick(); W7.i++; w7Show();
});
function w7Update(dt){
  if(W7.st==='talk'&&ghost.visible){ ghost.rotation.y=Math.atan2(P.x-ghost.position.x,P.z-ghost.position.z); }
  if(W7.st!=='idle') return;
  if(F.cut||F.locked||UI.open||MG.on||PH.on||F.dead||!F.walk||(typeof N6!=='undefined'&&N6.on)) return;
  W7.t+=dt; if(W7.t>22) w7Start();
}
function w7Reset(){ if(W7.st==='talk'&&ghost) ghost.visible=false; W7.st='idle'; W7.t=0; W7.i=0; if(typeof h7Reset==='function') h7Reset(); }

