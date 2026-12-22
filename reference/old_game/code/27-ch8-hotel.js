/* ===== js/27-ch8-hotel.js ===== */
'use strict';
/* FILE: js/27-ch8-hotel.js  (Chapter8a)
   CHAPTER 8, the hotel. After the phone scene (G.camp=14, "End of Chapter 7") a text from an old friend from the asylum arrives
   (G.camp=15): meet him at the hotel, suite 701, on the long road. A luxury resort hotel (HOTEL name below) stands at x=14..48, z=-5012..-4988,
   EAST of the road. Entering the lobby sets G.camp=16. Ground floor: lobby + reception (check in = G.h9in), elevator, gym, bar and restaurant,
   pool deck behind (north). Valet at the curb: keys (G.h9park, van moved to the lot) and bring the car back. The 7th floor is a separate
   little area at x=200 (X7), reached by the elevator with a fade. Suite 701 opens with the room key. The friend's story is NOT built yet.
   Interactions: h9Act/h9Prompt/h9Do (hooked into the prompt chain and the E key). Update: h9Update from dreamUpdate (camp>=14). Save keys h9i, h9p. */
const H9={pr:0,t:0,fade:false,f:false,room:false,open:false,past:false,dc:null,piv:null,npc:[],tl:{}};
const HOTEL='THE GRAND MERIDIAN';
(function(){
  const n0=scene.children.length;
  const t=(x,y,z,w,h,d,m,c)=>box(m,w,h,d,x,y,z,c?{col:true}:{});
  const mk=c=>F1(c), bright=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:c},o||{}));
  const mCr=mk(0xe9dcc6), mMar=mk(0xefc3cf), mPk=mk(0xe8688a), mTl=mk(0x27a39d), mGd=mk(0xc9a24f), mWd=mk(0x4a3020), mDk=mk(0x24242a);
  const mAs=mk(0x25252a), mCp=mk(0x6e2535), mDeck=mk(0xdccdac), mGr=mk(0x2f7a3f), mWh=mk(0xf2efe8), mTrk=mk(0x6b4a2a), mRug=mk(0xc85a78), mWdL=mk(0x8a6a48);
  const mGlow=bright(0xff5fa0,{fog:false}), mWater=bright(0x37c6d0,{transparent:true,opacity:0.88});
  const light=(x,y,z,c,i,d)=>{ const l=new THREE.PointLight(c,i,d,1.2); l.position.set(x,y,z); scene.add(l); return l; };
  const plane=(w,h,x,y,z,ry,mat)=>{ const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat); m.position.set(x,y,z); m.rotation.y=ry; scene.add(m); return m; };
  const tex=(w,h,fn)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; fn(c.getContext('2d'),w,h); const x=new THREE.CanvasTexture(c); x.magFilter=x.minFilter=THREE.NearestFilter; x.generateMipmaps=false; return x; };
  const neon=(txt,w,h,col,bg)=>tex(w,h,(g,W,H)=>{ g.fillStyle=bg; g.fillRect(0,0,W,H); g.font='bold '+Math.floor(H*0.5)+'px Georgia,serif'; g.textAlign='center'; g.textBaseline='middle'; g.shadowColor=col; g.shadowBlur=12; g.fillStyle=col; g.fillText(txt,W/2,H/2+2,W-32); g.fillText(txt,W/2,H/2+2,W-32); g.shadowBlur=0; g.strokeStyle=col; g.lineWidth=3; g.strokeRect(5,5,W-10,H-10); });
  const palm=(x,z,h)=>{ t(x,h/2,z,0.3,h,0.3,mTrk); for(let i=0;i<6;i++){ const a=i*Math.PI/3, m=new THREE.Mesh(new THREE.BoxGeometry(2.4,0.06,0.5),mGr); m.position.set(x+Math.cos(a)*1.0,h-0.05,z+Math.sin(a)*1.0); m.rotation.set(0,-a,0.28); scene.add(m); } col(x-0.2,x+0.2,z-0.2,z+0.2); };
  const person2=(x,z,o,tx,tz)=>{ const p=person(o); p.g.position.set(x,0,z); p.g.rotation.y=Math.atan2(tx-x,tz-z); p.g.visible=true; H9.npc.push({g:p.g,r:p.g.rotation.y}); return p; };
  const car=(x,z,c)=>{ t(x,0.5,z,1.9,0.7,4.2,mk(c),1); t(x,1.1,z-0.2,1.7,0.55,2.2,mk(0x1a2230)); [[-0.9,-1.4],[0.9,-1.4],[-0.9,1.4],[0.9,1.4]].forEach(w=>t(x+w[0],0.3,z+w[1],0.2,0.6,0.6,mDk)); };
  /* --- outside: driveway, lot, canopy, valet stand --- */
  t(10,0.016,-5000,9,0.03,34,mAs); t(30,0.016,-4971,36,0.03,30,mAs);
  for(let i=0;i<6;i++) t(18+i*5,0.03,-4974,0.12,0.01,6,mWh);
  car(18,-4966,0xe8688a); car(33,-4966,0x27a39d); car(43,-4975,0xf2efe8);
  t(11,4.2,-5000,6,0.25,12,mPk); t(8.2,2.1,-5006,0.4,4.2,0.4,mGd,1); t(8.2,2.1,-4994,0.4,4.2,0.4,mGd,1);
  light(11,3.7,-5000,0xffd8a0,1.3,22);
  t(9.5,0.5,-4989.2,1.2,1.0,0.8,mWd,1);
  /* golden meridian globe by the road */
  { const gm=bright(0xf0c040,{fog:false}); t(8,0.7,-5017,1.4,1.4,1.4,mMar,1);
    const add=(g,y,rx,ry)=>{ const m=new THREE.Mesh(g,gm); m.position.set(8,y,-5017); m.rotation.set(rx,ry,0); scene.add(m); };
    add(new THREE.SphereGeometry(0.7,16,12),3.2,0,0);
    [0,Math.PI/3,2*Math.PI/3].forEach(r=>add(new THREE.TorusGeometry(1.45,0.07,8,40),3.2,0,r));
    add(new THREE.TorusGeometry(1.7,0.05,8,40),3.2,Math.PI/2,0);
    light(8,3,-5016,0xffd070,1.0,16); }
  /* --- the building shell (ground floor 5 m, tower above) --- */
  t(26,0.02,-5000,24,0.04,24,mMar); t(26,5.05,-5000,24,0.1,24,mCr);
  const wc=tex(64,64,(g)=>{ g.fillStyle='#e49ab0'; g.fillRect(0,0,64,64); g.fillStyle='#ffd9a0'; g.fillRect(6,14,22,32); g.fillRect(36,14,22,32); g.fillStyle='#f6c8d4'; g.fillRect(0,0,64,5); });
  wc.wrapS=wc.wrapT=THREE.RepeatWrapping;
  box(new THREE.MeshBasicMaterial({map:wc,color:0xd8d0c8,fog:false}),24,35,24,26,22.6,-5000,{tile:4});
  [[14,-5012],[38,-5012],[14,-4988],[38,-4988]].forEach(c=>box(mGlow,0.35,35,0.35,c[0],22.6,c[1]));
  t(14,5.4,-5000,0.4,0.6,24,mPk);
  t(14,4.1,-5007,0.3,1.8,10,mMar,0); t(14,2.5,-5007,0.3,5,10,mMar,0); t(14,2.5,-4993,0.3,5,10,mMar,0);
  col(13.85,14.15,-5012,-5002); col(13.85,14.15,-4998,-4988); t(14,4.1,-5000,0.3,1.8,4,mMar);
  t(26,2.5,-4988,24,5,0.3,mMar,1); t(38,2.5,-4994,0.3,5,12,mMar,1);
  t(16.75,2.5,-5012,5.5,5,0.3,mMar,1); t(30.25,2.5,-5012,15.5,5,0.3,mMar,1); t(21,4.1,-5012,3,1.8,0.3,mMar);
  t(28,2.5,-5009.5,0.3,5,5,mMar,1); t(28,2.5,-5000,0.3,5,8,mMar,1); t(28,2.5,-4990,0.3,5,4,mMar,1);
  t(33,2.5,-5000,10,5,0.3,mMar,1);
  const sg=neon(HOTEL,512,100,'#ff6fb0','#12060e');
  plane(12,2.3,13.8,7.3,-5000,-Math.PI/2,new THREE.MeshBasicMaterial({map:sg,fog:false}));
  plane(15,2.9,13.75,41.8,-5000,-Math.PI/2,new THREE.MeshBasicMaterial({map:neon(HOTEL,512,100,'#58f0e6','#04141a'),fog:false}));
  light(21,4.2,-5000,0xffe2b8,1.7,26);
  /* --- lobby --- */
  t(21,0.03,-5000,10,0.02,12,mRug);
  t(18.4,0.55,-5006,1.0,1.1,7,mWd,1); t(18.4,1.12,-5006,1.3,0.08,7.3,mGd);
  const mSteel=new THREE.MeshBasicMaterial({map:tex(64,128,(g,W,H)=>{ const gr=g.createLinearGradient(0,0,W,0); gr.addColorStop(0,'#8e949c'); gr.addColorStop(0.35,'#d9dde2'); gr.addColorStop(0.6,'#aeb4bb'); gr.addColorStop(1,'#cfd3d8'); g.fillStyle=gr; g.fillRect(0,0,W,H); for(let i=0;i<60;i++){ g.fillStyle='rgba(255,255,255,'+(0.04+(i%5)*0.015)+')'; g.fillRect(0,(i*37)%H,W,1); } })});
  [20.37,21.63].forEach(x=>t(x,1.25,-4988.4,1.22,2.5,0.12,mSteel)); t(21,1.25,-4988.36,0.04,2.5,0.14,mDk);
  [19.62,22.38].forEach(x=>t(x,1.3,-4988.4,0.14,2.6,0.2,mGd)); t(21,2.62,-4988.4,2.9,0.14,0.2,mGd);
  t(23.05,1.2,-4988.4,0.16,0.4,0.06,mDk); [1.1,1.3].forEach(y=>box(bright(0xffd070),0.07,0.07,0.04,23.05,y,-4988.36));
  { const ic=plane(0.9,0.3,21,3.05,-4988.2,Math.PI,new THREE.MeshBasicMaterial({map:tex(96,32,(g,W,H)=>{ g.fillStyle='#10080a'; g.fillRect(0,0,W,H); g.fillStyle='#ffb050'; g.font='bold 22px Georgia'; g.textAlign='center'; g.fillText('L  \u25B2',W/2,24); })})); } t(21,2.75,-4988.4,2.9,0.2,0.2,mGd);
  { const sp=plane(3.2,1.3,25.2,2.2,-4988.2,Math.PI,new THREE.MeshBasicMaterial({map:tex(160,64,(g,W,H)=>{ g.fillStyle='#1a1018'; g.fillRect(0,0,W,H); g.strokeStyle='#e8c070'; g.lineWidth=3; g.strokeRect(3,3,W-6,H-6); g.fillStyle='#e8c070'; g.font='bold 15px Georgia,serif'; g.textAlign='left'; g.fillText('7   SPORTS DECK',12,18); g.fillText('     SUITES 700-721',12,32); g.fillText('L   RECEPTION',12,46); g.fillText('     GYM · LOBBY BAR',12,60); })})); }
  [[24.5,-4995],[24.5,-5001]].forEach(s=>{ t(s[0],0.3,s[1],1.1,0.6,3,mTl,1); t(s[0]+0.5,0.85,s[1],0.25,0.7,3,mTl); });
  t(22.5,0.25,-4998,0.9,0.5,1.4,mWd,1);
  palm(15.6,-5010.6,3); palm(15.6,-4989.6,3); palm(27,-4989.6,3); palm(27,-5010.6,3);
  H9.door=person2(12.8,-5003.2,{top:0x1a1a22,bottom:0x1a1a22,skin:0xc4a184,hair:0x2a2018},9,-5003);
  H9.clerk=person2(16.9,-5006,{top:0x1a2a4a,bottom:0x1a1a22,skin:0xc4a184,hair:0x2a2018},22,-5006);
  H9.valet=person2(10.8,-4990,{top:0xa02a3a,bottom:0x1a1a22,skin:0xb08a6a,hair:0x1a1a1a},12,-4996);
  /* --- bar and restaurant (south east) --- */
  t(36,0.55,-4994,1.2,1.1,8,mWd,1); t(36,1.12,-4994,1.5,0.08,8.2,mGd); t(37.85,1.6,-4994,0.3,1.6,7,mDk);
  ['0xc8503a','0x3a9a6a','0xd8b04a','0x5a7ac8','0xc8503a','0x9a5ac8'].forEach((c,i)=>t(37.65,2.0,-4996.5+i*1.0,0.2,0.5,0.25,mk(+c)));
  for(let i=0;i<4;i++) t(34.7,0.35,-4996+i*2,0.5,0.7,0.5,mPk,0);
  [[31,-4990.6],[31,-4994.4],[31,-4998.2]].forEach(p=>{ t(p[0],0.75,p[1],1.1,0.08,1.1,mWh,1); t(p[0],0.38,p[1],0.2,0.75,0.2,mDk); });
  light(33,4.2,-4994,0xffc890,1.0,16);
  H9.bar=person2(37.0,-4993,{top:0xf2efe8,bottom:0x1a1a22,skin:0xc4a184,hair:0x2a2018},34,-4993);
  H9.wait=person2(30.2,-4989.6,{top:0x1a1a22,bottom:0x1a1a22,skin:0xb08a6a,hair:0x2a1a10},30,-4994);
  /* --- gym (north east, x=28..50) --- */
  { const rub=mk(0x2c3038), red=mk(0xb8323a), blu=mk(0x2a6a9a);
    const cyl=(r,h,m,x,y,z,rz,rx)=>{ const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,12),m); o.position.set(x,y,z); o.rotation.set(rx||0,0,rz||0); scene.add(o); return o; };
    const sign=(txt,w,h,x,y,z,ry)=>plane(w,h,x,y,z,ry,new THREE.MeshBasicMaterial({map:neon(txt,512,100,'#58f0e6','#04141a')}));
    t(44,2.5,-5012,12,5,0.3,mMar,1); t(44,2.5,-5000,12,5,0.3,mMar,1); t(50,2.5,-5006,0.3,5,12,mMar,1);
    t(44,0.022,-5006,12,0.04,12,mMar); t(44,5.05,-5006,12,0.1,12,mCr); t(44,5.3,-5006,12.4,0.4,12.4,mPk);
    t(39,0.048,-5006,21.7,0.012,11.7,rub); [-5008,-5004].forEach(z=>t(39,0.058,z,21.5,0.012,0.08,mGd));
    sign('FITNESS CLUB',3,0.7,27.83,3.6,-5005.5,-Math.PI/2); sign('NO PAIN, NO GAIN',6,1.1,44,3.8,-5000.17,Math.PI);
    for(let x=30;x<=48;x+=3.6){ box(bright(0x9ad8ea),3.3,2.2,0.04,x,1.8,-5011.82); t(x+1.75,1.8,-5011.8,0.08,2.4,0.06,mGd); t(x,4.97,-5006,2,0.04,0.3,mWh); }
    /* treadmills */
    [30,32.5,35].forEach(x=>{ t(x,0.2,-5010,0.9,0.25,2,mDk,1); t(x,0.34,-5009.9,0.65,0.03,1.7,rub); [-0.4,0.4].forEach(k=>t(x+k,0.85,-5010.8,0.07,1.2,0.07,mMetal)); t(x,1.45,-5010.85,0.9,0.35,0.1,mDk); box(bright(0x5cf08a),0.4,0.2,0.02,x,1.47,-5010.78); });
    /* exercise bikes */
    [38.6,40.4].forEach(x=>{ cyl(0.4,0.12,red,x,0.45,-5010.7,Math.PI/2); t(x,0.6,-5010.1,0.12,0.9,0.12,mMetal,1); t(x,1.1,-5010,0.3,0.1,0.45,mDk); t(x,0.9,-5010.9,0.1,1,0.1,mMetal); t(x,1.42,-5010.9,0.6,0.07,0.07,mDk); });
    /* rowing machine */
    t(44,0.2,-5010.2,0.25,0.12,2.6,mMetal,1); t(44,0.4,-5009.6,0.45,0.12,0.4,mDk); cyl(0.45,0.3,blu,44,0.55,-5011.4,Math.PI/2); t(44,0.8,-5010.7,0.7,0.05,0.05,mDk);
    /* yoga mats and balls */
    [46.6,48,49.2].forEach((x,i)=>t(x,0.075,-5009.6,0.8,0.03,2,[mTl,mPk,blu][i]));
    [[49.3,-5011.3,mPk],[46.4,-5011.3,mTl]].forEach(p=>{ const o=new THREE.Mesh(new THREE.SphereGeometry(0.4,12,8),p[2]); o.position.set(p[0],0.45,p[1]); scene.add(o); });
    /* bench press */
    t(31,0.45,-5001.8,0.6,0.15,1.7,red,1); t(31,0.2,-5001.8,0.2,0.4,1.4,mDk); [-0.6,0.6].forEach(k=>t(31+k,0.7,-5001.2,0.1,1.4,0.1,mMetal));
    
    /* squat rack */
    [-0.9,0.9].forEach(k=>[-5000.6,-5001.8].forEach(z=>t(36+k,1.25,z,0.12,2.5,0.12,red,1))); t(36,2.5,-5001.2,1.95,0.1,1.3,red);
    
    /* punching bag */
    const cm=(r,h,m,x,y,z,g)=>{ const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,12),m); o.position.set(x,y,z); g.add(o); return o; };
    const barG=(len,pr,x,y,z)=>{ const g=new THREE.Group(); g.position.set(x,y,z); scene.add(g); cm(0.04,len,mMetal,0,0,0,g).rotation.z=Math.PI/2; [-1,1].forEach(k=>cm(pr,0.14,mDk,k*(len/2-0.15),0,0,g).rotation.z=Math.PI/2); g.userData.home=g.position.clone(); return g; };
    H9.bar={bench:barG(2.2,0.35,31,1.3,-5001.2),squat:barG(2.6,0.45,36,1.45,-5001.8),dead:barG(1.9,0.36,38.6,0.45,-5001.6)};
    H9.bag=new THREE.Group(); H9.bag.position.set(41,3,-5001.8); scene.add(H9.bag); cm(0.02,2,mMetal,0,1,0,H9.bag); cm(0.38,1.5,red,0,-0.75,0,H9.bag); cm(0.39,0.12,mWh,0,-0.3,0,H9.bag); col(40.6,41.4,-5002.2,-5001.4);
    /* dumbbell rack, water cooler */
    t(47,0.6,-5000.6,4.2,0.1,0.7,mMetal,1); t(47,1.1,-5000.5,4.2,0.1,0.5,mMetal);
    for(let i=0;i<7;i++){ const x=45.2+i*0.6; [[0.78,-5000.65],[1.26,-5000.5]].forEach(p=>{ cyl(0.03,0.36,mMetal,x,p[0],p[1],0,Math.PI/2); [-0.16,0.16].forEach(k=>cyl(0.11,0.09,mDk,x,p[0],p[1]+k,0,Math.PI/2)); }); }
    t(49.5,0.55,-5005,0.5,1.1,0.5,mWh,1); cyl(0.2,0.45,blu,49.5,1.33,-5005);
    t(38.6,0.07,-5001.7,1.8,0.05,1.6,mWdL); 
    H9.coach=person2(45,-5004,{top:0x27a39d,bottom:0x1a1a22,skin:0xb08a6a,hair:0x1a1a1a},38,-5006);
    light(39,4.2,-5006,0xcfe8ff,1.2,24); }
  /* --- pool deck (north) --- */
  t(31.5,0.02,-5031,36,0.04,38,mDeck);
  t(31,0.15,-5034,22,0.3,12,mWh,0); box(mWater,21,0.1,11,31,0.31,-5034); col(19.8,42.2,-5040.2,-5027.8);
  t(31,0.45,-5040.15,22.6,0.3,0.4,mWh); t(31,0.45,-5027.85,22.6,0.3,0.4,mWh); t(19.7,0.45,-5034,0.4,0.3,12.4,mWh); t(42.3,0.45,-5034,0.4,0.3,12.4,mWh);
  for(let i=0;i<6;i++){ const x=21+i*3.6; t(x,0.22,-5024.5,0.8,0.14,2,mWh); t(x,0.45,-5023.3,0.8,0.1,0.8,mWh); }
  [[24,-5024],[36,-5024]].forEach(u=>{ t(u[0],1.1,u[1]-0.8,0.1,2.2,0.1,mDk); const d=new THREE.Mesh(new THREE.CylinderGeometry(1.5,1.5,0.08,12),mPk); d.position.set(u[0],2.3,u[1]-0.8); scene.add(d); });
  [[16,-5016],[16,-5046],[46,-5016],[46,-5046],[31,-5046],[44,-5030]].forEach(p=>palm(p[0],p[1],4.2));
  t(13.9,0.6,-5031,0.3,1.2,37,mMar,1); t(31.5,0.6,-5049.9,36,1.2,0.3,mMar,1);
  box(mGlow,0.1,0.12,36,14.1,1.2,-5031); box(mGlow,36,0.12,0.1,31.5,1.2,-5049.7);
  light(31,2.6,-5034,0x40e0d0,1.6,34);
  /* --- seventh floor: corridor, elevator, suite 701 (x=200) --- */
  t(205,0.02,-4996,35,0.04,13,mCp); t(205,3.05,-4996,35,0.1,13,mCr);
  t(216,0.03,-4994,9.6,0.02,7.6,mWdL);
  t(205,1.5,-5002.15,35,3,0.3,mCr,1); t(187.85,1.5,-5000,0.3,3,4,mCr,1); t(222.15,1.5,-5000,0.3,3,4,mCr,1);
  t(201.5,1.5,-4998,27,3,0.3,mCr,1); t(219.35,1.5,-4998,4.7,3,0.3,mCr,1); t(216,2.6,-4998,2,0.8,0.3,mCr);
  [214.96,217.04].forEach(x=>t(x,1.1,-4998,0.1,2.2,0.36,mGd)); t(216,2.25,-4998,2.2,0.1,0.36,mGd); t(216,0.02,-4998,2,0.04,0.3,mGd);
  t(211,1.5,-4994,0.3,3,8,mCr,1); t(221,1.5,-4996.5,0.3,3,3,mCr,1); t(221,1.5,-4991,0.3,3,2,mCr,1); t(221,2.7,-4993.5,0.3,0.6,3,mCr); t(216,1.5,-4990,10,3,0.3,mCr,1);
  [194,200,206,212].forEach(x=>{ t(x,1.1,-5001.9,1.8,2.2,0.1,mWd); t(x+1.2,1.1,-4998.2,0.1,0.1,0.1,mGd); });
  [193,203,213].forEach(x=>{ box(bright(0xffd9a0),0.5,0.3,0.1,x,2.2,-5001.95); box(bright(0xffd9a0),0.5,0.3,0.1,x+3,2.2,-4998.2); });
  [-5000.55,-4999.45].forEach(z=>t(188.1,1.1,z,0.1,2.2,1.05,mSteel)); t(188.08,1.1,-5000,0.12,2.2,0.04,mDk);
  [-5001.2,-4998.8].forEach(z=>t(188.06,1.1,z,0.16,2.3,0.1,mGd)); t(188.06,2.28,-5000,0.16,0.1,2.5,mGd); t(188.06,1.2,-4998.5,0.12,0.4,0.16,mDk);
  light(196,2.6,-5000,0xffd9b0,1.1,20); light(210,2.6,-5000,0xffd9b0,1.1,20);
  H9.piv=new THREE.Group(); H9.piv.position.set(215,0,-4998); scene.add(H9.piv);
  const leaf=new THREE.Mesh(new THREE.BoxGeometry(2,2.2,0.1),mWd); leaf.position.set(1,1.1,0); H9.piv.add(leaf);
  const plate=new THREE.Mesh(new THREE.PlaneGeometry(0.5,0.22),new THREE.MeshBasicMaterial({map:neon('701',96,44,'#e8c070','#1a1008')})); plate.position.set(1,1.75,-0.06); plate.rotation.y=Math.PI; leaf.add(plate);
  H9.dc=col(214.9,217.1,-4998.15,-4997.85);
  t(216,0.3,-4991.4,3.0,0.6,2.0,mWd,1); t(216,0.7,-4991.4,2.8,0.25,1.9,mWh); t(215.3,0.92,-4991.9,0.9,0.2,0.4,mWh); t(216.7,0.92,-4991.9,0.9,0.2,0.4,mWh); t(216,1.25,-4990.3,3.1,1.0,0.2,mTl);
  t(213.6,0.3,-4991.5,0.6,0.6,0.6,mWd,1); t(218.4,0.3,-4991.5,0.6,0.6,0.6,mWd,1);
  light(216,2.5,-4994,0xffd0a0,1.1,14); light(213.6,1.2,-4991.5,0xffb870,0.7,8);
  t(211.4,1.7,-4994,0.15,0.9,1.6,mDk); t(211.45,0.35,-4994,0.5,0.7,1.8,mWd,1);
  plane(2,1.6,221.85,1.7,-5000,-Math.PI/2,new THREE.MeshBasicMaterial({color:0x0a1420}));
  const SEA=tex(256,64,(g,W,H)=>{ const gr=g.createLinearGradient(0,0,0,H); gr.addColorStop(0,'#0a0818'); gr.addColorStop(0.5,'#6a2a58'); gr.addColorStop(0.62,'#e8608a'); gr.addColorStop(0.64,'#0c2a3a'); gr.addColorStop(1,'#04101a'); g.fillStyle=gr; g.fillRect(0,0,W,H); for(let k=0;k<40;k++){ g.fillStyle='#e8e0f0'; g.fillRect((k*53)%W,(k*17)%26,1,1); } g.fillStyle='#ff7ab0'; for(let k=0;k<9;k++) g.fillRect(104+k*5,42+(k%3)*4,3,1); });
  t(223.5,0.02,-4993.5,5,0.04,5,mDeck); t(226,0.55,-4993.5,0.2,1.1,5,mGd,1); t(223.5,0.55,-4996.1,5,1.1,0.2,mGd,1); t(223.5,0.55,-4990.9,5,1.1,0.2,mGd,1);
  plane(150,38,330,12,-4993.5,-Math.PI/2,new THREE.MeshBasicMaterial({map:SEA,fog:false}));
  t(214.5,0.4,-4996.3,1.2,0.8,0.8,mWd,1); t(214.5,0.88,-4996.3,0.5,0.1,0.5,mPk); t(213.3,0.3,-4997.2,1.4,0.6,0.7,mTl,1);
  t(220.4,0.4,-4996.5,1.0,0.8,2.2,mWd,1);
  /* --- Grand Meridian detail pass (no new point lights, to keep the frame rate) --- */
  { const gold=bright(0xd9b25a), warm=bright(0xffe2a8), iron=mk(0x15151a);
    const mesh=(g,m,x,y,z)=>{ const o=new THREE.Mesh(g,m); o.position.set(x,y,z); scene.add(o); return o; };
    const cyl=(r1,r2,h,m,x,y,z)=>mesh(new THREE.CylinderGeometry(r1,r2,h,10),m,x,y,z);
    const ball=(r,m,x,y,z)=>mesh(new THREE.SphereGeometry(r,8,6),m,x,y,z);
    const ring=(r,x,y,z)=>{ mesh(new THREE.TorusGeometry(r,0.04,6,32),gold,x,y,z).rotation.x=Math.PI/2; };
    const art=(w,h,x,y,z,ry,hue)=>plane(w,h,x,y,z,ry,new THREE.MeshBasicMaterial({map:tex(64,48,g=>{ g.fillStyle='#c9a24f'; g.fillRect(0,0,64,48); g.fillStyle='hsl('+hue+',45%,28%)'; g.fillRect(4,4,56,40); g.fillStyle='#f2b878'; g.fillRect(40,12,8,8); g.fillStyle='hsl('+hue+',40%,16%)'; g.fillRect(4,30,56,14); })}));
    /* facade: balconies, fins, crown and spire */
    for(let y=10.6;y<38;y+=3.5){ t(13.6,y,-5000,0.8,0.15,22,mCr); t(13.25,y+0.8,-5000,0.06,0.08,22,mGd); for(let z=-5011;z<=-4989;z+=2.75) t(13.25,y+0.42,z,0.05,0.75,0.05,mGd); }
    [-5008,-4992].forEach(z=>box(gold,0.25,33,0.25,13.5,23,z));
    t(26,40.3,-5000,25,0.4,25,mGd); t(26,41.3,-5000,16,1.6,16,mPk); t(26,42.4,-5000,10,0.6,10,mCr);
    cyl(0.08,0.5,7,gold,26,46.2,-5000); ball(0.6,warm,26,50,-5000);
    /* entrance: red carpet, rope posts, canopy bulbs, planters */
    t(11.2,0.045,-5000,5.6,0.012,3,mCp);
    [-5001.8,-4998.2].forEach(z=>{ [9,11,13].forEach(x=>{ cyl(0.05,0.16,1,gold,x,0.5,z); ball(0.09,gold,x,1.05,z); }); t(11,0.88,z,4,0.07,0.07,mCp); });
    for(let z=-5005.5;z<=-4994.4;z+=1.1) ball(0.08,warm,8.05,4.05,z);
    [-5002.8,-4997.2].forEach(z=>{ cyl(0.5,0.35,0.8,mGd,13.3,0.4,z); ball(0.55,mGr,13.3,1.2,z); ball(0.38,mGr,13.3,1.9,z); });
    /* lobby: columns, chandelier, compass floor, world clocks */
    [[23,-5010],[23,-4991],[16,-4992],[27.2,-5004]].forEach(c=>{ cyl(0.3,0.3,5,mCr,c[0],2.5,c[1]); [0.15,4.85].forEach(y=>cyl(0.45,0.45,0.3,mGd,c[0],y,c[1])); col(c[0]-0.3,c[0]+0.3,c[1]-0.3,c[1]+0.3); });
    cyl(0.03,0.03,0.9,gold,21.5,4.55,-5000);
    [[1.4,4.1],[0.95,3.75],[0.5,3.45]].forEach(r=>{ ring(r[0],21.5,r[1],-5000); for(let i=0;i<10;i++){ const a=i*Math.PI/5; ball(0.07,warm,21.5+Math.cos(a)*r[0],r[1]-0.15,-5000+Math.sin(a)*r[0]); } });
    const rose=plane(5,5,21.5,0.056,-5000,0,new THREE.MeshBasicMaterial({transparent:true,map:tex(128,128,g=>{ g.strokeStyle=g.fillStyle='#e8c070'; g.lineWidth=3; [60,44].forEach(r=>{ g.beginPath(); g.arc(64,64,r,0,7); g.stroke(); }); for(let i=0;i<8;i++){ const a=i*Math.PI/4, r=i%2?30:58; g.beginPath(); g.moveTo(64+Math.cos(a)*r,64+Math.sin(a)*r); g.lineTo(64+Math.cos(a+1.57)*7,64+Math.sin(a+1.57)*7); g.lineTo(64+Math.cos(a-1.57)*7,64+Math.sin(a-1.57)*7); g.fill(); } })})); rose.rotation.x=-Math.PI/2;
    [['LONDON',-5009],['NEW YORK',-5006],['TOKYO',-5003]].forEach((c,i)=>plane(1.3,1.6,14.18,3,c[1],Math.PI/2,new THREE.MeshBasicMaterial({map:tex(64,80,g=>{ g.fillStyle='#1a1018'; g.fillRect(0,0,64,80); g.fillStyle='#f2efe8'; g.beginPath(); g.arc(32,32,26,0,7); g.fill(); g.strokeStyle='#1a1018'; g.lineWidth=3; const a=[0.5,4.2,2.6][i]; g.beginPath(); g.moveTo(32+Math.sin(a)*15,32-Math.cos(a)*15); g.lineTo(32,32); g.lineTo(32,11); g.stroke(); g.fillStyle='#e8c070'; g.font='bold 10px Georgia'; g.textAlign='center'; g.fillText(c[0],32,74); })})));
    /* desk bell and lamps, luggage cart, paintings */
    cyl(0.04,0.12,0.1,gold,18.4,1.21,-5005);
    [-5008.8,-5003.2].forEach(z=>{ cyl(0.04,0.1,0.35,gold,18.4,1.33,z); cyl(0.12,0.24,0.22,warm,18.4,1.6,z); });
    t(15.8,0.25,-4995,0.9,0.1,1.5,mGd); [-4995.7,-4994.3].forEach(z=>t(15.8,1.05,z,0.06,1.6,0.06,mGd)); t(15.8,1.85,-4995,0.06,0.06,1.46,mGd); t(15.8,0.55,-4995.2,0.6,0.5,0.8,mWd); t(15.8,0.99,-4995.1,0.5,0.35,0.6,mCp);
    art(2.4,1.6,18,2.6,-4988.17,Math.PI,200); art(2.4,1.6,27.83,2.6,-5000,-Math.PI/2,330);
    /* bar and restaurant */
    [-4996,-4994,-4992].forEach(z=>{ cyl(0.015,0.015,1.6,iron,35.8,4.2,z); cyl(0.1,0.28,0.3,warm,35.8,3.3,z); cyl(0.07,0.03,0.18,mWh,35.7,1.25,z+0.6); });
    [-4990.6,-4994.4,-4998.2].forEach(z=>{ cyl(0.62,0.7,0.2,mWh,31,0.72,z); cyl(0.04,0.04,0.2,warm,31,0.93,z); [-0.95,0.95].forEach(k=>{ t(31+k,0.45,z,0.5,0.08,0.5,mCp); t(31+k*1.24,0.85,z,0.08,0.8,0.5,mWd); t(31+k,0.22,z,0.1,0.44,0.1,iron); }); });
    /* pool: cabanas and string lights */
    [-5022,-5038].forEach(z=>{ [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(p=>t(46+p[0]*1.3,1.3,z+p[1]*1.3,0.1,2.6,0.1,mWd)); t(46,2.65,z,3,0.15,3,mTl); t(46,0.35,z,1.8,0.3,2.2,mWh); });
    for(let x=18;x<=44;x+=1.3) [-5019,-5047].forEach(z=>ball(0.07,warm,x,3.2-Math.sin((x-18)/26*Math.PI*4)**2*0.3,z));
    /* 7th floor corridor: runner, sconces, pictures, plant */
    t(203,0.048,-5000,28,0.012,1.6,mTl); [-5000.85,-4999.15].forEach(z=>t(203,0.058,z,28,0.012,0.08,mGd));
    [197,209].forEach((x,i)=>{ art(1.4,1,x,1.7,-5001.97,0,i?20:220); art(1.4,1,x,1.7,-4998.18,Math.PI,i?150:300); });
    cyl(0.3,0.2,0.5,mGd,221.4,0.25,-5001.4); ball(0.4,mGr,221.4,0.85,-5001.4);
    /* suite 701: rug, painting, lamps, curtains, ceiling ring, champagne */
    t(216,0.052,-4993.8,4.6,0.012,2.6,mCp); art(2.6,1.1,216,2.25,-4990.17,Math.PI,340);
    [213.6,218.4].forEach(x=>{ cyl(0.03,0.08,0.3,gold,x,0.75,-4991.5); cyl(0.12,0.22,0.25,warm,x,1.02,-4991.5); });
    [-4995.15,-4991.85].forEach(z=>t(220.75,1.45,z,0.12,2.8,0.45,mCp)); t(220.75,2.9,-4993.5,0.14,0.08,4,mGd);
    ring(0.9,216,2.8,-4994); ring(0.55,216,2.7,-4994);
    cyl(0.35,0.35,0.05,mWh,224.8,0.75,-4995); cyl(0.05,0.2,0.72,mGd,224.8,0.37,-4995); cyl(0.14,0.11,0.25,mMetal,224.8,0.9,-4995); cyl(0.04,0.06,0.3,mGr,224.8,1.08,-4995);
  }
  /* elevator cab (hidden away at x=260): you ride in it for a few seconds between floors */
  { const cx=260, cz=-5000, ic=document.createElement('canvas'); ic.width=128; ic.height=48; const itx=new THREE.CanvasTexture(ic);
    t(cx,0.02,cz,2.4,0.04,2.4,mMar); t(cx,2.62,cz,2.5,0.08,2.5,mCr); box(bright(0xfff1d0),1.4,0.04,1.4,cx,2.56,cz);
    t(cx,1.3,cz+1.25,2.5,2.6,0.1,mSteel); [-1.25,1.25].forEach(d=>t(cx+d,1.3,cz,0.1,2.6,2.5,mCr)); [-1.17,1.17].forEach(d=>t(cx+d,0.95,cz,0.06,0.06,2.0,mGd));
    t(cx,2.4,cz-1.25,2.5,0.45,0.1,mCr); t(cx,1.1,cz-1.3,2.4,2.2,0.02,mDk);
    const L=t(cx-0.5,1.1,cz-1.19,1.0,2.2,0.06,mSteel), R=t(cx+0.5,1.1,cz-1.19,1.0,2.2,0.06,mSteel); t(cx,1.1,cz-1.16,0.04,2.2,0.08,mDk); t(cx,2.2,cz-1.2,2.5,0.08,0.12,mGd);
    plane(0.8,0.3,cx,2.45,cz-1.18,0,new THREE.MeshBasicMaterial({map:itx}));
    plane(0.4,0.9,cx+1.19,1.2,cz-0.4,-Math.PI/2,new THREE.MeshBasicMaterial({map:tex(40,90,(g,W,H)=>{ g.fillStyle='#1a1a1e'; g.fillRect(0,0,W,H); for(let i=0;i<7;i++){ g.fillStyle=i===6?'#ffd070':'#c9c9d0'; g.beginPath(); g.arc(W/2,10+i*11,4,0,7); g.fill(); } })}));
    H9.cab={x:cx,z:cz,L:L,R:R,show:(n,d)=>{ const g=ic.getContext('2d'); g.fillStyle='#10080a'; g.fillRect(0,0,128,48); g.fillStyle='#ffb050'; g.font='bold 30px Georgia'; g.textAlign='center'; g.fillText((d?(d>0?'\u25B2 ':'\u25BC '):'')+(n===1?'L':n),64,35); itx.needsUpdate=true; },
      door:o=>{ L.position.x=cx-0.5-o*0.9; R.position.x=cx+0.5+o*0.9; }}; H9.cab.show(1,0); }
  H9.objs=new Set(scene.children.slice(n0));
})();
/* ---------- logic ---------- */
const H9_TXT=['UNKNOWN NUMBER','It’s me. From the asylum. I got out a long time ago.','Meet me at '+HOTEL+'. Suite 701.','It is out on the long road. You cannot miss it.'];
function h9Text(){
  H9.pr=1; G.camp=15; saveNow(false);
  toast('Chapter 8',true,3800);
  after(2,()=>{
    tone('square',900,900,0.12,0.05,0); tone('square',900,900,0.12,0.05,0,0.2);
    const b=document.createElement('div'); b.style.cssText='position:fixed;left:50%;top:14%;transform:translateX(-50%);width:min(390px,90vw);box-sizing:border-box;background:rgba(10,12,16,.95);border:2px solid #555;border-radius:14px;padding:12px 14px;z-index:22;font:20px/1.25 var(--f-ui),monospace;color:#e6e0d0;opacity:0;transition:opacity .5s';
    H9_TXT.forEach((s,i)=>{ const d=document.createElement('div'); d.textContent=s; if(!i){ d.style.cssText='letter-spacing:.2em;color:#8a8576;font-size:16px;margin-bottom:6px'; } else d.style.cssText='background:#26303a;border-radius:10px;padding:6px 10px;margin:4px 0;width:fit-content'; b.appendChild(d); });
    document.body.appendChild(b); H9.tb=b; setTimeout(()=>{ b.style.opacity=1; },30);
    setTimeout(()=>{ b.style.opacity=0; setTimeout(()=>b.remove(),600); },11000);
  });
  after(5,()=>sayN('Someone from the asylum. How does anyone have this number?','inner',5200));
  after(11,()=>sayN('A hotel. On this road. I have nowhere else to be.','inner',4600));
}
function h9Ride(up,x,z,yaw,msg,fn){
  if(H9.fade) return; H9.fade=true; F.locked=true; $('prompt').hidden=true; sfxClick();
  const f=$('fade'), C=H9.cab, N=6, E=2+N*1.1;
  f.style.background='#000'; f.style.transition='opacity 0.6s linear'; f.style.opacity=1;
  after(0.8,()=>{ P.x=C.x; P.z=C.z+0.3; P.y=1.65; P.yaw=0; D.ty=0; P.pitch=0; C.door(0); C.show(up?1:7,0); f.style.transition='opacity 0.6s ease'; f.style.opacity=0; tone('sine',880,880,0.6,0.1,0); });
  after(1.6,()=>tone('sine',60,60,E-1,0.05,0));
  for(let i=1;i<=N;i++) after(2+i*1.1,()=>C.show(up?1+i:7-i,up?1:-1));
  after(E+0.5,()=>{ C.show(up?7:1,0); tone('sine',1320,1320,0.7,0.12,0); tone('sine',990,990,0.9,0.1,0,0.35); for(let i=1;i<=8;i++) after(0.08*i,()=>C.door(i/8)); });
  after(E+2.2,()=>{ f.style.transition='opacity 0.5s linear'; f.style.opacity=1; });
  after(E+2.8,()=>{ if(fn) fn(); P.x=x; P.z=z; P.y=1.65; P.yaw=yaw; D.ty=yaw; P.pitch=0; });
  after(E+3.6,()=>{ f.style.transition='opacity 0.9s ease'; f.style.opacity=0; F.locked=false; H9.fade=false; if(msg) toast(msg,false,2800); });
}
function h9Go(x,z,yaw,msg,fn){
  if(H9.fade) return; H9.fade=true; F.locked=true; $('prompt').hidden=true; sfxClick();
  const f=$('fade'); f.style.background='#000'; f.style.transition='opacity 0.6s linear'; f.style.opacity=1;
  after(0.9,()=>{ if(fn) fn(); P.x=x; P.z=z; P.y=1.65; P.yaw=yaw; D.ty=yaw; P.pitch=0; });
  after(1.6,()=>{ f.style.transition='opacity 0.9s ease'; f.style.opacity=0; F.locked=false; H9.fade=false; if(msg) toast(msg,false,2800); });
}
/* id: [x, z, reach, name, type (s strength, c cardio, y recovery), food cost, thought] */
const GYM={tread:[32.5,-5009,2.6,'Treadmill','c',6,'My legs feel lighter.'],
  bike:[39.5,-5009,1.7,'Exercise bike','c',6,'My breathing finally evens out.'],
  row:[44,-5009,1.9,'Rowing machine','c',7,'Back and lungs both burning.'],
  yoga:[47.8,-5009,1.9,'Yoga','y',2,'For a few minutes, nothing is chasing me.'],
  bench:[31,-5002.8,1.9,'Bench press','s',8,'The bar goes up. Barely, but it goes up.'],
  squat:[36,-5003,2,'Squats','s',8,'My legs shake. They will thank me later.'],
  dead:[38.6,-5002.6,1.3,'Deadlift','s',8,'The floor lets go of the bar. Eventually.'],
  curl:[47.5,-5002,1.6,'Dumbbell curls','s',7,'My arms are done for today.'],
  bag:[41,-5003,1.9,'Punching bag','c',7,'I hit it for everything that happened on this road.']};
/* ---------- gym minigames: run (alternate A/D), lift (timing), bag (reactions), yoga (breathing) ---------- */
const GYMG={on:false};
const GYM_KIND={tread:'run',bike:'run',row:'run',bench:'lift',squat:'lift',bag:'bag',yoga:'yoga'};
const GYM_HELP={run:'Tap A and D in turn. Keep the marker in the green zone.',lift:'A lifts, D lowers. Press when the ring meets the gold circle. 5 reps.',bag:'Hit the key shown before time runs out: A, D or SPACE.',yoga:'Hold SPACE while the ring grows. Let go while it shrinks.'};
function h9Work(k){
  if(GYMG.on) return;
  const g=GYM[k], q=fit()[g[4]];
  if(q&&q.rest>0){ sayN('My body needs rest first. A nap upstairs would do it.','inner',3800); return; }
  if(q&&q.done.includes(k)){ sayN('Already did that one. Pick a different exercise.','inner',3800); return; }
  if(ST.food<g[5]+5){ sayN('Too hungry to train. I should eat something first.','inner',3800); return; }
  const c=document.createElement('canvas'); c.width=560; c.height=110;
  c.style.cssText='position:fixed;left:50%;bottom:14px;transform:translateX(-50%);width:min(640px,94vw);z-index:21;pointer-events:none;background:rgba(10,12,16,0.78);border-radius:12px';
  document.body.appendChild(c);
  const I=({bench:1,squat:1})[k]|0;
  Object.assign(GYMG,{on:true,k:k,kind:GYM_KIND[k]||'lift',c:c,t:-3,last:0,held:false,pace:0,side:'',good:0,zone:0.7,reps:0,hits:0,cue:'',ct:0,flash:0,anim:0,score:0,end:0,msg:'',ring:1,half:I,pos:I,cnt:0,punch:0,pk:'',bagImp:0,sta:1,lv:fit().s.lv,fig:gymSetup(k)});
  GYMG.cp=camera.position.clone(); GYMG.lp=camera.position.clone().add(camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(3));
  F.locked=true; $('prompt').hidden=true; for(const q in keys) keys[q]=false;
  requestAnimationFrame(gymFrame);
}
/* the player's body: a pivot at the hips so we can lean, with the exercise pose set every frame */
const GSET={tread:[32.5,-5009.9,1.18,1],bike:[38.6,-5009.95,1.15,1],row:[44,-5009.4,0.7,1],yoga:[48,-5009.6,0.82,1],bench:[31,-5001.8,0.66,-1],squat:[36,-5002.5,0.82,-1],dead:[38.6,-5002.7,0.82,-1],curl:[47.5,-5003,0.82,-1],bag:[41,-5002.9,0.82,-1]};
function gymSetup(k){
  const p=person({top:0x2a6a9a,bottom:0x22252c,skin:0xc4a184,hair:0x2a1a10}), piv=new THREE.Group(), S=GSET[k];
  piv.rotation.order='YXZ'; piv.position.set(S[0],S[2],S[1]); piv.rotation.y=k==='bag'?0:Math.PI; scene.add(piv); piv.add(p.g); p.g.position.y=-0.82; p.g.visible=true;
  const ex=[]; if(k==='curl') [p.armL,p.armR].forEach(a=>{ const d=new THREE.Group(); d.position.y=-0.62; const m1=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,0.3,8),mMetal); m1.rotation.z=Math.PI/2; d.add(m1); [-1,1].forEach(q=>{ const pl=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.1,0.07,10),mDk); pl.rotation.z=Math.PI/2; pl.position.x=q*0.15; d.add(pl); }); a.add(d); ex.push([a,d]); });
  return {piv:piv,p:p,S:S,ex:ex};
}
function gymPose(){
  const m=GYMG, f=m.fig, p=f.p, piv=f.piv, S=f.S, k=m.k, u=m.pos, sw=Math.sin(m.anim), bar=H9.bar[k];
  const set=(ll,lr,al,ar)=>{ p.legL.rotation.x=ll; p.legR.rotation.x=lr; p.armL.rotation.x=al; p.armR.rotation.x=ar; };
  [p.armL,p.armR,p.legL,p.legR].forEach(q=>q.scale.y=1); piv.position.set(S[0],S[2],S[1]); piv.rotation.x=0;
  if(k==='tread') set(sw*0.8,-sw*0.8,-sw*0.6,sw*0.6);
  else if(k==='bike'){ piv.rotation.x=0.3; set(-0.9+sw*0.5-0.3,-0.9-sw*0.5-0.3,-1.2,-1.2); }
  else if(k==='row'){ const r=(sw+1)/2; piv.position.z=S[1]+r*0.35; piv.rotation.x=-0.35*r+0.15*(1-r); set(-1.45-piv.rotation.x,-1.45-piv.rotation.x,-1.4+r*1.1,-1.4+r*1.1); }
  else if(k==='yoga'){ const z=m.zone||0; piv.rotation.x=-0.12*z; set(0,0,Math.PI*z*0.95,Math.PI*z*0.95); }
  else if(k==='bench'){ const sc=0.55+0.45*u; piv.rotation.set(-Math.PI/2,Math.PI,0); piv.position.set(S[0],S[2],S[1]); set(0,0,-Math.PI/2,-Math.PI/2); p.armL.scale.y=p.armR.scale.y=sc; bar.position.set(S[0],S[2]+0.62*sc,S[1]+0.58); }
  else if(k==='squat'){ const sc=0.62+0.38*u, ln=0.55*(1-u); p.legL.scale.y=p.legR.scale.y=sc; piv.position.y=0.82*sc; piv.rotation.x=ln; set(-ln*0.4,-ln*0.4,-1.3,-1.3); bar.position.set(S[0],piv.position.y+0.66*Math.cos(ln),S[1]-0.66*Math.sin(ln)); }
  else if(k==='dead'){ const sc=0.8+0.2*u, ln=1.0*(1-u); p.legL.scale.y=p.legR.scale.y=sc; piv.position.y=0.82*sc; piv.rotation.x=ln; set(0,0,-ln,-ln); bar.position.set(S[0],Math.max(0.36,piv.position.y+0.58*Math.cos(ln)-0.62),S[1]-0.58*Math.sin(ln)); }
  else if(k==='curl'){ piv.rotation.x=-0.05*u; set(0,0,-u*1.7,-u*1.7); }
  else if(k==='bag'){ const pc=m.punch>0?Math.sin(Math.PI*(1-m.punch/0.22))*1.5:0, a=m.pk==='KeyA'||m.pk==='Space', b=m.pk==='KeyD'||m.pk==='Space'; set(0,0,-0.7-(a?pc:0),-0.7-(b?pc:0)); piv.rotation.x=0.1; H9.bag.rotation.x=-0.35*m.bagImp*(0.5+0.5*Math.cos(T*8)); }
}
function gymCamera(){
  const m=GYMG; if(!m.on) return; const S=m.fig.S;
  m.cp.lerp(new THREE.Vector3(S[0]+2.4,1.65,S[1]+S[3]*2.8),0.08); m.lp.lerp(new THREE.Vector3(S[0],1.05,S[1]),0.08);
  camera.position.copy(m.cp); camera.lookAt(m.lp);
}
function gymClose(){
  if(!GYMG.on) return; GYMG.on=false; GYMG.c.remove(); F.locked=false;
  scene.remove(GYMG.fig.piv); GYMG.fig.ex.forEach(a=>a[0].remove(a[1]));
  for(const q in H9.bar){ H9.bar[q].position.copy(H9.bar[q].userData.home); } H9.bag.rotation.x=0;
}
function gymCue(){ const G1=GYMG; G1.cue=['KeyA','KeyD','Space'][Math.random()*3|0]; G1.ct=Math.max(1.1,1.9-G1.reps*0.04); }
function gymKey(e){
  const m=GYMG; if(e.code==='KeyQ'){ gymClose(); return; }
  if(paused||m.end) return;
  if(e.code==='Space') m.held=true;
  if(m.t<0) return;
  if(m.kind==='run'&&(e.code==='KeyA'||e.code==='KeyD')&&e.code!==m.side){ m.side=e.code; m.pace=Math.min(1,m.pace+0.1); m.anim+=0.8; sfxStep(false); }
  if(m.kind==='lift'&&(e.code==='KeyA'||e.code==='KeyD')){ const ok=e.code===(m.half?'KeyD':'KeyA')&&Math.abs(m.ring-0.35)<0.22-m.lv*0.015;
    if(ok){ if(++m.cnt%2===0) m.reps++; m.half^=1; m.sta-=0.015+m.lv*0.004; m.msg='Clean'; m.flash=1; sfxThud(0.4,0); } else { m.sta-=0.08; m.msg='Bad timing'; m.flash=-1; } m.ring=1; }
  if(m.kind==='bag'&&(e.code==='KeyA'||e.code==='KeyD'||e.code==='Space')&&m.cue){ const ok=e.code===m.cue; m.reps++; if(ok) m.hits++; m.msg=ok?'Solid hit':'Wrong hand'; m.flash=ok?1:-1; m.cue=''; m.ct=0.25; m.punch=0.22; m.pk=e.code; if(ok) m.bagImp=1; sfxThud(ok?0.8:0.2,0); }
}
addEventListener('keyup',e=>{ if(e.code==='Space') GYMG.held=false; });
function gymStep(dt){
  const m=GYMG; m.t+=dt; m.flash*=0.9; m.punch-=dt; m.bagImp*=0.96; if(m.kind==='run') m.anim+=dt*m.pace*14;
  if(m.end){ m.end-=dt; if(m.end<=0) gymClose(); return; }
  if(m.t<0) return;
  let done=false;
  if(m.kind==='run'){ m.pace=Math.max(0,m.pace-dt*(0.14+m.pace*0.2)); m.zone=0.5+Math.sin(m.t*0.5)*0.12; if(Math.abs(m.pace-m.zone)<0.2) m.good+=dt; m.score=Math.min(1,m.good/11); done=m.t>=18; }
  if(m.kind==='lift'){ m.ring-=dt*(0.42+m.lv*0.05); if(m.ring<=0){ m.ring=1; m.sta-=0.06; m.msg='Too slow'; m.flash=-1; } m.sta-=dt*(0.012+m.lv*0.004); m.pos+=(m.half-m.pos)*Math.min(1,dt*7); m.score=m.reps/5; done=m.reps>=5||m.sta<=0; }
  if(m.kind==='bag'){ m.ct-=dt; if(m.ct<=0){ if(m.cue){ m.reps++; m.msg='Too slow'; m.flash=-1; m.cue=''; m.ct=0.25; } else if(m.reps<15) gymCue(); } m.score=m.hits/15; done=m.reps>=15; }
  if(m.kind==='yoga'){ const inh=(m.t%6)<3; if(m.held===inh) m.good+=dt; m.zone=inh?(m.t%3)/3:1-(m.t%3)/3; m.msg=inh?'Breathe in (hold SPACE)':'Breathe out (let go)'; m.score=Math.max(0,Math.min(1,(m.good/Math.max(1,m.t)-0.35)/0.5)); done=m.t>=18; }
  if(done) gymFinish();
}
function gymFinish(){
  const m=GYMG, g=GYM[m.k], f=fit(), q=f[g[4]];
  const pass=m.kind==='lift'?m.reps>=5:m.score>=0.4;
  ST.food=Math.max(0,ST.food-g[5]); m.end=3.5;
  if(!pass) m.msg=m.kind==='lift'?'Out of stamina. Set failed.':'Under 40%. It does not count.';
  else if(!q){ ST.hp=Math.min(maxHp(),ST.hp+15); f.sta=maxSta(); f.tired=false; m.msg='Recovered. Health +15, stamina full.'; }
  else {
    const name=g[4]==='s'?'Strength':'Cardio';
    q.done.push(m.k); if(q.done.length===1) q.left=300;
    m.msg=name+' exercise '+q.done.length+'/3 done.';
    if(q.done.length>=3){ q.done=[]; q.left=0; q.rest=240; m.msg=name+' workout complete. Time to rest.';
      if(q.lv<4&&++q.prog>=fitNeed(q)){ q.lv++; q.prog=0; m.msg=name+' level '+q.lv+'! Your '+(g[4]==='s'?'health':'stamina')+' bar got longer.'; } }
    sayN(g[6],'inner',4200);
  }
  drawHud(); saveNow(false);
}
function h9Fit(dt){
  const f=fit();
  [['Strength',f.s],['Cardio',f.c]].forEach(a=>{ const q=a[1];
    if(q.rest>0){ q.rest-=dt; if(q.rest<=0){ q.rest=0; toast(a[0]+' workout window is open',false,3000); } }
    if(q.left>0){ q.left-=dt; if(q.left<=0){ q.left=0; q.done=[]; toast(a[0]+' window closed. Workout lost.',false,3500); } } });
  if(T-f.ran>0.5) f.sta=Math.min(maxSta(),f.sta+14*dt);
  if(f.tired&&f.sta>=30) f.tired=false;
  $('sti').style.width=f.sta/maxSta()*100+'%';
}
function gymDraw(){
  const m=GYMG, x=m.c.getContext('2d'), k=m.k, g=GYM[k];
  const tx=(v,X,Y,sz,col,al)=>{ x.fillStyle=col||'#f2efe8'; x.font=(sz>30?'bold ':'')+sz+'px Georgia,serif'; x.textAlign=al||'center'; x.fillText(v,X,Y,520); };
  const bar=(X,W,v,z,w,col)=>{ x.fillStyle='#2a2e38'; x.fillRect(X,62,W,16); if(z!=null){ x.fillStyle='#2f9a58'; x.fillRect(X+(z-w)*W,62,w*2*W,16); } else { x.fillStyle=col; x.fillRect(X,62,Math.max(0,v)*W,16); } if(z!=null){ x.fillStyle='#fff'; x.fillRect(X-2+v*W,58,4,24); } };
  const key=(X,Y,l,on,ring)=>{ x.strokeStyle=on?'#ffd060':'#555b66'; x.lineWidth=3; x.beginPath(); x.arc(X,Y,22,0,7); x.stroke(); if(ring!=null){ x.strokeStyle='#f2efe8'; x.lineWidth=2; x.beginPath(); x.arc(X,Y,22+ring*26,0,7); x.stroke(); } tx(l,X,Y+(l.length>2?5:9),l.length>2?13:26,on?'#ffd060':'#8a8576'); };
  x.clearRect(0,0,560,110);
  tx(g[3]+(m.kind==='lift'?'  -  '+(40+m.lv*20)+' kg':''),16,24,17,'#e8c070','left');
  if(m.end){ tx(m.msg,280,62,17); tx('Score '+Math.round(m.score*100)+'%',280,92,15,'#e8c070'); return; }
  tx('Esc to stop',544,24,13,'#8a8576','right');
  if(m.t<0){ tx(GYM_HELP[m.kind],280,60,14,'#b8b4a8'); tx('Starting in '+Math.ceil(-m.t),280,92,22); return; }
  const sec=Math.max(0,Math.ceil(18-m.t));
  if(m.kind==='run'){ key(40,70,'A',m.side!=='KeyA'); key(98,70,'D',m.side!=='KeyD'); bar(150,390,m.pace,m.zone,0.2); tx(sec+' s   Score '+Math.round(m.score*100)+'%',540,100,13,'#8a8576','right'); }
  else if(m.kind==='lift'){ key(46,68,m.half?'D':'A',true,m.ring); tx(m.half?'lower':'lift',46,106,12,'#b8b4a8'); bar(110,430,m.sta,null,0,'#58c8e8'); tx('stamina',110,56,12,'#b8b4a8','left'); tx('Rep '+m.reps+'/5   '+(m.msg||''),540,100,14,m.flash<-0.1?'#ff7a7a':'#f2efe8','right'); }
  else if(m.kind==='bag'){ if(m.cue){ key(46,68,({KeyA:'A',KeyD:'D',Space:'SPACE'})[m.cue],true); x.fillStyle='#ffd060'; x.fillRect(110,66,Math.max(0,m.ct)*300,8); } tx('Punch '+m.reps+'/15   '+(m.msg||''),540,100,14,m.flash<-0.1?'#ff7a7a':'#f2efe8','right'); }
  else { key(46,68,'SPACE',m.held); tx(m.msg||'',110,72,18,'#f2efe8','left'); tx(sec+' s   Score '+Math.round(m.score*100)+'%',540,100,13,'#8a8576','right'); }
}
function gymFrame(now){
  if(!GYMG.on) return;
  if(F.dead||paused){ gymClose(); return; }
  const dt=Math.min(0.05,(now-(GYMG.last||now))/1000); GYMG.last=now;
  gymStep(dt); if(GYMG.on){ gymPose(); gymDraw(); requestAnimationFrame(gymFrame); }
}
function h9Act(){
  if((G.camp|0)<15||F.dead||F.cut||F.locked||UI.open||MG.on||PH.on||!F.walk||F.van||paused||H9.fade) return '';
  const x=P.x, z=P.z, d=(a,b)=>Math.hypot(x-a,z-b);
  if(x>150){
    if(d(190.4,-5000)<2.3) return 'elev7';
    if(!H9.open&&d(216,-4999.2)<2.3) return 'door';
    if(H9.open&&d(224.2,-4993.5)<2.4) return 'window';
    if(H9.open&&d(214.5,-4995.2)<1.8) return 'snack';
    if(H9.open&&d(216,-4992.6)<1.7) return 'bed';
    return '';
  }
  if(d(10.4,-4990.4)<3.2&&Math.hypot(van.position.x-10,van.position.z+5000)<50) return G.h9park?'vget':'vgive';
  if(d(12.8,-5003.2)<2.4) return 'doorman';
  if(d(19.8,-5006)<2.6) return 'clerk';
  if(d(21,-4990.6)<2.3) return 'elev';
  if(d(35.6,-4993)<2.7) return 'bar';
  if(d(30.2,-4991)<2.4) return 'waiter';
  for(const k in GYM) if(d(GYM[k][0],GYM[k][1])<GYM[k][2]) return k;
  if(d(45,-5004)<1.8) return 'coach';
  if(z<-5013&&z>-5026&&x>16&&x<46) return 'pool';
  return '';
}
function h9Prompt(){
  const a=h9Act(); if(!a) return '';
  if(GYM[a]){ const g=GYM[a], q=fit()[g[4]]; return 'E  '+g[3]+(!q?' (recovery)':q.rest>0?' (resting)':q.done.includes(a)?' (done this window)':g[4]==='s'?' (strength)':' (cardio)'); }
  if(a==='bed') return 'E  Sleep (opens new workout windows)';
  if(a==='coach') return 'E  Talk to the trainer';
  return {vgive:'E  Give the valet your keys',vget:'E  Ask the valet for your car',doorman:'E  Talk to the doorman',snack:'E  Take a snack from room service',clerk:G.h9in?'E  Talk to the concierge':'E  Talk to the concierge (your keys)',elev:G.h9in?'E  Take the elevator':'E  The elevator needs a room key',
    bar:'E  Order a drink ($12)',waiter:'E  Order dinner ($30)',pool:'E  Sit by the pool',elev7:'E  Take the elevator down',door:G.h9in?'E  Open the door with your room key':'E  The door is locked',window:'E  Take in the view'}[a]||'';
}
function h9Pay(c,f,h){
  if(ST.money<c){ toast('Not enough money',false,2200); return; }
  ST.money-=c; ST.food=Math.min(100,ST.food+f); ST.hp=Math.min(maxHp(),ST.hp+h); drawHud(); sfxClick(); toast('-$'+c,false,1800);
}
function h9Do(){
  const a=h9Act(); if(!a) return false;
  const say=(L,k)=>{ H9.tl[k]=((H9.tl[k]|0)+1)%L.length; sayN(L[H9.tl[k]],'voice',4200); };
  if(a==='clerk'){
    if(!G.h9in){ G.h9in=true; H9.pr=2; saveNow(false); sfxClick(); sayN('Welcome to '+HOTEL+'. Your suite is already taken care of: 701, seventh floor, by the sports deck. Here are your keys.','voice',6200); toast('Keys: suite 701',false,3200); }
    else say(['Anything you need, just ask.','Breakfast is at seven. The gym never closes.','The valet brings your car around whenever you like.'],'clerk');
  }
  else if(a==='elev'){ if(!G.h9in){ sayN('The elevator needs a room key. Check in at the desk first.','inner',3800); } else h9Ride(true,190.6,-5000,-Math.PI/2,'7',()=>{ H9.f=true; }); }
  else if(a==='elev7') h9Ride(false,21,-4991.8,0,'Lobby',null);
  else if(a==='vgive') h9Go(P.x,P.z,P.yaw,'The valet takes your car',()=>{ van.position.set(26,0,-4972); van.rotation.y=0; Vn.v=0; setVanCol(); G.h9park=true; });
  else if(a==='vget') h9Go(P.x,P.z,P.yaw,'Your car is waiting at the curb',()=>{ van.position.set(8.5,0,-5008); van.rotation.y=0; Vn.v=0; setVanCol(); G.h9park=false; });
  else if(a==='bar') h9Pay(12,6,2);
  else if(a==='waiter') h9Pay(30,40,12);
  else if(GYM[a]) h9Work(a);
  else if(a==='bed') h9Go(P.x,P.z,P.yaw,'You slept. Workout windows are open.',()=>{ const f=fit(); [f.s,f.c].forEach(q=>{ q.rest=0; q.left=0; q.done=[]; }); f.sta=maxSta(); f.tired=false; ST.food=Math.max(0,ST.food-15); ST.hp=maxHp(); drawHud(); saveNow(false); });
  else if(a==='coach') say(['Three different exercises of one kind make a workout. Finish inside the window.','Strength: longer health bar, and hits hurt less.','Cardio: longer stamina bar, faster sprint, slower hunger.','Then rest. Or sleep it off in your suite.'],'coach');
  else if(a==='pool') sayN('The water glows. Out here, in the middle of nowhere. Somebody pays a lot to keep this place lit.','inner',5000);
  else if(a==='door'){
    if(!G.h9in){ sayN('Locked. I need the room key from the front desk.','inner',3800); return true; }
    H9.open=true; H9.dc.off=true; H9.piv.rotation.y=-1.45; sfxClick(); toast('Suite 701',false,2600);
  }
  else if(a==='window') sayN('A sea view, if I squint. Pink light on black water. Nothing about this road explains a place like this.','inner',5400);
  else if(a==='doorman') say(['Hello! Welcome.','Everything is taken care of at the front desk, sir.','Mind the dark road. We keep the lights on here.'],'doorman');
  else if(a==='snack'){ ST.food=Math.min(100,ST.food+8); ST.hp=Math.min(maxHp(),ST.hp+3); drawHud(); sfxClick(); toast('Health buffed',false,1800); }
  return true;
}
function h9Update(dt){
  if(F.dead) return;
  cityUpdate();
  const c=G.camp|0;
  if(c>=14) h9Fit(dt);
  if(c>=14){ if(CAMP.wall) CAMP.wall.off=true; if(CAT.col) CAT.col.off=true; if(CAT.lim) CAT.lim.off=true; if(CHS.wall) CHS.wall.off=true; }
  if(c===14){
    if(UI.open||MG.on||PH.on||H8.on) return;
    H9.t+=dt*(window.H9_FORCE?9:1); if(H9.t>8) h9Text();
    return;
  }
  H9.npc.forEach(n=>{ const dx=P.x-n.g.position.x, dz=P.z-n.g.position.z; n.g.rotation.y=(dx*dx+dz*dz<56)?Math.atan2(dx,dz):n.r; });
  if(c===15){
    if(F.van&&van.position.z<-5090&&!H9.past){ H9.past=true; toast('You drove past the hotel',false,3500); sayN('That was it, behind me. Turn around.','inner',4200); }
    if(P.x>14.5&&P.x<37.5&&P.z<-4988.5&&P.z>-5011.5&&F.walk&&!F.van){
      G.camp=16; H9.pr=3; saveNow(false);
      sayN('A place like this, out here. Nothing on this road made sense, and now this.','inner',5200);
    }
  }
  if(P.x>211.3&&P.x<220.7&&P.z>-4997.5&&P.z<-4990.3&&!H9.room&&F.walk){
    H9.room=true; H9.pr=4; sfxBeat(0.3);
    sayN('Suite 701. Empty. He said he would be here.','inner',5200);
  }
}
function h9Reset(){
  gymClose();
  H9.pr=0; H9.t=0; H9.fade=false; H9.f=false; H9.room=false; H9.past=false; H9.tl={};
  G.h9in=false; G.h9park=false;
  if(H9.open){ H9.open=false; if(H9.dc) H9.dc.off=false; if(H9.piv) H9.piv.rotation.y=0; }
  if(H9.tb){ H9.tb.remove(); H9.tb=null; }
}

