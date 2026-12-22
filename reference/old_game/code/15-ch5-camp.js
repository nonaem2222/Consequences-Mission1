/* ===== js/15-ch5-camp.js ===== */
'use strict';
/* FILE: js/15-ch5-camp.js
   Chapter 5: parking lot road + gate, campsite building, 4 camp mini-games
   All js files share one global scope and must load in numbered order (see index.html and README.md). */
/* ---- CHAPTER 5f: the road at the east end of the parking lot ----
   A road leaves the lot at local z=80 and runs east (+x). A barrier gate blocks it until G.shopDone (everything bought AND loaded in the car).
   Invisible walls along both sides keep you on the road. Drive past local x=150 and hsRoadSkip() fades out and puts the van back on the
   long road with the telephone poles (x=2, z=RS_Z). Flag G.roadSkip (save key rs). */
const RS_Z=-3450, RS={built:false,gate:null,arm:null,sign:null,open:0,busy:false};
function hsRoadBuild(){
  if(RS.built) return; RS.built=true;
  const rz=SZ+80;
  for(let x=SX+70;x<SX+200;x+=26) roadSeg(x,rz,Math.min(x+26,SX+200),rz,7);
  // telephone poles on the far side of the road, same as the long road
  for(let x=SX+95;x<SX+200;x+=45){ sb(F1(0x3a2e22),0.22,7.2,0.22,x,3.6,rz-11); sb(F1(0x3a2e22),0.16,0.16,2.2,x,6.8,rz-11); }
  // barrier gate
  sb(F1(0x44484c),0.4,1.4,0.4,SX+78,0.7,SZ+76.0); sb(F1(0x44484c),0.4,1.4,0.4,SX+78,0.7,SZ+84.0);
  const arm=new THREE.Group(); arm.position.set(SX+78,1.2,SZ+76.0); scene.add(arm);
  for(let i=0;i<8;i++) sb(F1(i%2?0xf2f0e8:0xc0392b),0.14,0.14,1,0,0,0.5+i,arm);
  RS.arm=arm;
  sb(F1(0x44484c),0.2,3,0.2,SX+76,1.5,SZ+86.4);
  RS.sign=hsSign('ROAD CLOSED',4.2,1,76,3.3,86.4,-Math.PI/2,'#b5382e','#ffffff');
  RS.gate=col(SX+77.7,SX+78.3,SZ+76.0,SZ+84.0);
  RS.gate.off=!!G.shopDone; RS.open=G.shopDone?1:0;
  col(SX+74,SX+200,SZ+75.4,SZ+76.0); col(SX+74,SX+200,SZ+84.0,SZ+84.6); col(SX+200,SX+201,SZ+75.4,SZ+84.6);
  RS.arm.rotation.x=-RS.open*1.45; RS.sign.visible=!RS.open;
}
function hsRoadUpdate(dt){
  if(!RS.built) return;
  const want=G.shopDone?1:0;
  if(RS.open!==want){
    RS.open+=Math.sign(want-RS.open)*Math.min(Math.abs(want-RS.open),dt*0.7);
    RS.arm.rotation.x=-RS.open*1.45; RS.gate.off=RS.open>0.6; RS.sign.visible=RS.open<0.5;
  }
  if(G.c5&&G.shopDone&&!G.roadSkip&&!RS.busy&&F.van&&van.position.x>SX+150&&Math.abs(van.position.z-(SZ+80))<6) hsRoadSkip();
}
function hsRoadSkip(){
  RS.busy=true; const f=$('fade'); f.style.background='#000'; f.style.transition='opacity 1.2s linear'; f.style.opacity=1;
  after(1.5,()=>{
    van.position.set(2,0,RS_Z); van.rotation.y=0; Vn.v=Math.max(Vn.v,9); seatPos();
    G.roadSkip=true; RS.busy=false;
    f.style.transition='opacity 2s ease'; f.style.opacity=0; saveNow(false);
    after(2.2,()=>sayN('The same road again. Same poles, same trees. Same nothing.','inner',4200));
  });
}

/* ---- CAMPSITE (Chapter5g): clearing beside the long road, four needle mini-games. G.camp = steps done (0-4), save key cm ---- */
const CAMP={x:16,z:-3640,built:false,hint:false,said:false,vs:-1,g:{},lt:null};
const CAMP_ST=[
  {n:'Driving the stakes',t:'Press Space when the needle is in the green zone to swing the hammer. A miss bends the stake.',tot:8,miss:'The stake bent. Straighten it.',done:'Four stakes in. The ground was hard, but they hold.'},
  {n:'Raising the poles',t:'Press Space in the green zone to push each pole into place. A miss and it slips.',tot:6,miss:'The pole slipped.',done:'The frame stands. It almost looks like a tent.'},
  {n:'Pulling the canvas',t:'Press Space in the green zone to pull each rope tight. A miss and the canvas sags.',tot:8,miss:'The canvas sagged. Pull it tighter.',done:'Rope tied, canvas tight. A place to sleep.'},
  {n:'Lighting the fire',t:'Press Space in the green zone to strike the match. A miss and the wind blows it out.',tot:6,miss:'The wind blew the match out.',done:'Fire. Real, warm fire.'}
];
function campHideAshby(){
  scene.children.forEach(o=>{
    if(o.isLight||o===van||o===camera||o===ground||(typeof H9!=='undefined'&&H9.objs&&H9.objs.has(o))) return; const z=o.position.z; if(z>-3685||z<-6650) return;
    const gp=o.geometry&&o.geometry.parameters; if(gp&&(gp.width>1000||gp.height>1000||gp.depth>1000)) return; o.visible=false;
  });
  townL.visible=false; CAMP.wall=col(-60,60,-3721,-3719);
}
function campBuild(){
  CAMP.built=true; campHideAshby(); const cx=CAMP.x, cz=CAMP.z, g=CAMP.g, M=0x5a4a38, WC=0x8a8f6a, RC=0x6f7552;
  sb(F1(0x4a3d2c),22,0.05,15,cx+3,0.03,cz);
  sb(F1(0xd8d0b0),0.3,4,0.3,cx-8,2,cz+6); sb(new THREE.MeshBasicMaterial({color:0xffd27a}),0.5,0.5,0.5,cx-8,4.2,cz+6); // lantern post: marks the camp
  // stage 1: stakes
  g.stakes=[[-3.5,-4.5],[3.5,-4.5],[-3.5,4.5],[3.5,4.5],[0,-5],[0,5]].map(p=>sb(F1(0x2a2420),0.12,0.4,0.12,cx+p[0],0.18,cz+p[1]));
  // stage 2: pole frame (ridge + uprights + corner posts)
  g.poles=[sb(F1(M),0.12,0.12,9,cx,4.2,cz),sb(F1(M),0.1,4.2,0.1,cx,2.1,cz-4.2),sb(F1(M),0.1,4.2,0.1,cx,2.1,cz+4.2)];
  [[-3,-4],[3,-4],[-3,4],[3,4]].forEach(p=>g.poles.push(sb(F1(M),0.1,2.2,0.1,cx+p[0],1.1,cz+p[1])));
  g.poles.push(sb(F1(M),0.1,2.1,0.1,cx+3,1.05,cz-0.85),sb(F1(M),0.1,2.1,0.1,cx+3,1.05,cz+0.85));
  // stage 3: canvas walls, roof, door, bedroll
  g.canvas=[];
  const W=(w,h,d,x,y,z,c)=>{ const m=sb(F1(c||WC),w,h,d,cx+x,y,cz+z); g.canvas.push(m); return m; };
  W(0.1,2.2,8,-3,1.1,0); W(6,2.2,0.1,0,1.1,-4); W(6,2.2,0.1,0,1.1,4);          // back wall, end walls
  W(0.1,2.2,3.15,3,1.1,-2.4); W(0.1,2.2,3.15,3,1.1,2.4); W(0.1,0.25,1.7,3,2.08,0); // front wall with a door gap + lintel
  const rl=W(0.06,3.61,8.4,-1.5,3.2,0,RC), rr=W(0.06,3.61,8.4,1.5,3.2,0,RC); rl.rotation.z=-0.9828; rr.rotation.z=0.9828;
  [[2.4,5.2],[2.8,4.0],[3.2,2.8],[3.6,1.6],[4.0,0.5]].forEach(q=>{ W(q[1],0.42,0.08,0,q[0],-4.05); W(q[1],0.42,0.08,0,q[0],4.05); });
  const df=W(0.05,1.9,0.85,3.35,0.95,1.35,0x5f6547); df.rotation.y=0.9;               // door flap, tied open
  W(5.6,0.03,7.6,0,0.04,0,0x3a3a30); W(1.1,0.18,2.3,-1.7,0.14,-1.3,0x7a3b2e); W(0.6,0.12,0.8,-1.7,0.3,-2.1,0xd8d0b0);
  g.walls=[col(cx-3.1,cx-2.9,cz-4,cz+4),col(cx-3,cx+3,cz-4.1,cz-3.9),col(cx-3,cx+3,cz+3.9,cz+4.1),col(cx+2.9,cx+3.1,cz-4,cz-0.85),col(cx+2.9,cx+3.1,cz+0.85,cz+4)];
  g.walls.forEach(c=>{ c.off=true; });
  // closet (32 storage spaces) against the back wall of the tent, shown with the canvas
  W(0.7,1.9,1.5,-2.55,0.95,2.6,0x6b4f3a); W(0.03,1.7,0.68,-2.18,0.95,2.25,0x7a5a42); W(0.03,1.7,0.68,-2.18,0.95,2.95,0x7a5a42); W(0.05,0.12,0.05,-2.15,1.0,2.55,0xd8c070); W(0.05,0.12,0.05,-2.15,1.0,2.65,0xd8c070);
  { const cc=col(cx-2.95,cx-2.15,cz+1.8,cz+3.4); cc.off=true; g.walls.push(cc); }
  // stage 4: fire pit east of the tent door
  const fx=cx+7, fz=cz; g.fire=[];
  for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; g.fire.push(sb(F1(0x7a7a78),0.28,0.2,0.28,fx+Math.cos(a)*0.7,0.1,fz+Math.sin(a)*0.7)); }
  const lg1=sb(F1(0x4a3320),1.0,0.14,0.14,fx,0.2,fz), lg2=sb(F1(0x4a3320),1.0,0.14,0.14,fx,0.2,fz); lg1.rotation.y=0.6; lg2.rotation.y=-0.6; g.fire.push(lg1,lg2);
  g.flames=[0xff7a1a,0xffa83a,0xffd060].map((c,i)=>sb(new THREE.MeshBasicMaterial({color:c}),0.4-i*0.1,0.7-i*0.1,0.4-i*0.1,fx,0.55,fz)); g.fire.push(...g.flames);
  CAMP.lt=new THREE.PointLight(0xff8a30,0,16,1.4); CAMP.lt.position.set(fx,1.2,fz); scene.add(CAMP.lt);
  campVis();
}
function campVis(){
  const c=G.camp|0, g=CAMP.g; CAMP.vs=c;
  g.stakes.forEach(m=>m.visible=c>=1); g.poles.forEach(m=>m.visible=c>=2); g.canvas.forEach(m=>m.visible=c>=3); g.walls.forEach(w=>{ w.off=c<3; }); g.fire.forEach(m=>m.visible=c>=4);
  if(c<4) CAMP.lt.intensity=0;
}
/* ---- CAMP MINI-GAMES: 4 different games, about 1.5-2 min each (about 6-8 min in total). Canvas #cgCan, driven from mgUpdate (MG.kind='camp') ---- */
const CG={on:false,st:0,t:0,k:{},msg:'',mt:0,c:null,x:null};
const CG_DEF=[
 {n:'Driving the stakes',t:'Rhythm: press D F J K as each note reaches the line. Too many misses and the stake bends, then you start again.'},
 {n:'Raising the poles',t:'Balance: hold A / D (or the arrow keys) to push the pole upright. Keep it in the green zone. If it falls you lose progress.'},
 {n:'Tying the ropes',t:'Memory: watch the ropes light up, then press the arrow keys in the same order. A mistake and the round restarts.'},
 {n:'Lighting the fire',t:'Rub the sticks: press A and D one after the other, as fast as you can. When the wind gusts, hold SPACE to shield the flame.'}
];
const CG_LK=['KeyD','KeyF','KeyJ','KeyK'], CG_COL=['#d96a4a','#e0b04a','#5fb87a','#5a9ad9'];
const CG_DIR={ArrowLeft:0,KeyA:0,ArrowUp:1,KeyW:1,ArrowDown:2,KeyS:2,ArrowRight:3,KeyD:3}, CG_ARR=['\u2190','\u2191','\u2193','\u2192'];
function cgSay(m,t){ CG.msg=m; CG.mt=t||1.6; }
function cgInit(st){
  CG.on=true; CG.st=st; CG.t=0; CG.k={}; CG.msg=''; CG.mt=0; CG.c=$('cgCan'); CG.x=CG.c.getContext('2d'); const x={}; CG.d=x;
  if(st===0){ x.n=[]; let tm=2.8; for(let i=0;i<90;i++){ x.n.push({t:tm,l:Math.floor(Math.random()*4),s:0}); tm+=Math.max(0.5,1.5-i/90*0.6+(Math.random()-0.5)*0.6); } x.hit=0; x.miss=0; x.fl=[0,0,0,0]; }
  if(st===1){ x.a=0; x.v=0; x.pr=0; x.falls=0; x.gt=4; x.gv=0; }
  if(st===2){ x.r=0; x.ph='wait'; x.w=1.2; x.seq=[]; x.si=0; x.ii=0; x.lit=-1; x.mist=0; x.fl=[0,0,0,0]; }
  if(st===3){ x.e=0; x.h=0; x.last=''; x.gt=5; x.gw=0; x.g=false; }
}
function cgWin(){ CG.on=false; sfxClick(); campStageDone(); }
function cgRestart(m){ const st=CG.st; cgInit(st); cgSay(m,2.4); }
function cgKD(e){
  if(!CG.on) return; const c=e.code; CG.k[c]=true;
  if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(c)) e.preventDefault();
  if(e.repeat) return; const x=CG.d;
  if(CG.st===0){ const l=CG_LK.indexOf(c); if(l<0) return; x.fl[l]=0.12;
    let b=null; x.n.forEach(n=>{ if(n.s===0&&n.l===l&&Math.abs(n.t-CG.t)<0.22&&(!b||n.t<b.t)) b=n; });
    if(b){ b.s=1; x.hit++; tone('sine',200+l*40,120,0.09,0.08,0); } else if(!x.n.some(n=>n.s===0&&Math.abs(n.t-CG.t)<0.5)){ x.miss++; tone('sawtooth',160,90,0.1,0.06,0); } }
  else if(CG.st===2&&x.ph==='input'){ const d=CG_DIR[c]; if(d===undefined) return; x.fl[d]=0.18;
    if(d===x.seq[x.ii]){ x.ii++; tone('sine',500+d*120,500+d*120,0.1,0.07,0); if(x.ii>=x.seq.length){ x.r++; if(x.r>=9){ cgWin(); return; } x.ph='wait'; x.w=1.0; cgSay('Tight. Next knot.',1); } }
    else { x.mist++; tone('sawtooth',200,90,0.2,0.1,0); x.ph='wait'; x.w=1.4; x.redo=true; cgSay('Wrong knot. The rope slips. Again.',1.4); } }
  else if(CG.st===3&&(c==='KeyA'||c==='KeyD')){ if(c!==x.last){ x.h+=2.6; x.last=c; } else x.h=Math.max(0,x.h-1); tone('square',140+x.h*3,140+x.h*3,0.03,0.025,0); }
}
function cgKU(e){ if(CG.on) CG.k[e.code]=false; }
window.addEventListener('keydown',cgKD); window.addEventListener('keyup',cgKU);
function cgUpdate(dt){
  if(!CG.on) return; CG.t+=dt; if(CG.mt>0) CG.mt-=dt; const x=CG.d, k=CG.k, c=CG.x, W=640, H=320; c.fillStyle='#14110d'; c.fillRect(0,0,W,H);
  c.textAlign='center'; let info='';
  if(CG.st===0){
    x.fl=x.fl.map(f=>Math.max(0,f-dt)); const ly=270, FT=1.5;
    x.n.forEach(n=>{ if(n.s===0&&n.t<CG.t-0.22){ n.s=2; x.miss++; tone('sawtooth',160,90,0.1,0.06,0); } });
    for(let l=0;l<4;l++){ const lx=80+l*120; c.fillStyle=x.fl[l]>0?'#3a3326':'#1e1a14'; c.fillRect(lx,0,110,H); c.fillStyle=CG_COL[l]; c.fillRect(lx+5,ly-6,100,12); c.fillStyle='#fff'; c.font='bold 18px sans-serif'; c.fillText(CG_LK[l].slice(3),lx+55,ly+34); }
    x.n.forEach(n=>{ if(n.s!==0) return; const y=ly-(n.t-CG.t)/FT*ly; if(y<-20||y>H) return; c.fillStyle=CG_COL[n.l]; c.fillRect(85+n.l*120,y-9,100,18); });
    c.fillStyle='#d9d4c3'; c.font='14px sans-serif'; c.fillText('Stake '+Math.min(6,Math.floor(x.hit/15)+1)+' of 6',W/2,18);
    info='Hits: '+x.hit+' / 90     Bends: '+x.miss+' / 14';
    if(x.miss>=14){ cgRestart('The stake bent. Straighten it and start again.'); }
    else if(x.n.every(n=>n.s!==0)){ cgWin(); return; }
  } else if(CG.st===1){
    const L=k.KeyA||k.ArrowLeft, R=k.KeyD||k.ArrowRight, df=1+x.pr*0.8;
    x.gt-=dt; if(x.gt<=0){ x.gv=(Math.random()<0.5?-1:1)*(1+Math.random()*0.3); x.gt=4+Math.random()*4; cgSay('Gust of wind!',1); }
    x.gv*=Math.exp(-2*dt);
    const wind=(Math.sin(CG.t*0.9)*0.5+Math.sin(CG.t*2.3+1)*0.35+Math.sin(CG.t*5.1)*0.15)*0.7*df+x.gv;
    x.v+=(x.a-x.v*1.1+wind+((R?1:0)-(L?1:0))*3.2)*dt; x.a+=x.v*dt;
    if(Math.abs(x.a)<0.3) x.pr+=dt/100; else x.pr=Math.max(0,x.pr-dt/200);
    if(Math.abs(x.a)>=1){ x.pr=Math.max(0,x.pr-0.1); x.a=0; x.v=0; x.falls++; cgSay('The pole fell! Lift it again.',1.8); tone('sawtooth',180,70,0.3,0.1,0); }
    if(x.pr>=1){ cgWin(); return; }
    c.fillStyle='#2b241b'; c.fillRect(0,282,W,38); c.fillStyle='rgba(95,184,122,.18)'; c.beginPath(); c.moveTo(320,282); c.arc(320,282,230,-Math.PI/2-0.3*0.5,-Math.PI/2+0.3*0.5); c.fill();
    const an=x.a*0.5; c.strokeStyle=Math.abs(x.a)<0.3?'#6fd08a':'#c9a56a'; c.lineWidth=10; c.lineCap='round'; c.beginPath(); c.moveTo(320,282); c.lineTo(320+Math.sin(an)*220,282-Math.cos(an)*220); c.stroke();
    c.fillStyle='#d9d4c3'; c.font='14px sans-serif'; c.fillText('Pole '+Math.min(3,Math.floor(x.pr*3)+1)+' of 3',W/2,18); c.fillStyle='#1e1a14'; c.fillRect(120,28,400,10); c.fillStyle='#6fd08a'; c.fillRect(120,28,400*x.pr,10);
    info='Progress: '+Math.floor(x.pr*100)+'%     Falls: '+x.falls;
  } else if(CG.st===2){
    x.fl=x.fl.map(f=>Math.max(0,f-dt));
    if(x.ph==='wait'){ x.w-=dt; if(x.w<=0){ if(!x.redo||!x.seq.length){ x.seq=[]; for(let i=0;i<3+x.r;i++) x.seq.push(Math.floor(Math.random()*4)); } x.redo=false; x.ph='show'; x.si=0; x.sp=0.5; x.lit=-1; } }
    else if(x.ph==='show'){ x.sp-=dt; const on=Math.max(0.3,0.6-x.r*0.035), off=0.18;
      if(x.sp<=0){ if(x.lit>=0){ x.lit=-1; x.sp=off; x.si++; if(x.si>=x.seq.length){ x.ph='input'; x.ii=0; } } else { x.lit=x.seq[x.si]; x.sp=on; tone('sine',500+x.lit*120,500+x.lit*120,on*0.8,0.06,0); } } }
    const pos=[[160,160],[320,70],[320,250],[480,160]];
    for(let d=0;d<4;d++){ const lit=x.lit===d||x.fl[d]>0; c.fillStyle=lit?CG_COL[d]:'#2b241b'; c.beginPath(); c.arc(pos[d][0],pos[d][1],46,0,7); c.fill(); c.fillStyle=lit?'#14110d':'#6a604c'; c.font='bold 44px sans-serif'; c.fillText(CG_ARR[d],pos[d][0],pos[d][1]+15); }
    c.fillStyle='#d9d4c3'; c.font='14px sans-serif'; c.fillText(x.ph==='show'?'Watch the ropes...':x.ph==='input'?'Your turn: '+x.ii+' / '+x.seq.length:'...',W/2,310);
    info='Knot '+Math.min(9,x.r+1)+' of 9     Mistakes: '+x.mist;
  } else {
    const hold=k.Space; if(!x.g){ x.gt-=dt; if(x.gt<=0){ x.g=true; x.gw=2.4; cgSay('GUST! Hold SPACE',2.4); } }
    else { x.gw-=dt; if(!hold){ x.h=Math.max(0,x.h-18*dt); } if(x.gw<=0){ x.g=false; x.gt=6+Math.random()*4; } }
    x.h=Math.max(0,x.h-(8+1.2*x.e)*dt);
    if(x.h>=100){ x.e++; x.h=0; x.last=''; tone('sine',700,1100,0.2,0.1,0); if(x.e>=6){ cgWin(); return; } cgSay('Ember '+x.e+' is glowing. Again.',1.4); }
    const hh=x.h/100; c.fillStyle='rgba(255,'+Math.floor(80+hh*120)+',40,'+(0.15+hh*0.6)+')'; c.beginPath(); c.arc(320,200,30+hh*90,0,7); c.fill();
    c.strokeStyle='#6a4a2a'; c.lineWidth=12; c.lineCap='round'; const sh=Math.sin(CG.t*30)*hh*6; c.beginPath(); c.moveTo(250,250); c.lineTo(320+sh,200); c.stroke(); c.beginPath(); c.moveTo(390,250); c.lineTo(320-sh,200); c.stroke();
    if(x.g){ c.strokeStyle=hold?'#6fd08a':'#d96a4a'; c.lineWidth=4; c.beginPath(); c.arc(320,200,80,0,7); c.stroke(); }
    c.fillStyle='#d9d4c3'; c.font='14px sans-serif'; c.fillText('Ember '+Math.min(6,x.e+1)+' of 6',W/2,18); c.fillStyle='#1e1a14'; c.fillRect(120,28,400,12); c.fillStyle='#e0904a'; c.fillRect(120,28,Math.min(400,4*x.h),12);
    info='Heat: '+Math.floor(x.h)+' / 100     Press A and D one after the other';
  }
  if(CG.mt>0&&CG.msg){ c.fillStyle='#ffd27a'; c.font='bold 18px sans-serif'; c.fillText(CG.msg,W/2,CG.st===0?60:62); }
  $('cgInfo').textContent=info;
}
function campUpdate(dt){
  if(!(G.c5&&G.roadSkip)) return;
  if(!CAMP.built) campBuild();
  if(CAMP.vs!==(G.camp|0)) campVis();
  if(!CAMP.hint&&(G.camp|0)<4&&F.van&&Math.hypot(van.position.x-CAMP.x,van.position.z-CAMP.z)<110){ CAMP.hint=true; sayN('A clearing ahead, off the road. Good place to stop for the night.','inner',4600); }
  if((G.camp|0)>=4){ { const lf=(typeof N6!=='undefined')?N6.lf:1; CAMP.lt.intensity=(1.1+Math.sin(T*17)*0.25+Math.sin(T*7.3)*0.2)*lf; CAMP.g.flames.forEach((f,i)=>{ f.scale.y=(0.8+0.4*Math.sin(T*13+i*2))*(0.3+0.7*lf); }); } }
}
function campNear(){ return !!(G.c5&&G.roadSkip&&(G.camp|0)<4&&CAMP.built&&F.walk&&!F.van&&!F.store&&!F.locked&&!F.cut&&!UI.open&&!MG.on&&Math.hypot(P.x-CAMP.x,P.z-CAMP.z)<11); }
function campBedNear(){ return !!(G.c5&&G.roadSkip&&(G.camp|0)>=3&&CAMP.built&&F.walk&&!F.van&&!F.store&&!F.locked&&!F.cut&&!UI.open&&!MG.on&&Math.hypot(P.x-(CAMP.x-1.7),P.z-(CAMP.z-1.3))<2.4); }
function campClosetNear(){ return !!(G.c5&&G.roadSkip&&(G.camp|0)>=3&&CAMP.built&&F.walk&&!F.van&&!F.store&&!F.locked&&!F.cut&&!UI.open&&!MG.on&&Math.hypot(P.x-(CAMP.x-2.55),P.z-(CAMP.z+2.6))<2.4); }
function campCloset(){ openInv(false,true); }
function campSleep(){
  if(typeof N6!=='undefined'&&N6.on){ toast('Not now. It is out there.',false,2200); return; }
  if(((G.camp|0)===5||(G.camp|0)===6)&&typeof drSleep==='function'){ drSleep(); return; }
  F.locked=true; F.cut='sleept'; $('prompt').hidden=true; sfxClick(); sfxCreak(1.0,0.1);
  const restPhase=((G.camp|0)===11); /* Chapter7e: sleeping once counts as the 'rest for a while' step */
  const f=$('fade'); f.style.background='#000'; f.style.transition='opacity 1.6s linear'; f.style.opacity=1;
  after(2.2,()=>{ ST.hp=Math.min(maxHp(),ST.hp+40); ST.food=Math.max(0,ST.food-10); G.clk=420; G.w1=false; G.w2=false; drawHud(); });
  after(3.4,()=>{ f.style.transition='opacity 2.4s ease'; f.style.opacity=0; });
  after(4.6,()=>{ F.cut=''; F.locked=false;
    if(restPhase&&(G.camp|0)===11){ if(typeof H8!=='undefined'){ H8.pr=1; H8.t=60; H8.said=3; } G.camp=12; saveNow(false); toast('Get in the van and drive on',false,3800); sayN('No. I did not get out of that place to sit in the woods. I am going home. I have to keep going.','inner',5600); return; }
    toast('You slept in the tent',false,3200); sayN('Early light through the canvas. I slept. Really slept.','inner',4200); saveNow(true); });
}
function campStart(){ if(!(G.camp|0)&&!CAMP.said){ CAMP.said=true; say('A flat clearing, off the road. This will do for tonight.','inner',3600); } campMgOpen(G.camp|0); }
function campMgOpen(st){
  MG.on=true; MG.kind='camp'; MG.stage=st; MG.strikes=0; MG.idx=0; MG.total=1; F.locked=true; $('prompt').hidden=true;
  sfxClick(); $('wire').hidden=true; $('campGame').hidden=false; /* 5h: do NOT release the mouse here, it paused the whole game so the minigame never ran */
  $('cgTitle').textContent='Setting up camp, step '+(st+1)+' of 4: '+CG_DEF[st].n; $('cgSub').textContent=CG_DEF[st].t+' Q to take a break.';
  cgInit(st);
}
function campInfo(){ $('mgInfo').textContent='Step '+(MG.stage+1)+' of 4     Progress: '+MG.idx+' / '+MG.total+'     Slips: '+MG.strikes; }
function campHit(){
  MG.idx++; sfxClick(); tone('sine',MG.stage===0?220:1200,MG.stage===0?120:1200,0.1,0.08,0);
  if(MG.idx>=MG.total){ campStageDone(); return; }
  mgRound(); campInfo();
}
function campMiss(){ MG.strikes++; MG.idx=Math.max(0,MG.idx-1); tone('sawtooth',200,90,0.18,0.12,0); toast(CAMP_ST[MG.stage].miss,false,1200); mgRound(); campInfo(); }
function campStageDone(){
  const st=MG.stage; MG.on=false; CG.on=false; $('campGame').hidden=true; F.locked=false; $('wire').hidden=true;
  G.camp=st+1; campVis(); tone('sine',660,990,0.25,0.1,0); toast('Step '+(st+1)+' of 4 done',false,2200); say(CAMP_ST[st].done,'inner',3800); saveNow(true);
  if(G.camp<4){ after(5,()=>{ if(campNear()) campMgOpen(G.camp|0); else toast('Press E at the camp when you are ready.',false,2800); }); }
  else {
    after(4.6,()=>say('Five years behind walls. Tonight there is a fire and a sky.','inner',4600));
    after(10,()=>say('The fire pops. Past its light, the trees are very quiet.','inner',4600));
    after(15,()=>toast('Camp is ready',true,3000));
    if(typeof N6!=='undefined'){ N6.pending=true; after(21,()=>{ if(typeof n6Begin==='function'&&!N6.on&&(G.camp|0)===4) n6Begin(); }); }
  }
}


