/* ================= GTA-style layer: markers, pause menu, Brief, weapon wheel, shot effects ================= */
let paused=false, wheelOpen=false, wheelT=0, wheelPick=1, mission=null, lastMarker=null, brief=[];
style.textContent+=`
#pause{position:fixed;inset:0;z-index:55;display:none;overflow:auto;background:#000c;color:#fff;font:16px system-ui;text-align:center}
#pause h1{font:44px Impact,system-ui;color:#e8b339;margin:6vh 0 12px}
#pause .log{width:min(620px,90vw);margin:0 auto 12px;text-align:left} #pause .log p{margin:8px 0;padding:8px 10px;background:#ffffff14;border-radius:8px}
#title{right:28px;bottom:110px;font:italic 46px Georgia;color:#f1c75b;opacity:0;transition:opacity .8s;text-align:right}
#title small{display:block;font:600 14px system-ui;color:#fff}
#wheel2{position:fixed;inset:0;z-index:30;display:none;background:#0007;color:#fff;font:600 17px system-ui}
#wheel2 div{position:absolute;left:50%;width:150px;height:110px;margin-left:-75px;border-radius:16px;background:#111c;border:3px solid #444;display:grid;place-content:center;text-align:center}
#wheel2 div.on{border-color:#5ee06a;background:#1f4a2cdd}
#hitm{left:50%;top:50%;transform:translate(-50%,-50%);font:700 34px system-ui;opacity:0}`;

/* ---- markers you walk or drive into ---- */
const ringMat=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:0.42,side:THREE.DoubleSide,depthWrite:false,fog:false});
function letterSprite(ch){ const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d'); g.fillStyle='#000c'; g.beginPath(); g.arc(64,64,60,0,7); g.fill(); g.fillStyle='#f1c75b'; g.font='bold 88px Georgia'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(ch,64,70);
  return new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),fog:false})); }
const pool=[0,1].map(()=>{ const g=new THREE.Group(), ring=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,28,1,true),ringMat(0xffd23a)), arrow=new THREE.Mesh(new THREE.ConeGeometry(0.34,0.6,4),ringMat(0xffd23a)), letter=letterSprite('A');
  arrow.rotation.x=Math.PI; arrow.material.opacity=0.85; g.add(ring,arrow,letter); scene.add(g); g.visible=false; return {g,ring,arrow,letter}; });
let marks=[];
const atStop=()=>{ spd=0; use(); };
function markerList(){
  const L=[], add=(id,p,r,o)=>L.push(Object.assign({id,x:p.x,z:p.z,r,col:0xffd23a},o||{}));
  if(mission==='Make an Offer'){
    if(step==='sell'&&!listed){ const h=myPlane.rotation.y, p=myPlane.position; add('sell',{x:p.x-Math.cos(h)*7,z:p.z+Math.sin(h)*7},1.8,{fire:()=>{ page='market'; openPhone(true); }}); }
    if(step==='take') add('take',openCar.position,0,{y:2.6});
    if(step==='drive') add('park',PARK,4.5,{car:true,fire:atStop,col:0xff4040});
    if(step==='walkin') add('door',motelDoor,1.8,{fire:()=>use()});
    if(step==='room'&&!doorOpen) add('room',doorOut,1.5,{fire:()=>{ doorOpen=true; SFX.door(); }});
  }
  if(m2==='offer') add('A',dOut,1.8,{letter:true,fire:startM2,col:0xf1c75b});
  if(m2==='drive'){ if(!dinerOpen) add('ddoor',dOut,1.5,{fire:()=>{ dinerOpen=true; SFX.door(); }}); else add('booth',booth,1.2,{fire:()=>m2Use()}); }
  if(m2==='alley') add('alley',AL.w(0,-3),3.8,{car:true,col:0xff4040,fire:()=>{ spd*=0.25; }});
  if(m2==='home'){ add('mpark',PARK,4.5,{car:true,col:0xff4040,fire:atStop}); if(!doorOpen) add('mdoor',doorOut,1.5,{fire:()=>{ doorOpen=true; SFX.door(); }}); }
  /* the safehouse: walk into the marker by the bed to save */
  if(step==='end'&&(!m2||m2==='offer'||m2==='done')&&inRoom&&!stars) add('save',bed,0.8,{col:0x55c8ff,fire:()=>{ hp=100; save(); openPause('save'); }});
  return L;
}
function markerBlips(dot){ for(const m of marks){ if(m.letter){ dot(m.x,m.z,'#f1c75b'); dot(m.x,m.z,'#f1c75b'); } else if(m.id!=='save') dot(m.x,m.z,m.car?'#ff4040':'#ffd23a'); } }
function updateMarkers(){
  marks=markerList(); const t=performance.now()/1000; let inside=null;
  pool.forEach((p,i)=>{ const m=marks[i]; p.g.visible=!!m; if(!m) return;
    const small=m.r<1, h=m.car?1.1:small?0.5:0.9; p.g.position.set(m.x,0,m.z); p.ring.visible=m.r>0; p.ring.scale.set(m.r,h,m.r); p.ring.position.y=0.15+h/2; p.ring.material.color.set(m.col); p.arrow.material.color.set(m.col);
    p.arrow.visible=!m.letter; p.arrow.position.y=(m.y||(m.car?3.6:small?1.7:2.4))+Math.sin(t*4)*0.12; p.arrow.rotation.y=t*2; p.arrow.scale.setScalar(small?0.55:1);
    p.letter.visible=!!m.letter; p.letter.position.y=2.7+Math.sin(t*3)*0.12;
    const who=m.car?(mode==='car'&&ride.position):(mode==='foot'&&me.g.position);
    if(who&&m.r>0&&Math.hypot(who.x-m.x,who.z-m.z)<m.r+(m.car?0:0.2)) inside=m; });
  if(!inside){ lastMarker=null; return; }
  if(lastMarker!==inside.id&&!phoneOpen&&!down&&!talking&&(!inside.car||Math.abs(spd)<14)){ lastMarker=inside.id; inside.fire(); }
}

/* ---- mission names and the Brief ---- */
const titleEl=el('title','hud'); let titleT=0;
const missionNow=()=>step!=='end'?'Make an Offer':(m2&&m2!=='done'&&m2!=='offer'?'Brunch':null);
function note(t){ t=t.replace(/\s+/g,' ').trim(); if(!t||!mission||brief.includes(t)||/^\.\.\.$/.test(t)) return; brief.push(t); }
const watch=(node,fn)=>new MutationObserver(fn).observe(node,{childList:true,subtree:true,characterData:true});
watch(objEl,()=>note(objEl.textContent)); watch(lineEl,()=>note(lineEl.textContent));
watch(dlg,()=>{ const b=dlg.querySelector('b'); if(b) note(b.textContent+': '+[...dlg.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('')); });

/* ---- pause menu ---- */
const pauseEl=el('pause');
function openPause(screen){
  paused=true; document.exitPointerLock&&document.exitPointerLock(); for(const k in K) K[k]=0; aiming=false; DRIVE.set(40,0); AIR.set(40,0); OTHER.set(40,0);
  pauseEl.style.display='block'; pauseEl.innerHTML='<h1></h1><div class="panel"></div>'; const h=pauseEl.firstChild, box=pauseEl.lastChild;
  const list=(title,html,items)=>{ h.textContent=title; box.innerHTML=html; items.forEach(([text,fn])=>{ const b=document.createElement('button'); b.textContent=text; b.onclick=fn; box.appendChild(b); }); };
  const main=()=>list('PAUSED','',[['Resume',closePause],...(mission?[['Brief',briefScreen]]:[]),['Settings',()=>{ h.textContent=''; settingsUI(box,main); }],['Main menu',()=>{ history.replaceState(null,'',location.pathname); location.reload(); }]]);
  const briefScreen=()=>list('BRIEF','<div class="log"><h2>'+mission+'</h2>'+(objEl.textContent.trim()?'<p><b>Now:</b> '+objEl.innerHTML+'</p>':'')+brief.slice(-12).reverse().map(t=>'<p>'+t.replace(/</g,'&lt;')+'</p>').join('')+'</div>',[['Back',main]]);
  const saveScreen=()=>list('SAVE GAME','',[...[1,2,3].map(i=>[slotText(i),()=>{ saveSlot(i); SFX.ding(); saveScreen(); }]),['Done',closePause]]);
  screen==='save'?saveScreen():main();
}
function closePause(){ paused=false; binding=null; pauseEl.style.display='none'; }
addEventListener('keydown',e=>{ if(e.code!=='Escape'||e.repeat||!ready||phoneOpen) return; paused?closePause():openPause(); },true);
/* with the mouse captured, the browser keeps the first Esc for itself, so losing the mouse opens the menu too */
document.addEventListener('pointerlockchange',()=>{ if(!document.pointerLockElement&&ready&&!paused&&!phoneOpen&&!down&&!wheelOpen&&doneEl.style.display!=='grid') openPause(); });

/* ---- weapon wheel: tap Q to draw or holster, hold Q to pick ---- */
const wheelEl=el('wheel2'); let held=null;
function wheelKey(downNow){
  if(mode!=='foot'||inRoom||down||phoneOpen){ held=null; return; }
  if(downNow){ wheelPick=armed?1:0; held=setTimeout(()=>{ wheelOpen=true; aiming=false; drawWheel(); },180); }
  else { clearTimeout(held); if(wheelOpen){ wheelOpen=false; wheelEl.style.display='none'; if(!!wheelPick!==armed) drawGun(!!wheelPick); } else if(held!==null) drawGun(); held=null; }
}
function drawWheel(){ wheelEl.style.display='block'; wheelEl.innerHTML=[['✊ Unarmed','','16%'],['🔫 Pistol',ammo+' rounds','62%']].map((w,i)=>'<div data-w="'+i+'" class="'+(i===wheelPick?'on':'')+'" style="top:'+w[2]+'">'+w[0]+'<br><small>'+w[1]+'</small></div>').join(''); }
const pick=i=>{ if(wheelOpen&&i!==wheelPick){ wheelPick=i; SFX.tap(); drawWheel(); } };
addEventListener('mousemove',e=>{ if(!wheelOpen) return; if(document.pointerLockElement){ if(e.movementY<-3) pick(0); else if(e.movementY>3) pick(1); } else pick(e.clientY<innerHeight/2?0:1); });

/* ---- shot effects and aim assist ---- */
const hitEl=el('hitm','hud','✕'), fx=[];
function fxAdd(o,life){ scene.add(o); fx.push({o,life}); }
function gunFX(end,hitSomething){
  const from=gun.getWorldPosition(new THREE.Vector3()), f=fwd(); from.x+=f[0]*0.25; from.z+=f[1]*0.25;
  fxAdd(new THREE.Line(new THREE.BufferGeometry().setFromPoints([from,end]),new THREE.LineBasicMaterial({color:0xffe9a0,transparent:true,opacity:0.7})),0.05);
  const fl=new THREE.Mesh(new THREE.SphereGeometry(0.09,6,4),new THREE.MeshBasicMaterial({color:0xffd060})); fl.position.copy(from); fxAdd(fl,0.05);
  const p=new THREE.Mesh(new THREE.SphereGeometry(0.12,6,4),new THREE.MeshBasicMaterial({color:hitSomething?0x9a1616:0x8a8074,transparent:true,opacity:0.8})); p.position.copy(end); fxAdd(p,0.14);
  pitch=Math.min(0.5,pitch+(aiming?0.012:0.025));
}
function hitMark(kill){ hitEl.style.color=kill?'#ff3b30':'#fff'; hitEl.style.opacity=1; }
/* like GTA V: aiming snaps onto someone close to the middle of the screen */
function aimAssist(){
  let best=null, ba=0.3; const p=me.g.position;
  for(const t of [...people().filter(w=>!w.dead&&w.p.g.visible).map(w=>w.p.g.position),...units.filter(u=>!u.dead&&u.officer.g.visible).map(u=>u.officer.g.position)]){
    const d=Math.hypot(t.x-p.x,t.z-p.z); if(d>30||!sees(p,t,32)) continue; const a=Math.atan2(-(t.x-p.x),-(t.z-p.z)), off=Math.abs(Math.atan2(Math.sin(a-head),Math.cos(a-head))); if(off<ba){ ba=off; best={t,a,d}; } }
  if(!best) return; let a=best.a; for(let i=0;i<3;i++){ const cx=p.x+Math.sin(a)*1.9+Math.cos(a)*0.75, cz=p.z+Math.cos(a)*1.9-Math.sin(a)*0.75; a=Math.atan2(-(best.t.x-cx),-(best.t.z-cz)); }   // line it up with the shoulder camera
  head=a; pitch=0;
}

function gameUpdate(dt){
  const m=missionNow(); if(m!==mission){ mission=m; brief=[]; if(m){ titleEl.innerHTML=m+'<small>Esc · Brief</small>'; titleEl.style.opacity=1; titleT=5; note(objEl.textContent); } }
  if(titleT>0&&(titleT-=dt)<=0) titleEl.style.opacity=0;
  for(let i=fx.length-1;i>=0;i--) if((fx[i].life-=dt)<=0){ scene.remove(fx[i].o); fx.splice(i,1); }
  hitEl.style.opacity=Math.max(0,hitEl.style.opacity-dt*3);
  cross.textContent=aiming?'•':'+';
  updateMarkers();
}
window.__g={get marks(){return marks},get paused(){return paused},openPause,closePause,get brief(){return brief},get mission(){return mission},wheelKey,get aiming(){return aiming},set aiming(v){aiming=v},reload,aimAssist,get clip(){return clip}};
