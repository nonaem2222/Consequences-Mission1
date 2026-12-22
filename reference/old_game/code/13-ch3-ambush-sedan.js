/* ===== js/13-ch3-ambush-sedan.js ===== */
'use strict';
/* FILE: js/13-ch3-ambush-sedan.js
   Chapter 3 finale: police ambush, bushes; the BMW-style sedan
   All js files share one global scope and must load in numbered order (see index.html and README.md). */
/* ---------- chapter 3 finale: the ambush (3j) ---------- */
const CHS={on:false,mode:'',t:0,rc:0,stall:0,auto:false,cp:false,coast:false,cv:0,vs:false,safe:false,hideT:0,parkT:0,sirT:0,cops:[],bushes:[],wall:null,lr:null,lb:null};
PHONE_MSGS.push({t:'Just now',w:'Unknown',x:'I told them what you drive. Please stop leaving.'});
(function(){
  const red=ps1(new THREE.MeshBasicMaterial({color:0xff2020,fog:false})), blue=ps1(new THREE.MeshBasicMaterial({color:0x2a4cff,fog:false}));
  const mkCop=(x,z,ry,doom)=>{
    const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=ry; scene.add(g);
    sb(F1(0x161c2a),2.0,0.75,4.5,0,0.62,0,g); sb(F1(0xdfe3e6),1.9,0.45,4.5,0,0.45,0,g); sb(F1(0x161c2a),1.7,0.6,2.3,0,1.28,-0.1,g);
    sb(B1(0x10151c),1.55,0.4,0.05,0,1.3,-1.27,g); [[-0.8,-2.2],[0.8,-2.2],[-0.8,2.0],[0.8,2.0]].forEach(w=>sb(mDark,0.25,0.6,0.7,w[0],0.3,w[1],g));
    const r=sb(red,0.7,0.16,0.3,-0.45,1.68,-0.1,g), b=sb(blue,0.7,0.16,0.3,0.45,1.68,-0.1,g); r.visible=b.visible=false;
    CHS.cops.push({g:g,bars:[r,b],hx:x,hz:z,hry:ry,x:x,z:z,ry:ry,v:0,st:'wait',doom:doom,tree:null,tx:0,tz:0});
  };
  mkCop(-9.5,-4448,-Math.PI/2,11); mkCop(13.5,-4462,Math.PI/2,18); mkCop(-10,-4476,-Math.PI/2,25);
  const bm=F1(0x2f5f30), bm2=F1(0x3b7438);
  [[-6,-4540],[10,-4600],[-6,-4660],[10,-4720],[-6,-4780]].forEach(p=>{
    const g=new THREE.Group(); g.position.set(p[0],0,p[1]); scene.add(g);
    const a=new THREE.Mesh(new THREE.IcosahedronGeometry(1.5,0),bm); a.position.y=0.9; a.scale.set(1.5,0.95,1.3); g.add(a);
    const c=new THREE.Mesh(new THREE.IcosahedronGeometry(1.1,0),bm2); c.position.set(0.9,0.7,0.5); g.add(c);
    CHS.bushes.push({x:p[0],z:p[1]});
  });
  CHS.wall=col(-60,60,-4436.3,-4435.7); CHS.wall.hint='There is nothing out here for me on foot.';
  CHS.lr=new THREE.PointLight(0xff2418,0,40,1.1); CHS.lb=new THREE.PointLight(0x3355ff,0,40,1.1); scene.add(CHS.lr,CHS.lb);
})();
function chaseReset(){
  CHS.on=false; CHS.mode=''; CHS.t=0; CHS.rc=0; CHS.stall=0; CHS.auto=false; CHS.cp=false; CHS.coast=false; CHS.vs=false; CHS.safe=false; CHS.hideT=0; CHS.parkT=0;
  CHS.cops.forEach(c=>{ c.x=c.hx; c.z=c.hz; c.ry=c.hry; c.v=0; c.st='wait'; c.g.visible=true; c.g.position.set(c.x,0,c.z); c.g.rotation.y=c.ry; if(c.tree){ scene.remove(c.tree); c.tree=null; } });
  if(CHS.lr){ CHS.lr.intensity=0; CHS.lb.intensity=0; }
}
function chaseBush(){ let b=null, bd=9; CHS.bushes.forEach(o=>{ const d=Math.hypot(o.x-van.position.x,o.z-van.position.z); if(d<bd){ bd=d; b=o; } }); return b; }
function chasePrompt(){
  if(!CHS.on||F.dead) return '';
  if(CHS.mode==='run'&&F.van&&F.cut==='van'&&chaseBush()) return 'E  Ditch the van and hide in the bush';
  if(CHS.mode==='hide'&&CHS.hideT>1.5) return 'E  Come out of cover';
  return '';
}
function chaseInteract(){ if(!chasePrompt()) return false; if(CHS.mode==='run') chaseHide(chaseBush()); else chaseOut(); return true; }
function chaseStart(){
  CHS.on=true; CHS.mode='run'; CHS.t=0; CHS.rc=0; CHS.stall=0; CHS.safe=false;
  CHS.cops.forEach(c=>{ c.st='chase'; c.v=2; });
  toast('Police!',true,1600); sfxCrash(0.4,0);
  sayN('Police! They were waiting in the grass. They knew the van.','inner',3600);
  after(3.8,()=>sayN('Pull over! We have a report on this vehicle!','voice',3000));
  after(7.2,()=>sayN('The bushes. I could ditch the van and hide. Or just drive.','inner',4200));
  after(7.4,()=>toast('Near a bush, press E to hide. Or outrun them.',false,4400));
}
function chaseHide(b){
  CHS.mode='hide'; CHS.hideT=0; CHS.safe=false; CHS.vs=false; CHS.parkT=0; CHS.coast=true; CHS.cv=Math.max(Vn.v,6);
  const hx=b.x+(b.x>2?2.3:-2.3);
  F.van=false; F.cut=''; F.walk=true; F.locked=true; setEngine(0,0.2); Vn.v=0; spots.forEach(l=>{ l.intensity=0; }); vanCol.off=true;
  P.x=hx; P.z=b.z; P.y=1.65; P.pitch=0; P.roll=0; P.yaw=hx>2?Math.PI/2:-Math.PI/2; sfxThud(0.6,0); sfxClick();
  CHS.cops.forEach(c=>{ if(c.st==='chase') c.st='hunt'; });
  sayN('Stay down. Do not move until the sirens are gone.','inner',4600);
}
function chaseOut(){
  if(!CHS.safe){ F.locked=true; CHS.mode='caught'; sayN('There! He is right there!','voice',1800); after(1.6,()=>{ D.cause='You came out too early. They were still there.'; die(); }); return; }
  F.locked=false; chaseEnd(true); sayN('They are gone. The van is wrecked. I am on foot.','inner',4400); after(4.8,()=>sayN('Ashby is a long walk back.','inner',3400));
}
function chaseEnd(lost){
  CHS.on=false; CHS.mode=''; G.cdn=true; G.vgone=!!lost; setVanCol(); CHS.lr.intensity=0; CHS.lb.intensity=0; CHS.coast=false; saveNow(false);
}
function chaseStopped(){
  chaseEnd(false); toast('You lost the police',false,3200);
  after(1.2,()=>sayN('Steam from under the hood, but the engine is still running. The van held.','inner',4400));
  after(5.8,()=>sayN('Back to Ashby. Before they come looking again.','inner',3600));
}
const SED_S=0.74; /* the old van is squashed to 74% height, then the sports body is built around it */
function sedanLook(){ sedanSync(); }
function sedanSync(){
  const on=!!G.sedan;
  if(on&&!sedanG) sedanBuild();
  if(on===sedanOn) return; sedanOn=on;
  van.scale.y=on?SED_S:1;
  vHood.scale.y=on?0.6:1; vHood.position.y=on?0.575:0.725;
  [0,1,2].forEach(i=>{ if(vShell[i]) vShell[i].material.color.setHex(on?0x26354f:0x7a4a2a); });
  if(vInM){ vInM.dk.color.setHex(on?0x15171b:0x2e2a24); vInM.cl.color.setHex(on?0x30323a:0x4a4236); vInM.sm.color.setHex(on?0xa0592a:0x3a3028); }
  vJunk.forEach(m=>{ m.visible=!on; });
  if(sedanIn) sedanIn.visible=on;
  applyG();
}
function sedanBuild(){
  const S=SED_S, g=new THREE.Group(), gi=new THREE.Group(); van.add(g); van.add(gi); sedanG=g; sedanIn=gi;
  const paint=F1(0x26354f), glass=F1(0x0e161d), dkm=F1(0x0d0e10), chr=F1(0xa6acb4), leather=F1(0x18191c);
  const w=(m,W,H,D,x,y,z,par)=>sb(m,W,H/S,D,x,y/S,z,par||g); /* sizes in world height */
  // ---- outside ----
  w(paint,2.0,0.42,4.88,0,0.51,0.06);                       // low body
  w(dkm,2.04,0.09,3.1,0,0.33,0.15);                         // side skirts
  { const sh=new THREE.Shape(); sh.moveTo(-0.9,0.72/S); sh.lineTo(-0.35,1.46/S); sh.lineTo(1.15,1.46/S); sh.lineTo(1.7,0.72/S); sh.closePath();
    const ge=new THREE.ExtrudeGeometry(sh,{depth:1.72,bevelEnabled:false}); ge.rotateY(-Math.PI/2); ge.translate(0.86,0,0);
    g.add(new THREE.Mesh(ge,glass)); }                      // sloped windshield, windows, rear window
  w(paint,1.74,0.08,1.6,0,1.46,0.4);                        // roof
  [-0.87,0.87].forEach(x=>{ w(paint,0.04,0.74,0.1,x,1.09,0.45); w(paint,0.14,0.1,0.2,x*1.22,1.0,-0.5); }); // B-pillars, mirrors
  w(paint,1.8,0.05,0.22,0,0.76,2.38);                       // little boot spoiler
  [-1,1].forEach(s=>{
    w(chr,0.36,0.2,0.04,s*0.2,0.56,-2.39); w(F1(0x0b0c0e),0.3,0.15,0.04,s*0.2,0.56,-2.41);   // kidney grille
    w(dkm,0.5,0.13,0.04,s*0.66,0.66,-2.395);                                                 // headlight housings
    w(B1(0x9fd0ff),0.16,0.16,0.02,s*0.54,0.66,-2.415); w(B1(0x9fd0ff),0.16,0.16,0.02,s*0.78,0.66,-2.415);
    w(B1(0xf4f9ff),0.1,0.1,0.02,s*0.54,0.66,-2.43); w(B1(0xf4f9ff),0.1,0.1,0.02,s*0.78,0.66,-2.43); // twin round lamps
    w(B1(0xd01818),0.5,0.13,0.04,s*0.66,0.62,2.52); w(B1(0xd01818),0.1,0.3,0.04,s*0.9,0.62,2.52);  // L-shaped tail lights
    w(chr,0.12,0.09,0.12,s*0.55,0.36,2.56);                                                  // exhausts
    [0.46,0.495,0.53].forEach((y,i)=>w(B1([0x4aa3df,0x1c3f94,0xd8202a][i]),0.012,0.026,1.3,s*1.006,y,0.6)); // M stripes
    [[-1.4],[1.4]].forEach(p=>{ w(F1(0xc9ced4),0.03,0.38,0.5,s*1.165,0.26,p[0]); w(dkm,0.035,0.12,0.14,s*1.17,0.26,p[0]); }); // rims
  });
  w(dkm,1.3,0.1,0.04,0,0.38,-2.4); w(dkm,1.6,0.12,0.04,0,0.38,2.52);   // bumpers
  w(B1(0x1d4fb0),0.16,0.012,0.16,0,0.725,-1.5); w(B1(0xffffff),0.08,0.012,0.08,0,0.73,-1.5); // roundel on the hood
  // ---- inside ----
  const sm=vInM.sm;
  sb(sm,0.5,0.14,0.5,0,0.5,0.5,gi); sb(sm,0.5,0.62,0.12,0,0.88,0.78,gi);                     // 5th seat (middle back)
  [[-0.5,-0.7],[0.5,-0.7],[-0.5,0.4],[0,0.4],[0.5,0.4]].forEach((p,i)=>{
    sb(leather,0.26,0.2,0.1,p[0],1.32,p[1]+0.38,gi);                                           // headrests
    if(i<2) [-1,1].forEach(s=>sb(leather,0.07,0.5,0.18,p[0]+s*0.285,0.86,p[1]+0.3,gi));       // sport bolsters
  });
  [-0.85,0,0.85].forEach(x=>{                                                                  // air vents
    sb(F1(0x08090a),0.26,0.1,0.03,x,1.03,-1.09,gi);
    [-0.03,0,0.03].forEach(y=>sb(chr,0.22,0.008,0.012,x,1.03+y,-1.072,gi));
    sb(B1(0x6fc3ff),0.26,0.012,0.012,x,0.975,-1.08,gi);
  });
  sb(F1(0x08090a),0.3,0.06,0.03,0,0.8,-1.09,gi); sb(B1(0x4ab0ff),0.12,0.035,0.012,-0.06,0.8,-1.072,gi); // A/C climate panel
  [0.06,0.12].forEach(x=>sb(chr,0.04,0.04,0.02,x,0.8,-1.072,gi));
  // blue GPS on the dash
  sb(F1(0x101418),0.44,0.28,0.06,0.18,1.3,-1.36,gi); sb(F1(0x101418),0.05,0.12,0.05,0.18,1.15,-1.36,gi);
  sb(B1(0x2f7bff),0.38,0.22,0.012,0.18,1.3,-1.322,gi); sb(B1(0x8cc4ff),0.38,0.035,0.014,0.18,1.395,-1.32,gi);
  sb(B1(0xbfe3ff),0.03,0.17,0.014,0.18,1.28,-1.318,gi); sb(B1(0xbfe3ff),0.14,0.025,0.014,0.25,1.31,-1.318,gi);
  sb(B1(0xffffff),0.05,0.05,0.016,0.18,1.24,-1.316,gi);
  gi.visible=false; g.visible=false;
}

