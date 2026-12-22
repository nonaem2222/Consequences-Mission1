/* ===== js/10-ch2b-logic.js ===== */
'use strict';
/* FILE: js/10-ch2b-logic.js
   Chapter 2b/3a: torch, branch choice, The Something sightings, police stop, cot, morning, OBJECTIVES list
   All js files share one global scope and must load in numbered order (see index.html and README.md). */
/* ---------- chapter 2b: logic (torch, branch choice, The Something) ---------- */
F.apt=0;
const torchL=new THREE.PointLight(0xfff2d0,0,18,1.2); scene.add(torchL);
const SI={t:20,site:'',active:false,until:0,watch:0,count:0,kind:'',room:null};
const SI_LINES=['Nothing there.','A coat on the wall. Just a coat.','My eyes are tired.','Do not look again.','There is nobody else here.','It was nothing.','Just the dark playing with me.','Cold in here.'];
function torchToggle(){
  if(G.torchCharge<=0){ toast('The batteries are dead. I need new ones.',false,2200); return; }
  G.torchOn=!G.torchOn; sfxClick(); drawHud();
}
function torchBattery(){
  if(!hasItem('torch')){ toast('Batteries. I need something to put them in.',false,2400); return; }
  ST.bar[ST.sel]=null; G.torchCharge=100; sfxClick(); tone('sine',900,1200,0.15,0.07,0); toast('Fresh batteries. The light is full again.',false,2400); drawHud();
}
function torchUpdate(dt){
  if(G.torchOn){
    G.torchCharge=Math.max(0,G.torchCharge-0.7*dt);
    if(G.torchCharge<=0){ G.torchOn=false; toast('The flashlight dies.',false,2400); drawHud(); }
    else if(!hasItem('torch')){ G.torchOn=false; }
  }
  torchL.intensity=G.torchOn?(G.torchCharge<12?(Math.sin(T*30)>-0.2?1.1:0.2):1.25):0;
  torchL.position.set(P.x-Math.sin(P.yaw)*1.0,P.y-0.1,P.z-Math.cos(P.yaw)*1.0);
}
function chooseBranch(b){
  setBranch(b); sfxBeat(0.6); tone('sine',60,40,1.2,0.3,0);
  after(2.2,()=>say('The air behind me just went cold.','inner',3400));
  netG(); saveNow(true);
}
function branchCheck(){
  if(!G.done||G.branch) return;
  const pts=[]; if(F.van) pts.push([van.position.x,van.position.z]); if(F.walk&&!F.apt&&!F.store) pts.push([P.x,P.z]);
  for(const q of pts){ if(q[1]<-866){ if(q[0]<-12){ chooseBranch('L'); return; } if(q[0]>16){ chooseBranch('R'); return; } } }
}
/* The Something, glimpsed while looting: a corner, or outside a window. You always think it is nothing. */
function siteRooms(){ if(F.apt) return APT.rooms[F.apt-1]; if(inMansion()) return MAN.rooms; if(inRentHouse()) return RENT.rooms; return null; }
function siteId(){ return F.apt?('a'+F.apt):(inMansion()?'m':(inRentHouse()?'r':'')); }
function inRoom(r){ return P.x>=r.x1&&P.x<=r.x2&&P.z>=r.z1&&P.z<=r.z2; }
function sightingStart(rooms){
  let room=rooms.find(inRoom);
  if(!room){ let bd=1e9; rooms.forEach(r=>{ const d=Math.hypot(P.x-(r.x1+r.x2)/2,P.z-(r.z1+r.z2)/2); if(d<bd){ bd=d; room=r; } }); }
  let x,z; SI.kind=Math.random()<0.45?'window':'corner';
  if(SI.kind==='window'){ x=room.win[0]; z=room.win[1]+room.win[2]*2.4; }
  else {
    const cs=[[room.x1+0.8,room.z1+0.8],[room.x2-0.8,room.z1+0.8],[room.x1+0.8,room.z2-0.8],[room.x2-0.8,room.z2-0.8]];
    cs.sort((a,b)=>Math.hypot(b[0]-P.x,b[1]-P.z)-Math.hypot(a[0]-P.x,a[1]-P.z));
    const c=cs[(Math.random()*2)|0]; x=c[0]; z=c[1];
  }
  SI.room=room; ghost.position.set(x,0,z); ghost.rotation.y=Math.atan2(P.x-x,P.z-z); ghost.visible=true; SI.active=true; SI.until=T+9; SI.watch=0;
}
function sightingEnd(seen){
  ghost.visible=false; SI.active=false; SI.count++; SI.t=35+Math.random()*45;
  if(seen){
    sfxBeat(0.45); P.roll+=(Math.random()<0.5?-1:1)*0.04;
    const l=SI_LINES.filter(x=>!seenDialogue.has(x)); if(l.length) say(l[(Math.random()*l.length)|0],'inner',2600);
  }
}
function sightingUpdate(dt){
  const id=siteId();
  if(id!==SI.site){ SI.site=id; if(SI.active){ ghost.visible=false; SI.active=false; } if(id) SI.t=18+Math.random()*22; }
  if(!id) return;
  const rooms=siteRooms(); if(!rooms) return;
  if(F.cut||F.locked||UI.open||MG.on||PH.on) return;
  if(!SI.active){ SI.t-=dt; if(SI.t<=0&&SI.count<12) sightingStart(rooms); return; }
  ghost.rotation.y=Math.atan2(P.x-ghost.position.x,P.z-ghost.position.z);
  const dx=ghost.position.x-P.x, dz=ghost.position.z-P.z, d=Math.hypot(dx,dz), dot=(-Math.sin(P.yaw)*dx-Math.cos(P.yaw)*dz)/Math.max(d,0.01);
  if(SI.room&&inRoom(SI.room)&&dot>0.9&&d<16) SI.watch+=dt; else SI.watch=Math.max(0,SI.watch-dt*0.5);
  if(SI.watch>0.45) sightingEnd(true); else if(T>SI.until||d<2.2) sightingEnd(d<2.2||SI.watch>0.1);
}

/* ---------- chapter 2b: The Something strikes, the police stop, the objective list ---------- */
const SM={on:0,dur:2.6,cool:0,live:false};
const smL=new THREE.PointLight(0xff1a10,0,16,1); scene.add(smL);
function somethingStrike(remote){
  if(T<SM.cool||F.ended) return; SM.cool=T+6; SM.on=T+SM.dur; SM.live=true;
  const ry=F.van?van.rotation.y:camera.rotation.y, fx=-Math.sin(ry), fz=-Math.cos(ry);
  const bx=F.van?van.position.x:P.x, bz=F.van?van.position.z:P.z;
  ghost.position.set(bx+fx*5,0,bz+fz*5); ghost.rotation.y=Math.atan2(bx-ghost.position.x,bz-ghost.position.z);
  ghost.scale.setScalar(1.7); ghost.visible=true;
  smL.position.set(ghost.position.x-fx*1.5,2.2,ghost.position.z-fz*1.5);
  D.cause='The Something caught you. Do not be greedy.'; ST.hp=Math.max(0,ST.hp-tough(25)); if(!remote) netSend({t:'sm'});
  drawHud();
  if(F.van) Vn.v=-2.5; else { P.x-=fx*0.6; P.z-=fz*0.6; }
  sfxScream(1,0); sfxThud(1,0); sfxBeat(0.7); noise(0.8,'highpass',2400,2400,0.6,0.2,0);
}
function smUpdate(dt){
  if(T<SM.on){
    const k=(SM.on-T)/SM.dur;
    $('hurt').style.opacity=(Math.min(1,k*1.7)*0.85).toFixed(2);
    const g=$('greedy'); g.style.opacity=1; g.style.transform='translate('+((Math.random()-0.5)*6).toFixed(1)+'px,'+((Math.random()-0.5)*4).toFixed(1)+'px)';
    smL.intensity=3.2*k*(Math.sin(T*55)>-0.3?1:0.25);
    ghost.position.x+=(Math.random()-0.5)*0.05;
  } else if(SM.live){
    SM.live=false; $('greedy').style.opacity=0; $('greedy').style.transform=''; $('hurt').style.opacity=0; smL.intensity=0;
    ghost.visible=false; ghost.scale.setScalar(1);
  }
}

/* the police stop at the end of the road */
const POL={bars:[],lights:[],all:[],col:null,gone:false};
(function(){
  const sh=ps1(new THREE.MeshBasicMaterial({color:0x000000}));
  const carAt=(x,z,ry)=>{
    const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=ry; scene.add(g);
    sb(F1(0x161c2a),2.0,0.75,4.5,0,0.62,0,g); sb(F1(0xdfe3e6),1.9,0.45,4.5,0,0.45,0,g); sb(F1(0x161c2a),1.7,0.6,2.3,0,1.28,-0.1,g);
    sb(B1(0x10151c),1.55,0.4,0.05,0,1.3,-1.27,g); [[-0.8,-2.2],[0.8,-2.2],[-0.8,2.0],[0.8,2.0]].forEach(w=>sb(mDark,0.25,0.6,0.7,w[0],0.3,w[1],g));
    const red=ps1(new THREE.MeshBasicMaterial({color:0xff2020,fog:false})), blue=ps1(new THREE.MeshBasicMaterial({color:0x2a4cff,fog:false}));
    const r=sb(red,0.7,0.16,0.3,-0.45,1.68,-0.1,g), b=sb(blue,0.7,0.16,0.3,0.45,1.68,-0.1,g); POL.bars.push([r,b]); POL.all.push(g);
    return g;
  };
  carAt(-0.5,-1441,Math.PI/2+0.14); carAt(4.3,-1441.2,Math.PI/2-0.1);
  POL.col=col(-4,8,-1443.2,-1438.8); POL.col.hint='A police checkpoint. I cannot go through.';
  [-1,1.2,3.4,5.6].forEach(x=>{ POL.all.push(sb(F1(0xff6a20),0.4,0.65,0.4,x,0.33,-1430), sb(F1(0xe8e8e0),0.42,0.12,0.42,x,0.4,-1430)); });
  [[0.8,0],[3.8,1]].forEach(o=>{
    const cop=person({top:0x1d2634,bottom:0x151b25,cap:0x10151d,skin:o[1]?0xbf9a80:0xc9a98d}); cop.g.position.set(o[0],0,-1436); cop.g.rotation.y=0; cop.g.visible=true; POL.all.push(cop.g);
    if(!o[1]) cop.armR.rotation.x=-2.7;
  });
  const lr=new THREE.PointLight(0xff2418,0,40,1.1), lb=new THREE.PointLight(0x3355ff,0,40,1.1);
  lr.position.set(-0.5,2.6,-1439); lb.position.set(4.3,2.6,-1439); scene.add(lr,lb); POL.lights=[lr,lb];
})();
function policeGone(){
  POL.gone=true; POL.all.forEach(o=>{ o.visible=false; }); POL.lights.forEach(l=>{ l.intensity=0; }); POL.col.off=true; endWall.off=true;
}
function policeLights(){
  if(G.day){ if(!POL.gone) policeGone(); return; }
  if(POL.gone) policeBack();
  const near=van.position.z<-1180, ph=((T*4)|0)%2;
  POL.bars.forEach(p=>{ p[0].visible=ph===0; p[1].visible=ph===1; });
  POL.lights[0].intensity=near&&ph===0?2.4:0; POL.lights[1].intensity=near&&ph===1?2.4:0;
}
function policeStopped(){
  G.pol=true; netG();
  say('A checkpoint. Police lights across the road.','inner',3600);
  after(4.0,()=>say('Engine off! Step out of the vehicle, sir!','voice',3400));
  after(7.8,()=>say('They will ask my name. They will find the file. Back to the asylum.','inner',4200));
  after(12.4,()=>{ say('I cannot go through. Turn around. Now.','inner',3400); toast('Turn the van around',false,3400); });
}
function sleepTalk(){
  G.sleeping=true; talkBegin(); F.cut='talk'; D.t=0; D.ty=Math.atan2(-(man.g.position.x-P.x),-(man.g.position.z-P.z));
  const L=(t,txt,k,d)=>after(t,()=>say(txt,k||'voice',d||3.8));
  L(0,'Back already? Son, you look like you saw it again.');
  L(4.2,'I told him about the lights on the road. The police. I did not say why I could not pass them.','inner',4.4);
  L(9.2,'A roadblock, hm. They have been parked out there since dusk. Looking for somebody.');
  L(13.8,'I asked if I could sleep here tonight. Just until morning.','inner',3.8);
  L(18.2,'Hm. There is a cot right by the front door, in the corner on your left as you come in. Blanket is clean. Mostly.',null,4.6);
  L(22.4,'Stay as long as you need. No questions.');
  L(26.4,'Only one thing. If you hear something outside tonight, do not go look. Just keep the lights on.',null,4.4);
  after(31.0,()=>{ G.cot=true; F.cut=''; TALK.on=false; toast('The cot is in the corner by the front door',false,4200); say('The cot. Left corner, by the door.','inner',3600); });
  talkEnd();
}
function nearCot(){ return F.store&&G.cot&&!G.slept&&!F.locked&&!F.cut&&Math.hypot(P.x-COT.x,P.z-COT.z)<2.2; }
function sleepNow(){
  F.locked=true; F.cut='sleep'; $('prompt').hidden=true; sfxClick(); sfxCreak(1.2,0.1);
  const f=$('fade'); f.style.background='#000'; f.style.transition='opacity 2.4s linear'; f.style.opacity=1;
  after(3.0,()=>{ G.slept=true; G.day=true; P.pitch=0; });
  after(4.4,()=>{ f.style.transition='opacity 4s ease'; f.style.opacity=0; });
  after(5.2,()=>{ toast('Chapter 2 Completed',true,5200); });
  after(10.6,()=>{ toast('Chapter 3',true,5200); });
  after(6.5,()=>{ F.cut=''; F.locked=false; say('Morning. Daylight through the window.','inner',3600); saveNow(true); });
  after(11.5,()=>say('The road is still out there.','inner',3600));
}

/* the cot in the corner of the store */
const COT={x:S.x-4.3,z:S.z-3.0};
(function(){
  sb(F1(0x4a3a2a),2.1,0.3,0.9,COT.x,0.2,COT.z); sb(F1(0x8a8a78),2.0,0.12,0.8,COT.x,0.42,COT.z);
  sb(F1(0xb8b49c),0.45,0.14,0.6,COT.x-0.7,0.55,COT.z); sb(F1(0xa83228),1.2,0.1,0.84,COT.x+0.35,0.52,COT.z);
  col(COT.x-1.1,COT.x+1.1,COT.z-0.5,COT.z+0.5);
  COT.mark=sb(B1(0xffe9a8),0.22,0.22,0.22,COT.x,1.7,COT.z); COT.mark.visible=false;
})();

/* morning */
let FARK=0; const duskC=new THREE.Color(0xe0a064), duskDir=new THREE.Color(0xffb070);
let DAYK=0; const dayC=new THREE.Color(0xa9c0d4), nightC=new THREE.Color(0x0f1829), dayDir=new THREE.Color(0xfff0d0), nightDir=new THREE.Color(0x9db4e8);
function dayUpdate(dt){
  if(COT.mark){ COT.mark.visible=F.store&&G.cot&&!G.slept; COT.mark.position.y=1.7+Math.sin(T*3)*0.12; COT.mark.rotation.y=T*1.5; }
  const clkOn=G.nights>=1&&G.rented; DAYK+=((clkOn?clockDay():(G.day?1:0))-DAYK)*Math.min(1,dt*0.7); if(!clkOn&&G.day&&DAYK>0.995) DAYK=1;
  FARK+=((clkOn?clockTint():(G.far?1:0))-FARK)*Math.min(1,dt*0.7); cOut.copy(nightC).lerp(dayC,DAYK); if(FARK>0.001) cOut.lerp(duskC,FARK*0.85);
  if(DAYK<0.01) return;
  hemi.intensity=lerp(hemi.intensity,1.15,DAYK); dirL.color.copy(nightDir).lerp(dayDir,DAYK); if(FARK>0.001) dirL.color.lerp(duskDir,FARK); dirL.intensity=Math.max(dirL.intensity,outK*1.0*DAYK);
  scene.fog.far=lerp(scene.fog.far,150,DAYK*outK); scene.fog.near=lerp(scene.fog.near,20,DAYK*outK);
  moon.visible=DAYK<0.5; stars.visible=DAYK<0.5;
}

/* the objective list (top right, under the GPS map when there is one) */
const OBJ_PH=[
  {i:[['Force open your cell door',()=>F.doorOpen],['Get out through the fence',()=>F.squeezed],['Take the car and drive home',()=>D.crashed]]},
  {i:[['Follow the light up the road',()=>F.store||F.talked],['Talk to the old man',()=>F.talked],['Take his van and drive on',()=>F.vend]]},
  {i:[['Drive until you find a house',()=>G.stopped],['Find a GPS',()=>G.got.gps],['Find a flashlight',()=>G.got.flash],['Find a phone',()=>G.got.phone],['Wire the GPS into the van',()=>G.gps],['Wire the headlights',()=>G.flash]]},
  {i:[['Drive on and pick a road',()=>!!G.branch],['Follow the road to its end',()=>!!G.pol],['Search the buildings for supplies (optional)',()=>false,1]]},
  {i:[['Turn the van around',()=>!!G.turned],['Drive back to the gas station',()=>!!G.inn],['Ask if you can sleep there',()=>!!G.cot],['Lie down on the cot (corner by the door)',()=>!!G.slept]]},
  {i:[['Get back in the van',()=>F.van||G.passed],['Drive on, past where the police were',()=>!!G.passed],['Keep driving',()=>!!G.cs3]]},
  {i:[['Keep driving until you see a town',()=>!!G.town],['Find the man by the empty house',()=>!!G.meetOld],['Rent the house ($5 a day)',()=>!!G.rented],['Sell valuables at the pawn shop (optional)',()=>false,1],['Buy a phone charger at the pawn shop',()=>!!(G.chPlaced||hasItem('charger')||G.chEver)],['Plug the phone in at the house (socket by the bed)',()=>!!(G.charging||G.charged||G.chEver)],['Sleep so the phone charges',()=>!!G.chEver]]},
  {i:[['Tell Barney you want to look ahead',()=>!!CAT.open],['Drive a little further up the road',()=>CAT.st>0],['Decide what to do about the cat',()=>CAT.st>=2]]},
  {i:[['Buy cat treats at the grocery',()=>CAT.st>=4||hasItem('cattreat')||CAT.tr>0,0,()=>CAT.st===2],['Win his trust: feed him treats',()=>CAT.st>=4,0,()=>CAT.st===2]]},
  {i:[['Drive on down the road',()=>!!(CHS.on||G.cdn)],['Get away from the police',()=>!!G.cdn,0,()=>!(CHS.on||G.cdn)],['Head back to Ashby',()=>!!G.back,0,()=>!G.cdn],['Visit the car shop',()=>!!G.end3,0,()=>!(G.back&&G.vgone)]]},
  {i:[['Go back to the house',()=>!!(G.brev||inRentHouse())],['Stay with Barney',()=>!!G.bdead],['Stay at the house',()=>!!G.cop]]},
  {i:[['Get in the car',()=>!!(F.van||G.ran)],['Leave Ashby before they come back',()=>!!G.ran]]},
  {i:[['Take a shopping cart (in the lobby, left of the entrance)',()=>!!(HS.hold||HS.cart.length||G.shopDone||G.roadSkip||Object.keys(G.mats||{}).length),0,0,1],
      ['TENTS & CAMPING aisle: tent canvas, tent poles, tent stakes, matches',()=>!!G.shopDone||['canvas','tentpoles','tentstakes','matches'].every(hsHave),0,0,1],
      ['TOOLS & HARDWARE aisle: rope, hammer',()=>!!G.shopDone||['rope','hammer'].every(hsHave),0,0,1],
      ['LUMBER & BUILDING aisle: firewood, kindling, fire stones',()=>!!G.shopDone||['firewood','kindling','firestones'].every(hsHave),0,0,1],
      ['Pay at lane 1, then push the cart to your car',()=>!!G.shopDone],
      ['Drive out the gate at the east end of the parking lot',()=>!!G.roadSkip],
      ['Camp: find the clearing beside the road and set up your tent and fire',()=>(G.camp|0)>=4]]},
  {i:[['Keep the fire alive until morning',()=>(G.camp|0)>=5,0,()=>!(typeof N6!=='undefined'&&N6.on)]]},
  {i:[['Go to sleep',()=>(G.camp|0)>=6,0,()=>!(DR.night&&(G.camp|0)===5)]]},
  {i:[['Go to Barney',()=>(G.camp|0)>=6||DR.st==='talk'||DR.st==='cut',0,()=>DR.st!=='walk']]},
  {i:[['Go to sleep',()=>(G.camp|0)>=7,0,()=>!(DR.night&&(G.camp|0)===6)]]},
  {i:[['Follow the faint light in the woods, east of the camp',()=>H7.pr>=1,0,()=>!H7.show],['Find what he was looking at',()=>H7.pr>=2,0,()=>!H7.show],['Leave the house',()=>H7.pr>=4,0,()=>!H7.show||H7.pr<2]]},
  {i:[['Go back to the camp',()=>H8.pr>=1||(G.camp|0)>=12,0,()=>(G.camp|0)<11],['Rest at the camp for a while',()=>(G.camp|0)>=12,0,()=>(G.camp|0)<11],['Get in the van and drive on',()=>(G.camp|0)>=13,0,()=>(G.camp|0)<12]]},
  {i:[['Drive down the long road to the hotel',()=>(G.camp|0)>=16,0,()=>(G.camp|0)<15],['Pick up your keys at the front desk',()=>!!G.h9in,0,()=>(G.camp|0)<16],['Take the elevator to the 7th floor',()=>!!H9.f,0,()=>!G.h9in],['Go to suite 701',()=>!!H9.room,0,()=>!H9.f]]}
];
let objSig='', objT=0, objEmpty=false;
function objUpdate(dt){
  const box=$('obj'), act=running&&!F.ended&&!CS3.on, vis=act&&!objEmpty;
  if(box.hidden===vis) box.hidden=!vis;
  if(!act) return;
  if(T<objT) return; objT=T+0.2;
  box.style.top=($('gpsMap').hidden?16:184)+'px';
  const hid=it=>!!(it[3]&&it[3]());
  let pi=OBJ_PH.findIndex((ph,k)=>(k<12||G.c5)&&ph.i.some(it=>!it[2]&&!it[1]()&&!hid(it))), all=false; if(pi<0){ pi=OBJ_PH.length-1; all=true; }
  const minPh=G.c5?12:G.ran?11:G.cop?11:(G.end3||G.brev||G.will||G.bdead)?10:(G.cdn||CHS.on)?9:CAT.st>=3?8:CAT.open?7:(G.cs3||G.town||G.meetOld||G.rented||G.sleptT)?6:(G.day||G.passed)?5:0; if(pi<minPh){ pi=minPh; all=false; }
  let items=[], blocked=false;
  OBJ_PH[pi].i.forEach(it=>{ if(hid(it)) return; const d=!it[2]&&it[1]();
    if(d) items.push(it); else if(it[4]) items.push(it); else if(it[2]){ if(!blocked) items.push(it); } else if(!blocked){ items.push(it); blocked=true; } });
  objEmpty=all||!items.length||(G.c5&&!!G.shopDone&&!!G.roadSkip&&(G.camp|0)>=4&&!(typeof N6!=='undefined'&&N6.on)&&!(DR.st==='walk'||(DR.night&&((G.camp|0)===5||(G.camp|0)===6))||(H7.show&&(G.camp|0)===10)||((G.camp|0)>=11&&(G.camp|0)<=16)));
  if(objEmpty){ box.hidden=true; objSig=''; return; }
  const sig=pi+':'+items.map(it=>(it[1]()?'1':'0')+it[0].length).join(',');
  if(box.hidden) box.hidden=false;
  if(sig===objSig) return; objSig=sig;
  box.textContent=''; const h=document.createElement('h4'); h.textContent='OBJECTIVES'; box.appendChild(h);
  const ul=document.createElement('ul');
  items.forEach(it=>{ const li=document.createElement('li'); li.textContent=it[0]; if(it[2]) li.className='opt'; else if(it[1]()) li.className='done'; ul.appendChild(li); });
  box.appendChild(ul);
}


