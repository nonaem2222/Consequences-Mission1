/* ===== js/23-ch6-kindergarten.js ===== */
'use strict';
/* FILE: js/23-ch6-kindergarten.js  (Chapter6f)
   After the dream with Barney (G.camp=6): Unknown sends 3 clue texts (Kindergarten. / Caregiver. / Think.), the player works it out in thoughts,
   night falls, 'Go to sleep'. Sleeping starts the KINDERGARTEN DREAM: a cinematic made of the real 3D game (no control), first a third person camera in a classroom,
   then a cut to first person at child height, young Barney crouches and talks. Then you wake (G.camp=7).
   The room is built far away at (KX,KZ). kgRender() runs right before renderer.render and takes over camera, fog and light while KG.on. */
const KMSG=['Kindergarten.','Caregiver.','Think.'];
const DR_MI=PHONE_MSGS.length;
PHONE_MSGS.push({t:'Just now',w:'Unknown',x:'You are welcome.'});
KMSG.forEach(x=>PHONE_MSGS.push({t:'Just now',w:'Unknown',x:x}));
const KMSG_AFTER='Barney is not dead. He asked me to say nothing. I am tired of keeping his secrets.';
PHONE_MSGS.push({t:'Just now',w:'Unknown',x:KMSG_AFTER});
const KX=-4000, KZ=-2000;
const K6={t:0,said:false};
const KG={on:false,t0:0,built:false,g:null,kids:[],bar:null,me:null,env:null,bars:null};
(function(){
  const st=document.createElement('style');
  st.textContent='body.kg #hud,body.kg #obj,body.kg #gpsMap,body.kg #prompt,body.kg #torchD,body.kg #hold{display:none!important}.kgbar{position:fixed;left:0;right:0;height:6.5%;background:#000;z-index:7;pointer-events:none;display:none}body.kg .kgbar{display:block}';
  document.head.appendChild(st);
  ['top:0','bottom:0'].forEach(p=>{ const d=document.createElement('div'); d.className='kgbar'; d.style.cssText=p; document.body.appendChild(d); });
})();
function kgKid(top,bot,hair){ const p=person({top:top,bottom:bot,skin:0xd2ac8c,hair:hair}); p.g.scale.setScalar(0.55); return p; }
function kgBuild(){
  if(KG.built) return; KG.built=true;
  const g=new THREE.Group(); g.position.set(KX,0,KZ); scene.add(g); KG.g=g;
  const B=(c,w,h,d,x,y,z)=>sb(F1(c),w,h,d,x,y,z,g);
  B(0xcaa56a,18,0.2,14,0,-0.1,0);                     // floor
  B(0xeadcae,18,3.6,0.3,0,1.8,-7);                    // back wall
  B(0xe4d4a4,0.3,3.6,14,-9,1.8,0);                    // left wall (windows)
  B(0xe4d4a4,0.3,3.6,14,9,1.8,0);                     // right wall
  B(0xb8e4ff,0.1,1.5,2.2,-8.82,1.9,-3); B(0xb8e4ff,0.1,1.5,2.2,-8.82,1.9,2.5); // windows
  B(0xfff6d8,0.06,1.4,0.1,-8.78,1.9,-3); B(0xfff6d8,0.06,1.4,0.1,-8.78,1.9,2.5);
  B(0xb04a4a,6,0.03,6,0,0.02,0); B(0x4a78b0,3.6,0.04,3.6,0,0.03,0); B(0xe8c64a,1.4,0.05,1.4,0,0.04,0); // rug
  [0xd84a3a,0x3a8ad8,0x4ac86a,0xe8c64a,0xc86ad8,0xe88a3a].forEach((c,i)=>{ B(c,0.42,0.42,0.42,-0.5+(i%3)*0.46,0.24,-0.9+Math.floor(i/3)*0.46); }); // blocks
  B(0xd84a3a,0.42,0.42,0.42,-0.3,0.66,-0.7); B(0x3a8ad8,0.42,0.42,0.42,-0.3,1.08,-0.7);
  for(let i=0;i<8;i++) B([0xd84a3a,0x3a8ad8,0x4ac86a,0xe8c64a][i%4],0.9,0.9,0.1,-7.2+i*1.0,2.5,-6.8);      // poster squares
  B(0x8a6a4a,6,1.2,0.6,2,0.6,-6.6); for(let i=0;i<9;i++) B([0xd84a3a,0x3a8ad8,0x4ac86a,0xe8c64a][i%4],0.4,0.4,0.4,-0.5+i*0.62,1.4,-6.6); // shelf with toys
  B(0xb8864a,2.4,0.7,1.2,6,0.35,-4.2); B(0xb8864a,2.4,0.7,1.2,6,0.35,-1.6);                                     // low tables
  [[5.3,-5.2],[6.7,-5.2],[5.3,-2.6],[6.7,-2.6]].forEach(p=>B(0xd8a64a,0.45,0.4,0.45,p[0],0.2,p[1]));          // small chairs
  const hl=new THREE.PointLight(0xfff0d0,0.9,40); hl.position.set(0,3.2,0); g.add(hl);
  // people
  const k1=kgKid(0xd8603a,0x3a4a6a,0x3a2a1a), k2=kgKid(0x4a9a6a,0x5a4a3a,0xc89a4a), k3=kgKid(0x8a6ac8,0x3a3a4a,0x1a1410), me=kgKid(0xf0cf4a,0x3a6ac8,0x5a3a22);
  KG.kids=[k1,k2,k3]; KG.me=me;
  KG.bar=person({top:0x7a5a3a,bottom:0x3a3d44,skin:0xb89a82,hair:0x2a1f18,cap:0x5a2a22});
}
function kgPose(){
  const t=T, sit=(p,x,z,fx,fz,ph)=>{ p.g.position.set(KX+x,-0.27,KZ+z); p.g.rotation.y=Math.atan2(fx-x,fz-z); p.legL.rotation.x=-1.45; p.legR.rotation.x=-1.45; const s=Math.sin(t*2.2+ph); p.armL.rotation.x=-1.0+s*0.35; p.armR.rotation.x=-1.0-s*0.35; p.head.rotation.x=0.25+Math.sin(t*1.1+ph)*0.1; };
  sit(KG.kids[0],-1.2,-0.4,-0.3,-0.8,0); sit(KG.kids[1],0.5,-1.5,-0.3,-0.8,2); sit(KG.me,0.9,0.7,-0.2,-0.3,4);
  const r=KG.kids[2], a=t*0.8, rx=-4+Math.cos(a)*2, rz=2.5+Math.sin(a)*1.8; r.g.position.set(KX+rx,0,KZ+rz); r.g.rotation.y=Math.atan2(-Math.sin(a),Math.cos(a));
  const sw=Math.sin(t*9)*0.7; r.legL.rotation.x=sw; r.legR.rotation.x=-sw; r.armL.rotation.x=-sw*0.8; r.armR.rotation.x=sw*0.8;
}
function kgBarney(tt){
  const b=KG.bar, bg=b.g, me=KG.me.g;
  let x=-5.8, z=-2.8, crouch=0, walk=false;
  if(tt>=24.5&&tt<30){ const k=Math.min(1,(tt-24.5)/5.5); x=lerp(-5.8,0.0,k); z=lerp(-2.8,0.5,k); walk=true; }
  else if(tt>=30){ x=0.0; z=0.5; crouch=Math.min(1,(tt-30)/1.2); }
  bg.position.set(KX+x,-0.38*crouch,KZ+z);
  const sw=walk?Math.sin(T*6)*0.55:0;
  b.legL.rotation.x=walk?sw:-1.1*crouch; b.legR.rotation.x=walk?-sw:-1.1*crouch;
  const arms=(!walk&&crouch<0.1);  // arms crossed while watching from the window
  b.armL.rotation.x=arms?-1.25:(walk?-sw*0.6:-0.5*crouch); b.armR.rotation.x=arms?-1.25:(walk?sw*0.6:-0.5*crouch);
  b.torso.rotation.x=0.25*crouch;
  let tx=me.position.x-KX, tz=me.position.z-KZ;
  if(tt>=35.5&&tt<37.5){ tx=-4; tz=-6; }            // a glance over the shoulder at the dark corner
  bg.rotation.y=Math.atan2(tx-x,tz-z); b.head.rotation.y=0;
}
function kgStart(){
  kgBuild(); const L=KG; L.on=true; L.t0=T; DR.st='kg'; F.cut='kg'; F.locked=true;
  L.env={hc:hemi.color.getHex(),hg:hemi.groundColor.getHex(),hi:hemi.intensity,dc:dirL.color.getHex(),di:dirL.intensity,fc:scene.fog.color.getHex(),fn:scene.fog.near,ff:scene.fog.far,mv:moon.visible,sv:stars.visible};
  [KG.kids[0],KG.kids[1],KG.kids[2],KG.me,KG.bar].forEach(p=>{ p.g.visible=true; });
  document.body.classList.add('kg'); kgPose(); kgBarney(0);
  const f=$('fade'); f.style.background='#000'; f.style.transition='opacity 1.4s ease'; f.style.opacity=0;
  const note=[523,587,659,784,659,587,523,440,523,587,659,587,523,392,440,523];
  for(let i=0;i<26;i++){ const fr=note[i%note.length]; after(0.6+i*1.75,()=>tone('sine',fr,fr,0.9,0.045,0)); }
  const L2=(t,txt,k,d)=>after(t,()=>sayN(txt,k||'inner',d||4.6));
  L2(3,'Blocks. A red rug. Sunlight through tall windows.');
  L2(8.5,'I know this room. I have never been here.');
  L2(13.5,'Everything is so big. I am small. I am five.');
  L2(19,'Kindergarten. It is real. I am dreaming it.');
  L2(25.5,'There is a man crossing the room. Red cap.','inner',4.2);
  L2(31,'There you are, little one.','voice',4.6);
  L2(36.5,'You will not remember this. That is alright. I will remember it for both of us.','voice',6.0);
  L2(43,'Whatever comes for you, it has to get through me first.','voice',5.0);
  after(50,()=>{ f.style.transition='opacity 1.8s linear'; f.style.opacity=1; });
  after(52.2,()=>{ KG.on=false; document.body.classList.remove('kg'); [KG.kids[0],KG.kids[1],KG.kids[2],KG.me,KG.bar].forEach(p=>{ p.g.visible=false; }); const e=KG.env; hemi.color.setHex(e.hc); hemi.groundColor.setHex(e.hg); hemi.intensity=e.hi; dirL.color.setHex(e.dc); dirL.intensity=e.di; scene.fog.color.setHex(e.fc); bgCol.setHex(e.fc); scene.fog.near=e.fn; scene.fog.far=e.ff; moon.visible=e.mv; stars.visible=e.sv; ST.hp=Math.min(maxHp(),ST.hp+40); ST.food=Math.max(0,ST.food-10); G.clk=420; drawHud(); });
  after(53.4,()=>{ f.style.transition='opacity 2.4s ease'; f.style.opacity=0; });
  after(55,()=>{ F.cut=''; F.locked=false; DR.st='done'; G.camp=7; sayN('Barney. The way he looked at me. Like he already knew me.','inner',5600); saveNow(false); });
  after(61,()=>sayN('He was there. Before the asylum. Before all of it. And I never knew.','inner',5600));
  after(68,()=>{ G.pm=DR_MI+5; sfxBeat(0.6); tone('sine',1500,1500,0.08,0.07,0); toast('New message from Unknown',false,3000); sayN('Unknown: "'+KMSG_AFTER+'"','voice',5200); saveNow(true); });
  after(75,()=>sayN('Not dead. He is alive. Then why did he let me think he was gone?','inner',5200));
  after(81,()=>sayN('And why would that thing keep a secret for him?','inner',4600));
  after(87,()=>{ G.camp=8; sfxBeat(0.8); tone('sine',900,500,0.5,0.06,0); toast('Unknown changed its name to The Something',true,5200); sayN('It has a name now. It wants me to use it.','inner',4600); saveNow(false); });
}
function kgSleep(){
  DR.night=false; F.locked=true; F.cut='sleept'; $('prompt').hidden=true; sfxClick(); sfxCreak(1.0,0.1);
  const f=$('fade'); f.style.background='#000'; f.style.transition='opacity 1.6s linear'; f.style.opacity=1;
  after(2.2,()=>kgStart());
}
function kgRender(){
  if(!KG.on) return;
  const tt=T-KG.t0; kgPose(); kgBarney(tt);
  hemi.color.setHex(0xfff0d8); hemi.groundColor.setHex(0xd8c8a8); hemi.intensity=1.5; dirL.color.setHex(0xfff2dc); dirL.intensity=0.5;
  scene.fog.color.setHex(0xf2e3c0); bgCol.setHex(0xf2e3c0); scene.fog.near=30; scene.fog.far=120; moon.visible=false; stars.visible=false; heldG.visible=false;
  let px,py,pz,lx,ly,lz;
  if(tt<14){ const k=tt/14; px=lerp(7.4,5.4,k); py=lerp(2.6,2.2,k); pz=lerp(5.6,4.6,k); lx=-1.5; ly=0.7; lz=-0.5; }
  else if(tt<24){ const k=(tt-14)/10; px=lerp(3.4,2.4,k); py=lerp(1.5,1.3,k); pz=lerp(2.6,1.9,k); lx=lerp(-1.5,-3.5,k); ly=1.0; lz=lerp(-0.8,-1.6,k); }
  else {
    px=0.9; py=0.86+Math.sin(T*1.3)*0.01; pz=0.7;
    const bh=KG.bar.g.position;
    if(tt<26){ lx=-0.2; ly=0.2; lz=-0.2; }
    else { const k=Math.min(1,(tt-26)/2); lx=lerp(-0.2,bh.x-KX,k); ly=lerp(0.2,Math.max(0.9,1.65+bh.y),k); lz=lerp(-0.2,bh.z-KZ,k); }
  }
  camera.position.set(KX+px,py,KZ+pz); camera.lookAt(KX+lx,ly,KZ+lz);
}
function kgUpdate(dt){
  const n=Math.max(0,(G.pm|0)-(DR_MI+1)); if(n>=3&&DR.night) return;
  if(!F.cut&&!F.locked&&!UI.open&&!MG.on&&!(typeof N6!=='undefined'&&N6.on)) K6.t+=dt;
  if(window.DR_FORCE) K6.t=999;
  const msg=(i)=>{ G.pm=DR_MI+2+i; sfxBeat(0.6); tone('sine',1500,1500,0.08,0.07,0); toast('New message from Unknown',false,3000); sayN('Unknown: "'+KMSG[i]+'"','voice',3600); saveNow(true); };
  if(n===0&&K6.t>25) msg(0); else if(n===1&&K6.t>60) msg(1); else if(n===2&&K6.t>95) msg(2);
  if(n>=3&&!K6.said&&K6.t>(window.DR_FORCE?0:105)){
    K6.said=true; const L=(t,x)=>after(t,()=>sayN(x,'inner',5200));
    L(2,'Kindergarten. Caregiver. Why would it send me that?');
    L(8,'I barely remember kindergarten. Blocks. Warm hands. A man in a red cap.');
    L(14.5,'A red cap. Barney wore a red cap.');
    L(20.5,'Barney was there. Before the asylum, before any of this.');
    after(27,()=>{ DR.night=true; nightFall(); toast('Night',true,3500); });
  }
}

