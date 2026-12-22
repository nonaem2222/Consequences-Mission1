/* ===== js/20-ch6-night.js ===== */
'use strict';
/* FILE: js/20-ch6-night.js
   Chapter 6: the night at the fire. The Something hunts you while the fire is low.
   G.camp = 4 means the camp is built (night not survived yet). G.camp = 5 means you survived the night (saved under the old key cm).
   All js files share one global scope and must load in numbered order (see index.html and README.md). */
const N6_KEY='KeyR', N6_LEN=240, N6_DRAIN=1, N6_LOAD=40, N6_LOW=25;
const N6={on:false,t:0,fuel:100,wood:4,lf:1,arm:0,pending:false,built:false,gs:'lurk',ang:0,low:false,beat:0,hud:null,bar:null,txt:null,hint:0,far:0};
function n6Hud(){
  if(N6.hud) return;
  const d=document.createElement('div'); d.hidden=true;
  d.style.cssText='position:fixed;left:16px;bottom:16px;z-index:9;width:230px;color:#e8d9b0;font:16px "VT323",monospace;pointer-events:none;text-shadow:0 0 4px #000';
  d.innerHTML='<div>FIRE</div><div style="height:10px;background:#1b1610;border:1px solid #5a4a38"><i style="display:block;height:100%;width:100%;background:#e0904a"></i></div><div class="t" style="margin-top:4px"></div>';
  document.body.appendChild(d); N6.hud=d; N6.bar=d.querySelector('i'); N6.txt=d.querySelector('.t');
}
function n6Reset(){
  N6.on=false; N6.arm=0; N6.pending=false; N6.lf=1; N6.gs='lurk'; N6.low=false;
  if(N6.hud) N6.hud.hidden=true; if(typeof ghost!=='undefined'&&ghost) ghost.visible=false;
}
function n6Build(){
  if(N6.built) return; N6.built=true; const wx=CAMP.x+9.5, wz=CAMP.z+3;
  for(let i=0;i<5;i++) sb(F1(0x4a3320),1.1,0.18,0.18,wx,0.1+i*0.18,wz+(i%2)*0.1);
  sb(F1(0x3a2a1a),1.2,0.15,0.9,wx,0.04,wz);
}
function n6Ready(){ return !!(G.c5&&G.roadSkip&&F.walk&&!F.van&&!F.cut&&!F.locked&&!UI.open&&!MG.on&&Math.hypot(P.x-CAMP.x,P.z-CAMP.z)<45); }
function n6Begin(){
  n6Build(); n6Hud(); N6.pending=false; N6.on=true; N6.t=0; N6.fuel=100; N6.wood=4+Math.min(3,(G.mats&&G.mats.firewood)|0); N6.gs='lurk'; N6.low=false; N6.far=0;
  N6.ang=Math.random()*6.28; const fx=CAMP.x+7, fz=CAMP.z;
  ghost.position.set(fx+Math.cos(N6.ang)*24,0,fz+Math.sin(N6.ang)*24); ghost.scale.setScalar(1); ghost.visible=true; N6.hud.hidden=false;
  toast('Chapter 6',true,5200); sfxBeat(0.6);
  after(1.5,()=>sayN('Something is standing in the trees. Past the firelight.','inner',4200));
  after(6.5,()=>sayN('The fire keeps it back. If it dies, it comes. Press '+N6_KEY.replace('Key','')+' at the fire to add wood.','inner',5600));
}
function n6Fuel(){
  const fx=CAMP.x+7, fz=CAMP.z;
  if(Math.hypot(P.x-fx,P.z-fz)>5.5){ toast('Get closer to the fire.',false,1600); return; }
  if(N6.wood<=0){ toast('No wood left.',false,1800); return; }
  N6.wood--; N6.fuel=Math.min(100,N6.fuel+N6_LOAD); sfxClick(); tone('sine',300,500,0.15,0.06,0); toast('You add wood to the fire ('+N6.wood+' left)',false,1800);
}
window.addEventListener('keydown',e=>{ if(e.code===N6_KEY&&!e.repeat&&N6.on&&!F.dead&&!F.cut&&!F.locked&&!UI.open&&!MG.on&&!F.van) n6Fuel(); });
function n6Dawn(){
  N6.on=false; ghost.visible=false; N6.hud.hidden=true; N6.lf=1; G.camp=5; N6.gs='lurk';
  toast('You survived the night',true,5200); sayN('Grey light through the trees. It is gone. I made it to morning.','inner',5000); saveNow(false);
  after(6,()=>sayN('Whatever it is, it was never going to stop on its own.','inner',4400));
}
function n6Update(dt){
  if(F.dead) return;
  if(!(G.c5&&G.roadSkip&&CAMP.built)) return;
  const c=G.camp|0;
  if(c===4&&!N6.on&&!N6.pending){ if(!N6.arm) N6.arm=T+5; if(T>N6.arm&&n6Ready()) n6Begin(); }
  if(!N6.on){ N6.lf=1; return; }
  N6.t+=dt; N6.fuel=Math.max(0,N6.fuel-N6_DRAIN*dt); const f=N6.fuel/100; N6.lf=0.25+0.75*f;
  N6.bar.style.width=N6.fuel+'%'; N6.txt.textContent='Wood: '+N6.wood+'   Morning in '+Math.max(0,Math.ceil(N6_LEN-N6.t))+'s   ['+N6_KEY.replace('Key','')+'] add wood';
  if(N6.fuel<40&&!N6.low){ N6.low=true; sayN('The fire is getting low.','inner',2800); sfxBeat(0.6); }
  if(N6.fuel>=40) N6.low=false;
  if(N6.t>=N6_LEN){ n6Dawn(); return; }
  const fx=CAMP.x+7, fz=CAMP.z, px=F.van?van.position.x:P.x, pz=F.van?van.position.z:P.z, dP=Math.hypot(px-fx,pz-fz);
  if(dP>70){ D.cause='You ran into the dark. It was already there.'; sfxScream(1,0); die(); return; }
  const R=6+14*f, safe=dP<R&&N6.fuel>=N6_LOW;
  const gx=ghost.position.x, gz=ghost.position.z, dg=Math.hypot(gx-px,gz-pz), df=Math.hypot(gx-fx,gz-fz);
  let tx,tz,sp;
  if(safe){
    N6.gs='lurk'; N6.ang+=0.22*dt; const rr=R+4; tx=fx+Math.cos(N6.ang)*rr; tz=fz+Math.sin(N6.ang)*rr; sp=df<R+2?7:3;
  } else {
    if(N6.gs!=='hunt'){ N6.gs='hunt'; sfxBeat(0.9); sfxThud(0.5,0); sayN('It is coming.','inner',2200); }
    tx=px; tz=pz; sp=3.2+1.8*(N6.t/N6_LEN);
  }
  const dx=tx-gx, dz=tz-gz, d=Math.hypot(dx,dz)||1, st=Math.min(d,sp*dt);
  ghost.position.x+=dx/d*st; ghost.position.z+=dz/d*st; ghost.position.y=0; ghost.rotation.y=Math.atan2(px-gx,pz-gz); ghost.visible=true;
  if(N6.gs==='hunt'){ N6.beat-=dt; if(N6.beat<=0){ N6.beat=Math.max(0.35,dg/20); sfxBeat(clamp(1-dg/25,0.2,1)); } }
  if(N6.gs==='hunt'&&dg<1.7){ D.cause='The Something caught you at the fire.'; $('hurt').style.opacity=0.9; sfxScream(1,0); sfxThud(1,0); die(); }
}

