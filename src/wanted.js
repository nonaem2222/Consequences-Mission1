/* ================= pistol, witnesses, police, health, motel room, parking ================= */
const AMMO_START=50, store={get(k){try{return JSON.parse(localStorage.getItem('consq_'+k))}catch(e){return null}}, set(k,v){try{localStorage.setItem('consq_'+k,JSON.stringify(v))}catch(e){}}};
let ammo=AMMO_START, armed=false, stars=0, hp=100, kills=0, hidden=0, hurtT=9, pitch=0, inRoom=false, down=0, busted=0, shotT=0;
const units=[], callers=[], extras=[];
const hud2=el('wh','hud'), cross=el('cross','hud','+'), fade=el('fade'), pain=el('pain');
style.textContent+=`
#wh{right:20px;top:50px;text-align:right;font-size:18px}
#wh .s{font-size:28px;letter-spacing:3px;color:#ffd54a} #wh .s.off{color:#0006}
#wh .hp{width:170px;height:9px;background:#0008;border:2px solid #000;margin:4px 0 4px auto} #wh .hp i{display:block;height:100%;background:#4fc25a}
#cross{left:50%;top:50%;transform:translate(-50%,-50%);font-size:26px;display:none}
.call{position:fixed;z-index:18;transform:translate(-50%,-100%);font:18px system-ui;text-align:center;pointer-events:none;text-shadow:0 1px 3px #000;color:#fff}
.call b{display:block;width:54px;height:7px;background:#0009;border:1px solid #000} .call b i{display:block;height:100%;background:#ff5a4a}
#fade{position:fixed;inset:0;z-index:45;display:none;place-content:center;background:#000d;color:#fff;font:52px Impact,system-ui;text-align:center}
#pain{position:fixed;inset:0;z-index:17;pointer-events:none;box-shadow:inset 0 0 140px #c00;opacity:0}`;

/* ---- the pistol (from the prologue) ---- */
const gun=new THREE.Group(); gun.visible=false;
ASSET.load('pistol').then(src=>{ const t=new THREE.TextureLoader().load(GROUND.pistol); t.flipY=false;
  const m=src.clone(); m.traverse(o=>{ if(o.isMesh) o.material=new THREE.MeshLambertMaterial({map:t}); }); m.rotation.y=Math.PI/2; m.scale.setScalar(0.3); gun.add(m); });
me.g.add(gun);
const phoneProp=()=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(0.07,0.15,0.03),new THREE.MeshBasicMaterial({color:0x111111})); scene.add(m); return m; };

/* ---- posing bones on top of the walk/idle animation ---- */
const bone=(p,n)=>{ let r; if(p.rig) p.rig.model.traverse(o=>{ if(!r&&o.isBone&&o.name.endsWith(n)) r=o; }); return r; };
const Q1=new THREE.Quaternion(), Q2=new THREE.Quaternion(), A3=new THREE.Vector3(), B3=new THREE.Vector3();
function point(p,name,child,dir){ const b=bone(p,name), c=bone(p,child); if(!b||!c) return; p.g.updateMatrixWorld(true);
  b.getWorldPosition(A3); c.getWorldPosition(B3).sub(A3).normalize(); Q1.setFromUnitVectors(B3,dir.clone().normalize().applyQuaternion(p.g.getWorldQuaternion(Q2)));
  b.parent.getWorldQuaternion(Q2); b.quaternion.premultiply(Q2).premultiply(Q1).premultiply(Q2.invert()); b.updateMatrixWorld(true); }
function posePhone(c){ const p=c.who.p; point(p,'RightArm','RightForeArm',V3(-0.35,0.35,-0.75)); point(p,'RightForeArm','RightHand',V3(0.3,-0.15,0.9));
  const h=bone(p,'RightHand'); if(h){ h.getWorldPosition(c.prop.position); c.prop.position.y+=0.06; c.prop.rotation.y=p.g.rotation.y; } }

/* ---- witnesses ---- */
function sees(a,b,range){ const d=Math.hypot(b.x-a.x,b.z-a.z); if(d>range) return false; for(let k=3;k<d-2;k+=3) if(hit(a.x+(b.x-a.x)*k/d,a.z+(b.z-a.z)*k/d,0)) return false; return true; }
const people=()=>peds.concat(extras), pg=w=>w.car?w.t.g:w.p.g;
function startCall(who,level){ if(who.dead) return; let c=callers.find(c=>c.who===who); if(c){ c.level=Math.max(c.level,level); return; }
  who.busy=true; c={who,level,t:0,len:6,prop:who.car?null:phoneProp(),ui:el('','call','📞<b><i></i></b>')}; callers.push(c); SFX.tap(); }
function endCall(c){ const i=callers.indexOf(c); if(i<0) return; callers.splice(i,1); c.ui.remove(); if(c.prop) scene.remove(c.prop); if(!c.who.dead) c.who.busy=false; }
/* something bad happened at `at`; chance = how likely each onlooker is to call */
function crime(level,at,chance,except){
  if(stars>0||units.some(u=>u.officer&&u.officer.g.visible&&!u.dead&&sees(u.officer.g.position,at,60))){ setStars(level); return; }
  if(inRoom) return;
  people().forEach(w=>{ if(w!==except&&!w.dead&&w.p.g.visible&&sees(w.p.g.position,at,40)&&Math.random()<chance) startCall(w,level); });
  traffic.forEach(t=>{ if(t!==except&&!t.dead&&t.g.visible&&sees(t.g.position,at,38)&&Math.random()<chance*0.7){ t.car=true; t.t=t; startCall(t,level); } });
}
function setStars(n){ if(n>stars){ stars=n; SFX.siren(); hidden=0; lineEl.textContent=['','Police are looking for you.','Armed response.','Every unit: shoot on sight.','Four stars. They want you badly.'][n]; } }

/* ---- hurting people ---- */
function hurt(w,dmg,isCop){
  if(w.dead) return; w.hp=(w.hp===undefined?(isCop?3:2):w.hp)-dmg;
  const at=pg(w).position.clone();
  const c=callers.find(c=>c.who===w); if(c) endCall(c);
  if(w.hp<=0){ w.dead=true; w.busy=true; w.fall=0; kills++; SFX.crash();
    crime(isCop||kills>=3?3:2,at,1,w); }
  else { crime(isCop?3:1,at,1,w); if(!isCop) startCall(w,1); }
}
function revive(w){ w.dead=false; w.busy=false; w.hp=undefined; if(w.p){ w.p.g.rotation.x=0; w.p.g.position.y=0; } }

/* ---- shooting ---- */
const ray=new THREE.Ray();
const MAG=12; let clip=MAG, reloading=0, aiming=false;
function reload(){ if(!armed||reloading>0||clip>=Math.min(MAG,ammo)) return; reloading=1.2; SFX.tap(); }
function shoot(){
  if(!armed||mode!=='foot'||phoneOpen||down||shotT>0||reloading>0||wheelOpen) return; if(!ammo){ SFX.tap(); lineEl.textContent='Out of ammo.'; return; } clip=Math.min(clip,ammo); if(!clip) return reload();
  ammo--; clip--; shotT=aiming?0.22:0.28; SFX.shot();
  camera.getWorldDirection(ray.direction); ray.origin.copy(camera.position);
  let best=null, bd=90; const v=new THREE.Vector3();
  const person=(w,pos,cop)=>{ for(const y of [0.5,1.0,1.55]){ v.set(pos.x,y,pos.z); if(ray.distanceToPoint(v)<0.42){ const d=v.distanceTo(ray.origin); if(d<bd){bd=d;best={w,cop};} } } };
  people().forEach(w=>{ if(!w.dead&&w.p.g.visible) person(w,w.p.g.position); });
  units.forEach(u=>{ if(!u.dead&&u.officer.g.visible) person(u,u.officer.g.position,true); });
  traffic.forEach(t=>{ if(t.dead||!t.g.visible) return; t.car=true; t.t=t; v.set(t.g.position.x,1,t.g.position.z); if(ray.distanceToPoint(v)<1.6){ const d=v.distanceTo(ray.origin); if(d<bd){bd=d;best={w:t};} } });
  if(best&&!sees(me.g.position,pg(best.cop?{p:best.w.officer}:best.w).position,100)) best=null;
  /* everyone close hears it and runs or stops */
  people().forEach(w=>{ if(!w.dead&&w.p.g.visible&&w.p.g.position.distanceTo(me.g.position)<30) w.scared=6; });
  const end=ray.origin.clone().addScaledVector(ray.direction,best?bd:40); gunFX(end,!!best);
  if(!clip&&ammo) reload();
  if(!best) return;
  setTimeout(()=>hitMark(best.w.dead),0);
  if(best.cop) hurt(Object.assign(best.w,{p:best.w.officer}),1,true); else hurt(best.w,1,false);
}

/* ---- police: they drive hard, ram, block the road from 3 stars, and keep searching where they last saw you ---- */
const TOP=[0,27,33,38,42], COUNT=[0,1,2,4,5], HIDE=[0,22,34,48,60], blocks=[];
let lastSeen=null, blockT=8, shotCd=0, ramCd=0;
function newUnit(){
  const o=me.g.visible?me.g.position:ride.position; let spot=null;
  for(let i=0;i<60&&!spot;i++){ const r=nearestRoad(o.x+(Math.random()-0.5)*420,o.z+(Math.random()-0.5)*420), d=Math.hypot(r.x-o.x,r.z-o.z); if(d>90&&d<210) spot=r; }
  if(!spot) spot=nearestRoad(o.x+130,o.z+90);
  const car=makePolice(); car.position.set(spot.x,0,spot.z);
  const officer=make(spot.x,spot.z,look('marcus',0x1d2634,0x151a24)); officer.g.visible=false;
  units.push({car,officer,path:null,re:0,v:12,cool:1.5,grab:0,dead:false,stun:0});
}
function clearUnits(){ units.forEach(u=>{ scene.remove(u.car); scene.remove(u.officer.g); }); units.length=0; blocks.forEach(g=>scene.remove(g)); blocks.length=0; }
function clearWanted(){ stars=0; kills=0; hidden=0; lastSeen=null; clearUnits(); callers.slice().forEach(endCall); }
function damage(n){ if(down) return; if(m2hold) n*=0.45; hp-=n; hurtT=0; pain.style.opacity=0.8; if(hp<=0) fail('WASTED'); }
function fail(word){ if(down) return; down=3; busted=word==='BUSTED'?200:100; fade.style.display='grid'; fade.textContent=word; armed=false; openPhone(false); for(const k in K) K[k]=0; }
function respawn(){
  const fee=Math.min(money,busted); if(fee) pay(-fee); hp=100; fade.style.display='none';
  if(m2Respawn()) return;
  clearWanted();
  if(ride&&mode==='car'&&ride!==openCar) scene.remove(ride), ride=null; gpsEl.style.display='none'; gpsOn=false;
  if(step==='drive') go('walkin','Walk to the *motel* door and press *E*.');
  if(['end','walkin','pay','room'].includes(step)) onFoot(motelDoor.x,motelDoor.z);
  else if(step==='gps'){ onFoot(openCar.position.x+3,openCar.position.z); step='take'; }
  else onFoot(myPlane.position.x-12,myPlane.position.z+12);
  snap=true; lineEl.textContent=fee?'It cost you $'+fee+'.':'';
}
function roadblock(){
  const f=fwd(), r=[130,100,170].map(d=>nearestRoad(ride.position.x+f[0]*d,ride.position.z+f[1]*d)).find(r=>Math.hypot(r.x-ride.position.x,r.z-ride.position.z)>70); if(!r) return false;
  blocks.forEach(g=>scene.remove(g)); blocks.length=0;
  for(const k of [-1,1]){ const g=makePolice(); g.position.set(r.x-r.s.uz*k*4,0,r.z+r.s.ux*k*4); g.rotation.y=Math.atan2(-r.s.ux,-r.s.uz)+Math.PI/2+k*0.15; blocks.push(g); }
  lineEl.textContent='Roadblock ahead!'; return true;
}
function chase(dt,o){
  if(!m2hold) while(units.length<COUNT[stars]) newUnit();
  shotCd-=dt; ramCd-=dt;
  let seen=false; const f=fwd(), sight=mode==='car'?120:80;
  for(const u of units){
    if(u.dead) continue;
    const c=u.car.position, g=u.officer.g, on=Math.floor(performance.now()/180)%2; u.car.userData.l[0].visible=!!on; u.car.userData.l[1].visible=!on;
    if(u.stun>0){ u.stun-=dt; u.v=0; continue; }
    const dCar=Math.hypot(o.x-c.x,o.z-c.z), from=g.visible?g.position:c, mine=!(inRoom&&!doorOpen)&&sees(from,o,sight);
    if(mine){ seen=true; lastSeen={x:o.x,z:o.z}; }
    const chasing=g.visible?dCar>30:true;
    if(chasing){
      g.visible=false;
      const goal=mine||m2hold?o:(lastSeen||o), lead=mode==='car'&&mine?Math.min(1.2,dCar/40):0, tx=goal.x+f[0]*spd*lead, tz=goal.z+f[1]*spd*lead;
      if((u.re-=dt)<=0){ u.re=0.6; u.path=dCar<55&&mine&&sees(c,o,60)?[[c.x,c.z],[tx,tz]]:route(c.x,c.z,tx,tz); if(!mine&&!m2hold&&Math.hypot(goal.x-c.x,goal.z-c.z)<20){ lastSeen={x:goal.x+(Math.random()-0.5)*160,z:goal.z+(Math.random()-0.5)*160}; } }
      const stopAt=mode==='car'?4.5:14;
      if(dCar>stopAt&&!inRoom){ let j=1; while(j<u.path.length-1&&Math.hypot(u.path[j][0]-c.x,u.path[j][1]-c.z)<6) j++;
        const dx=u.path[j][0]-c.x, dz=u.path[j][1]-c.z, L=Math.hypot(dx,dz)||1, yaw=Math.atan2(-dx,-dz), turn=Math.atan2(Math.sin(yaw-u.car.rotation.y),Math.cos(yaw-u.car.rotation.y));
        let top=TOP[stars]; if(dCar>90) top+=6; if(Math.abs(turn)>1) top=Math.min(top,17); if(mode==='car'&&dCar<14) top=Math.min(top,Math.max(12,Math.abs(spd)+4));
        u.v+=Math.max(-30*dt,Math.min(16*dt,top-u.v)); const v=Math.min(L,u.v*dt); c.x+=dx/L*v; c.z+=dz/L*v; u.car.rotation.y+=turn*Math.min(1,dt*9); }
      else { u.v=0; if(mode==='foot'&&!inRoom){ g.visible=true; g.position.set(c.x+Math.cos(u.car.rotation.y)*2.2,0,c.z-Math.sin(u.car.rotation.y)*2.2); SFX.door(); } }
      for(const q of units){ if(q===u) continue; const dx=c.x-q.car.position.x, dz=c.z-q.car.position.z, d=Math.hypot(dx,dz); if(d<4.5&&d>0.01){ c.x+=dx/d*(4.5-d)*0.5; c.z+=dz/d*(4.5-d)*0.5; } }
    } else {
      const d=g.position.distanceTo(me.g.position);
      if(inRoom) continue;
      if(d>(stars>1?12:1.4)) walk(u.officer,me.g.position,dt,4.8); else face(u.officer,me.g.position);
      if(stars===1){ u.grab=d<1.7?u.grab+dt:0; if(u.grab>1.2) fail('BUSTED'); }
      else if((u.cool-=dt)<=0&&d<32&&sees(g.position,me.g.position,32)){ u.cool=stars>2?1.0:1.7; SFX.shot(0.5); if(Math.random()<0.45) damage(stars>2?14:11); }
    }
    if(mode==='car'&&dCar<9){ if(stars===1){ u.grab=Math.abs(spd)<2?u.grab+dt:0; if(u.grab>2) fail('BUSTED'); }
      else { if(dCar<5.5&&ramCd<=0){ ramCd=3; spd*=0.75; head+=(Math.random()-0.5)*0.15; damage(4); SFX.crash(); }
        if(shotCd<=0){ shotCd=1.3; SFX.shot(0.5); if(Math.random()<0.3) damage(6); } } }
  }
  if(stars>=3&&mode==='car'&&!m2hold&&Math.abs(spd)>8&&(blockT-=dt)<=0){ blockT=roadblock()?16:2; }
  blocks.forEach(g=>{ const on=Math.floor(performance.now()/180)%2; g.userData.l[0].visible=!!on; g.userData.l[1].visible=!on; });
  if(mode==='car'&&Math.abs(spd)>3&&blocks.some(g=>touches(g,o.x,o.z,f))){ damage(8); SFX.crash(); spd*=-0.3; o.x-=f[0]*1.5; o.z-=f[1]*1.5; }
  if(stars&&!m2hold){ hidden=seen?0:hidden+dt; if(hidden>HIDE[stars]){ clearWanted(); lineEl.textContent='You lost them.'; } }
}

/* ---- motel room and parking ---- */
/* The Meshy motel room, standing beside the motel. It has a bed wall and a door wall; we add the other two, a roof and the outside.
   Numbers below are in the model's own units (k metres each): floor at y=-43.5, door in the +x wall between z=49 and z=81. */
const RK=0.032, FLOOR=-43.5, DOOR={z0:49,z1:81,top:37.5};
const roomGroup=new THREE.Group();
{ const a=Math.atan2(M[0]-motelRoad.x,M[1]-motelRoad.z)+Math.PI, f=[Math.sin(motelAng),Math.cos(motelAng)];    // f = towards the road
  roomGroup.position.set(M[0]-f[1]*23+f[0]*5, 0.14, M[1]+f[0]*23+f[1]*5); roomGroup.rotation.y=motelAng-Math.PI/2; scene.add(roomGroup); }
roomGroup.updateMatrixWorld(true);
const rw=(x,z,y)=>roomGroup.localToWorld(new THREE.Vector3(x*RK,y||0,z*RK));           // model units -> world
const rl=(x,z)=>{ const v=roomGroup.worldToLocal(new THREE.Vector3(x,0,z)); return [v.x/RK,v.z/RK]; };
const hinge=new THREE.Group(); hinge.position.set(79*RK,0,DOOR.z0*RK); roomGroup.add(hinge);
let doorOpen=false;
ASSET.load('room').then(src=>{ let mesh; src.updateMatrixWorld(true); src.traverse(o=>{ if(o.isMesh) mesh=o; });
  const geo=mesh.geometry.clone().applyMatrix4(mesh.matrixWorld), pos=geo.attributes.position, idx=geo.index.array, keep=[], leaf=[];
  for(let i=0;i<idx.length;i+=3){ let x=0,y=0,z=0; for(let k=0;k<3;k++){ x+=pos.getX(idx[i+k])/3; y+=pos.getY(idx[i+k])/3; z+=pos.getZ(idx[i+k])/3; }
    (x>72&&z>DOOR.z0&&z<DOOR.z1&&y>FLOOR+0.6&&y<DOOR.top?leaf:keep).push(idx[i],idx[i+1],idx[i+2]); }
  const mat=new THREE.MeshLambertMaterial({map:mesh.material.map,emissive:0x333333,emissiveMap:mesh.material.map,side:THREE.DoubleSide});
  const part=ids=>{ const g=geo.clone(); g.setIndex(ids); const m=new THREE.Mesh(g,mat); m.scale.setScalar(RK); m.position.y=-FLOOR*RK; m.frustumCulled=false; return m; };
  roomGroup.add(part(keep)); const d=part(leaf); d.position.x=-79*RK; d.position.z=-DOOR.z0*RK; hinge.add(d); });
{ const box=(x0,x1,y0,y1,z0,z1,c,parent)=>{ const m=new THREE.Mesh(new THREE.BoxGeometry((x1-x0)*RK,(y1-y0)*RK,(z1-z0)*RK),new THREE.MeshLambertMaterial({color:c,emissive:c,emissiveIntensity:0.12}));
    m.position.set((x0+x1)/2*RK,(y0+y1)/2*RK,(z0+z1)/2*RK); (parent||roomGroup).add(m); return m; };
  const IN=0xc2b394, OUT=0xc79d6f, H=92.5, T=(DOOR.top-FLOOR);
  box(-85,-82,0,H,-97,97,IN); box(-82,82,0,H,94.5,97,IN);                       // the two walls the model lacks
  box(-86.5,-85,0,H,-99,99,OUT); box(-86.5,85,0,H,97,99,OUT); box(-86.5,85,0,H,-99,-96,OUT);
  box(82.5,85,0,H,-96,DOOR.z0,OUT); box(82.5,85,0,H,DOOR.z1,97,OUT); box(82.5,85,T,H,DOOR.z0,DOOR.z1,OUT);
  box(72,86.5,0,T+4,DOOR.z0-3.5,DOOR.z0+2.5,0x6b4a2e); box(72,86.5,0,T+4,DOOR.z1-2.5,DOOR.z1+3.5,0x6b4a2e); box(72,86.5,T-3,T+4,DOOR.z0+2.5,DOOR.z1-2.5,0x6b4a2e);   // door frame, hides the cut edge
  box(-90,89,H,H+5,-102,102,0x8a4a34);                                          // roof and ceiling
  box(1.6,3,0,T,0,DOOR.z1-DOOR.z0,0x2f5a4c,hinge); box(3,5,T*0.46,T*0.5,24,28,0xd9b23a,hinge);   // outside face of the door
  const c=document.createElement('canvas'); c.width=256; c.height=80; const g=c.getContext('2d'); g.fillStyle='#2b1d14'; g.fillRect(0,0,256,80); g.fillStyle='#f3d27a'; g.font='bold 46px Georgia'; g.textAlign='center'; g.fillText('ROOM 1',128,56);
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(1.2,0.38),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)})); sign.rotation.y=Math.PI/2; sign.position.set(85.4*RK,(T+9)*RK,(DOOR.z0+DOOR.z1)/2*RK); roomGroup.add(sign);
}
/* solid walls and furniture; null = not at the room, let the normal test decide */
const FURNITURE=[[-60,12,-96,-8],[16,44,-96,-73],[52,80,5,32],[-42,10,65,97]];
function roomHit(x,z,r){ const [lx,lz]=rl(x,z), R=Math.min(r,0.3)/RK;
  if(lx<-86-R||lx>85+R||lz<-99-R||lz>99+R) return null;
  if(doorOpen&&lx>66&&lz>DOOR.z0+5&&lz<DOOR.z1-5) return false;                    // the doorway
  if(lx>77-R||lx<-82+R||lz<-95+R||lz>94-R) return true;
  return FURNITURE.some(b=>lx>b[0]-R*0.6&&lx<b[1]+R*0.6&&lz>b[2]-R*0.6&&lz<b[3]+R*0.6); }
const insideRoom=(x,z)=>{ const [lx,lz]=rl(x,z); return lx>-82&&lx<80&&lz>-96&&lz<95; };
const doorOut=rw(100,65), doorMid=rw(80,65), bed=rw(25,-45), roomSpawn=rw(35,30);
const fwdM=[Math.sin(motelAng),Math.cos(motelAng)], PARK=V3(M[0]+fwdM[0]*15+fwdM[1]*11, M[1]+fwdM[1]*15-fwdM[0]*11);
{ const c=document.createElement('canvas'); c.width=256; c.height=448; const g=c.getContext('2d'); g.strokeStyle='#f5e14a'; g.lineWidth=12; g.strokeRect(8,8,240,432); g.fillStyle='#f5e14a'; g.font='bold 46px system-ui'; g.textAlign='center'; g.fillText('YOUR',128,200); g.fillText('PARKING',128,260);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(4.2,7.4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false})); m.rotation.set(-Math.PI/2,0,motelAng); m.position.set(PARK.x,0.2,PARK.z); scene.add(m); }
let parked=null;
function parkCar(g){ parked=g; const i=left.indexOf(g); if(i>-1) left.splice(i,1); store.set('car',{hex:g.userData.hex===undefined?null:g.userData.hex,yaw:g.rotation.y}); SFX.ding(); lineEl.textContent='Car parked and saved.'; }
function save(){ store.set('game',{money,ammo}); }
function missionPassed(){ go('end','','Home, for now.'); store.set('passed',1); save(); doneEl.style.display='grid'; document.exitPointerLock&&document.exitPointerLock();
  doneEl.innerHTML='<big>MISSION PASSED</big><div>A room at Tere\'s. $'+money+' left.</div><div><button onclick="this.closest(\'#done\').style.display=\'none\'">Continue</button><button onclick="location.hash=\'mission1\';location.reload()">Replay mission 1</button></div>'; }
/* E at the door or the bed; returns true when it did something */
function useMotel(){
  if(near(doorMid,2.0)){ if(step!=='room'&&step!=='end'){ lineEl.textContent='Locked. You need to pay Tere for it.'; return true; }
    const [lx,lz]=rl(me.g.position.x,me.g.position.z); if(doorOpen&&lx>68&&lx<95&&lz>DOOR.z0-4&&lz<DOOR.z1+4){ lineEl.textContent='Step out of the doorway to close it.'; return true; }
    doorOpen=!doorOpen; SFX.door(); return true; }
  if(inRoom&&near(bed,1.8)){ hp=100; save(); SFX.ding(); lineEl.textContent='You rest. Game saved.'; return true; }
  return false;
}
function roomUpdate(dt){
  hinge.rotation.y+=((doorOpen?1.75:0)-hinge.rotation.y)*Math.min(1,dt*6);
  inRoom=mode==='foot'&&insideRoom(me.g.position.x,me.g.position.z);
  if(inRoom&&step==='room'&&!stars) missionPassed();
}

/* ---- mouse: click to look around, left click fires ---- */
renderer.domElement.addEventListener('mousedown',e=>{ if(phoneOpen) return; const locked=document.pointerLockElement===renderer.domElement;
  if(!locked&&renderer.domElement.requestPointerLock){ const p=renderer.domElement.requestPointerLock(); if(p&&p.catch) p.catch(()=>{}); if(!armed) return; }
  if(e.button===0) shoot(); });
addEventListener('mousemove',e=>{ if(document.pointerLockElement!==renderer.domElement||mode!=='foot') return; if(wheelOpen) return; const k=CFG.sens*(aiming?0.6:1); head-=e.movementX*0.0024*k; pitch=Math.max(-0.5,Math.min(0.5,pitch-e.movementY*0.0018*k*(CFG.invert?-1:1))); });
addEventListener('contextmenu',e=>e.preventDefault());
function drawGun(v){ if(mode!=='foot'||inRoom||down) return; armed=v===undefined?!armed:v; reloading=0; SFX.tap(); }
addEventListener('mousedown',e=>{ if(e.button===2&&mode==='foot'&&!phoneOpen&&!inRoom&&!down&&!paused){ if(!armed) drawGun(true); aiming=true; aimAssist(); } });
addEventListener('mouseup',e=>{ if(e.button===2) aiming=false; });
addEventListener('blur',()=>{ aiming=false; });

/* ---- every frame ---- */
function wantedUpdate(dt,o){
  roomUpdate(dt); shotT-=dt; if(reloading>0&&(reloading-=dt)<=0){ clip=Math.min(MAG,ammo); SFX.tap(); } if(!armed||mode!=='foot') aiming=false; hurtT+=dt; if(hurtT>5&&!down) hp=Math.min(100,hp+4*dt); pain.style.opacity=Math.max(0,pain.style.opacity-dt*1.5);
  if(down){ down-=dt; if(down<=0){ down=0; respawn(); } return; }
  if(mode!=='foot') armed=false;
  /* running people over */
  if(mode==='car'&&Math.abs(spd)>6){ const f=fwd(), k=spd>0?3:-3; for(const w of people()){ if(!w.dead&&w.p.g.visible&&Math.hypot(w.p.g.position.x-o.x-f[0]*k,w.p.g.position.z-o.z-f[1]*k)<1.7){ hurt(w,9); spd*=0.85; } } }
  for(const w of people()){ if(w.dead&&w.fall<1){ w.fall=Math.min(1,w.fall+dt*2.6); w.p.g.rotation.order='YXZ'; w.p.g.rotation.x=-1.52*w.fall; w.p.g.position.y=0.17*w.fall; }
    if(w.scared>0) w.scared-=dt; }
  units.forEach(u=>{ if(u.dead&&u.fall<1){ u.fall=Math.min(1,u.fall+dt*2.6); u.officer.g.rotation.order='YXZ'; u.officer.g.rotation.x=-1.52*u.fall; u.officer.g.position.y=0.17*u.fall; } });
  for(const c of callers.slice()){ c.t+=dt; const g=pg(c.who);
    if(g.position.distanceTo(o)>200){ endCall(c); continue; }
    if(c.t>c.len){ setStars(c.level); endCall(c); continue; }
    if(!c.who.car){ face(c.who.p,o); posePhone(c); }
    const s=A3.set(g.position.x,c.who.car?2.9:2.35,g.position.z).project(camera);
    c.ui.style.display=s.z<1&&Math.abs(s.x)<1.1&&Math.abs(s.y)<1.1?'block':'none'; c.ui.style.left=(s.x+1)/2*innerWidth+'px'; c.ui.style.top=(1-s.y)/2*innerHeight+'px';
    c.ui.querySelector('i').style.width=(c.t/c.len*100)+'%'; }
  chase(dt,o);
  if(!stars&&!callers.length) kills=0;
  /* pistol in hand */
  gun.visible=armed; if(armed){ point(me,'RightArm','RightForeArm',V3(-0.1,1,pitch-0.08)); point(me,'RightForeArm','RightHand',V3(0.05,1,pitch));
    const h=bone(me,'RightHand'); if(h){ me.g.updateMatrixWorld(true); h.getWorldPosition(gun.position); me.g.worldToLocal(gun.position); gun.position.z+=0.1; gun.position.y+=0.03; gun.rotation.x=-pitch; } }
  cross.style.display=armed?'block':'none';
  hud2.innerHTML='<div class="s'+(stars&&hidden>0&&Math.floor(performance.now()/300)%2?' off':'')+'">'+(stars?'★'.repeat(stars)+'<span style="color:#0005">'+'★'.repeat(Math.max(0,3-stars))+'</span>':'')+'</div><div class="hp"><i style="width:'+Math.max(0,hp)+'%"></i></div><div>'+(armed?'<div style="font:26px Impact">PISTOL</div>'+(reloading>0?'reloading...':Math.min(clip,ammo)+' <span style="opacity:.6">/ '+Math.max(0,ammo-Math.min(clip,ammo))+'</span>'):'Unarmed')+'</div>';
}

/* for automated testing */
window.__m1={rw,rl,doorOut,hit,get doorOpen(){return doorOpen},peds,callers,units,extras,shoot,crime,hurt,setStars,PARK,get stars(){return stars},get hp(){return hp},get ammo(){return ammo},get inRoom(){return inRoom},set step2(v){step=v},onFoot,getIn,use,camera,traffic,touches,frame,get step(){return step},get mode(){return mode},get money(){return money},get ready(){return ready},K,me,myPlane,openCar,motelDoor,F,M,get path(){return path},get head(){return head},set head(v){head=v},get ride(){return ride},route,roadSpot,press(c){dispatchEvent(new KeyboardEvent('keydown',{code:c}));dispatchEvent(new KeyboardEvent('keyup',{code:c}))}};
