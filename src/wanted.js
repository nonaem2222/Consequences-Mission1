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
function setStars(n){ if(n>stars){ stars=n; SFX.siren(); hidden=0; lineEl.textContent=['','Police are looking for you.','Armed response.','Every unit: shoot on sight.'][n]; } }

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
function shoot(){
  if(!armed||mode!=='foot'||phoneOpen||down||shotT>0) return; if(!ammo){ SFX.tap(); lineEl.textContent='Out of ammo.'; return; }
  ammo--; shotT=0.28; SFX.shot();
  camera.getWorldDirection(ray.direction); ray.origin.copy(camera.position);
  let best=null, bd=90; const v=new THREE.Vector3();
  const person=(w,pos,cop)=>{ for(const y of [0.5,1.0,1.55]){ v.set(pos.x,y,pos.z); if(ray.distanceToPoint(v)<0.42){ const d=v.distanceTo(ray.origin); if(d<bd){bd=d;best={w,cop};} } } };
  people().forEach(w=>{ if(!w.dead&&w.p.g.visible) person(w,w.p.g.position); });
  units.forEach(u=>{ if(!u.dead&&u.officer.g.visible) person(u,u.officer.g.position,true); });
  traffic.forEach(t=>{ if(t.dead||!t.g.visible) return; t.car=true; t.t=t; v.set(t.g.position.x,1,t.g.position.z); if(ray.distanceToPoint(v)<1.6){ const d=v.distanceTo(ray.origin); if(d<bd){bd=d;best={w:t};} } });
  if(best&&!sees(me.g.position,pg(best.cop?{p:best.w.officer}:best.w).position,100)) best=null;
  /* everyone close hears it and runs or stops */
  people().forEach(w=>{ if(!w.dead&&w.p.g.visible&&w.p.g.position.distanceTo(me.g.position)<30) w.scared=6; });
  if(!best) return;
  if(best.cop) hurt(Object.assign(best.w,{p:best.w.officer}),1,true); else hurt(best.w,1,false);
}

/* ---- police ---- */
function newUnit(){
  const o=me.g.visible?me.g.position:ride.position; let spot=null;
  for(let i=0;i<60&&!spot;i++){ const r=nearestRoad(o.x+(Math.random()-0.5)*500,o.z+(Math.random()-0.5)*500), d=Math.hypot(r.x-o.x,r.z-o.z); if(d>110&&d<260) spot=r; }
  if(!spot) spot=nearestRoad(o.x+150,o.z+100);
  const car=makePolice(); car.position.set(spot.x,0,spot.z);
  const officer=make(spot.x,spot.z,look('marcus',0x1d2634,0x151a24)); officer.g.visible=false;
  units.push({car,officer,path:null,re:0,cool:1.5,grab:0,dead:false});
}
function clearUnits(){ units.forEach(u=>{ scene.remove(u.car); scene.remove(u.officer.g); }); units.length=0; }
function clearWanted(){ stars=0; kills=0; hidden=0; clearUnits(); callers.slice().forEach(endCall); }
function damage(n){ if(down) return; hp-=n; hurtT=0; pain.style.opacity=0.8; if(hp<=0) fail('WASTED'); }
function fail(word){ if(down) return; down=3; busted=word==='BUSTED'?200:100; fade.style.display='grid'; fade.textContent=word; armed=false; openPhone(false); for(const k in K) K[k]=0; }
function respawn(){
  const fee=Math.min(money,busted); if(fee) pay(-fee); clearWanted(); hp=100; fade.style.display='none';
  if(ride&&mode==='car'&&ride!==openCar) scene.remove(ride), ride=null; gpsEl.style.display='none'; gpsOn=false;
  if(['end','walkin','pay','room','drive'].includes(step)) onFoot(motelDoor.x,motelDoor.z);
  else if(step==='gps'){ onFoot(openCar.position.x+3,openCar.position.z); step='take'; }
  else onFoot(myPlane.position.x-12,myPlane.position.z+12);
  snap=true; lineEl.textContent=fee?'It cost you $'+fee+'.':'';
}
function chase(dt,o){
  const want=stars; while(units.length<want) newUnit();
  let seen=false;
  for(const u of units){
    const c=u.car.position, g=u.officer.g, on=Math.floor(performance.now()/180)%2; u.car.userData.l[0].visible=!!on; u.car.userData.l[1].visible=!on;
    const dCar=Math.hypot(o.x-c.x,o.z-c.z), from=g.visible&&!u.dead?g.position:c;
    if(!u.dead&&!inRoom&&sees(from,o,80)) seen=true;
    if(u.dead) continue;
    const chasing=g.visible?dCar>30:true;
    if(chasing){
      if(g.visible){ g.visible=false; }
      if((u.re-=dt)<=0){ u.re=1.2; u.path=sees(c,o,45)?[[c.x,c.z],[o.x,o.z]]:route(c.x,c.z,o.x,o.z); }
      const stopAt=mode==='car'?6:14;
      if(dCar>stopAt&&!inRoom){ let j=1; while(j<u.path.length-1&&Math.hypot(u.path[j][0]-c.x,u.path[j][1]-c.z)<6) j++;
        const dx=u.path[j][0]-c.x, dz=u.path[j][1]-c.z, L=Math.hypot(dx,dz)||1, v=Math.min(L,(16+stars*4)*dt); c.x+=dx/L*v; c.z+=dz/L*v; u.car.rotation.y=Math.atan2(-dx,-dz); }
      else if(mode==='foot'&&!inRoom){ g.visible=true; g.position.set(c.x+Math.cos(u.car.rotation.y)*2.2,0,c.z-Math.sin(u.car.rotation.y)*2.2); SFX.door(); }
    } else {
      const d=g.position.distanceTo(me.g.position);
      if(inRoom) continue;
      if(d>(stars>1?12:1.4)) walk(u.officer,me.g.position,dt,4.6); else face(u.officer,me.g.position);
      if(stars===1){ u.grab=d<1.7?u.grab+dt:0; if(u.grab>1.2) fail('BUSTED'); }
      else if((u.cool-=dt)<=0&&d<32&&sees(g.position,me.g.position,32)){ u.cool=stars>2?1.0:1.7; SFX.shot(0.5); if(Math.random()<0.45) damage(stars>2?15:11); }
    }
    if(mode==='car'&&dCar<8){ if(stars===1){ u.grab=Math.abs(spd)<2?u.grab+dt:0; if(u.grab>2) fail('BUSTED'); }
      else if((u.cool-=dt)<=0){ u.cool=1.4; SFX.shot(0.5); if(Math.random()<0.3) damage(9); } }
  }
  if(stars){ hidden=seen?0:hidden+dt; if(hidden>[0,20,30,45][stars]){ clearWanted(); lineEl.textContent='You lost them.'; } }
}

/* ---- motel room and parking ---- */
const ROOM={x:8000,z:8000};
(function room(){
  const add=(w,h,d,c,x,y,z)=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),lam({color:c})); m.position.set(ROOM.x+x,y,ROOM.z+z); scene.add(m); return m; };
  add(8,0.1,7,0x7a5a46,0,-0.05,0); add(8,3.2,0.15,0xcdb998,0,1.6,-3.55); add(8,3.2,0.15,0xcdb998,0,1.6,3.55); add(0.15,3.2,7,0xbfa985,-4.05,1.6,0); add(0.15,3.2,7,0xbfa985,4.05,1.6,0);
  add(2.0,0.45,3.0,0x5b3a2a,-2.7,0.22,-1.9); add(1.9,0.2,2.9,0xe9e2d2,-2.7,0.55,-1.9); add(1.9,0.08,1.8,0x8c3b35,-2.7,0.68,-1.35); add(1.3,0.18,0.55,0xffffff,-2.7,0.72,-3.0);
  add(0.7,0.6,0.7,0x4a3022,-1.2,0.3,-3.05); add(0.3,0.45,0.3,0xffd98a,-1.2,0.85,-3.05);
  add(1.8,0.7,0.6,0x4a3022,2.2,0.35,-3.1); add(1.3,0.8,0.08,0x111418,2.2,1.15,-3.2);
  add(2.2,1.2,0.05,0x1c2b45,0.6,1.8,-3.46); add(2.4,0.1,0.07,0xe9e2d2,0.6,2.45,-3.45);
  add(1.3,2.4,0.08,0x2f5a4c,0,1.2,3.46); add(0.1,0.1,0.14,0xd9b23a,0.45,1.15,3.4);
})();
const roomDoor=V3(ROOM.x,ROOM.z+2.9), bed=V3(ROOM.x-1.2,ROOM.z-1.4);
const fwdM=[Math.sin(motelAng),Math.cos(motelAng)], PARK=V3(M[0]+fwdM[0]*15+fwdM[1]*11, M[1]+fwdM[1]*15-fwdM[0]*11);
{ const c=document.createElement('canvas'); c.width=256; c.height=448; const g=c.getContext('2d'); g.strokeStyle='#f5e14a'; g.lineWidth=12; g.strokeRect(8,8,240,432); g.fillStyle='#f5e14a'; g.font='bold 46px system-ui'; g.textAlign='center'; g.fillText('YOUR',128,200); g.fillText('PARKING',128,260);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(4.2,7.4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false})); m.rotation.set(-Math.PI/2,0,motelAng); m.position.set(PARK.x,0.2,PARK.z); scene.add(m); }
let parked=null;
function parkCar(g){ parked=g; const i=left.indexOf(g); if(i>-1) left.splice(i,1); store.set('car',{hex:g.userData.hex===undefined?null:g.userData.hex,yaw:g.rotation.y}); SFX.ding(); lineEl.textContent='Car parked and saved.'; }
function enterRoom(){ inRoom=true; armed=false; SFX.door(); me.g.position.set(roomDoor.x,0,roomDoor.z-0.6); head=0; snap=true; }
function exitRoom(){ inRoom=false; SFX.door(); me.g.position.set(motelDoor.x,0,motelDoor.z); head=motelAng+Math.PI; snap=true; }
function save(){ store.set('game',{money,ammo}); }
/* E key inside or at the motel; returns true when it did something */
function useMotel(){
  if(inRoom){ if(near(roomDoor,1.6)) exitRoom(); else if(near(bed,2.2)){ hp=100; save(); SFX.ding(); lineEl.textContent='You rest. Game saved.'; } return true; }
  if((step==='room'||step==='end')&&near(motelDoor,6)){ if(stars){ lineEl.textContent='Lose the police first.'; return true; } enterRoom();
    if(step==='room'){ go('end','','Home, for now.'); store.set('passed',1); save(); doneEl.style.display='grid'; document.exitPointerLock&&document.exitPointerLock();
      doneEl.innerHTML='<big>MISSION PASSED</big><div>A room at Tere\'s. $'+money+' left.</div><div><button onclick="this.closest(\'#done\').style.display=\'none\'">Look around</button><button onclick="location.hash=\'mission1\';location.reload()">Replay mission 1</button></div>'; }
    return true; }
  return false;
}

/* ---- mouse: click to look around, left click fires ---- */
renderer.domElement.addEventListener('mousedown',e=>{ if(phoneOpen) return; const locked=document.pointerLockElement===renderer.domElement;
  if(!locked&&renderer.domElement.requestPointerLock){ const p=renderer.domElement.requestPointerLock(); if(p&&p.catch) p.catch(()=>{}); if(!armed) return; }
  if(e.button===0) shoot(); });
addEventListener('mousemove',e=>{ if(document.pointerLockElement!==renderer.domElement||mode!=='foot') return; head-=e.movementX*0.0024; pitch=Math.max(-0.5,Math.min(0.5,pitch-e.movementY*0.0018)); });
addEventListener('contextmenu',e=>e.preventDefault());
function drawGun(){ if(mode!=='foot'||inRoom||down) return; armed=!armed; SFX.tap(); }

/* ---- every frame ---- */
function wantedUpdate(dt,o){
  shotT-=dt; hurtT+=dt; if(hurtT>5&&!down) hp=Math.min(100,hp+4*dt); pain.style.opacity=Math.max(0,pain.style.opacity-dt*1.5);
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
  hud2.innerHTML='<div class="s'+(stars&&hidden>0&&Math.floor(performance.now()/300)%2?' off':'')+'">'+(stars?'★'.repeat(stars)+'<span style="color:#0005">'+'★'.repeat(3-stars)+'</span>':'')+'</div><div class="hp"><i style="width:'+Math.max(0,hp)+'%"></i></div><div>'+(armed?'Pistol · '+ammo:'Q draw pistol · '+ammo)+'</div>';
}

/* for automated testing */
window.__m1={peds,callers,units,extras,shoot,crime,hurt,setStars,PARK,enterRoom,get stars(){return stars},get hp(){return hp},get ammo(){return ammo},get inRoom(){return inRoom},set step2(v){step=v},onFoot,getIn,use,camera,traffic,touches,frame,get step(){return step},get mode(){return mode},get money(){return money},get ready(){return ready},K,me,myPlane,openCar,motelDoor,F,M,get path(){return path},get head(){return head},set head(v){head=v},get ride(){return ride},route,roadSpot,press(c){dispatchEvent(new KeyboardEvent('keydown',{code:c}));dispatchEvent(new KeyboardEvent('keyup',{code:c}))}};
