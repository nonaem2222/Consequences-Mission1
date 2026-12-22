/* ===== js/14-ch5-store.js ===== */
'use strict';
/* FILE: js/14-ch5-store.js
   Chapter 5: Maplewood Home store (hsBuild), cart, cashier base data
   All js files share one global scope and must load in numbered order (see index.html and README.md). */
/* ===================================================================
   CHAPTER 5: MAPLEWOOD HOME, a huge modern home store (furniture showroom + hardware warehouse).
   It is built once, far away from the road, around (SX,SZ). LOCAL coordinates inside the store: x -48..48, z -34..34.
   The FRONT (glass doors + parking lot) is +z. Entrance doors at x -16, exit doors at x +16, checkout lanes between.
   Chapter 4 ends with the jumpscare on the phone, then ch5Start() fades out and puts you in the parking lot next to the sedan.
   RULES: take a cart (E), put things in it (hsAddToCart, later), pay at lane 1 (hsPay). Leaving through any door with
   unpaid items in the cart = the jumpscare "DON'T BE GREEDY" (hsGreedy). You cannot pay until everything in HS.need is in the cart.
   TODO LATER (no materials / objectives yet): fill HS.need = [{id:'tent',n:'Tent'},...], HS.items = {tent:{n:'Tent',p:80}},
   and add pick-up spots on the shelves that call hsAddToCart(id). Save keys: c5 (chapter 5) and pd (paid).
   =================================================================== */
const SX=1600, SZ=-9000;
const HS={built:false,env:false,need:[],items:{},cart:[],hold:false,doors:[],npcs:[],cart3d:null,greed:false,still:0,lx:0,lz:0,cashT:0,lastCash:-99};
const HS_AX=[1,16,24,32,40];
/* ---- shelf materials: [id, name, price, aisle index, need]. need=1 marks the tent / campfire basics (nothing is required yet) ---- */
const HS_AISLES=[['HOME DECOR & LIGHTING',1],['TENTS & CAMPING',16],['TOOLS & HARDWARE',24],['LUMBER & BUILDING',32],['BEDDING & LINEN',40]];
const HSM=[
  ['lantern','Camping lantern',18,0],['flashlight','Flashlight',9,0],['batteries','Batteries (4 pack)',7,0],['candles','Candles (6 pack)',5,0],['stringlights','String lights',12,0],['lampoil','Lamp oil',8,0],['mirror','Small mirror',6,0],['windclock','Wind-up clock',10,0],
  ['canvas','Tent canvas',45,1,1],['tentpoles','Tent poles (set)',30,1,1],['tentstakes','Tent stakes (12 pack)',10,1,1],['raintarp','Rain tarp',22,1,1],['groundsheet','Ground sheet',15,1],['matches','Box of matches',3,1,1],['lighter','Lighter',4,1],['firestarter','Fire starter cubes',6,1,1],['campstove','Camp stove',35,1],['cookset','Cooking set',20,1],['cooler','Cooler box',25,1],['campchair','Camp chair',16,1],['waterjug','Water jug',9,1],['bugspray','Bug spray',7,1],
  ['hammer','Hammer',14,2,1],['mallet','Rubber mallet',12,2],['axe','Axe',28,2,1],['handsaw','Hand saw',15,2],['knife','Pocket knife',12,2],['rope','Rope (30 m)',12,2,1],['paracord','Paracord',8,2],['ducttape','Duct tape',5,2],['nails','Nails (box)',6,2],['shovel','Shovel',18,2,1],['gloves','Work gloves',8,2],['bucket','Bucket',6,2],
  ['firewood','Firewood bundle',10,3,1],['kindling','Kindling bundle',6,3,1],['logs','Big logs',16,3],['woodpoles','Wooden poles',14,3],['planks','Planks',18,3],['firestones','Fire stones (set)',12,3,1],['firering','Metal fire ring',24,3],['charcoal','Charcoal bag',9,3],['sand','Sand bag',5,3],['bricks','Bricks (6)',8,3],
  ['sleepingbag','Sleeping bag',30,4],['pillow','Pillow',8,4],['blanket','Wool blanket',14,4],['foammat','Foam mat',12,4],['airmattress','Air mattress',28,4],['towel','Towel',6,4],['woolsocks','Wool socks',5,4]
];
HSM.forEach(m=>{ HS.items[m[0]]={n:m[1],p:m[2],a:m[3],need:false}; });
['canvas','tentpoles','tentstakes','matches','rope','hammer','firewood','kindling','firestones'].forEach(id=>{ HS.items[id].need=true; HS.need.push({id:id,n:HS.items[id].n}); });
function hsHave(id){ return HS.cart.indexOf(id)>=0||!!(G.mats&&G.mats[id]>0); }
function hsCheckDone(){ if(!G.shopDone&&HS.need.length&&HS.need.every(n=>!!(G.mats&&G.mats[n.id]>0))){ G.shopDone=true; return true; } return false; }

const CUBE_F=[
  [[1,0,0],[[.5,-.5,.5],[.5,-.5,-.5],[.5,.5,-.5],[.5,.5,.5]]],
  [[-1,0,0],[[-.5,-.5,-.5],[-.5,-.5,.5],[-.5,.5,.5],[-.5,.5,-.5]]],
  [[0,1,0],[[-.5,.5,.5],[.5,.5,.5],[.5,.5,-.5],[-.5,.5,-.5]]],
  [[0,-1,0],[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5],[-.5,-.5,.5]]],
  [[0,0,1],[[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]]],
  [[0,0,-1],[[.5,-.5,-.5],[-.5,-.5,-.5],[-.5,.5,-.5],[.5,.5,-.5]]]];
/* batching: hundreds of coloured boxes become one mesh, so the huge store stays fast */
function hsNew(basic){ return {p:[],n:[],c:[],i:[],v:0,basic:!!basic}; }
function hsEmit(B){
  if(!B.v) return;
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(B.p,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(B.n,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(B.c,3)); g.setIndex(B.i);
  const m=(B.basic?new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}):new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));
  const me=new THREE.Mesh(g,m); me.frustumCulled=false; me.position.set(SX,0,SZ); scene.add(me);
  B.p=[]; B.n=[]; B.c=[]; B.i=[]; B.v=0;
}
function hsFlush(B){
  const list=B.list||[]; B.list=[];
  unzResolve(list);
  list.forEach(it=>{
    if(B.v>=60000) hsEmit(B);
    const c=it.min.map((n,i)=>(n+it.max[i])/2), d=it.min.map((n,i)=>it.max[i]-n);
    const r=((it.hex>>16)&255)/255, g=((it.hex>>8)&255)/255, bl=(it.hex&255)/255;
    CUBE_F.forEach(f=>{
      const base=B.v;
      for(let k=0;k<4;k++){ const v=f[1][k]; B.p.push(c[0]+v[0]*d[0],c[1]+v[1]*d[1],c[2]+v[2]*d[2]); B.n.push(f[0][0],f[0][1],f[0][2]); B.c.push(r,g,bl); }
      B.i.push(base,base+1,base+2,base,base+2,base+3); B.v+=4;
    });
  });
  hsEmit(B);
}
function hsBox(B,hex,w,h,d,x,y,z){
  const y0=y-h/2, foot=Math.abs(y0)<0.006&&Math.max(w,d)>1?y0-0.055:y0;
  (B.list||(B.list=[])).push({group:'hs',hex:hex,look:(B.basic?'b':'l')+hex,tex:false,vol:w*h*d,min:[x-w/2,foot,z-d/2],max:[x+w/2,y+h/2,z+d/2]});
}
function hsSign(text,W,H,x,y,z,ry,bg,fg){
  const c=document.createElement('canvas'); c.width=W>12?1024:512; c.height=Math.max(32,Math.round(c.width*H/W)); const g=c.getContext('2d');
  g.fillStyle=bg; g.fillRect(0,0,c.width,c.height);
  g.fillStyle=fg; g.textAlign='center'; g.textBaseline='middle';
  let fs=Math.round(c.height*0.62); do{ g.font='bold '+fs+'px Helvetica,Arial,sans-serif'; fs-=3; }while(g.measureText(text).width>c.width-30&&fs>10);
  g.fillText(text,c.width/2,c.height/2+2);
  const tex=new THREE.CanvasTexture(c); tex.magFilter=tex.minFilter=THREE.LinearFilter; tex.generateMipmaps=false;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(W,H),ps1(new THREE.MeshBasicMaterial({map:tex})));
  m.position.set(SX+x,y,SZ+z); m.rotation.y=ry; scene.add(m); return m;
}
function hsCartModel(){
  const g=new THREE.Group(), m=F1(0x9aa3ab), h=F1(0xc0392b), k=F1(0x222222);
  sb(m,0.62,0.04,0.95,0,0.42,0,g); sb(m,0.04,0.42,0.95,-0.31,0.64,0,g); sb(m,0.04,0.42,0.95,0.31,0.64,0,g); sb(m,0.62,0.42,0.04,0,0.64,-0.475,g);
  sb(h,0.7,0.05,0.05,0,1.0,0.55,g); sb(m,0.04,0.55,0.04,-0.3,0.74,0.5,g); sb(m,0.04,0.55,0.04,0.3,0.74,0.5,g);
  [[-0.27,-0.4],[0.27,-0.4],[-0.27,0.4],[0.27,0.4]].forEach(w=>sb(k,0.06,0.14,0.14,w[0],0.1,w[1],g));
  return g;
}
function hsNpc(o){
  const p=person(o); p.g.visible=true; p.g.position.set(SX+o.x,o.sit?-0.38:0,SZ+o.z); p.g.rotation.y=o.ry||0;
  const n={p:p,mode:o.mode||'stand',ax:o.ax||1,path:[],wait:Math.random()*3,ph:Math.random()*6,sp:0.9+Math.random()*0.5};
  if(o.sit){ p.legL.rotation.x=-1.45; p.legR.rotation.x=-1.45; }
  if(o.cart){ sb(F1(0x9aa3ab),0.56,0.36,0.8,0,0.55,0.95,p.g); sb(F1([0xd6592b,0x3b6ea5,0xf2f0e8,0x4c9a5f][(Math.random()*4)|0]),0.4,0.2,0.5,0,0.8,0.95,p.g); }
  HS.npcs.push(n); return n;
}
function hsBuild(){
  const LB=hsNew(false), EB=hsNew(true);
  let s=7; const mr=()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; };
  const pick=a=>a[(mr()*a.length)|0];
  const b=(hex,w,h,d,x,y,z)=>hsBox(LB,hex,w,h,d,x,y,z), e=(hex,w,h,d,x,y,z)=>hsBox(EB,hex,w,h,d,x,y,z);
  const c=(x1,x2,z1,z2)=>col(SX+x1,SX+x2,SZ+z1,SZ+z2);
  const CART=[0xb8935a,0xc9a46a,0xa87f4a,0xf2f0e8,0x3b6ea5,0xd6592b,0x4c9a5f,0xe0c34a];
  // ---------- ground, parking lot, sidewalk ----------
  b(0x5b8a46,420,0.2,420,0,-0.3,30);
  b(0x3b3d42,150,0.1,60,0,-0.05,64);
  b(0xb8b5ac,130,0.12,6,0,-0.02,37);
  for(let i=-21;i<=21;i++){ b(0xeeeeee,0.12,0.04,5.2,i*3.4-1.7,0.02,46.5); b(0xeeeeee,0.12,0.04,5.2,i*3.4-1.7,0.02,66.5); }
  for(let i=-22;i<=22;i++){ if(Math.abs(i*3.4+16)<4.6||mr()<0.4) continue; const ry=0, x=i*3.4;
    [[46.5,0.2],[66.5,-0.2]].forEach(r=>{ if(mr()<0.5) return; const hex=pick([0xc0392b,0x2c3e50,0xecf0f1,0x7f8c8d,0x1a1a1a,0x2e86c1,0x27ae60,0xd5a021]);
      b(hex,1.85,0.6,4.3,x,0.65,r[0]); b(0x1b242c,1.55,0.55,2.3,x,1.2,r[0]+r[1]);
      [[-0.9,-1.3],[0.9,-1.3],[-0.9,1.3],[0.9,1.3]].forEach(w=>b(0x111111,0.25,0.6,0.6,x+w[0],0.3,r[0]+w[1])); }); }
  // light poles and trees
  [-56,-34,-12,12,34,56].forEach(x=>{ b(0x44484c,0.25,8,0.25,x,4,56); e(0xfff4d0,1.4,0.18,0.5,x,8.1,56); });
  [-66,-40,-8,22,50,66].forEach((x,i)=>{ const z=i%2?92:40; b(0x5a3d22,0.5,3,0.5,x,1.5,z); b(0x3f7a3a,3,2.6,3,x,4.0,z); b(0x4d8c44,2.2,1.6,2.2,x,5.6,z); });
  for(let i=0;i<26;i++){ const a=i/26*Math.PI*2, x=Math.cos(a)*120, z=30+Math.sin(a)*100, th=6+mr()*5; if(x>60&&Math.abs(z-80)<11) continue; b(0x3f6f3a,6,th,6,x,4,z); }
  // ---------- shell ----------
  const WALL=0x2f5f4a, CREAM=0xe9e6dc;
  b(WALL,0.6,9.2,68.6,-48,4.6,0); b(WALL,0.6,9.2,68.6,48,4.6,0); b(WALL,96.6,9.2,0.6,0,4.6,-34);
  [[-48,-20],[-12,12],[20,48]].forEach(sg=>{ b(WALL,sg[1]-sg[0],9.2,0.6,(sg[0]+sg[1])/2,4.6,34); b(CREAM,sg[1]-sg[0]-0.2,9,0.06,(sg[0]+sg[1])/2,4.5,33.64); });
  [[-20,-12],[12,20]].forEach(sg=>{ b(WALL,8,5.9,0.6,(sg[0]+sg[1])/2,6.25,34); b(CREAM,8,5.6,0.06,(sg[0]+sg[1])/2,6.4,33.64); b(0x333840,0.25,3.3,0.7,sg[0],1.65,34); b(0x333840,0.25,3.3,0.7,sg[1],1.65,34); });
  b(CREAM,0.06,9,68,-47.64,4.5,0); b(CREAM,0.06,9,68,47.64,4.5,0); b(CREAM,95.4,9,0.06,0,4.5,-33.64);
  b(0xc9ccd0,97,0.4,69.5,0,9.05,0); // roof / ceiling
  b(0x3a3e44,98,0.5,0.7,0,9.5,34.2); b(0x3a3e44,98,0.5,0.7,0,9.5,-34.2); b(0x3a3e44,0.7,0.5,70,-48.2,9.5,0); b(0x3a3e44,0.7,0.5,70,48.2,9.5,0);
  for(let x=-42;x<=42;x+=12) b(0x8f969c,0.35,0.5,68,x,8.55,0);
  for(let x=-44;x<=44;x+=8) for(let z=-28;z<=28;z+=8) e(0xfffbe8,2.4,0.06,0.6,x,8.7,z);
  c(-48.3,-47.7,-34.3,34.3); c(47.7,48.3,-34.3,34.3); c(-48.3,48.3,-34.3,-33.7);
  c(-48,-20,33.7,34.3); c(-12,12,33.7,34.3); c(20,48,33.7,34.3);
  // facade: windows, big sign
  [[-34,24],[34,24]].forEach(w=>{ b(0x7ea9bd,w[1],2.4,0.08,w[0],2.4,34.45); for(let k=-w[1]/2;k<=w[1]/2;k+=4) b(0x2a2e33,0.12,2.4,0.1,w[0]+k,2.4,34.52); });
  b(0xf08a24,34,4.2,0.4,0,7.4,34.5); hsSign('MAPLEWOOD HOME',32,3.6,0,7.4,34.78,0,'#f08a24','#ffffff');
  hsSign('ENTRANCE',7,0.9,-16,4.0,34.4,0,'#2d8a57','#ffffff'); hsSign('EXIT',7,0.9,16,4.0,34.4,0,'#b5382e','#ffffff');
  hsSign('ENTRANCE',7,0.9,-16,4.0,33.3,Math.PI,'#2d8a57','#ffffff'); hsSign('EXIT',7,0.9,16,4.0,33.3,Math.PI,'#b5382e','#ffffff');
  b(0x44484c,0.5,12,0.5,-34,6,42); hsSign('MAPLEWOOD HOME',9,3,-34,12.5,42,0,'#f08a24','#ffffff'); hsSign('Everything for your home',9,1,-34,10.4,42,0,'#2f5f4a','#ffffff');
  // ---------- floor ----------
  const tF=mkTex(64,64,(g,w,h)=>{ g.fillStyle='#d9d7d0'; g.fillRect(0,0,w,h); for(let i=0;i<260;i++){ g.fillStyle='rgba('+(150+(Math.random()*40|0))+','+(150+(Math.random()*40|0))+','+(150+(Math.random()*40|0))+',0.12)'; g.fillRect(Math.random()*w|0,Math.random()*h|0,2,2); } g.strokeStyle='rgba(110,108,102,0.4)'; g.lineWidth=1; g.strokeRect(0.5,0.5,w-1,h-1); });
  b(0xb9b6ad,96,0.2,68,0,-0.08,0);
  // ---------- back wall loading doors ----------
  [-34,-14,14,34].forEach(x=>{ b(0x8c9298,6,4.2,0.1,x,2.1,-33.5); b(0xffc83d,6.4,0.3,0.12,x,4.35,-33.5); });
  // ---------- showroom rooms (left side) ----------
  const room=(ox,oz,type,pal)=>{
    const W=11,D=10;
    b(pal.wall,W,2.8,0.25,ox,1.4,oz-D/2); c(ox-W/2,ox+W/2,oz-D/2-0.15,oz-D/2+0.15);
    b(pal.wall,0.25,2.8,D,ox-W/2,1.4,oz); c(ox-W/2-0.15,ox-W/2+0.15,oz-D/2,oz+D/2);
    b(pal.wall,0.25,2.8,D,ox+W/2,1.4,oz); c(ox+W/2-0.15,ox+W/2+0.15,oz-D/2,oz+D/2);
    b(pal.floor,W,0.05,D,ox,0.045,oz); b(pal.rug,5,0.03,3.6,ox,0.085,oz+0.8);
    const f=(hex,w,h,d,x,z,y0,solid)=>{ b(hex,w,h,d,ox+x,(y0||0)+h/2+0.08,oz+z); if(solid) c(ox+x-w/2,ox+x+w/2,oz+z-d/2,oz+z+d/2); };
    const lamp=(x,z)=>{ f(0x222222,0.06,1.6,0.06,x,z); e(0xfff1c0,0.4,0.35,0.4,ox+x,1.9,oz+z); };
    const plant=(x,z)=>{ f(0x8a5a3a,0.5,0.45,0.5,x,z); f(0x3f8a3f,0.8,0.9,0.8,x,z,0.45); };
    b(pal.a,1.6,1.0,0.05,ox+(type==='bed'?3:0),1.9,oz-D/2+0.15); b(0xe8b04a,0.5,0.5,0.06,ox+(type==='bed'?3:0),1.9,oz-D/2+0.17);
    if(type==='living'){ f(pal.a,3.4,0.55,1.1,0,-3.7,0,true); f(pal.a,3.4,0.6,0.3,0,-4.3,0.55); f(0x8a6a48,1.5,0.4,0.8,0,-1.9,0,true); f(pal.b,1.1,0.5,1.1,3.4,-2.6,0,true); f(0x3b2f27,0.5,0.55,2.4,-5.0,-1.0,0,true); f(0x111315,0.08,0.8,1.5,-5.1,-1.0,0.6); lamp(4.6,-3.8); plant(-4.5,-4.2); }
    if(type==='bed'){ f(0x6b4f3a,2.1,0.35,2.2,0,-3.6,0,true); f(pal.a,2.0,0.3,2.1,0,-3.6,0.35); f(0xffffff,0.8,0.15,0.4,-0.5,-4.4,0.65); f(0xffffff,0.8,0.15,0.4,0.5,-4.4,0.65); f(0x5a4030,2.3,1.1,0.15,0,-4.8); f(0x8a6a48,0.6,0.55,0.5,-1.6,-4.6); f(0x8a6a48,0.6,0.55,0.5,1.6,-4.6); lamp(-1.6,-4.6); f(0xcdbfa8,2.6,2.3,0.7,-4.0,-4.55,0,true); plant(4.5,-4.2); }
    if(type==='kitchen'){ f(0xe9e6df,8,0.9,0.7,0,-4.6,0,true); f(0x4a4a4a,8.1,0.05,0.75,0,-4.6,0.9); f(0xe9e6df,6,0.8,0.4,0.8,-4.75,1.7); f(0xc9ced2,0.9,1.9,0.8,-4.5,-4.5,0,true); f(0xe9e6df,3,0.9,1.1,0.8,-1.3,0,true); f(0x4a4a4a,3.1,0.05,1.2,0.8,-1.3,0.9); [-0.4,0.8,2.0].forEach(x=>f(0x8a6a48,0.4,0.65,0.4,x,0.0)); }
    if(type==='office'){ f(0x9c7a54,2.2,0.08,0.9,0,-3.9,0.72); f(0x333333,0.08,0.72,0.8,-1.0,-3.9); f(0x333333,0.08,0.72,0.8,1.0,-3.9); f(0x2d2d30,0.6,0.5,0.6,0,-3.0); f(0x2d2d30,0.6,0.7,0.1,0,-2.7,0.5); f(0x111111,0.9,0.5,0.05,0,-4.2,0.85); e(0x3a7bd5,0.8,0.4,0.02,ox,1.35,oz-4.17); f(0x8a6a48,0.4,2.2,3,5.1,-2.5,0,true); for(let k=0;k<5;k++) f(pick(CART),0.3,0.3,0.4,4.9,-3.6+k*0.5,1.0+(k%2)*0.6); plant(-4.5,-4.2); }
    if(type==='dining'){ f(0x8a6a48,2.6,0.08,1.3,0,-1.0,0.72,false); f(0x6b4f3a,0.12,0.72,1.1,-1.1,-1.0); f(0x6b4f3a,0.12,0.72,1.1,1.1,-1.0); c(ox-1.3,ox+1.3,oz-1.65,oz-0.35); [[-0.8,-2.1],[0.8,-2.1],[-0.8,0.1],[0.8,0.1]].forEach(p=>f(0xd8cbb4,0.5,0.45,0.5,p[0],p[1])); f(0xcdbfa8,3.0,0.9,0.5,0,-4.6,0,true); e(0xfff1c0,0.9,0.3,0.9,ox,1.9,oz-1.0); b(0x222222,0.03,1.0,0.03,ox,2.5,oz-1.0); plant(4.5,-4.2); }
    if(type==='kids'){ f(0x5fa8d3,1.1,0.3,2.1,-4.2,-3.8,0,true); f(0x8a6a48,0.08,1.9,0.08,-4.7,-4.7); f(0x8a6a48,0.08,1.9,0.08,-3.7,-4.7); f(0x8a6a48,0.08,1.9,0.08,-4.7,-2.9); f(0x8a6a48,0.08,1.9,0.08,-3.7,-2.9); f(0x5fa8d3,1.1,0.3,2.1,-4.2,-3.8,1.3); f(0xf4d35e,1.2,0.5,0.8,1.5,-1.5,0,true); f(0xe74c3c,0.4,0.3,0.4,0.6,-1.5); f(0x2ecc71,0.4,0.3,0.4,2.4,-1.5); f(0xe74c3c,0.9,0.5,0.6,3.5,-4.5); f(0x3498db,0.9,0.5,0.6,4.5,-4.5,0); f(0xf1c40f,0.9,0.5,0.6,4.0,-4.5,0.5); }
  };
  const PAL=[{wall:0xe6d9c3,floor:0xb9936a,rug:0x7a8fa6,a:0x5f7a8c,b:0xc8793a},{wall:0xd6e0d2,floor:0xcaa97c,rug:0xc8b08a,a:0xe9e6df,b:0x6a8f6a},{wall:0xe9d3d3,floor:0xc9a679,rug:0x9a7b5a,a:0xc79aa0,b:0x6b4f3a}];
  ['living','bed','kitchen'].forEach((t,i)=>room(-40+i*12,-28,t,PAL[i%3]));
  ['office','dining','kids'].forEach((t,i)=>room(-40+i*12,-12,t,PAL[(i+1)%3]));
  // ---------- hardware racks (right side) ----------
  const RX=[12,20,28,36,44];
  RX.forEach(xr=>{
    c(xr-1.3,xr+1.3,-32,2);
    for(let k=0;k<=9;k++){ const z=-32+k*3.8; b(0x2a4a9a,0.14,5.6,0.14,xr-1.25,2.8,z); b(0x2a4a9a,0.14,5.6,0.14,xr+1.25,2.8,z); }
    [0.2,1.7,3.2,4.7].forEach((y,li)=>{
      b(0xe8742a,2.7,0.1,34,xr,y,-15);
      [-1,1].forEach(sd=>{ for(let z=-31.6;z<1.2;z+=1.4){ if(mr()<0.12) continue; const hh=0.45+mr()*(li===3?0.35:0.7); b(pick(CART),1.0,hh,1.15,xr+sd*0.65,y+0.05+hh/2,z); } });
    });
  });
  const AIS=[['HOME DECOR & LIGHTING',1],['TENTS & CAMPING',16],['TOOLS & HARDWARE',24],['LUMBER & BUILDING',32],['BEDDING & LINEN',40]];
  AIS.forEach(a=>{ hsSign(a[0],5.2,1.2,a[1],6.7,3.4,0,'#1f4e8c','#ffffff'); b(0x333333,0.04,2,0.04,a[1]-2.4,7.7,3.4); b(0x333333,0.04,2,0.04,a[1]+2.4,7.7,3.4); });
  // central aisle displays: plants and lamps
  for(let z=-26;z<=-2;z+=8){ b(0x8a5a3a,0.9,0.7,0.9,-5.8,0.4,z); b(0x3f8a3f,1.4,1.8,1.4,-5.8,1.6,z); b(0x222222,0.08,2.0,0.08,8.0,1.1,z); e(0xfff1c0,0.6,0.5,0.6,8.0,2.3,z); }
  // ---------- market hall: display tables and pallets ----------
  [-40,-30,-20,-10].forEach(x=>[-1,13].forEach(z=>{ b(0x9c7a54,4,0.9,1.6,x,0.45,z); c(x-2,x+2,z-0.8,z+0.8); for(let k=0;k<5;k++) b(pick(CART),0.6,0.35+mr()*0.3,0.6,x-1.6+k*0.8,0.9+0.2,z+(k%2?0.2:-0.2)); }));
  [[-4,10],[6,12],[2,-0.5]].forEach(p=>{ for(let k=0;k<6;k++){ b(pick(CART),1.1,0.7,1.1,p[0]+(k%3)*1.15,0.55+Math.floor(k/3)*0.7,p[1]); } c(p[0]-0.6,p[0]+3.0,p[1]-0.6,p[1]+0.6); });
  // ---------- lobby: info desk, cart corral, cafe ----------
  b(0xe9e6df,5,1.1,1.2,-4,0.55,28); b(0xf08a24,5.2,0.08,1.4,-4,1.12,28); c(-6.5,-1.5,27.4,28.6); hsSign('INFORMATION',6,1,-4,3.6,28,Math.PI,'#2f5f4a','#ffffff'); b(0x333333,0.04,5.4,0.04,-4,6.2,28);
  for(let k=0;k<4;k++) b(0x9aa3ab,0.62,0.55,0.95,-26,0.45,31.2+k*0.55); // nested carts in the corral
  b(0x6b4f3a,9,1.0,1.2,-38,0.5,31.5); b(0xe9e6df,9.2,0.06,1.4,-38,1.03,31.5); b(0x4a3a2c,9,2.2,0.4,-38,1.1,33.3); c(-42.7,-33.3,30.8,32.2);
  for(let k=0;k<8;k++) b(pick(CART),0.3,0.4,0.3,-41+k*1.1,2.5,33.2);
  hsSign('CAFE',5,1.2,-38,3.9,33.4,Math.PI,'#4a3a2c','#ffffff');
  [[-43,21],[-37,21],[-31,21],[-43,25],[-37,25]].forEach(t=>{ b(0xf4efe4,1.0,0.05,1.0,t[0],0.78,t[1]); b(0x444444,0.1,0.7,0.1,t[0],0.4,t[1]); c(t[0]-0.5,t[0]+0.5,t[1]-0.5,t[1]+0.5); [-0.95,0.95].forEach(dx=>b(0xc0392b,0.45,0.45,0.45,t[0]+dx,0.3,t[1])); });
  // ---------- checkout lanes ----------
  const lane=(x,open,label)=>{
    b(0xe9e6df,1.0,0.95,3.4,x,0.5,24); b(0x2b2d31,0.8,0.03,2.6,x,1.0,23.6); b(0x1c1e22,0.5,0.35,0.5,x,1.15,25.0); e(open?0x58c36d:0xd04040,0.3,0.14,0.02,x,1.2,24.74);
    c(x-0.5,x+0.5,22.3,25.7);
    b(0x555a60,0.4,1.1,3.4,x-2.6,0.55,24); for(let k=0;k<6;k++) b(pick(CART),0.3,0.2,0.3,x-2.6,1.2,22.7+k*0.55); c(x-2.8,x-2.4,22.3,25.7);
    hsSign(label,2.4,0.8,x-1.4,4.6,20.5,Math.PI,open?'#2d8a57':'#b5382e','#ffffff'); b(0x333333,0.04,4.4,0.04,x-1.4,6.8,20.5);
    // anti-theft posts on the way out
    b(0xf2f2f2,0.12,1.5,0.5,x-2.2,0.75,29.5); b(0xf2f2f2,0.12,1.5,0.5,x-0.2,0.75,29.5); e(open?0x58c36d:0xd04040,0.1,0.1,0.1,x-2.2,1.55,29.5); e(open?0x58c36d:0xd04040,0.1,0.1,0.1,x-0.2,1.55,29.5);
  };
  lane(2,false,'CLOSED'); lane(14,true,'LANE 1'); lane(26,true,'LANE 2'); lane(38,true,'LANE 3');
  HS.cx=14; HS.cz=24;
  hsFlush(LB); hsFlush(EB);
  // ---------- glass doors that slide open ----------
  const glass=ps1(new THREE.MeshLambertMaterial({color:0x9fd4ee,transparent:true,opacity:0.35,side:THREE.DoubleSide}));
  [-16,16].forEach(cx=>{
    const l=new THREE.Mesh(new THREE.BoxGeometry(3.9,3.2,0.1),glass), r=new THREE.Mesh(new THREE.BoxGeometry(3.9,3.2,0.1),glass);
    l.position.y=r.position.y=1.6; l.position.z=r.position.z=SZ+34.45; scene.add(l); scene.add(r);
    HS.doors.push({x:cx,l:l,r:r,open:0,col:col(SX+cx-4,SX+cx+4,SZ+33.7,SZ+34.3)});
  });
  // ---------- the cart you can take ----------
  HS.cart3d=hsCartModel(); HS.cart3d.position.set(SX-26,0,SZ+29.6); scene.add(HS.cart3d);
  // ---------- invisible fence around the lot so you cannot wander into the void ----------
  col(SX-75,SX-74,SZ-45,SZ+95); col(SX+74,SX+75,SZ-45,SZ+75.4); col(SX+74,SX+75,SZ+84.6,SZ+95); col(SX-75,SX+75,SZ+95,SZ+96); col(SX-75,SX+75,SZ-46,SZ-45);
  // ---------- people ----------
  const TOP=[0xc0392b,0x2e86c1,0x27ae60,0xf1c40f,0x8e44ad,0xecf0f1,0x34495e,0xe67e22,0xd98880,0x16a085], BOT=[0x2c3e50,0x4a4a4a,0x1b4f72,0x6e4b2a,0x333333,0x7f8c8d], SKIN=[0xc9a98d,0x8a6448,0xe0b99a,0xa77b5a], HAIR=[0x2a2018,0x6a5a40,0x1a1a1a,0xb08a4a,0xcfcfcf];
  const cust=(x,z,ry,extra)=>hsNpc(Object.assign({x:x,z:z,ry:ry,top:pick(TOP),bottom:pick(BOT),skin:pick(SKIN),hair:pick(HAIR)},extra||{}));
  const staff=(x,z,ry,extra)=>hsNpc(Object.assign({x:x,z:z,ry:ry,top:0xf08a24,bottom:0x333840,skin:pick(SKIN),hair:pick(HAIR)},extra||{}));
  staff(-4,29.4,Math.PI); staff(15.8,24.2,-Math.PI/2); staff(27.8,24.2,-Math.PI/2); staff(39.8,24.2,-Math.PI/2); staff(-38,32.6,Math.PI);
  staff(24,-10,0,{mode:'wander',ax:24});
  // browsers in the showroom
  cust(-40,-26,0.4); cust(-27,-26,-0.6); cust(-39,-9,0.8); cust(-26,-10,-0.3); cust(-15,-10,0.2);
  // shoppers with carts wandering the aisles
  [[1,-12],[16,-20],[24,-4],[32,-18],[40,-8]].forEach((p,i)=>cust(p[0],p[1],0,{mode:'wander',ax:p[0],cart:i%2===0}));
  cust(-30,3,1.0,{mode:'wander',ax:1}); cust(-22,13,2.0,{mode:'wander',ax:1});
  // queue at the busy lanes, cafe guests
  cust(24.0,20.4,0,{cart:true}); cust(24.0,18.8,0); cust(36.0,20.6,0,{cart:true});
  cust(-37.8,21,Math.PI/2,{sit:true}); cust(-36.2,21,-Math.PI/2,{sit:true}); cust(-42,25.0,Math.PI/2,{sit:true});
  HS.npcs.forEach(n=>{ if(n.mode==='wander'){ n.p.g.position.x=SX+n.ax; } });
}
function hsEnsure(){ if(HS.built) return; HS.built=true; hsBuild(); hsRoadBuild(); }

