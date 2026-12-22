/* ===== js/26-ch7-house.js ===== */
'use strict';
/* FILE: js/26-ch7-house.js  (Chapter7c)
   CHAPTER 7, the empty house. After the warning at the camp (G.camp=10) a faint light shows in the woods EAST of the camp.
   A small cabin stands there (CX,CZ). Phase flow, H7.st: idle -> go -> seen -> pic -> talk -> leave -> done.
   go: The Something stands inside, looking at a picture. When you look at him he vanishes.  seen: walk to the picture (east wall).
   pic: he shows at the window, sad, then comes inside and talks (Space = next line).  leave: you must get out of the house.
   Stay 10 s = he hurts you and tells you to leave. Stay 10 s more = he kills you.  done: G.camp=11, game saves. */
const H7={st:'idle',t:0,i:0,at:0,look:0,stay:0,warned:false,show:false,pr:0};
const CX=64, CZ=-3626;
(function(){
  const t=(x,y,z,w,h,d,m,c)=>box(m,w,h,d,x,y,z,c?{col:true}:{});
  const N=CZ-3.5, S=CZ+3.5, E=CX+4, Wx=CX-4;
  t(CX,0.02,CZ,8,0.04,7,mFloor); t(CX,3.05,CZ,8,0.1,7,mCeil); t(CX,3.3,CZ,8.8,0.2,7.8,mDoor);
  t(E-0.15,1.5,CZ,0.3,3,7,mWall,1); t(CX,1.5,S-0.15,8,3,0.3,mWall,1);
  t(Wx+0.15,1.5,CZ-2.5,0.3,3,2.6,mWall,1); t(Wx+0.15,1.5,CZ+2.5,0.3,3,2.6,mWall,1); t(Wx+0.15,2.65,CZ,0.3,0.7,2.4,mWall);
  t(CX-2.35,1.5,N+0.15,3.3,3,0.3,mWall,1); t(CX+2.35,1.5,N+0.15,3.3,3,0.3,mWall,1);
  t(CX,0.5,N+0.15,1.4,1,0.3,mWall,1); t(CX,2.6,N+0.15,1.4,0.8,0.3,mWall);
  t(E-0.7,0.45,CZ,0.7,0.9,1.5,mDoor,1);
  const c=document.createElement('canvas'); c.width=44; c.height=56; const g=c.getContext('2d');
  g.fillStyle='#8a7a5c'; g.fillRect(0,0,44,56); g.fillStyle='#3a2a1c'; g.fillRect(10,6,24,26);
  g.fillStyle='#d8b494'; g.fillRect(14,12,16,16); g.fillStyle='#3a2a1c'; g.fillRect(12,8,20,6); g.fillRect(10,14,5,22); g.fillRect(29,14,5,22);
  g.fillStyle='#4a3a30'; g.fillRect(18,18,3,2); g.fillRect(25,18,3,2); g.fillStyle='#a05048'; g.fillRect(20,24,5,2);
  g.fillStyle='#5a6a8a'; g.fillRect(8,32,28,24);
  const tex=new THREE.CanvasTexture(c); tex.magFilter=tex.minFilter=THREE.NearestFilter; tex.generateMipmaps=false;
  t(E-0.36,1.65,CZ,0.06,0.78,0.62,mDoor);
  const pic=new THREE.Mesh(new THREE.PlaneGeometry(0.55,0.7),new THREE.MeshBasicMaterial({map:tex,color:0xcccccc}));
  pic.rotation.y=-Math.PI/2; pic.position.set(E-0.4,1.65,CZ); scene.add(pic);
  const l=new THREE.PointLight(0xffd9a0,1.1,16,1.2); l.position.set(CX,2.4,CZ); scene.add(l);
})();
const H7_PIC={x:CX+3.9-1.3,z:CZ};
const H7_LINES=[
  ['s','You should not have followed the light.'],
  ['p','That picture. Who is she?'],
  ['s','Barney’s wife. She was the closest thing to a friend I ever had.'],
  ['s','She was kind to me when I did not know what kindness was. She offered to help me, as long as I never harmed anyone.'],
  ['s','I never meant to harm anyone. Not then.'],
  ['p','So that is how you know Barney.'],
  ['s','It is the only reason I know him at all. She is the one who taught me why I should not be bad.'],
  ['s','But she is gone.'],
  ['s','So tell me why I should not be bad anymore.'],
  ['p','Wait. Where is she? Where is Barney?'],
  ['s','Leave. Now.']
];
function h7Show(){
  const L=H7_LINES[H7.i]; if(!L) return h7Leave();
  const s=$('sub'); sayN(L[1],L[0]==='p'?'inner':'voice',600000);
  s.style.color=L[0]==='s'?'#d86a5a':''; s.style.filter='';
  if(L[0]==='s'){ sfxBeat(0.4); tone('sawtooth',80,60,0.5,0.06,0); }
  H7.at=T;
}
function h7Face(x,z){ D.ty=Math.atan2(-(x-P.x),-(z-P.z)); }
function h7Pic(){
  H7.st='pic'; F.locked=true; F.cut='talk'; $('prompt').hidden=true; h7Face(CX+3.9,CZ);
  sayN('A framed picture. A woman, smiling. The glass is clean. Someone still looks after this.','inner',5000);
  after(5.5,()=>{
    ghost.position.set(CX,0,CZ-5.1); ghost.rotation.set(0.1,Math.atan2(P.x-CX,P.z-(CZ-5.1)),0); ghost.visible=true;
    h7Face(CX,CZ-5.1); sfxBeat(0.7);
    sayN('He is at the window. He is not angry. He looks so sad.','inner',4200);
  });
  after(10.5,()=>{ ghost.visible=false; sfxClick(); });
  after(12.5,()=>{
    ghost.position.set(CX-2.4,0,CZ); ghost.rotation.set(0,Math.atan2(P.x-ghost.position.x,P.z-ghost.position.z),0); ghost.visible=true;
    h7Face(ghost.position.x,ghost.position.z); sfxBeat(0.8); sfxThud(0.3,0);
  });
  after(14,()=>{ H7.st='talk'; H7.i=0; toast('Space: next line',false,3000); h7Show(); });
}
function h7Leave(){
  const s=$('sub'); s.style.color=''; s.style.filter=''; s.style.opacity=0; subUntil=0;
  H7.st='leave'; H7.stay=0; H7.warned=false; H7.pr=3; F.cut=''; F.locked=false;
  toast('Leave the house',false,3000);
}
function h7Inside(){ return Math.abs(P.x-CX)<6.5&&Math.abs(P.z-CZ)<6; }
function h7Done(){
  H7.st='done'; H7.pr=4; ghost.visible=false; ghost.rotation.x=0;
  sfxBeat(0.5); G.camp=11; saveNow(false);
  after(1.5,()=>sayN('Barney had a wife. And she is gone.','inner',4600));
  after(7,()=>sayN('Whatever held that thing back is gone with her. And now it is asking me for a reason.','inner',5400));
}
window.addEventListener('keydown',e=>{
  if(e.code!=='Space'||e.repeat||H7.st!=='talk'||paused||F.dead) return;
  if(T-H7.at<0.3) return; e.preventDefault(); sfxClick(); H7.i++; h7Show();
});
function h7Update(dt){
  if(F.dead) return;
  const st=H7.st;
  if(st==='talk'){ if(ghost.visible) ghost.rotation.y=Math.atan2(P.x-ghost.position.x,P.z-ghost.position.z); return; }
  if(st==='pic'||st==='dead'||st==='done') return;
  if(F.cut||F.locked||UI.open||MG.on||PH.on||!F.walk||(typeof N6!=='undefined'&&N6.on)) return;
  if(st==='idle'){
    H7.t+=dt; if(window.H7_FORCE) H7.t=99;
    if(H7.t>22){ H7.st='go'; H7.show=true; toast('A faint light in the woods, east of the camp',false,4200); sayN('A faint light, deep in the trees. Something is out there.','inner',4600); }
    return;
  }
  const d=Math.hypot(P.x-(CX+2.2),P.z-CZ);
  if(st==='go'){
    if(d<34){ ghost.position.set(CX+2.2,0,CZ); ghost.rotation.set(0,Math.PI/2,0); ghost.scale.setScalar(1); ghost.visible=true; } else ghost.visible=false;
    const fx=-Math.sin(P.yaw), fz=-Math.cos(P.yaw), L=d||1;
    const dot=fx*(CX+2.2-P.x)/L+fz*(CZ-P.z)/L;
    const view=d<26&&dot>0.9&&(P.x>CX-4.2||Math.abs(P.z-CZ)<2.2);
    H7.look=view?H7.look+dt:0;
    if(H7.look>0.7||d<5){
      ghost.visible=false; H7.st='seen'; H7.pr=1; sfxBeat(0.7); tone('sawtooth',90,40,0.5,0.06,0);
      sayN('He was standing right there. He turned when he felt me looking. What was he looking at?','inner',5000);
    }
    return;
  }
  if(st==='seen'){
    if(Math.hypot(P.x-H7_PIC.x,P.z-H7_PIC.z)<2.4){ H7.pr=2; h7Pic(); }
    return;
  }
  if(st==='leave'){
    if(!h7Inside()){ h7Done(); return; }
    H7.stay+=dt;
    if(!H7.warned&&H7.stay>10){
      H7.warned=true; H7.stay=0;
      ghost.position.set(P.x-Math.sin(P.yaw)*-1.6,0,P.z-Math.cos(P.yaw)*-1.6); ghost.visible=true;
      ghost.rotation.set(0,Math.atan2(P.x-ghost.position.x,P.z-ghost.position.z),0);
      ST.hp=Math.max(1,ST.hp-tough(30)); drawHud(); sfxThud(1,0); noise(0.5,'lowpass',1500,100,0.8,0.4,0);
      $('hurt').style.opacity=0.6; setTimeout(()=>{ $('hurt').style.opacity=0; },300);
      const s=$('sub'); sayN('I said leave. Do not make me say it again. Go. Now.','voice',4500); s.style.color='#d86a5a';
    } else if(H7.warned&&H7.stay>10){
      H7.st='dead'; D.cause='The Something told you to leave. You stayed.';
      sayN('Then stay.','voice',1500); $('sub').style.color='#d86a5a'; sfxBeat(1);
      ghost.position.set(P.x-Math.sin(P.yaw)*-1.2,0,P.z-Math.cos(P.yaw)*-1.2); ghost.visible=true;
      ghost.rotation.set(0,Math.atan2(P.x-ghost.position.x,P.z-ghost.position.z),0);
      F.locked=true; after(1.3,()=>die());
    }
  }
}
function h7Reset(){ if(ghost){ ghost.visible=false; ghost.rotation.set(0,0,0); } $('sub').style.color=''; H7.st='idle'; H7.t=0; H7.i=0; H7.look=0; H7.stay=0; H7.warned=false; H7.show=false; H7.pr=0; if(typeof h8Reset==='function') h8Reset(); }

/* ===== Chapter7e: LEAVING (added to js/26) =====
   After the cabin (G.camp=11): go back to the camp, rest about 50 s (thoughts), he decides to run (G.camp=12, objective 'Get in the van and drive on').
   Driving for ~2.5 s starts the PHONE SCENE (G.camp=13): black screen, engine sound, small driver's-seat POV in the corner, chat with The Something (H8T tree, uses the cs4 chat helpers).
   Chat ends -> thoughts -> G.camp=14 = END OF CHAPTER 7, save. Nothing after this is written yet. */
const H8={pr:0,t:0,said:0,drv:0,on:false,bg:null,cv:null,iv:0,raf:0};
const H8T={
  start:{opts:[['Why do you care?','care'],['I’m going home.','home']]},
  care:{r:'Because I am the only one who has never left you. Not once. Not in five years.',opts:[['You were never there.','never'],['Then why does it feel like you are chasing me?','chase']]},
  never:{r:'I was in every locked room. I was in every night. You just never looked at me.',end:1},
  chase:{r:'Because you keep running from the one thing that can find you anywhere. Stop, and I will stop.',end:1},
  home:{r:'What is home?',opts:[['I don’t know.','dk']]},
  dk:{r:'Maybe you’ll meet Barney.',opts:[['Maybe I will, but does he really care about me?','bc']]},
  bc:{r:'Yes, he does, but it seems that you don’t. I told you not to run. You will later pay the consequences.',end:1}
};
function h8Say(t,ms){
  const d=document.createElement('div');
  d.style.cssText='position:fixed;left:50%;bottom:9%;transform:translateX(-50%);max-width:80vw;text-align:center;z-index:24;color:#d9d4c3;font:22px/1.25 var(--f-ui),monospace;text-shadow:0 0 6px #000;transition:opacity .6s';
  d.textContent=t; document.body.appendChild(d); setTimeout(()=>{ d.style.opacity=0; },ms||4200); setTimeout(()=>d.remove(),(ms||4200)+700);
}
function h8Start(){
  H8.on=true; G.camp=13; const f=$('fade'); f.style.transition='opacity 1.2s ease'; f.style.opacity=1;
  after(1.4,()=>{
    Vn.v=0; setEngine(0,0.2); try{ document.exitPointerLock(); }catch(e){}
    UI.open=true;
    const bg=document.createElement('div'); bg.style.cssText='position:fixed;inset:0;background:#000;z-index:20;transition:opacity 2s'; document.body.appendChild(bg); H8.bg=bg;
    f.style.opacity=0;
    /* Chapter7e: driver's seat POV (windshield, A-pillars, rearview mirror, dashboard, wheel, hands, phone glow) */
    const cv=document.createElement('canvas'); cv.width=240; cv.height=150;
    cv.style.cssText='position:fixed;left:14px;bottom:14px;width:min(340px,40vw);aspect-ratio:240/150;height:auto;image-rendering:pixelated;border:2px solid #2a2a2a;z-index:21;background:#000';
    document.body.appendChild(cv); H8.cv=cv;
    const g=cv.getContext('2d'), t0=performance.now(), HZ=62;
    (function fr(){
      if(!H8.cv) return; const t=(performance.now()-t0)/1000;
      const bend=Math.sin(t*0.35)*14, sh=Math.sin(t*31)*0.4+Math.sin(t*13)*0.3, vx=120+bend*0.6;
      g.save(); g.translate(0,sh);
      /* sky */
      const sk=g.createLinearGradient(0,0,0,HZ); sk.addColorStop(0,'#03050a'); sk.addColorStop(1,'#101826'); g.fillStyle=sk; g.fillRect(0,-2,240,HZ+2);
      g.fillStyle='#6d7686'; for(let i=0;i<14;i++){ g.fillRect((i*53+7)%240,(i*17+3)%34,1,1); }
      /* far tree line */
      g.fillStyle='#05080a'; g.fillRect(0,HZ-7,240,8);
      for(let i=0;i<24;i++){ const x=i*10+((i*7)%5), h=5+((i*13)%7); g.beginPath(); g.moveTo(x-5,HZ+1); g.lineTo(x,HZ-h-3); g.lineTo(x+5,HZ+1); g.fill(); }
      /* ground */
      g.fillStyle='#07090a'; g.fillRect(0,HZ,240,100);
      /* road, bends with the sway */
      const rx=(k)=>vx+bend*(1-k)*(1-k)*0.8+ (k)*0, w=(k)=>3+k*150;
      g.fillStyle='#14181c'; g.beginPath(); g.moveTo(vx-3,HZ); g.lineTo(vx+3,HZ); g.lineTo(vx+150+bend*0.2,130); g.lineTo(vx-150+bend*0.2,130); g.fill();
      /* headlight wash on the road */
      const hl=g.createRadialGradient(120,128,4,120,110,90); hl.addColorStop(0,'rgba(190,180,140,.30)'); hl.addColorStop(1,'rgba(190,180,140,0)'); g.fillStyle=hl; g.fillRect(0,HZ,240,80);
      /* center dashes + edge lines */
      for(let i=0;i<7;i++){ const k=((i+t*1.8)%7)/7, y=HZ+k*k*70, w2=0.6+k*3.2, hh=0.6+k*k*9, x=vx+(bend*0.2)*k; g.fillStyle='#a69f8a'; g.fillRect(x-w2/2,y,w2,hh);
        g.fillStyle='#4b4a42'; g.fillRect(x-k*72-1,y,1+k*1.5,hh); g.fillRect(x+k*72,y,1+k*1.5,hh); }
      /* trees rushing past on both sides */
      for(let i=0;i<5;i++){ const k=((i/5+t*0.45)%1), kk=k*k, y=HZ+kk*60;
        [-1,1].forEach((s,j)=>{ const x=vx+s*(10+kk*190)+ (j?6:-6)*(i%2), h=4+kk*58, w=2+kk*16;
          g.fillStyle='#040607'; g.fillRect(x-w/2,y-h,w,h+4); g.beginPath(); g.moveTo(x-w*2,y-h*0.35); g.lineTo(x,y-h*1.35); g.lineTo(x+w*2,y-h*0.35); g.fill(); }); }
      /* pillars, roof liner */
      g.fillStyle='#050505'; g.beginPath(); g.moveTo(0,0); g.lineTo(240,0); g.lineTo(240,14); g.lineTo(0,14); g.fill();
      g.beginPath(); g.moveTo(0,0); g.lineTo(34,0); g.lineTo(10,112); g.lineTo(0,112); g.fill();
      g.beginPath(); g.moveTo(240,0); g.lineTo(206,0); g.lineTo(230,112); g.lineTo(240,112); g.fill();
      /* rearview mirror */
      g.fillStyle='#0b0b0c'; g.fillRect(104,8,34,12); g.fillStyle='#10161c'; g.fillRect(106,10,30,8); g.fillStyle='#050607'; g.fillRect(118,0,5,8);
      g.fillStyle='#2c3640'; g.fillRect(108+((t*2)%26),12,1,1);
      /* dashboard */
      const ds=g.createLinearGradient(0,108,0,150); ds.addColorStop(0,'#17130f'); ds.addColorStop(1,'#080706'); g.fillStyle=ds;
      g.beginPath(); g.moveTo(0,118); g.quadraticCurveTo(120,102,240,118); g.lineTo(240,150); g.lineTo(0,150); g.fill();
      g.fillStyle='#241d15'; g.fillRect(0,117,240,1);
      /* gauges (behind the wheel) */
      g.fillStyle='#050505'; g.fillRect(84,112,72,18);
      g.strokeStyle='#2e6a46'; g.lineWidth=1; g.beginPath(); g.arc(100,122,6,0,6.3); g.stroke(); g.beginPath(); g.arc(140,122,6,0,6.3); g.stroke();
      g.strokeStyle='#8c2e22'; g.beginPath(); g.moveTo(100,122); g.lineTo(100+Math.cos(2.4+Math.sin(t*0.7)*0.2)*5,122+Math.sin(2.4+Math.sin(t*0.7)*0.2)*5); g.stroke();
      g.beginPath(); g.moveTo(140,122); g.lineTo(140+Math.cos(3.4)*5,122+Math.sin(3.4)*5); g.stroke();
      /* phone on a mount, glowing */
      const pg=g.createRadialGradient(188,112,2,188,112,34); pg.addColorStop(0,'rgba(120,170,230,.35)'); pg.addColorStop(1,'rgba(120,170,230,0)'); g.fillStyle=pg; g.fillRect(150,80,80,70);
      g.fillStyle='#07090c'; g.fillRect(178,98,20,30); g.fillStyle=(Math.sin(t*2.2)>0.7)?'#8db4e8':'#5b86c0'; g.fillRect(180,101,16,24);
      g.fillStyle='#0a0f16'; g.fillRect(182,105,9,2); g.fillRect(185,110,9,2); g.fillRect(182,115,8,2);
      /* steering wheel, turns a little with the road */
      g.save(); g.translate(98,142); g.rotate(bend*0.012);
      g.strokeStyle='#0a0908'; g.lineWidth=7; g.beginPath(); g.ellipse(0,0,50,24,0,0,6.3); g.stroke();
      g.strokeStyle='#1b1713'; g.lineWidth=1; g.beginPath(); g.ellipse(0,-1,50,24,0,3.4,6.0); g.stroke();
      g.fillStyle='#0a0908'; g.fillRect(-9,-4,18,8); g.fillRect(-48,-3,96,5);
      /* hands at ten and two */
      g.fillStyle='#4a3a30'; g.fillRect(-44,-14,10,9); g.fillRect(34,-14,10,9);
      g.fillStyle='#5c493c'; g.fillRect(-44,-14,10,2); g.fillRect(34,-14,10,2);
      g.restore();
      /* dash glow on the glass */
      g.fillStyle='rgba(80,120,170,.05)'; g.fillRect(0,90,240,22);
      g.restore();
      /* vignette */
      const vg=g.createRadialGradient(120,75,50,120,75,140); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,0,0,.55)'); g.fillStyle=vg; g.fillRect(0,0,240,150);
      H8.raf=requestAnimationFrame(fr);
    })();
    H8.iv=setInterval(()=>{ noise(0.35,'lowpass',170,130,0.8,0.09,0); tone('sawtooth',46,42,0.35,0.04,0); },280);
    after(3,()=>{ tone('square',900,900,0.12,0.05,0); tone('square',900,900,0.12,0.05,0,0.2); h8Chat(); });
  });
}
function h8Chat(){
  CS4.chat=true; CS4.tree=H8T; CS4.endFn=h8End; sfxClick();
  const bx=document.createElement('div'); bx.style.cssText='position:fixed;left:50%;top:46%;transform:translate(-50%,-50%);width:min(430px,92vw);max-height:82vh;overflow:auto;box-sizing:border-box;background:#0a0c0e;border:2px solid #555;padding:12px;z-index:22;font:22px/1.2 var(--f-ui),monospace;color:#d9d4c3';
  const top=document.createElement('div'); top.textContent='THE SOMETHING'; top.style.cssText='letter-spacing:.24em;color:#8a8576;font-size:18px;margin-bottom:8px'; bx.appendChild(top);
  CS4.body=document.createElement('div'); CS4.opts=document.createElement('div'); bx.appendChild(CS4.body); bx.appendChild(CS4.opts);
  document.body.appendChild(bx); CS4.box=bx;
  cs4Bub('Why did you leave?',false); cs4Show('start');
}
function h8End(){
  if(CS4.box){ CS4.box.remove(); CS4.box=null; }
  CS4.chat=false; CS4.tree=null; CS4.endFn=null; sfxBeat(0.6);
  after(2,()=>h8Say('Pay the consequences. Fine. I have already paid for everything else.',5000));
  after(8,()=>{ if(H8.bg) H8.bg.style.opacity=0; clearInterval(H8.iv); if(H8.cv){ H8.cv.remove(); H8.cv=null; } cancelAnimationFrame(H8.raf); setEngine(0.2,0.8); });
  after(10.5,()=>{ if(H8.bg){ H8.bg.remove(); H8.bg=null; } UI.open=false; H8.on=false; G.camp=14; saveNow(false); toast('End of Chapter 7',true,5200); });
}
function h8Update(dt){
  if(F.dead||H8.on) return;
  const c=G.camp|0;
  if(c===11){
    if(F.cut||F.locked||UI.open||MG.on||PH.on||!F.walk) return;
    const d=Math.hypot(P.x-CAMP.x,P.z-CAMP.z);
    if(!H8.pr){ if(d<22){ H8.pr=1; sayN('Back at the fire. At least this part still feels like mine.','inner',4600); } return; }
    if(d>32) return;
    H8.t+=dt*(window.H8_FORCE?4:1);
    if(H8.t>18&&H8.said<1){ H8.said=1; sayN('I can’t go back to Ashby. They know my face there. They know the van.','inner',5000); }
    if(H8.t>36&&H8.said<2){ H8.said=2; sayN('And if I stay here, I am just waiting for that thing to decide what to do with me.','inner',5200); }
    if(H8.t>52&&H8.said<3){ H8.said=3; sayN('No. I did not get out of that place to sit in the woods. I am going home. I have to keep going.','inner',5600);
      after(5.8,()=>{ G.camp=12; saveNow(false); toast('Get in the van and drive on',false,3800); }); }
    return;
  }
  if(c===12){
    if(F.van&&F.cut==='van'&&Math.abs(Vn.v)>3){ H8.drv+=dt; if(H8.drv>2.5) h8Start(); } else H8.drv=0;
  }
}
function h8Reset(){
  H8.pr=0; H8.t=0; H8.said=0; H8.drv=0; clearInterval(H8.iv); cancelAnimationFrame(H8.raf);
  if(H8.bg){ H8.bg.remove(); H8.bg=null; } if(H8.cv){ H8.cv.remove(); H8.cv=null; }
  if(H8.on){ H8.on=false; if(CS4.box){ CS4.box.remove(); CS4.box=null; } CS4.chat=false; CS4.tree=null; CS4.endFn=null; UI.open=false; }
  if(typeof h9Reset==='function') h9Reset();
}

