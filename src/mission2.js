/* ================= Mission 2: "Brunch" (Andres, the diner, the ambush, the alley, the roommate) ================= */
let m2=store.get('passed2')?'done':null, m2T=0, m2line=0, dinerOpen=false, gunner=null, smg=null, andy=null, mate=null, cine=0, crash=null, passers=null, mateMode=Math.random()<0.5?0:1, wasIn=false;
const dlg=el('dlg'); style.textContent+=`
#dlg{position:fixed;z-index:30;left:50%;bottom:96px;transform:translateX(-50%);width:min(640px,88vw);background:#0d0b09e8;border:2px solid #e8b339;border-radius:12px;color:#fff;font:19px system-ui;padding:14px 18px;display:none}
#dlg b{display:block;color:#e8b339;font-size:14px;margin-bottom:4px} #dlg small{display:block;text-align:right;opacity:.6;font-size:12px}`;

/* ---- a building you can walk into: local coordinates in model units ---- */
function frameOf(group,k){ group.updateMatrixWorld(true);
  return { w:(x,z,y)=>group.localToWorld(new THREE.Vector3(x*k,y||0,z*k)), l:(x,z)=>{ const v=group.worldToLocal(new THREE.Vector3(x,0,z)); return [v.x/k,v.z/k]; } }; }
function box(parent,k,x0,x1,y0,y1,z0,z1,c){ const m=new THREE.Mesh(new THREE.BoxGeometry((x1-x0)*k,(y1-y0)*k,(z1-z0)*k),new THREE.MeshLambertMaterial({color:c,emissive:c,emissiveIntensity:0.12}));
  m.position.set((x0+x1)/2*k,(y0+y1)/2*k,(z0+z1)/2*k); parent.add(m); return m; }

/* ---- the diner ---- */
const DK=0.058, DF=-36, dinerGroup=new THREE.Group();   // DF = the floor inside; the model's thick base ends up under the street
dinerGroup.position.set(DINER[0],0.14,DINER[1]); dinerGroup.rotation.y=DINER[2]; scene.add(dinerGroup);
const DI=frameOf(dinerGroup,DK), dHinge=new THREE.Group(); dHinge.position.set(-21*DK,0,80*DK); dinerGroup.add(dHinge);
ASSET.load('diner').then(src=>{ let mesh; src.updateMatrixWorld(true); src.traverse(o=>{ if(o.isMesh) mesh=o; });
  const geo=mesh.geometry.clone().applyMatrix4(mesh.matrixWorld), pos=geo.attributes.position, idx=geo.index.array, keep=[], leaf=[];
  for(let i=0;i<idx.length;i+=3){ let x=0,y=0,z=0; for(let k=0;k<3;k++){ x+=pos.getX(idx[i+k])/3; y+=pos.getY(idx[i+k])/3; z+=pos.getZ(idx[i+k])/3; }
    (z>70&&x>-21&&x<-3&&y>DF+1&&y<-4?leaf:keep).push(idx[i],idx[i+1],idx[i+2]); }
  const mat=new THREE.MeshLambertMaterial({map:mesh.material.map,emissive:0x333333,emissiveMap:mesh.material.map,side:THREE.DoubleSide});
  const part=ids=>{ const g=geo.clone(); g.setIndex(ids); const m=new THREE.Mesh(g,mat); m.scale.setScalar(DK); m.position.y=-DF*DK; m.frustumCulled=false; return m; };
  dinerGroup.add(part(keep)); const d=part(leaf); d.position.x=21*DK; d.position.z=-80*DK; dHinge.add(d); });
ASSET.load('roof').then(src=>{ let mesh; src.updateMatrixWorld(true); src.traverse(o=>{ if(o.isMesh) mesh=o; });
  const g=mesh.geometry.clone().applyMatrix4(mesh.matrixWorld); g.computeBoundingBox();
  const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:mesh.material.map,emissive:0x333333,emissiveMap:mesh.material.map,side:THREE.DoubleSide}));
  m.scale.set(DK*182/190,DK,DK*182/190); m.position.set(0,(19-DF-g.boundingBox.min.y)*DK,-5.5*DK); dinerGroup.add(m); });
{ const T=-4-DF;
  box(dinerGroup,DK,-24,-20,0,T+3,73,86,0x5a2b25); box(dinerGroup,DK,-4,0,0,T+3,73,86,0x5a2b25); box(dinerGroup,DK,-20,-4,T-2,T+3,73,86,0x5a2b25);
  const s=sign('EAT AT THE DINER',5.6,0.8,'#f3d27a','#7a2320'); s.position.set(-6*DK,(33-DF)*DK,86.5*DK); dinerGroup.add(s);
  const lot=new THREE.Mesh(new THREE.PlaneGeometry(16,9),new THREE.MeshLambertMaterial({color:0x6d6a66})); lot.rotation.x=-Math.PI/2; lot.position.set(0,-0.04,85*DK+4.4); dinerGroup.add(lot); }
function sign(text,w,h,fg,bg){ const c=document.createElement('canvas'); c.width=512; c.height=Math.round(512*h/w); const g=c.getContext('2d'); g.fillStyle=bg; g.fillRect(0,0,c.width,c.height); g.fillStyle=fg; g.font='bold '+Math.round(c.height*0.6)+'px Georgia'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(text,c.width/2,c.height/2,c.width-20);
  return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)})); }
const D_FURN=[[-81,0,-89,-14],[0,25,-89,-30],[25,37,-89,-45],[37,48,-89,-70],[-81,-59,0,34],[57,82,-71,35],[50,82,-89,-71],[-49,9,-12,-5],[14,22,-24,-18]];
const dDoor=DI.w(-12,81), dOut=DI.w(-12,118), seatA=DI.w(69,-14), seatMe=DI.w(69,17), booth=DI.w(52,6);
const inDiner=(x,z)=>{ const [a,b]=DI.l(x,z); return a>-83&&a<83&&b>-91&&b<77; };

/* ---- the alley behind the road back to the motel ---- */
const alleyGroup=new THREE.Group(); alleyGroup.position.set(ALLEY.x,0,ALLEY.z); alleyGroup.rotation.y=ALLEY.yaw; scene.add(alleyGroup);   // local +z points out to the road
const AL=frameOf(alleyGroup,1), A_WALLS=[[-13,-4.2,-20,14],[4.2,13,-20,14],[-4.2,4.2,-20,-16]];
{ const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d'); g.fillStyle='#6e3b30'; g.fillRect(0,0,128,128); g.fillStyle='#8a4c3b';
  for(let y=0;y<16;y++) for(let x=-1;x<4;x++) g.fillRect(x*32+(y%2)*16+1,y*8+1,30,6);
  const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(5,3); const m=new THREE.MeshLambertMaterial({map:t});
  for(const w of A_WALLS){ const h=w===A_WALLS[2]?7:9.5, b=new THREE.Mesh(new THREE.BoxGeometry(w[1]-w[0],h,w[3]-w[2]),m); b.position.set((w[0]+w[1])/2,h/2,(w[2]+w[3])/2); alleyGroup.add(b); }
  for(const [x,z] of [[-3.4,-12],[3.4,-4]]) box(alleyGroup,1,x-0.7,x+0.7,0,1.4,z-1.1,z+1.1,0x2f5a3c);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(8.4,36),new THREE.MeshLambertMaterial({color:0x55524e})); floor.rotation.x=-Math.PI/2; floor.position.set(0,0.08,-1); alleyGroup.add(floor); }
const alleyMouth=AL.w(0,14);

/* walls and furniture for the diner and the alley; null = somewhere else */
function m2Hit(x,z,r){
  let [a,b]=AL.l(x,z); if(Math.abs(a)<14+r&&b>-21-r&&b<15+r) return A_WALLS.some(w=>a>w[0]-r&&a<w[1]+r&&b>w[2]-r&&b<w[3]+r);
  [a,b]=DI.l(x,z); const R=Math.min(r,0.3)/DK; if(a<-90-R||a>89+R||b<-96-R||b>85+R) return null;
  if(dinerOpen&&b>66&&a>-19&&a<-5) return false;
  if(a>81-R||a<-81+R||b<-89+R||b>76-R) return true;
  return D_FURN.some(f=>a>f[0]-R*0.6&&a<f[1]+R*0.6&&b>f[2]-R*0.6&&b<f[3]+R*0.6); }

/* ---- people poses ---- */
function sit(p,y){ p.g.position.y=y; for(const s of ['Right','Left']){ point(p,s+'UpLeg',s+'Leg',V3(0,1,-0.05)); point(p,s+'Leg',s+'Foot',V3(0,0.05,-1)); } }
const andresLook=()=>look('mako',0x1c1c1e,0x26262a);

/* ---- story ---- */
const TALK=[['Andres','You came. Sit. Get something, it\'s brunch.'],['You','You flew off in my plane. Talk.'],['Andres','Anna and Solomon got caught. Richard flipped on them.'],['You','Richard did? And what about you?'],
  ['Andres','He didn\'t give them my name. We\'ve been best friends since we were born.'],['You','And the money?'],['Andres','I\'ve got a piece of it. Most of it is lost.'],['Andres','Let me stay with you. Just until the police are gone.'],
  ['You','You want me to hide you. With what\'s left of the money. No.'],['Andres','Listen. It isn\'t gone, it\'s encrypted. Richard is hacking back into the systems. Slowly, but he\'s close.'],['You','...Alright. You can stay.']];
const WARN=[['You','If that ever happens again, you\'re not welcome inside anymore.'],['Andres','Fair. It won\'t. I\'ll call Richard.']];
let talking=null;
function say(lines,done){ talking={lines,i:0,done}; showLine(); armed=false; for(const k in K) K[k]=0; }
function showLine(){ const [who,t]=talking.lines[talking.i]; dlg.style.display='block'; dlg.innerHTML='<b>'+who.toUpperCase()+'</b>'+t+'<small>Press 1 or E</small>'; SFX.tap(); }
function nextLine(){ if(++talking.i<talking.lines.length) return showLine(); const d=talking.done; talking=null; dlg.style.display='none'; d(); }
addEventListener('keydown',e=>{ if(talking&&!e.repeat&&e.code==='Digit1') nextLine(); });

function goal(t,line){ objective(objEl,t); if(line!==undefined) lineEl.innerHTML=line; }
function carAt(p,yaw){ const g=ASSET.car(null); g.position.set(p.x,0,p.z); g.rotation.y=yaw; scene.add(g); left.push(g); return g; }
function startM2(){ m2='drive'; m2dest={x:dDoor.x,z:dDoor.z,name:'The diner'};
  message('Andres','It\'s Andres. I need to tell you something. Not on the phone. Meet me at the diner. Brunch.');
  if(!parked&&!left.some(g=>g.position.distanceTo(PARK)<25)) carAt(PARK,motelAng);
  andy=make(seatA.x,seatA.z,andresLook()); andy.g.rotation.y=DINER[2];
  goal('Drive to the *diner* and meet *Andres*. (*G* for GPS)'); }

function endTalk(){ m2='return'; m2dest=null; path=null; sitting=false; me.g.position.copy(DI.w(40,45)); me.g.position.y=0; andy.g.position.copy(DI.w(30,55)); goal('Drive back to the *motel* with *Andres*.','Andres: "Your place. Let\'s go."'); }
let sitting=false, dinerIn=false;

function ambush(){ m2='chase'; m2T=0; m2hold=true; clearUnits(); setStars(4); const f=fwd();
  for(let i=0;i<4;i++){ newUnit(); const u=units[i], r=nearestRoad(ride.position.x-f[0]*(30+i*14),ride.position.z-f[1]*(30+i*14)); u.car.position.set(r.x+(i%2?3:-3),0,r.z); u.car.rotation.y=head; u.v=Math.max(20,spd); }
  SFX.siren(); goal('*Lose* the cops! Hold *C* to look back.','Andres: "Shit! They must\'ve known we were here. Floor it!"');
  gunner=make(0,0,andresLook()); smg=new THREE.Group(); const k=new THREE.MeshLambertMaterial({color:0x1b1b1d});
  for(const [w,h,d,y,z] of [[0.09,0.13,0.46,0,0.1],[0.06,0.24,0.08,-0.17,0.04],[0.04,0.04,0.2,0.02,0.4]]){ const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),k); b.position.set(0,y,z); smg.add(b); }
  const fl=new THREE.Mesh(new THREE.SphereGeometry(0.11,6,4),new THREE.MeshBasicMaterial({color:0xffd060})); fl.position.z=0.56; fl.visible=false; smg.add(fl); smg.userData.f=fl; scene.add(smg); }
function noGunner(){ if(gunner){ scene.remove(gunner.g); scene.remove(smg); gunner=null; } }

/* Andres leans out of the passenger window and sprays the nearest police car */
let burst=0;
function gunnerUpdate(dt){
  if(!gunner) return; const on=mode==='car'&&(m2==='chase'||m2==='alley'); gunner.g.visible=smg.visible=on; if(!on) return;
  let t=null, bd=80; for(const u of units){ if(u.dead) continue; const d=u.car.position.distanceTo(ride.position); if(d<bd){bd=d;t=u;} }
  const r=[Math.cos(head),-Math.sin(head)], g=gunner.g; g.position.set(ride.position.x+r[0]*1.25,0.05,ride.position.z+r[1]*1.25);
  for(const s of ['Left','Right']){ const leg=bone(gunner,s+'UpLeg'); if(leg) leg.scale.setScalar(0.01); }   // his legs are inside the car
  const at=t?t.car.position:V3(ride.position.x+Math.sin(head)*20,ride.position.z+Math.cos(head)*20); face(gunner,at); g.updateMatrixWorld(true);
  point(gunner,'RightArm','RightForeArm',V3(-0.15,1,-0.05)); point(gunner,'RightForeArm','RightHand',V3(0.1,1,0)); point(gunner,'LeftArm','LeftForeArm',V3(0.25,0.8,-0.45)); point(gunner,'LeftForeArm','LeftHand',V3(-0.7,0.7,0.1));
  const h=bone(gunner,'RightHand'); if(h){ h.getWorldPosition(smg.position); smg.rotation.y=g.rotation.y; }
  burst=(burst+dt)%1.5; const firing=t&&burst<0.7&&m2==='chase'; smg.userData.f.visible=firing&&Math.floor(performance.now()/60)%2===0; if(firing&&Math.floor(burst*9)!==Math.floor((burst-dt)*9)) SFX.shot(0.35);
}

/* the tyre goes: that car swerves into the one beside it */
function blowTyre(){
  const alive=units.filter(u=>!u.dead).sort((a,b)=>a.car.position.distanceTo(ride.position)-b.car.position.distanceTo(ride.position)); if(alive.length<2) return false;
  const [a,b]=alive, f=fwd(), r=[-f[1],f[0]];
  a.car.position.set(ride.position.x-f[0]*16-r[0]*3,0,ride.position.z-f[1]*16-r[1]*3); b.car.position.set(ride.position.x-f[0]*22+r[0]*3.5,0,ride.position.z-f[1]*22+r[1]*3.5); a.car.rotation.y=b.car.rotation.y=head;
  a.dead=b.dead=true; a.fall=b.fall=1; alive.slice(2).forEach(u=>u.stun=14);
  crash={a,b,t:0,from:a.car.position.clone(),to:b.car.position.clone().add(V3(-r[0]*2,-r[1]*2)),smoke:[]}; cine=3.4; SFX.shot(); SFX.skid(); lineEl.textContent='Andres: "Got his tyre! Watch this."'; return true;
}
function crashUpdate(dt){ const c=crash; c.t+=dt; const u=Math.min(1,c.t/1.2);
  c.a.car.position.lerpVectors(c.from,c.to,u*u); c.a.car.rotation.y=head-u*2.2;
  if(u===1&&!c.hit){ c.hit=true; SFX.crash(); lineEl.textContent='Andres: "They\'re in shock. Now! Into that alley!"'; const m=new THREE.MeshBasicMaterial({color:0x444444,transparent:true,opacity:0.6});
    for(let i=0;i<10;i++){ const s=new THREE.Mesh(new THREE.SphereGeometry(0.5,6,5),m); s.position.copy(c.to).lerp(c.b.car.position,Math.random()); s.userData.o=Math.random()*3; scene.add(s); c.smoke.push(s); } }
  if(c.hit){ c.b.car.rotation.y=head+Math.min(1.1,(c.t-1.2)*3); c.smoke.forEach(s=>{ const k=(c.t*0.8+s.userData.o)%3; s.position.y=1+k; s.scale.setScalar(0.6+k*0.5); }); } }
/* while the crash plays the driving pauses and the camera looks back */
function m2Cine(dt){
  if(cine<=0) return false; cine-=dt; crashUpdate(dt); const f=fwd(), p=ride.position;
  camera.position.set(p.x+f[0]*3-f[1]*6,4.6,p.z+f[1]*3+f[0]*6); camera.lookAt(p.x-f[0]*17,0.8,p.z-f[1]*17); camera.updateMatrixWorld(); gunnerUpdate(dt); cull(p); DRIVE.set(60,0.04);
  if(!window.__norender){ radar(p); renderer.render(scene,camera); }
  if(cine<=0){ m2='alley'; m2T=0; snap=true; m2dest={x:alleyMouth.x,z:alleyMouth.z,name:'The alley'}; gpsOn=true; gpsEl.style.display='block'; gpsEl.style.pointerEvents='none'; path=route(p.x,p.z,alleyMouth.x,alleyMouth.z); goal('Duck into the *alley* and *stop*.'); }
  return true;
}
/* the rest of them drive straight past */
function startHide(){ m2='hide'; m2T=0; clearUnits(); gpsOn=false; path=null; gpsEl.style.display='none'; goal('Stay still until they\'re *gone*.','Andres: "Kill the noise. Don\'t move."');
  const out=[Math.sin(ALLEY.yaw),Math.cos(ALLEY.yaw)], along_=[ALLEY.ux,ALLEY.uz]; passers=[0,1,2].map(i=>{ const g=makePolice(); g.userData.s=-60-i*22; g.rotation.y=Math.atan2(-along_[0],-along_[1]); g.userData.base=[alleyMouth.x+out[0]*9,alleyMouth.z+out[1]*9]; return g; }); SFX.siren(); }
function passUpdate(dt){ for(const g of passers){ g.userData.s+=30*dt; const [x,z]=g.userData.base; g.position.set(x+ALLEY.ux*g.userData.s,0,z+ALLEY.uz*g.userData.s); const on=Math.floor(performance.now()/180)%2; g.userData.l[0].visible=!!on; g.userData.l[1].visible=!on; } }

function passM2(){ m2='done'; store.set('passed2',1); save(); goal('',''); doneEl.style.display='grid'; document.exitPointerLock&&document.exitPointerLock();
  doneEl.innerHTML='<big>MISSION PASSED</big><div>Brunch. Andres lives here now.</div><div><button onclick="this.closest(\'#done\').style.display=\'none\'">Continue</button><button onclick="location.hash=\'mission2\';location.reload()">Replay mission 2</button></div>'; }

/* E at the diner; returns true when it did something */
function m2Use(){
  if(talking){ nextLine(); return true; }
  if(cine>0) return true;
  if(mode!=='foot') return false;
  if(near(dDoor,2.4)){ if(!m2){ lineEl.textContent='The diner. You have no reason to go in yet.'; return true; } const [a,b]=DI.l(me.g.position.x,me.g.position.z);
    if(dinerOpen&&a>-24&&a<0&&b>68&&b<96){ lineEl.textContent='Step out of the doorway to close it.'; return true; } dinerOpen=!dinerOpen; SFX.door(); return true; }
  if(m2==='drive'&&near(booth,2.6)){ m2='talk'; sitting=true; me.g.position.set(seatMe.x,0,seatMe.z); me.g.rotation.y=DINER[2]+Math.PI; goal(''); say(TALK,endTalk); return true; }
  return false;
}
/* busted or wasted during the chase: try again from the diner */
function m2Respawn(){
  if(!['return','chase','alley','hide'].includes(m2)) return false;
  clearWanted(); noGunner(); if(passers){ passers.forEach(g=>scene.remove(g)); passers=null; } if(crash){ crash.smoke.forEach(s=>scene.remove(s)); crash=null; } m2hold=false; cine=0;
  m2='return'; m2dest=null; path=null; gpsOn=false; gpsEl.style.display='none'; ride=null; dinerOpen=false;
  onFoot(dOut.x,dOut.z); head=DINER[2]; carAt(DI.w(60,150),DINER[2]+Math.PI/2); andy.g.position.set(dOut.x+1.2,0,dOut.z); goal('Get in a car and drive back to the *motel*.','Try again. Andres is waiting.'); snap=true; return true;
}

function m2Update(dt,o){
  m2T+=dt; dHinge.rotation.y+=((dinerOpen?-1.75:0)-dHinge.rotation.y)*Math.min(1,dt*6);
  const inD=mode==='foot'&&inDiner(me.g.position.x,me.g.position.z); dinerIn=inD;
  if(!m2){ if(step==='end'&&!stars&&doneEl.style.display!=='grid'){ if(m2T>8) startM2(); } else m2T=0; }
  if(m2==='drive'){ sit(andy,0.07); if(mode==='foot'&&inD) goal('Sit down with *Andres*. Press *E* at his booth.'); else if(mode==='foot'&&near(dDoor,12)) goal('Press *E* to open the *door* and go in.'); }
  if(m2==='talk'){ sit(andy,0.07); sit(me,0.07); }
  /* Andres walks with you, and gets in when you drive */
  if(andy&&(m2==='return'||m2==='home')){ andy.g.visible=mode==='foot'; andy.g.position.y=0;
    if(mode!=='foot') andy.g.position.set(o.x,0,o.z); else { const d=andy.g.position.distanceTo(me.g.position); if(d>25) andy.g.position.set(me.g.position.x+1.2,0,me.g.position.z); else if(d>1.9) walk(andy,me.g.position,dt,d>5?7:3.4); } }
  if(m2==='return'&&mode==='car'&&o.distanceTo(dDoor)>70) ambush();
  if(m2==='chase'){ andy.g.visible=false; if(mode==='car'&&m2T>20&&cine<=0&&!blowTyre()) m2T=8; if(units.every(u=>u.dead)&&cine<=0){ for(let i=0;i<2;i++) newUnit(); } }
  if(m2==='alley'){ andy.g.visible=false; const [a,b]=AL.l(o.x,o.z); if(Math.abs(a)<4.2&&b<9&&b>-16&&Math.abs(spd)<3) startHide(); }
  if(m2==='hide'){ andy.g.visible=false; passUpdate(dt); const [a,b]=AL.l(o.x,o.z); if(Math.abs(a)>5||b>13){ lineEl.textContent='Andres: "Are you crazy? Stay in the alley!"'; m2T=Math.min(m2T,2); }
    if(m2T>10){ passers.forEach(g=>scene.remove(g)); passers=null; if(crash){ crash.smoke.forEach(s=>scene.remove(s)); crash=null; } clearWanted(); noGunner(); m2hold=false; m2='home'; m2dest=null; andy.g.position.set(o.x,0,o.z); goal('Drive back to the *motel*.','No more sirens. They\'re gone.'); } }
  if(m2==='home'){ if(mode==='foot'&&near(motelDoor,45)) goal('Go *inside* with *Andres*.'); if(inRoom){ m2='warn'; andy.g.position.copy(rw(20,30)); andy.g.visible=true; face(andy,me.g.position); goal(''); say(WARN,passM2); } }
  if(m2==='warn') andy.g.visible=true;
  gunnerUpdate(dt);
  if(m2==='done') roommate(dt);
}
/* from now on Andres is in your room: asleep, or on the phone to Richard */
function roommate(dt){
  if(!mate){ mate={p:andy||make(0,0,andresLook()),prop:phoneProp(),t:0}; andy=mate.p; }
  const here=mode==='foot'&&!inDiner(me.g.position.x,me.g.position.z)&&insideRoom(me.g.position.x,me.g.position.z);
  if(wasIn&&!here&&me.g.position.distanceTo(doorOut)>3){ mateMode^=1; wasIn=false; } if(here) wasIn=true;
  const g=mate.p.g, yaw=roomGroup.rotation.y; g.visible=me.g.position.distanceTo(bed)<60||ride&&ride.position.distanceTo(bed)<60; g.rotation.order='YXZ'; g.children.forEach(c=>{ if(c.isMesh&&c.geometry.type==='PlaneGeometry') c.visible=!mateMode; });
  if(mateMode){ g.position.copy(rw(-25,-24,1.22)); g.rotation.set(-Math.PI/2,yaw,0); mate.prop.visible=false; }
  else { const s=rw(62,18); g.position.set(s.x,0,s.z); g.rotation.set(0,yaw-Math.PI/2,0); sit(mate.p,-0.32); mate.prop.visible=g.visible; posePhone({who:{p:mate.p},prop:mate.prop}); }
  if(here&&(mate.t+=dt)>7){ mate.t=0; const L=mateMode?['Andres: "Zzz... not the blue bag..."']:['Andres: "Richard, how close are you?"','Andres: "No. Don\'t trip the alarm. Slow is fine."','Andres: "He left the other account open? Get in there."']; lineEl.textContent=L[Math.random()*L.length|0]; }
}
window.__m2={get m2(){return m2},set m2(v){m2=v},startM2,ambush,DI,AL,dDoor,dOut,booth,alleyMouth,get talking(){return talking},get cine(){return cine},m2Cine,get dinerOpen(){return dinerOpen},get andy(){return andy},get mateMode(){return mateMode}};
