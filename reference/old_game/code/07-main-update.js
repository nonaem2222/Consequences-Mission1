/* ===== js/07-main-update.js ===== */
'use strict';
/* FILE: js/07-main-update.js
   MAIN update() loop, chapter 1 cutscenes (crash, wake, van), HUD, inventory, item pickup
   All js files share one global scope and must load in numbered order (see index.html and README.md). */
/* ---------- main update ---------- */
const cIn=new THREE.Color(0x0c1210), cOut=new THREE.Color(0x0f1829);
let stepPhase=0, scTimer=3, hbTimer=0, alarmTog=0, alarmHi=true, outK=0, hrT=0;

function collide(){
  const R=0.3;
  for(let it=0;it<3;it++){
    for(const c of colliders){
      if(c.off||c.van) continue;
      const qx=Math.max(c.x1,Math.min(P.x,c.x2)), qz=Math.max(c.z1,Math.min(P.z,c.z2));
      const dx=P.x-qx, dz=P.z-qz, d2=dx*dx+dz*dz;
      if(d2<R*R){
        wallHit(c);
        if(d2>1e-8){ const d=Math.sqrt(d2); P.x=qx+dx/d*R; P.z=qz+dz/d*R; }
        else { const l=P.x-c.x1,r=c.x2-P.x,t=P.z-c.z1,b=c.z2-P.z,m=Math.min(l,r,t,b); if(m===l)P.x=c.x1-R; else if(m===r)P.x=c.x2+R; else if(m===t)P.z=c.z1-R; else P.z=c.z2+R; }
      }
    }
  }
}

function update(dt){
  T+=dt;
  for(let i=sched.length-1;i>=0;i--){ if(T>=sched[i].t){ const f=sched[i].fn; sched.splice(i,1); f(); } }
  if(T>subUntil) $('sub').style.opacity=0;

  // look with arrow keys
  const lk=1.9*dt;
  if(!paused){
    if(keys.ArrowLeft) P.yaw+=lk; if(keys.ArrowRight) P.yaw-=lk;
    const iv=OPT.inv?-1:1; if(keys.ArrowUp) P.pitch=clamp(P.pitch+lk*iv,-1.4,1.4); if(keys.ArrowDown) P.pitch=clamp(P.pitch-lk*iv,-1.4,1.4);
  }

  // walking
  let moved=0;
  if(!F.locked&&!F.cut&&!UI.open&&!paused){
    let mx=0,mz=0;
    if(keys.KeyW) mz-=1; if(keys.KeyS) mz+=1; if(keys.KeyA) mx-=1; if(keys.KeyD) mx+=1;
    const len=Math.hypot(mx,mz);
    if(len>0){
      mx/=len; mz/=len;
      const sp=(keys.ShiftLeft||keys.ShiftRight)&&fitRun(dt)?5.4*(1+fit().c.lv*0.05):3.3;
      const fx=-Math.sin(P.yaw), fz=-Math.cos(P.yaw), rx=Math.cos(P.yaw), rz=-Math.sin(P.yaw);
      const ox=P.x, oz=P.z;
      P.x+=(fx*-mz+rx*mx)*sp*dt; P.z+=(fz*-mz+rz*mx)*sp*dt;
      collide();
      moved=Math.hypot(P.x-ox,P.z-oz);
    }
  }
  const eye=1.65;
  if(moved>0){ const before=Math.floor(stepPhase/Math.PI); stepPhase+=moved*4.1; if(Math.floor(stepPhase/Math.PI)!==before) sfxStep(P.z<-33&&!F.apt); }
  P.bob=moved>0?Math.sin(stepPhase)*0.045:P.bob*0.85;
  P.y=eye+P.bob; P.roll*=0.9;
  netTick(dt); netUpdate(dt);
  if(F.hud&&ST.hp<=0&&!F.dead&&!F.ended) die();

  // environment by location
  const out=(F.store||F.apt)?0.12:F.cut==='drive'||F.cut==='start'||F.cut==='van'||F.cut==='vstart'||F.cut==='vwait'||F.cut==='vboard'?1:sstep((-P.z-29)/5);
  outK=out;
  scene.fog.color.copy(cIn).lerp(cOut,out); bgCol.copy(scene.fog.color);
  scene.fog.near=lerp(1.5,9,out); scene.fog.far=lerp(19,64,out);
  hemi.intensity=lerp(0.42,0.85,out); dirL.intensity=out*0.85;
  lamps.forEach((l,i)=>{
    const s=Math.sin(T*43+i*9.1)*Math.sin(T*7.7+i*2.3);
    let k=(s>0.82?0.12:1)*(F.black>T?0:1)*(i===0&&!F.doorOpen?0:1);
    l.intensity=0.9*k*(1-out*0.6); lampMats[i].color.setScalar(0.12+0.88*k);
  });
  { const k=(Math.sin(T*31)>0.15?1:0.2)*(F.black>T?0:1); roomL.intensity=0.9*k; roomLampMat.color.setScalar(0.12+0.88*k); }
  redL.position.set(P.x,P.y+0.5,P.z);
  redL.intensity=F.alarm?(1-out)*(0.15+1.1*Math.abs(Math.sin(T*3.2))):0;
  moon.position.set(camera.position.x-36,camera.position.y+50,camera.position.z-95); moon.lookAt(camera.position);
  stars.position.copy(camera.position);
  ground.position.x=Math.round(P.x/4)*4; ground.position.z=Math.round(P.z/4)*4; ground.visible=true;

  // audio beds
  if(AC){
    droneG.gain.setTargetAtTime(F.ended?0:0.1*(1-out*0.6),AC.currentTime,0.3);
    windG.gain.setTargetAtTime(out*0.05,AC.currentTime,0.5);
    alarmG.gain.setTargetAtTime(F.alarm?0.03*(1-out*0.8):0,AC.currentTime,0.2);
    alarmTog-=dt; if(alarmTog<=0){ alarmTog=0.46; alarmHi=!alarmHi; alarmOsc.frequency.setValueAtTime(alarmHi?760:560,AC.currentTime); }
    if(F.heart){ hbTimer-=dt; if(hbTimer<=0){ hbTimer=F.cut==='drive'?(D.scare?0.4:99):0.6; sfxBeat(0.55); } }
  }

  // the cell door: hold E to force the lock (whoever finishes opens it for everyone)
  if(!F.doorOpen){
    if(nearDoor()&&keys.KeyE){
      F.hold=Math.min(DOOR_HOLD,F.hold+dt); P.roll=(Math.random()-0.5)*0.014;
      hrT-=dt; if(hrT<=0){ hrT=0.45; sfxRattle(0.3,0.18,0); }
      if(F.hold>=DOOR_HOLD) openDoor(false);
    } else F.hold=Math.max(0,F.hold-dt*2);
    if(NET.doorRemote) openDoor(true);
  }
  $('hold').hidden=!(F.hold>0&&!F.doorOpen); $('holdi').style.width=(F.hold/DOOR_HOLD*100)+'%';
  if(F.doorOpen&&cellDoorPivot.rotation.y<1.45) cellDoorPivot.rotation.y=Math.min(1.45,cellDoorPivot.rotation.y+dt*1.3);

  // patient episode
  patient.g.position.x=-4+(Math.random()-0.5)*0.05; patient.g.position.z=-14+(Math.random()-0.5)*0.05;
  patient.g.position.y=Math.max(0,Math.sin(T*9)*0.04);
  patient.armL.rotation.x=Math.sin(T*17)*1.6; patient.armR.rotation.x=Math.sin(T*15+1)*1.6;
  patient.armL.rotation.z=-0.5; patient.armR.rotation.z=0.5;
  patient.legL.rotation.x=Math.sin(T*13)*0.4; patient.legR.rotation.x=-Math.sin(T*12)*0.4;
  patient.head.rotation.z=Math.sin(T*23)*0.5; patient.head.rotation.x=Math.sin(T*19)*0.3;
  patient.g.rotation.y=Math.sin(T*3)*0.6+Math.PI/2;
  floaters.forEach(f=>{ f.m.position.set(-4+Math.cos(T*0.8+f.ph)*f.r,1.3+Math.sin(T*1.3+f.ph)*0.5,-14+Math.sin(T*0.8+f.ph)*f.r); f.m.rotation.x=T*0.9+f.ph; f.m.rotation.y=T*1.1; });
  scTimer-=dt;
  if(scTimer<=0&&!F.ended){
    scTimer=2.4+Math.random()*1.4;
    const s=spatial(-4,-14);
    sfxScream(s.vol*0.9,s.pan);
    if(Math.random()>0.5) sfxThud(s.vol*0.6,s.pan);
  }

  // workers rush into the room
  if(F.doorOpen&&!F.workers&&P.z<-7&&P.x<1.3){
    F.workers=true;
    workers.forEach((a,i)=>{
      a.p.g.visible=true; a.p.g.position.set(-0.5+i*0.5,0,1.3); a.wait=i*0.55; a.speed=6.2;
      a.path=[{x:-0.55+i*0.45,z:-13.2},{x:-2.4,z:-14.1+(i-1)*0.4},{x:-3.2+i*0.25,z:-14.6+i*0.75}];
      a.onDone=function(){ a.p.g.rotation.y=Math.atan2(-4-a.p.g.position.x,-14-a.p.g.position.z); a.p.torso.rotation.x=0.3; };
    });
    sfxShout(160,1,0); say('Hold him! Hold him down!','voice',2400);
    after(2.4,()=>{ sfxShout(190,0.9,spatial(-2,-14).pan); say('Sedative, now! Somebody get the sedative!','voice',3000); });
    after(5.4,()=>{ say('They do not even look at me.','inner',3200); });
  }
  workers.forEach(a=>{
    if(!a.p.g.visible) return;
    moveActor(a,dt);
    if(a.running) animRun(a);
    else { const p=a.p; p.legL.rotation.x=0; p.legR.rotation.x=0; p.g.position.y=0; p.armL.rotation.x=-1.1+Math.sin(T*9+a.ph)*0.5; p.armR.rotation.x=-1.1+Math.cos(T*8+a.ph)*0.5; }
  });

  // chair falls over by itself
  if(F.doorOpen&&!F.chair&&P.z<-18.3){
    F.chair=true; chairFall=0; F.black=T+0.45; sfxCrash(0.8,0); say('Everyone is in there. This is my chance.','inner',3600);
  }
  if(chairFall>=0&&chairFall<1){ chairFall=Math.min(1,chairFall+dt*3.2); chair.rotation.z=sstep(chairFall)*1.52; chair.position.y=sstep(chairFall)*0.05; }

  // leaving the building
  if(!F.out&&P.z<-33.2){ F.out=true; say('Cold air. Open sky. Nobody out here.','inner',3600); after(2.6,startChase); }
  if(F.out&&!F.fenceHint&&P.z<-46){ F.fenceHint=true; say('The fence. The wire is already bent.','inner',3400); bentPost.visible=false; }

  // squeeze under the wire
  if(F.cut==='squeeze'){
    SQ.t+=dt; const u=clamp(SQ.t/SQ.dur,0,1);
    if(u<0.3){ const k=sstep(u/0.3); P.x=lerp(SQ.sx,0,k); P.z=lerp(SQ.sz,-60.9,k); }
    else { const k=sstep((u-0.3)/0.7); P.x=lerp(0,0.1,k); P.z=lerp(-60.9,-64.5,k); }
    const crouch=sstep(u/0.25)*(1-sstep((u-0.78)/0.22));
    P.y=eye-0.78*crouch+Math.sin(T*9)*0.012; P.roll=Math.sin(T*7)*0.02;
    const lift=sstep(u/0.14)*(1-sstep((u-0.86)/0.1));
    flap.rotation.x=lerp(-0.04,-1.35,lift)+(F.fenceShake>0?(Math.random()-0.5)*0.05:0);
    handsGroup.position.set((Math.random()-0.5)*0.01,0.02+crouch*0.08,0);
    if(u>=1){
      F.cut=''; F.locked=false; handsGroup.visible=false; flap.rotation.x=-0.04; sfxRattle(0.9,0.35,0); sfxCreak(0.8,0.1);
      after(0.9,()=>{ say('A car. The keys are still in it.','inner',3200); F.carHint=true; });
      after(4.3,()=>{ say('Who left it here?','inner',2600); });
      after(7.0,()=>{ say('...It does not matter.','inner',3000); });
    }
  } else if(F.squeezed&&F.cut===''){ flap.rotation.x=lerp(flap.rotation.x,-0.04,0.2); }

  // guards chase the player
  if(F.chase&&!F.locked&&!F.squeezed){
    guards.forEach((a,i)=>{
      const g=a.p.g;
      const tt=chaseTarget(g);
      a.path=[{x:tt.x+(i?0.3:-0.3),z:tt.z}]; a.speed=CHASE_SPEED; a.wait=0;
      if(Math.hypot(P.x-g.position.x,P.z-g.position.z)<0.95) caught();
    });
  }

  // guards at the fence
  if(F.guards){
    guards.forEach((a,gi)=>{
      if(!a.p.g.visible) return;
      moveActor(a,dt);
      if(a.running) animRun(a);
      else { const p=a.p; p.legL.rotation.x=0; p.legR.rotation.x=0; p.g.position.y=0; p.g.rotation.y=Math.PI; p.armL.rotation.x=-2.6+Math.sin(T*18+gi)*0.25; p.armR.rotation.x=-2.6+Math.cos(T*17+gi)*0.25; p.torso.rotation.x=0; }
      if(F.cut!=='drive'&&F.cut!=='start'){
        const sl=spots[gi]; sl.position.set(a.p.g.position.x,1.3,a.p.g.position.z-0.8); sl.intensity=0.9+Math.random()*0.15;
      }
    });
    if(F.fenceShake>0){ F.fenceShake-=dt; if(F.cut!=='squeeze') flap.rotation.x=-0.04+(Math.random()-0.5)*0.09; if(Math.random()<0.1&&F.fenceShake>0.5) sfxRattle(0.4,0.22,0); }
  }

  // getting into the car and driving away
  if(F.cut==='enter'){
    D.t+=dt; const u=sstep(D.t/1.4);
    P.x=lerp(D.fx,2+SEAT[mySeat()][0],u); P.z=lerp(D.fz,-69+SEAT[mySeat()][1],u); P.y=lerp(D.fy,1.3,u);
    P.yaw=lerp(D.fyaw,0,u); P.pitch=lerp(D.fpitch,-0.06,u);
    if(!D.door&&D.t>0.3){ D.door=true; sfxThud(0.9,-0.4); sfxClick(); }
    if(D.t>=1.5){ F.cut='wait'; }
  } else if(F.cut==='wait'){
    if(allInCar()){ F.cut='start'; D.t=0; sfxCrank(); spots[0].intensity=0; spots[1].intensity=0; }
  } else if(F.cut==='start'){
    D.t+=dt; P.roll=Math.sin(T*40)*0.008;
    if(D.t>1.35){ F.cut='drive'; D.t=0; D.v=0; F.alarm=false; setEngine(0.2,0.2); showCard('Chapter 1',false); after(1.8,()=>{ if(cine.hidden===false) { ct.style.opacity=0; after(0.7,()=>{ cine.hidden=true; $('skipTxt').style.visibility=''; }); } }); }
  } else if(F.cut==='drive'){
    D.t+=dt; D.v=Math.min(15,D.v+2.4*dt); car.position.z-=D.v*dt;
    const cz=car.position.z;
    if(D.sw0!==undefined){ const u=sstep(clamp((D.sw0-cz)/16,0,1)); car.position.x=lerp(2,5.3,u); car.rotation.y=-0.4*u; }
    else if(cz<=-276){ D.sw0=cz; }
    setEngine(D.scare?0.08+Math.random()*0.14:0.16+0.08*(D.v/15),0.2+D.v/15*0.9);
    seatPos(); P.y=1.3+Math.sin(T*26)*0.006*(D.v/15)+Math.sin(T*3.1)*0.01;
    P.yaw=Math.atan2(Math.sin(P.yaw),Math.cos(P.yaw)); P.roll=Math.sin(T*2.2)*0.01;
    { const h=[-0.6,0.6], cy=car.rotation.y, cc=Math.cos(cy), ss=Math.sin(cy);
      spots.forEach((l,i)=>{ l.position.set(car.position.x+h[i]*cc-3*ss,0.9,car.position.z-h[i]*ss-3*cc); l.intensity=D.scare?(Math.sin(T*(41+i*9))>-0.1?1.15:0.1):1.15; l.distance=26; }); }
    if(D.t>1.2&&!D.said1){ D.said1=true; say('Home. I just have to keep driving.','inner',3600); }
    if(D.t>4.6&&!D.somethingShown){ D.somethingShown=true; something.visible=true; something.position.set(car.position.x-5.2,0,car.position.z-26); }
    if(something.visible&&car.position.z-something.position.z<8) something.visible=false;
    if(D.t>9&&!D.said2){ D.said2=true; say('The road is empty. Keep going.','inner',3000); }
    if(cz<=-246&&!D.eyes){ D.eyes=true; ghost.rotation.y=0; ghost.position.set(2,0,CH.ghostZ); ghost.visible=true; sfxBeat(0.6); tone('sine',70,40,0.8,0.3,0); }
    if(cz<=-264&&!D.scare){ D.scare=true; F.heart=true; hbTimer=0; say('What is that…','inner',1800); sfxShout(260,0.5,0); noise(0.6,'highpass',2000,2000,0.6,0.15,0); }
    if(cz<=-292) crashNow();
  } else if(F.cut==='crash'){
    D.t+=dt; seatPos(); P.y=1.3;
    if(!D.cb&&D.t>0.12){ D.cb=true; $('fade').style.background='#000'; }
    if(D.t<0.6){ P.roll=(Math.random()-0.5)*0.16*(1-D.t/0.6); P.pitch=lerp(P.pitch,-0.45,0.25); }
  } else if(F.cut==='wake'){
    D.t+=dt; seatPos(); P.y=1.3+Math.sin(T*1.7)*0.012;
    if(D.t<3) P.pitch=lerp(-0.55,-0.04,sstep(D.t/3));
    P.roll=Math.sin(T*0.8)*0.025*Math.max(0,1-D.t/6.6);
    if(D.t>0.8&&!D.w1){ D.w1=true; say('My head…','inner',2600); }
    if(D.t>2.8&&!D.w2){ D.w2=true; say('Something was standing in the road.','inner',3000); }
    if(D.t>4.8&&!D.w3){ D.w3=true; say('What was that?','inner',2400); }
    if(D.t>6.6) startExit();
  } else if(F.cut==='exit'){
    D.t+=dt; const u=sstep(D.t/1.5);
    P.x=lerp(D.fx,D.ex,u); P.z=lerp(D.fz,D.ez,u); P.y=lerp(D.fy,1.65,u); P.pitch=lerp(D.fpitch,0,u);
    if(D.t>=1.6){
      F.cut=''; F.locked=false; F.walk=true;
      say('A glow, far up the road.','inner',3600);
      after(4.5,()=>{ if(!F.ended) say('Stay on the road. Keep moving.','inner',3000); });
    }
  }

  // talking to the old man: turn toward him and stand still
  if(F.cut==='talk'){ let da=D.ty-P.yaw; da=Math.atan2(Math.sin(da),Math.cos(da)); P.yaw+=da*Math.min(1,dt*3); P.pitch=lerp(P.pitch,0,Math.min(1,dt*3)); const d=man.g.position; man.g.rotation.y=Math.atan2(P.x-d.x,P.z-d.z); const bob=Math.sin(T*1.3)*0.04; man.head.rotation.x=bob; }
  // the van
  if(F.cut==='vboard'){
    D.t+=dt; const u=sstep(D.t/1.4), p=seatXZ(van,VSEAT,mySeat());
    P.x=lerp(D.fx,p[0],u); P.z=lerp(D.fz,p[1],u); P.y=lerp(D.fy,1.35,u); P.yaw=lerp(D.fyaw,0,u); P.pitch=lerp(D.fpitch,-0.06,u);
    if(D.t>=1.5) F.cut='vwait';
  } else if(F.cut==='vwait'){
    seatPos(); P.y=1.35; P.yaw=Math.atan2(Math.sin(P.yaw),Math.cos(P.yaw));
    if(mySeat()===0){ if(allInCar()){ F.cut='vstart'; D.t=0; sfxCrank(); netSend({t:'van',x:van.position.x,z:van.position.z,r:van.rotation.y,v:0,g:1}); } }
    else if(NET.vanM){ F.cut='vstart'; D.t=0; sfxCrank(); }
  } else if(F.cut==='vstart'){
    D.t+=dt; seatPos(); P.y=1.35; P.roll=Math.sin(T*40)*0.008; P.yaw=Math.atan2(Math.sin(P.yaw),Math.cos(P.yaw));
    if(D.t>1.35){ F.cut='van'; Vn.v=0; setEngine(0.2,0.2); say('Old engine. Rough, but it runs.','inner',3000); }
  } else if(F.cut==='van'){
    if(mySeat()===0){ if(G.auto) autoBrake(dt); else vanDrive(dt); }
    else if(NET.vanM){ const m=NET.vanM, k=1-Math.pow(0.001,dt); van.position.x+=(m.x-van.position.x)*k; van.position.z+=(m.z-van.position.z)*k; let da=m.r-van.rotation.y; da=Math.atan2(Math.sin(da),Math.cos(da)); van.rotation.y+=da*k; Vn.v=m.v; }
    vanWheel.rotation.z=lerp(vanWheel.rotation.z,mySeat()===0?Vn.st*0.9:0,Math.min(1,dt*8));
    const sp=Math.abs(Vn.v)/14; setEngine(0.14+0.1*sp,0.2+sp*0.9);
    seatPos(); P.y=1.35+Math.sin(T*24)*0.006*sp+Math.sin(T*3.1)*0.008; P.yaw=Math.atan2(Math.sin(P.yaw),Math.cos(P.yaw)); P.roll=Math.sin(T*2.2)*0.01+Math.sin(T*17)*0.004*sp;
    { const h=[-0.6,0.6], cy=van.rotation.y, cc=Math.cos(cy), ss=Math.sin(cy);
      spots.forEach((l,i)=>{ l.position.set(van.position.x+h[i]*cc-3*ss,0.9,van.position.z-h[i]*ss-3*cc); l.intensity=(G.flash||G.sedan)?1.5:0.3; l.distance=(G.flash||G.sedan)?30:8; }); }
    if(!F.vend&&Math.abs(Vn.v)>2){ F.vend=true; toast('Chapter 1 complete',true,4200); after(4.8,()=>toast('Chapter 2',true,4200)); after(2.0,()=>say('The headlights are dead. Only a faint glow on the road.','inner',3800)); after(10,()=>say('Keep to the road. Something has to be out here.','inner',3600)); }
  }

  // hands shake while holding the wire
  if(handsGroup.visible){ handsGroup.rotation.z=Math.sin(T*11)*0.03; }

  // prompt
  const pr=$('prompt');
  let txt='';
  { const wi=nearItem(); if(wi>=0) txt='E  Pick up '+IT[W[wi].t].n; else if(nearRear()) txt='E  Open the back of the van'; }
  if(!txt&&F.cut==='talk'&&TALK.on) txt='Space  Skip';
  if(txt){} else if(chasePrompt()) txt=chasePrompt(); else if(hsPrompt()) txt=hsPrompt(); else if(typeof h9Prompt==='function'&&h9Prompt()) txt=h9Prompt(); else if(nearRoadCat()) txt='E  Kneel down to the cat'; else if(townAction()) txt=townPrompt(townAction()); else if(nearDoor()) txt='Hold E  Force the door'; else if(nearFence()) txt='E  Lift the wire'; else if(nearCar()) txt='E  Get in'; else if(nearGas()) txt='E  Go inside'; else if(nearExit()) txt='E  Leave the store'; else if(nearCot()) txt='E  Lie down on the cot'; else if(aptAction()) txt=aptPrompt(aptAction()); else if(campBedNear()) txt='E  Sleep in the tent     N  Nap'; else if(campClosetNear()) txt='E  Open the closet (32 spaces)'; else if(campNear()) txt='E  Set up camp'; else if(nearHood()) txt=hoodPrompt(); else if(nearVan()) txt='E  Get in the '+(G.sedan?'car':'van')+(G.rented?'     L  Lock':''); else if(G.vl&&nearVanB()) txt='The car is locked     L  Unlock'; else if(canLeaveVan()) txt='E  Get out'; else if(nearCatPlay()) txt='C  Play with the cat'; else if(F.cut==='vwait') txt=mySeat()===0?'Waiting for the others…':'Waiting for the driver…'; else if(F.cut==='wait') txt='Waiting for the others…';
  if(txt){ pr.textContent=txt; pr.hidden=false; } else pr.hidden=true;

  chUpdate(dt);
  if(typeof huntUpdate==="function") huntUpdate(dt);
  const CY=(F.cut==='drive'||F.cut==='crash'||F.cut==='wake')?car.rotation.y:(F.cut==='van'||F.cut==='vstart'||F.cut==='vwait')?van.rotation.y:0;
  camera.position.set(P.x,P.y,P.z);
  camera.rotation.set(P.pitch,P.yaw+CY,P.roll);
  if(F.cut==='cs3') cs3Camera();
  if(GYMG.on) gymCamera();
}

/* ---------- chapter 1 sequence ---------- */
function seatXZ(V,Sx,i){ const st=Sx[i]||Sx[0], cy=V.rotation.y, c=Math.cos(cy), sn=Math.sin(cy); return [V.position.x+st[0]*c+st[1]*sn, V.position.z-st[0]*sn+st[1]*c]; }
function seatPos(){ const p=seatXZ(F.van?van:car,F.van?VSEAT:SEAT,mySeat()); P.x=p[0]; P.z=p[1]; }
function showCard(txt,red){
  if(!cineOn){ tcv.hidden=true; tcv.style.opacity=0; tvid.hidden=true; tvid.style.opacity=0; }
  cine.hidden=false; $('skipTxt').style.visibility='hidden';
  ct.textContent=txt; ct.classList.toggle('red',!!red); ct.style.opacity=1;
}
function crashNow(){
  if(D.crashed) return;
  D.crashed=true; F.cut='crash'; D.t=0; D.v=0; F.heart=false; D.cb=false;
  setEngine(0,0.2); sfxCrash(1,0); noise(1.1,'lowpass',3200,140,0.8,0.9,0); tone('sawtooth',150,28,0.9,0.45,0,0,true); tone('sine',3300,3300,5,0.035,0,0.5);
  crumple.visible=true; spots[1].intensity=0;
  const f=$('fade'); f.style.transition='none'; f.style.background='#fff'; f.style.opacity=1; void f.offsetWidth;
  after(1.4,()=>{ ghost.visible=false; showCard('What was that?',true); });
  after(3.6,()=>{ ct.style.opacity=0; });
  after(7.6,()=>{ ct.style.opacity=0; });
  after(8.8,()=>{ cine.hidden=true; $('skipTxt').style.visibility=''; ct.classList.remove('red'); startWake(); });
}
function startWake(){
  F.cut='wake'; D.t=0; smoke.visible=true; P.pitch=-0.55;
  const f=$('fade'); f.style.background='#000'; f.style.transition='opacity 3s ease'; f.style.opacity=0;
}
function startExit(){
  F.cut='exit'; D.t=0; D.fx=P.x; D.fz=P.z; D.fy=P.y; D.fpitch=P.pitch; P.yaw+=car.rotation.y;
  const cy=car.rotation.y, c=Math.cos(cy), sn=Math.sin(cy), lx=-2.7, lz=-1.0+mySeat()*0.9;
  D.ex=car.position.x+lx*c+lz*sn; D.ez=car.position.z-lx*sn+lz*c;
  sfxClick(); sfxThud(0.5,-0.4); sfxCreak(1.4,0.12);
}
function nearGas(){ return F.walk&&!F.locked&&!F.cut&&!F.ended&&(!F.keys||G.pol)&&!F.store&&Math.hypot(P.x-CH.doorX,P.z-CH.doorZ)<2.4; }
const Vn={v:0,st:0}; initWorldItems();
function toast(t,big,ms){ const el=$('toast'); el.textContent=t; el.className=big?'big':''; el.style.opacity=1; clearTimeout(toast.h); toast.h=setTimeout(()=>{ el.style.opacity=0; },ms||2600); }
function nearExit(){ return F.store&&F.keys&&!F.locked&&!F.cut&&Math.hypot(P.x-(S.x-4.8),P.z-S.z)<1.7; }
function nearVan(){ return !G.vl&&nearVanB(); }
function nearVanB(){ return !G.vgone&&!nearRear()&&F.walk&&!F.store&&!F.van&&!F.locked&&!F.cut&&Math.hypot(P.x-van.position.x,P.z-van.position.z)<3.4&&(F.keys||mySeat()!==0); }
function canLeaveVan(){ return F.cut==='van'&&(mySeat()===0?Math.abs(Vn.v)<0.8:NET.vanM&&Math.abs(NET.vanM.v)<0.8); }
function enterGas(){
  if(G.pol&&F.keys){ G.inn=true; }
  F.locked=true; F.cut='gas'; $('prompt').hidden=true; ghost.visible=false; D.watch=2;
  sfxClick(); sfxCreak(1.2,0.1); tone('sine',1568,1568,0.5,0.08,0); tone('sine',1175,1175,0.7,0.08,0,0.25);
  const f=$('fade'); f.style.background='#000'; f.style.transition='opacity 1.2s linear'; f.style.opacity=1;
  after(1.5,()=>{
    F.store=true; P.x=S.x-4.8; P.z=S.z; P.yaw=-Math.PI/2; P.pitch=0; man.g.visible=true; F.cut='';
    f.style.transition='opacity 1.6s linear'; f.style.opacity=0; F.locked=false; F.talkT=T+1.5;
  });
}
function manTalk(){
  talkBegin(); F.cut='talk'; D.t=0; D.ty=Math.atan2(-(man.g.position.x-P.x),-(man.g.position.z-P.z));
  const L=(t,txt,k)=>after(t,()=>say(txt,k||'voice',3.4));
  L(0,'Good Lord. You look like something dragged you here. Sit down, son.');
  L(4,'What happened out there?');
  L(7,'I told him about the road. The eyes. The tree. I left out the asylum.','inner');
  L(11,'Black thing with white eyes. Hm. Nobody drives that stretch at night. Not anymore.');
  L(15.5,'Your car is finished, I take it.');
  L(18.5,'I nodded.','inner');
  L(20,'Then take mine. Old van out back. Rusted through, I will not miss it. My backup.');
  L(24.5,'Here. The keys, and fifteen dollars for gas. Careful now, the brakes like to think about it.');
  after(25.5,()=>{ addItem('keys'); F.keys=true; });
  after(27.2,()=>{ ST.money+=15; drawHud(); tone('sine',1700,1700,0.08,0.07,0); tone('sine',2200,2200,0.1,0.07,0,0.07); toast('+$15',false,2200); });
  L(29.5,'And eat something. You are the color of ash.');
  after(31,()=>{ addItem('peaches'); addItem('crackers'); addItem('water'); F.hud=true; $('hud').hidden=false; toast('Health. Food. Inventory. Press 1 to 9 to use an item.'); });
  L(35,'Go on. Get wherever it is you are going. And son, keep your lights on.');
  after(39,()=>{ say('Home. Just keep driving.','inner',3200); F.cut=''; F.talked=true; TALK.on=false; saveNow(true); });
  talkEnd();
}
function nearItem(){ if(!F.walk||F.van||F.locked||F.cut||UI.open) return -1; let bi=-1,bd=1.9; W.forEach((w,i)=>{ const d=Math.hypot(P.x-w.x,P.z-w.z); if(d<bd){ bd=d; bi=i; } }); return bi; }
function rearPos(){ const cy=van.rotation.y; return [van.position.x+2.8*Math.sin(cy),van.position.z+2.8*Math.cos(cy)]; }
function nearRear(){ if(G.vgone||!F.walk||F.van||F.store||F.locked||F.cut||UI.open) return false; const r=rearPos(); return Math.hypot(P.x-r[0],P.z-r[1])<1.8; }
function toast(t,big,ms){ const el=$('toast'); el.textContent=t; el.className=big?'big':''; el.style.opacity=1; clearTimeout(toast.h); toast.h=setTimeout(()=>{ el.style.opacity=0; },ms||2600); }
function heldType(){ return ST.sel>=0?ST.bar[ST.sel]:null; }
const heldG=new THREE.Group(); camera.add(heldG); heldG.position.set(0.3,-0.27,-0.55); let heldNow='';
function updateHeld(){
  const t=heldType()||''; if(t===heldNow) return; heldNow=t;
  while(heldG.children.length) heldG.remove(heldG.children[0]);
  if(t){ const d=IT[t].d, m=sb(F1(IT[t].c),d[0]*1.6,d[1]*1.6,d[2]*1.6,0,0,0,heldG); m.rotation.set(0.3,0.5,0); }
}
function drawHud(){
  $('moneyD').textContent='MONEY  $'+ST.money+(G.rented?'   DAY '+(G.nights+1)+(G.nights>=1?'   '+fmtClock():'')+'   RENT $5/DAY'+(G.owed?'   OWED $'+G.owed*5:''):''); $('torchD').textContent=hasItem('torch')?'LIGHT '+(G.torchOn?'ON':'OFF')+'  '+Math.ceil(G.torchCharge)+'%':'';
  $('hpi').style.width=ST.hp+'%'; $('fdi').style.width=ST.food+'%'; $('statD').textContent=fitText(); $('hpi').style.width=ST.hp/maxHp()*100+'%'; $('hpi').parentNode.style.width=1.8*maxHp()+'px'; $('sti').parentNode.style.width=1.8*maxSta()+'px';
  $('inv').innerHTML=ST.bar.map((t,i)=>'<span class="slot'+(ST.sel===i?' sel':'')+'"><b>'+(i+1)+'</b> '+(t?IT[t].n:'—')+'</span>').join('');
  updateHeld();
}
function dropItem(t){
  const x=P.x-Math.sin(P.yaw)*1.0, z=P.z-Math.cos(P.yaw)*1.0, id=(NET.id||0)+'_'+(++D.wid||(D.wid=1));
  addWI({id:id,t:t,x:x,y:0.03,z:z}); netSend({t:'wi',op:'add',id:id,i:t,x:x,y:0.03,z:z});
}
function addItem(t){
  let a=ST.bar.indexOf(null); if(a>=0) ST.bar[a]=t; else { a=ST.bag.indexOf(null); if(a>=0) ST.bag[a]=t; else { dropItem(t); toast('No room. Dropped: '+IT[t].n); return; } }
  sfxClick(); tone('sine',1400,1400,0.12,0.07,0); tone('sine',1850,1850,0.15,0.07,0,0.09);
  if(!F.hud){ F.hud=true; $('hud').hidden=false; setTimeout(()=>toast('1 to 3 hold an item. Click uses it, Q drops it, I opens your inventory.',false,5200),1800); }
  else toast('Received: '+IT[t].n,false,1800);
  drawHud();
}
function pickItem(k){ const w=W[k]; const t=w.t, id=w.id; if(t!=='cash'&&ST.bar.indexOf(null)<0&&ST.bag.indexOf(null)<0){ toast('Your pockets are full.'); return; } rmWI(k); netSend({t:'wi',op:'del',id:id}); if(t==='cash'){ getCash((w.amt||0)*(NET.on?2:1)); if(w.bm) bmGot(w); } else { addItem(t); if(NET.on&&t!=='gps'&&t!=='flash'&&t!=='keys') addItem(t); ch2Picked(t); } }
function selSlot(i){ ST.sel=ST.sel===i?-1:i; drawHud(); sfxClick(); }
function dropHeld(){ const t=heldType(); if(!t||F.cut||!F.walk) return; ST.bar[ST.sel]=null; dropItem(t); drawHud(); noise(0.12,'lowpass',500,200,0.8,0.1,0); }
function useHeld(){
  const t=heldType(); if(!t||!F.hud||MG.on||UI.open) return; const d=IT[t];
  if(t==='phone'){ openPhone(); return; }
  if(t==='torch'){ torchToggle(); return; }
  if(t==='battery'){ torchBattery(); return; }
  if(t==='charger'){ toast('It needs a wall socket. The rented house has one.',false,2600); return; }
  if(t==='cattreat'){ toast('Treats for the cat.',false,1800); return; }
  if(t==='axe'){ huntSwing(); return; }
  if(IT[t].v){ toast(IT[t].n+': worth about $'+IT[t].v+'. Someone might buy it.',false,2600); return; }
  if(t==='gps'||t==='flash'){ toast('Wire it in at the front of the van, under the hood.',false,2400); return; }
  heldG.position.y=-0.2;
  if(t==='keys'){ tone('triangle',1300,900,0.15,0.06,0); return; }
  ST.food=Math.min(100,ST.food+d.f); ST.hp=Math.min(maxHp(),ST.hp+d.h); ST.bar[ST.sel]=null;
  noise(0.3,'bandpass',900,500,0.8,0.12,0); toast(d.f?(d.h?'Ate '+d.n.toLowerCase()+'.':'Ate '+d.n.toLowerCase()+'.'):'Used '+d.n.toLowerCase()+'.',false,1500); drawHud();
}
function syncVan(){ netSend({t:'vs',s:VS}); }
function renderInv(){
  [['gHot',ST.bar],['gBag',ST.bag],['gVan',VS],['gCl',G.cl]].forEach(g=>{ const el=$(g[0]); el.textContent=''; g[1].forEach((t,i)=>{ const b=document.createElement('button'); b.className='btn sm'; b.type='button'; b.textContent=(g[0]==='gHot'?(i+1)+' ':'')+(t?IT[t].n:'—'); b.onclick=()=>{ const o=g[1][i]; g[1][i]=UI.cur; UI.cur=o||null; if(g[0]==='gVan') syncVan(); drawHud(); renderInv(); }; el.appendChild(b); }); });
  $('invCur').textContent=UI.cur?'In hand: '+IT[UI.cur].n:'';
  { const vm=$('vanMats'); if(vm){ const mk=Object.keys(G.mats||{}); vm.textContent=mk.length?'Supplies in the car: '+mk.map(id=>((HS.items[id]||{}).n||id)+' x'+G.mats[id]).join(', '):''; } }
}
function openInv(van,cl){ if(UI.open) return; UI.open=true; UI.van=van; $('vanBox').hidden=!van; $('clBox').hidden=!cl; $('invUI').hidden=false; try{ document.exitPointerLock(); }catch(e){} renderInv(); sfxClick(); }
function closeInv(){ if(!UI.open) return; if(UI.cur){ const t=UI.cur; UI.cur=null; addItem(t); } UI.open=false; PH.on=false; $('invUI').hidden=true; $('alertBox').hidden=true; $('phoneUI').hidden=true; $('pawn').hidden=true; $('catUI').hidden=true; $('napUI').hidden=true; lockMouse(); sfxClick(); }


