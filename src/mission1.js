/* Consequences - Mission 1: "Make an Offer". Needs: THREE, GLTFLoader, RIG, ASSET, SFX, objective, MAPIMG, GROUND (textures). */
const renderer=new THREE.WebGLRenderer({antialias:true}); renderer.setPixelRatio(Math.min(1.5,devicePixelRatio)); renderer.setSize(innerWidth,innerHeight); document.body.prepend(renderer.domElement);
const scene=new THREE.Scene(); scene.background=new THREE.Color(0xbfd2e2); scene.fog=new THREE.Fog(0xbfd2e2,170,430);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,0.5,1200);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth,innerHeight);});
scene.add(new THREE.HemisphereLight(0xffffff,0x8a7a60,0.95)); const sun=new THREE.DirectionalLight(0xfff0d8,0.55); sun.position.set(3,5,2); scene.add(sun);
const V3=(x,z,y)=>new THREE.Vector3(x,y||0,z);

/* ================= map ================= */
const SC=3.2, W=p=>[(p[0]-1000)*SC,(p[1]-930)*SC], P=s=>s.split(' ').map(a=>W(a.split(',').map(Number)));
const FWY=['395,90 390,200 410,340 360,520 395,700 350,900 415,1120 380,1260 390,1450 310,1645','600,0 660,180 800,270 890,370 900,405','900,405 885,560 885,683','900,405 1060,320 1260,295 1460,310 1700,275 1850,268',
'885,683 1000,700 1090,780 1118,885 1110,980 1072,1055 1000,1120 932,1148 808,1133 730,1085 700,960 705,840 750,750 810,700 885,683','310,1118 470,1080 600,1035 730,1025','808,1133 650,1270 500,1440 310,1645','932,1148 950,1300 1020,1480 1030,1600 990,1860','1072,1055 1200,1230 1330,1370 1480,1470 1585,1522 1780,1620','1118,885 1260,945 1420,990 1553,1025','310,1645 420,1740 640,1800 850,1770 1000,1800'].map(P);
const AVE=['340,465 540,490 800,530 1000,515 1150,485 1420,460 1710,435','375,715 520,735 640,820 720,855 870,905','930,930 1100,720 1330,490 1550,340','500,100 520,220 640,540 770,775','340,1275 480,1240 650,1160 775,1085','860,1150 780,1280 720,1420 715,1550 780,1850','340,1430 600,1445 840,1400 1100,1380 1300,1385 1615,1400','1072,1083 1170,1085 1380,1160 1750,1280','1820,95 1775,280 1780,520 1730,640 1750,665','1745,1225 1730,1420 1820,1620 1830,1860'].map(P);
const WATER=['0,0 318,0 300,240 360,470 275,560 330,720 270,900 290,1100 300,1300 275,1450 250,1700 280,1864 0,1864','1195,0 1245,0 1210,300 1225,560 1270,700 1380,800 1520,890 1470,940 1330,850 1230,740 1190,620 1180,350','1870,0 1988,0 1988,1864 1870,1864 1890,1740 1825,1195 1520,1110 1490,1000 1510,890 1600,800 1865,735 1845,600 1845,300 1890,100'].map(P);
const inP=(x,z,q)=>{let c=false;for(let i=0,j=q.length-1;i<q.length;j=i++){const a=q[i],b=q[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const wet=(x,z)=>WATER.some(q=>inP(x,z,q));
const segs=[]; [[FWY,26],[AVE,17]].forEach(([set,w])=>set.forEach(l=>{for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);segs.push({a,b,L,w,ux:dx/L,uz:dz/L})}}));
const along=(x,z,s)=>Math.max(0,Math.min(s.L,(x-s.a[0])*s.ux+(z-s.a[1])*s.uz));
const dist2=(x,z,s)=>{const t=along(x,z,s);return Math.hypot(x-s.a[0]-s.ux*t,z-s.a[1]-s.uz*t)};
function nearestRoad(x,z){ let best=segs[0],bd=1e9; for(const s of segs){const d=dist2(x,z,s); if(d<bd){bd=d;best=s}} const t=along(x,z,best); return {s:best,t,d:bd,x:best.a[0]+best.ux*t,z:best.a[1]+best.uz*t}; }
const F=W([475,143]), M=(()=>{ const m=W([1105,1560]), r=nearestRoad(m[0],m[1]), d=r.d||1;   // the motel stands right beside its road
  return [r.x+(m[0]-r.x)/d*34, r.z+(m[1]-r.z)/d*34]; })();

/* mission 2 places: [x,z,facing] of the diner, and the alley off the road home */
const DINER=(()=>{ const r=nearestRoad(-96,1472), n=r.s.uz<=r.s.ux?[r.s.uz,-r.s.ux]:[-r.s.uz,r.s.ux], x=r.x+n[0]*(r.s.w/2+17), z=r.z+n[1]*(r.s.w/2+17); return [x,z,Math.atan2(r.x-x,r.z-z)]; })();
const ALLEY=(()=>{ const r=nearestRoad(10,1622), n=[r.s.uz,-r.s.ux], d=r.s.w/2+19, x=r.x+n[0]*d, z=r.z+n[1]*d; return {x,z,yaw:Math.atan2(-n[0],-n[1]),ux:r.s.ux*(r.s.uz>0?1:-1),uz:r.s.uz*(r.s.uz>0?1:-1)}; })();

/* ================= ground and roads (textures baked from the Meshy tiles) ================= */
const tex=(src,rx,ry)=>{const t=new THREE.TextureLoader().load(src); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rx,ry); t.anisotropy=8; return t;};
const lam=(o)=>new THREE.MeshLambertMaterial(o);
function slab(w,d,m,x,y,z){const o=new THREE.Mesh(new THREE.PlaneGeometry(w,d),m); o.rotation.x=-Math.PI/2; o.position.set(x,y,z); scene.add(o); return o;}
slab(7000,6600,lam({map:tex(GROUND.field,7000/22,6600/22)}),0,-0.05,0);
WATER.forEach(q=>{const s=new THREE.Shape(q.map(p=>new THREE.Vector2(p[0],-p[1]))); const m=new THREE.Mesh(new THREE.ShapeGeometry(s),lam({color:0x2d6f96})); m.rotation.x=-Math.PI/2; m.position.y=0.02; scene.add(m);});
(function roads(){
  const mat=lam({map:tex(GROUND.road,1,1)}), P_=[], T=[], P2=[], T2=[];
  const quad=(p,t,pts,uv)=>{for(const i of [0,1,2,0,2,3]){p.push(...pts[i]); t.push(...uv[i]);}};
  segs.forEach((s,n)=>{ const rx=-s.uz, rz=s.ux, h=s.w/2, len=(h+4)/0.7, e=3;
    const a=[s.a[0]-s.ux*e,s.a[1]-s.uz*e], b=[s.b[0]+s.ux*e,s.b[1]+s.uz*e], u=(s.L+2*e)/len;
    for(const side of [1,-1]){
      const strip=(p,t,o1,o2,v1,v2,y)=>{ const A=[a[0]+rx*o1*side,y,a[1]+rz*o1*side],B=[a[0]+rx*o2*side,y,a[1]+rz*o2*side],C=[b[0]+rx*o2*side,y,b[1]+rz*o2*side],D=[b[0]+rx*o1*side,y,b[1]+rz*o1*side];
        quad(p,t,side>0?[A,D,C,B]:[A,B,C,D],side>0?[[0,v1],[u,v1],[u,v2],[0,v2]]:[[0,v1],[0,v2],[u,v2],[u,v1]]); };
      strip(P_,T,h,h+4,0.26,0,0.05+(n%7)*0.002);
      strip(P2,T2,0,h,0.70,0.26,(s.w>20?0.14:0.10)+(n%9)*0.002);
    }
  });
  for(const [p,t] of [[P_,T],[P2,T2]]){ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(t,2)); g.computeVertexNormals();
    const m=mat.clone(); m.side=THREE.DoubleSide; const nn=g.attributes.normal; for(let i=0;i<nn.count;i++) nn.setXYZ(i,0,1,0); const o=new THREE.Mesh(g,m); o.frustumCulled=false; scene.add(o); }
})();

/* ================= buildings: Meshy models on the old city's lots ================= */
const KIND={ /* footprint in metres */ tower:24, apartment:21, strip:30, corner:24, laundry:22, warehouse:30, marcus:21, alexandro:24, andys:25, house:22 };
let seed=7; const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const OPEN=[[400,70,560,200],[700,40,1180,430],[320,1640,610,1750],[1270,970,1450,1100],[1430,1440,1800,1660],[600,370,690,500],[705,440,830,570],[390,800,510,915],[1040,1520,1175,1600]];
const lots=[], cells=new Map(), CELL=40, key=(x,z)=>Math.floor(x/CELL)+','+Math.floor(z/CELL);
(function plan(){
  const G=36;
  for(let x=-2400;x<2850;x+=G) for(let z=-2980;z<2980;z+=G){
    const px=x/SC+1000, pz=z/SC+930;
    if(wet(x,z)||wet(x+20,z)||wet(x-20,z)||OPEN.some(o=>px>o[0]&&px<o[2]&&pz>o[1]&&pz<o[3])||segs.some(s=>dist2(x,z,s)<s.w/2+19)||rnd()<0.12) continue;
    if((Math.abs(x-F[0])<270&&Math.abs(z-F[1])<190)||Math.hypot(x-M[0],z-M[1])<48) continue;
    const core=px>720&&px<1110&&pz>470&&pz<1120, ind=px>1100&&pz>880&&pz<1500, home=!core&&!ind&&(px<620||pz>1500||(pz<420&&px<1100));
    const list=core?['tower','tower','apartment','apartment','strip','corner','laundry','marcus','alexandro']:ind?['warehouse','warehouse','warehouse','corner']:home?['house','house','house','house','andys','apartment','corner']:['strip','corner','laundry','apartment','house','house','marcus'];
    const kind=list[rnd()*list.length|0], r=nearestRoad(x,z);
    const ang=Math.round(Math.atan2(r.x-x,r.z-z)/(Math.PI/2))*(Math.PI/2);        // front (+z) faces the road
    if(Math.hypot(x-DINER[0],z-DINER[1])<34||Math.hypot(x-ALLEY.x,z-ALLEY.z)<44) continue;
    lots.push({x,z,kind,ang,home:kind==='house'||kind==='andys'});
  }
  if(GROUND.grass){ const g=new THREE.PlaneGeometry(34,34).rotateX(-Math.PI/2), h=lots.filter(l=>l.home);
    const im=new THREE.InstancedMesh(g,lam({map:tex(GROUND.grass,1,1)}),h.length), o=new THREE.Object3D();
    h.forEach((l,i)=>{o.position.set(l.x,0.03,l.z); o.updateMatrix(); im.setMatrixAt(i,o.matrix);}); im.frustumCulled=false; scene.add(im); }
})();
const CH=180, chunks=new Map();
function addSolid(x,z,hw,hd){ const s={x,z,hw,hd}; for(let i=Math.floor((x-hw)/CELL);i<=Math.floor((x+hw)/CELL);i++) for(let j=Math.floor((z-hd)/CELL);j<=Math.floor((z+hd)/CELL);j++){const k=i+','+j; if(!cells.has(k))cells.set(k,[]); cells.get(k).push(s);} }
const hit=(x,z,r)=>{const l=cells.get(key(x,z)); if(l) for(const s of l) if(Math.abs(x-s.x)<s.hw+r&&Math.abs(z-s.z)<s.hd+r) return true; const rh=roomHit(x,z,r); if(rh!==null) return rh; const mh=m2Hit(x,z,r); if(mh!==null) return mh;
  return wet(x,z)&&!segs.some(s=>dist2(x,z,s)<s.w/2+1)};   // roads over water are bridges
const geoOf=(name,size)=>ASSET.load(name).then(src=>{ const f=ASSET.fit(src,size,'max',0); f.updateMatrixWorld(true); let mesh; f.traverse(o=>{if(o.isMesh)mesh=o}); const g=mesh.geometry.clone().applyMatrix4(mesh.matrixWorld); g.computeBoundingSphere(); return {g,m:mesh.material,size:f.userData.size}; });
const buildingsReady=Promise.all(Object.entries(KIND).map(([k,size])=>Promise.all([geoOf(k,size),geoOf(k+'_far',size)]).then(([near,far])=>{
  const by=new Map(); for(const l of lots){ if(l.kind!==k) continue; const c=Math.floor(l.x/CH)+','+Math.floor(l.z/CH); if(!by.has(c))by.set(c,[]); by.get(c).push(l);
    const turned=Math.abs(Math.sin(l.ang))>0.5; addSolid(l.x,l.z,(turned?near.size[2]:near.size[0])*0.47,(turned?near.size[0]:near.size[2])*0.47); }
  const o=new THREE.Object3D();
  by.forEach((ls,c)=>{ let ch=chunks.get(c); if(!ch){const [i,j]=c.split(',').map(Number); chunks.set(c,ch={x:(i+0.5)*CH,z:(j+0.5)*CH,near:[],far:[]});}
    for(const [lv,A] of [['near',near],['far',far]]){ const g=A.g.clone(); const im=new THREE.InstancedMesh(g,A.m,ls.length);
      ls.forEach((l,i)=>{o.position.set(l.x,0,l.z); o.rotation.set(0,l.ang,0); o.updateMatrix(); im.setMatrixAt(i,o.matrix);}); im.visible=false; im.frustumCulled=false; scene.add(im); ch[lv].push(im); } });
})));
function cull(o){ const f=new THREE.Vector3(); camera.getWorldDirection(f);
  chunks.forEach(c=>{ const dx=c.x-camera.position.x, dz=c.z-camera.position.z, d=Math.hypot(dx,dz), front=d<CH*1.3||(dx*f.x+dz*f.z)/d>0.25;
    const near=front&&Math.hypot(c.x-o.x,c.z-o.z)<CH*1.05, far=front&&!near&&d<460; c.near.forEach(m=>m.visible=near); c.far.forEach(m=>m.visible=far); }); }

/* motel, facing its road */
const motelRoad=nearestRoad(M[0],M[1]), motelAng=Math.atan2(motelRoad.x-M[0],motelRoad.z-M[1]);
let motelDoor=V3(M[0]+Math.sin(motelAng)*9,M[1]+Math.cos(motelAng)*9);
ASSET.load('motel').then(src=>{ const m=ASSET.fit(src,36,'max',motelAng); m.position.set(M[0],0.06,M[1]); scene.add(m);
  addSolid(M[0]-Math.sin(motelAng)*6,M[1]-Math.cos(motelAng)*6,11,11); });

/* ================= people ================= */
const blob=(()=>{const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d'), r=g.createRadialGradient(32,32,4,32,32,31); r.addColorStop(0,'rgba(0,0,0,.55)'); r.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=r; g.fillRect(0,0,64,64); return new THREE.CanvasTexture(c);})();
function make(x,z,look){ const g=new THREE.Group(), p={g,legL:new THREE.Object3D(),legR:new THREE.Object3D(),armL:new THREE.Object3D(),armR:new THREE.Object3D()};
  const s=new THREE.Mesh(new THREE.PlaneGeometry(.95,.95),new THREE.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false})); s.rotation.x=-Math.PI/2; s.position.y=.16;
  g.position.set(x,0,z); scene.add(g); if(look) p.look=look; RIG.register(p,{}); g.add(s); return p; }
const HERO={head:'alexandro',torso:'alexandro',legs:'alexandro',skin:0xd9a47e,hair:0x2b1a10,top:0x3f4a32,bot:0x26324a,out:'plain',tall:1.01,wide:0.98,belly:0,chest:1,headS:1};
const look=(h,top,bot)=>Object.assign({},HERO,{head:h,torso:h,legs:h,top,bot});
const face=(p,t)=>{p.g.rotation.y=Math.atan2(t.x-p.g.position.x,t.z-p.g.position.z)};
function walk(p,to,dt,sp){const d=to.clone().sub(p.g.position); d.y=0; const L=d.length(); if(L<0.25) return true; p.g.position.add(d.multiplyScalar(Math.min(L,(sp||2.6)*dt)/L)); face(p,to); return false;}

/* ================= vehicles ================= */
const COLORS=[0x9c2f28,0x2d5f9e,0xd8d5cc,0x2b2d31,0xc8961e,0x3f7a4e,null];
const me=make(F[0],F[1],HERO); me.g.visible=false;
const myPlane=ASSET.plane('player'); scene.add(myPlane);
const hisPlane=ASSET.plane('andres'); scene.add(hisPlane); hisPlane.visible=false;
const roadSpot=nearestRoad(F[0]+60,F[1]+40);
const openCar=ASSET.car(null); scene.add(openCar);
{ const side=((F[0]-roadSpot.x)*-roadSpot.s.uz+(F[1]-roadSpot.z)*roadSpot.s.ux)>0?1:-1, o=roadSpot.s.w/2-1.6;
  openCar.position.set(roadSpot.x-roadSpot.s.uz*o*side,0,roadSpot.z+roadSpot.s.ux*o*side); openCar.rotation.y=Math.atan2(-roadSpot.s.ux,-roadSpot.s.uz); }
const traffic=[], peds=[];
for(let i=0;i<18;i++){const g=ASSET.car(COLORS[i%7],'car_far'); scene.add(g); traffic.push({g,sp:9+Math.random()*6});}
for(let i=0;i<14;i++) peds.push({p:make(0,0),sp:1.2+Math.random()*0.6,side:i%2?1:-1});
function place(t,cx,cz){const near=segs.filter(s=>dist2(cx,cz,s)<260); if(!near.length)return false; const s=near[Math.random()*near.length|0]; t.s=s; t.dir=Math.random()<0.5?1:-1; t.k=Math.max(0,Math.min(s.L,along(cx,cz,s)+(Math.random()-0.5)*420)); return true;}
const pos=(t,off)=>[t.s.a[0]+t.s.ux*t.k-t.s.uz*off*t.dir,t.s.a[1]+t.s.uz*t.k+t.s.ux*off*t.dir];
function move(t,sp,dt){t.k+=t.dir*sp*dt; if(t.k<0||t.k>t.s.L){const e=t.k<0?t.s.a:t.s.b, n=segs.filter(s=>s!==t.s&&dist2(e[0],e[1],s)<14);
  if(n.length){const s=n[Math.random()*n.length|0]; t.s=s; t.k=along(e[0],e[1],s); t.dir=t.k<s.L/2?1:-1;} else {t.dir*=-1; t.k=Math.max(0,Math.min(t.s.L,t.k));}}}

/* ================= GPS: road graph + shortest path ================= */
const nodes=[], edges=[];
(function graph(){
  const node=(x,z)=>{for(let i=0;i<nodes.length;i++) if(Math.hypot(nodes[i][0]-x,nodes[i][1]-z)<16) return i; nodes.push([x,z]); edges.push([]); return nodes.length-1;};
  const cuts=segs.map(s=>[0,s.L]);
  segs.forEach((s,i)=>segs.forEach((q,j)=>{ if(j<=i) return;
    for(const e of [q.a,q.b]) if(dist2(e[0],e[1],s)<16) cuts[i].push(along(e[0],e[1],s));
    for(const e of [s.a,s.b]) if(dist2(e[0],e[1],q)<16) cuts[j].push(along(e[0],e[1],q));
    const den=s.ux*q.uz-s.uz*q.ux; if(Math.abs(den)<1e-4) return; const dx=q.a[0]-s.a[0], dz=q.a[1]-s.a[1], t=(dx*q.uz-dz*q.ux)/den, u=(dx*s.uz-dz*s.ux)/den;
    if(t>0&&t<s.L&&u>0&&u<q.L){cuts[i].push(t); cuts[j].push(u);} }));
  segs.forEach((s,i)=>{ const c=cuts[i].sort((a,b)=>a-b); let prev=null; for(const t of c){ const n=node(s.a[0]+s.ux*t,s.a[1]+s.uz*t);
    if(prev!==null&&prev!==n){const d=Math.hypot(nodes[n][0]-nodes[prev][0],nodes[n][1]-nodes[prev][1]); edges[n].push([prev,d]); edges[prev].push([n,d]);} prev=n; } });
})();
function route(x,z,tx,tz){
  const ends=r=>{const c=[]; nodes.forEach((n,i)=>{ if(dist2(n[0],n[1],r.s)<12) c.push([i,along(n[0],n[1],r.s)]); }); c.sort((a,b)=>a[1]-b[1]);
    let lo=c[0],hi=c[c.length-1]; for(const q of c){ if(q[1]<=r.t) lo=q; if(q[1]>=r.t){hi=q;break;} } return [[lo[0],Math.abs(r.t-lo[1])],[hi[0],Math.abs(hi[1]-r.t)]]; };
  const A=nearestRoad(x,z), B=nearestRoad(tx,tz);
  if(A.s===B.s||Math.hypot(tx-x,tz-z)<60) return [[x,z],[tx,tz]];
  const dist=nodes.map(()=>1e12), from=[], todo=new Set(nodes.keys());
  for(const [i,d] of ends(A)) dist[i]=Math.min(dist[i],d);
  while(todo.size){ let u=-1; for(const i of todo) if(u<0||dist[i]<dist[u]) u=i; if(dist[u]>=1e12) break; todo.delete(u);
    for(const [v,d] of edges[u]) if(dist[u]+d<dist[v]){dist[v]=dist[u]+d; from[v]=u;} }
  const E=ends(B); let end=E[0][0]; if(dist[E[1][0]]+E[1][1]<dist[end]+E[0][1]) end=E[1][0];
  if(dist[end]>=1e12) return [[x,z],[tx,tz]];
  const path=[]; for(let v=end;v!==undefined;v=from[v]) path.unshift(nodes[v]);
  return [[x,z],...path,[B.x,B.z],[tx,tz]];
}

/* ================= screen ================= */
const style=document.createElement('style'); style.textContent=`
.hud{position:fixed;z-index:20;color:#fff;font:600 17px system-ui;text-shadow:0 2px 4px #000;pointer-events:none}
#obj{left:50%;bottom:22px;transform:translateX(-50%);width:clamp(300px,calc(100vw - 470px),760px);text-align:center;font-size:21px}
#line{left:50%;bottom:66px;transform:translateX(-50%);width:clamp(300px,calc(100vw - 480px),680px);text-align:center;font-weight:500;margin-bottom:6px}
#money{right:20px;top:14px;font:28px Impact,system-ui;color:#8fe08a}
#keys{left:12px;top:10px;font-size:12px;font-weight:500;opacity:.85;line-height:1.6}
#speed{right:20px;bottom:22px;font:34px Impact,system-ui;text-align:right}
#mm{position:fixed;z-index:19;left:16px;bottom:16px;border-radius:12px;border:3px solid #111;background:#333}
#mm.big{left:50%;top:50%;transform:translate(-50%,-50%);bottom:auto}
#gps{position:fixed;z-index:21;left:16px;bottom:232px;width:200px;background:#0c1210ee;border:3px solid #222;border-radius:12px;color:#fff;font:600 14px system-ui;padding:8px 10px;text-align:center;display:none}
#gps b{display:block;font-size:30px;color:#5ee06a;line-height:1.2}
#gps button{width:100%;margin-top:6px}
#phone{position:fixed;z-index:40;right:28px;bottom:-640px;width:270px;height:540px;background:#111;border:3px solid #444;border-radius:38px;padding:12px;transition:bottom .3s;font:14px system-ui;color:#111}
#phone.up{bottom:24px}
#scr{position:relative;width:100%;height:100%;border-radius:28px;overflow:hidden auto;background:#f2f3f5}
#scr .bar{display:flex;justify-content:space-between;padding:6px 18px;font-weight:700;font-size:12px}
#scr h3{margin:6px 14px 10px;font-size:20px}
#scr .row{margin:8px 14px;background:#fff;border-radius:12px;padding:10px;box-shadow:0 1px 3px #0002}
#scr button{display:inline-block;border:0;border-radius:10px;background:#e4e6eb;color:#111;padding:8px 10px;margin:3px;font:600 13px system-ui;cursor:pointer}
#scr button.on{background:#1f9d55;color:#fff}
#scr button.go{display:block;width:calc(100% - 28px);margin:10px 14px;background:#1f9d55;color:#fff;font-size:16px;padding:12px}
#scr .app{display:inline-block;width:68px;margin:14px 6px 0 14px;text-align:center;cursor:pointer;font-size:12px;color:#fff}
#scr .app i{display:block;font-style:normal;font-size:30px;line-height:60px;border-radius:16px;margin-bottom:4px}
#done{position:fixed;inset:0;z-index:50;display:none;place-content:center;text-align:center;background:#000a;color:#fff;font:22px Georgia}
#done big{font:56px Impact,system-ui;color:#5ee06a}
#done button{margin:14px 6px}
#load{position:fixed;inset:0;z-index:60;display:grid;place-content:center;background:#000;color:#fff;font:600 20px system-ui}`;
document.head.appendChild(style);
const el=(id,cls,html,tag)=>{const d=document.createElement(tag||'div'); d.id=id; if(cls)d.className=cls; d.innerHTML=html||''; document.body.appendChild(d); return d;};
const objEl=el('obj','hud'), lineEl=el('line','hud'), moneyEl=el('money','hud','$0'), keysEl=el('keys','hud'), speedEl=el('speed','hud');
const mm=el('mm','','','canvas'), mg=mm.getContext('2d'), gpsEl=el('gps'), doneEl=el('done'), loadEl=el('load','','Loading Fresno…');
const phoneEl=el('phone','','<div id="scr"></div>'), scr=phoneEl.firstChild;

/* ================= phone ================= */
let phoneOpen=false, page='home', listed=false, listPrice=1000, msgs=[], shot='';
function photo(){ /* picture of your own plane for the listing */
  const s=new THREE.Scene(); s.background=new THREE.Color(0xc9d8e6); s.add(new THREE.HemisphereLight(0xffffff,0x776655,1.1));
  const p=myPlane.clone(); p.position.set(0,0,0); p.rotation.set(0,0,0); p.visible=true; s.add(p);
  const c=new THREE.PerspectiveCamera(35,1.6,0.5,200); c.position.set(-12,6,-15); c.lookAt(0,1.6,0);
  const r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}); r.setSize(384,240); r.render(s,c); const u=r.domElement.toDataURL('image/jpeg'); r.dispose(); r.forceContextLoss(); return u; }
function openPhone(v){ if(v&&document.exitPointerLock) document.exitPointerLock(); phoneOpen=v; phoneEl.classList.toggle('up',v); if(v){ SFX.tap(); draw(); for(const k in K) K[k]=0; } }
function draw(){
  const bar='<div class="bar"><span>4:12 PM</span><span>▮▮▮ 37%</span></div>';
  scr.style.background=page==='home'?'linear-gradient(160deg,#214b63,#7a4a63 60%,#c9864a)':'#f2f3f5'; scr.style.color=page==='home'?'#fff':'#111';
  let h=bar;
  if(page==='home') h+='<div class="app" data-go="market"><i style="background:#1f9d55">✈</i>FlyBay</div><div class="app" data-go="msgs"><i style="background:#2b7de9">✉</i>Messages'+(msgs.length?' ('+msgs.length+')':'')+'</div><div class="app" data-go="bank"><i style="background:#444">$</i>Wallet</div>';
  if(page==='market'){ h+='<h3>FlyBay</h3>';
    if(!listed) h+='<div class="row"><img src="'+shot+'" style="width:100%;border-radius:8px"><b>Yellow crop duster</b><br>Runs. One owner (not me). No papers.</div><div class="row">Your price<br>'+[500,1000,5000,0].map(v=>'<button data-price="'+v+'" class="'+(v===listPrice?'on':'')+'">'+(v?'$'+v:'Make an offer')+'</button>').join('')+'</div><button class="go" data-post="1">Post listing</button>';
    else h+='<div class="row"><img src="'+shot+'" style="width:100%;border-radius:8px"><b>Yellow crop duster</b><br>'+(listPrice?'$'+listPrice:'Make an offer')+' · <span style="color:#1f9d55">LIVE</span></div>'; }
  if(page==='msgs') h+='<h3>Messages</h3>'+(msgs.length?msgs.map(m=>'<div class="row"><b>'+m[0]+'</b><br>'+m[1]+'</div>').join(''):'<div class="row">No messages.</div>');
  if(page==='bank') h+='<h3>Wallet</h3><div class="row" style="font-size:30px">$'+money+'</div>';
  if(page!=='home') h+='<button class="go" data-go="home" style="background:#555">Home</button>';
  scr.innerHTML=h;
}
scr.addEventListener('click',e=>{ const t=e.target.closest('[data-go],[data-price],[data-post]'); if(!t) return; SFX.tap();
  if(t.dataset.go) page=t.dataset.go; if(t.dataset.price!==undefined) listPrice=+t.dataset.price;
  if(t.dataset.post){ listed=true; SFX.ding(); } draw(); });
const message=(who,text)=>{ msgs.unshift([who,text]); SFX.buzz(); lineEl.textContent='📱 '+who+': '+text; if(phoneOpen) draw(); };

/* ================= story ================= */
let money=0, step='land', T=0, mode='plane', spd=46, head=-Math.PI/2, ride=null, big=false, gpsOn=false, path=null, choice='', police=null, cop=null, andres=null, crank=0, m2dest=null, m2hold=false;
const target=()=>m2dest||{x:motelDoor.x,z:motelDoor.z,name:'Tere No-Tell Motel'};
const K={}; const left=[];
const pay=n=>{money+=n; moneyEl.textContent='$'+money; SFX.cash(); if(phoneOpen) draw();};
function go(s,goal,line){ step=s; T=0; objective(objEl,goal||''); if(line!==undefined) lineEl.innerHTML=line; }
const near=(p,d)=>Math.hypot(me.g.position.x-p.x,me.g.position.z-p.z)<d;
function onFoot(x,z){ mode='foot'; me.g.visible=true; me.g.position.set(x,0,z); spd=0; }
function reset(){ mode='plane'; me.g.visible=false; myPlane.position.set(F[0]-430,48,F[1]); myPlane.rotation.set(0,-Math.PI/2,0); head=-Math.PI/2; spd=44; }
reset(); go('land','Land the *yellow plane* on the *field*.','You got away. No money, no name. The tank is almost empty.');

const DRIVE=SFX.motor(), AIR=SFX.motor(), OTHER=SFX.motor();
addEventListener('keydown',e=>{ if(['Space','Tab'].includes(e.code)) e.preventDefault(); if(paused) return; K[e.code]=1; if(e.repeat) return;
  if(e.code==='KeyM') big=!big;
  if((e.code==='KeyP'||e.code==='Tab')&&mode!=='plane'){ page=listed?'msgs':'home'; openPhone(!phoneOpen); }
  if(e.code==='Escape') openPhone(false);
  if(e.code==='KeyH'&&mode==='car') SFX.horn();
  if(e.code==='KeyE'&&!down) use();
  if(e.code==='KeyQ') wheelKey(true);
  if(e.code==='KeyR') reload();
  if(e.code==='KeyG') gps();
  if(e.code==='Digit1'||e.code==='Digit2') choice=e.code; });
addEventListener('keyup',e=>{K[e.code]=0; if(e.code==='KeyQ') wheelKey(false);}); addEventListener('blur',()=>{for(const k in K)K[k]=0});

function gps(){ if(mode!=='car') return; SFX.tap(); gpsOn=true; gpsEl.style.display='block';
  if(!path){ gpsEl.innerHTML='<div style="font-size:12px;opacity:.7">GPS · where to?</div><button id="gmotel">1 · '+target().name+'</button>'; gpsEl.style.pointerEvents='auto'; document.getElementById('gmotel').onclick=setRoute; } }
function setRoute(){ SFX.ding(); path=route(ride.position.x,ride.position.z,target().x,target().z); if(step==='gps') go('drive','Drive to the *Tere No-Tell Motel*.','GPS: "Starting route to Tere No-Tell Motel."'); }

function getIn(g){ ride=g; head=g.rotation.y; mode='car'; me.g.visible=false; spd=0; crank=2.0; openPhone(false); SFX.door(); SFX.start(); }
function use(){
  if(m2Use()) return;
  if(mode==='foot'&&!phoneOpen&&useMotel()) return;
  if(mode==='car'){ if(Math.abs(spd)>4) return; SFX.door(); onFoot(ride.position.x-Math.cos(head)*2.8,ride.position.z+Math.sin(head)*2.8); gpsEl.style.display='none'; gpsOn=false;
    if(ride!==openCar||step==='end'||step==='walkin'){ if(Math.hypot(ride.position.x-PARK.x,ride.position.z-PARK.z)<5.5) parkCar(ride); }
    if(step==='drive'&&near(motelDoor,45)) go('walkin','Walk to the *motel* door and press *E*.'); return; }
  if(mode!=='foot'||phoneOpen) return;
  if(step==='sell'&&near(myPlane.position,9)){ page='market'; openPhone(true); return; }
  if(step==='walkin'&&near(motelDoor,6)){ go('pay','Press *1* to pay *$60* for a room.','Tere: "Sixty a night. Cash. No names."'); return; }
  const early=['sell','wait','landing','walk','ask','price','sold','leave','police','point','away','hey','reply'].includes(step);
  let best=null, bd=5.2; for(const g of [openCar,...traffic.map(t=>t.g),...left]){ const d=g.position.distanceTo(me.g.position); if(g.visible&&d<bd){bd=d;best=g;} }
  if(!best) return; armed=false; if(early){ lineEl.textContent='Not yet.'; return; }
  const t=traffic.find(t=>t.g===best); if(t){ const c=callers.find(c=>c.who===t); if(c) endCall(c);
    const driver=t.dead?null:{p:make(best.position.x+Math.cos(best.rotation.y)*2.6,best.position.z-Math.sin(best.rotation.y)*2.6,look('mako',0x6a5a3a,0x2b3550)),busy:false,sp:1.6,side:1};
    const g=ASSET.car(COLORS[Math.random()*7|0],'car_far'); scene.add(g); t.g=g; t.s=null; revive(t);
    if(driver){ extras.push(driver); if(extras.length>6){ const x=extras.shift(), xc=callers.find(c=>c.who===x); if(xc) endCall(xc); scene.remove(x.p.g); }
      face(driver.p,me.g.position); if(stars) setStars(1); else if(Math.random()<0.75) startCall(driver,1); crime(1,best.position.clone(),0.5,driver); } }
  const i=left.indexOf(best); if(i>-1) left.splice(i,1); if(ride&&ride!==best&&ride!==openCar&&ride!==parked) left.push(ride); if(left.length>5) scene.remove(left.shift()); if(best===parked) parked=null;
  getIn(best);
  if(step==='take') go('gps','Press *G* and ask the *GPS* for a motel.','');
}

function makePolice(){ const g=ASSET.car(0x23252b); const bar=(x,c)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.14,0.3),new THREE.MeshBasicMaterial({color:c})); b.position.set(x,1.93,0.1); g.add(b); return b;}; g.userData.l=[bar(-0.28,0xff2222),bar(0.28,0x2255ff)]; scene.add(g); return g; }
const strip={x:F[0],z:F[1]};

function story(dt){
  if(down) return;
  const k=choice; choice=''; const p=me.g.position;
  if(k==='Digit1'&&gpsOn&&!path) setRoute();
  if(step==='sell'&&listed){ go('wait','Wait for a *buyer*.','Listing posted.'); }
  else if(step==='wait'){ const n=msgs.length;
    if(n===0&&T>3) message('cropking_88','is this still available'); if(n===1&&T>6) message('Unknown','ill give u $40 and a jetski');
    if(T>10){ openPhone(false); strip.x=myPlane.position.x+24; strip.z=myPlane.position.z-8; hisPlane.visible=true; hisPlane.position.set(strip.x-420,55,strip.z); hisPlane.rotation.set(0,-Math.PI/2,0); go('landing','Another *plane* is coming in to land.','You hear an engine.'); } }
  else if(step==='landing'){ const u=Math.min(1,T/9), e=1-(1-u)*(1-u); hisPlane.position.set(strip.x-420*(1-e),55*(1-Math.min(1,u*1.3))**2,strip.z);
    if(u===1){ andres=make(strip.x-3,strip.z+5,look('mako',0x1c1c1e,0x26262a)); go('walk','*Andres* is walking over.','It can\'t be. That\'s Andres, from the bank.'); } }
  else if(step==='walk'){ if(walk(andres,V3(p.x+1.7,p.z),dt,3.2)){ face(andres,p); go('ask','Press *1* to ask where he got the *money* and how he *escaped*.','Andres: "Cops are all over my plane. I need yours. Don\'t care what\'s wrong with it."'); } }
  else if(step==='ask'&&k){ pay(500); go('price','Press *1* to ask *$1000* for the plane.','Andres doesn\'t answer. He pushes $500 at you just so you\'ll shut up. "Price?"'); }
  else if(step==='price'&&k){ pay(1000); go('sold','Count the *money*.','Andres: "Done." He pays at once.'); }
  else if(step==='sold'&&T>2.5){ go('leave','*Andres* is taking your plane.','These bands... FIRST NATIONAL BANK. This is the heist money! "HEY! ANDRES!"'); }
  else if(step==='leave'){
    if(andres.g.visible){ if(walk(andres,V3(myPlane.position.x,myPlane.position.z),dt,5.5)){ andres.g.visible=false; T=0; SFX.door(); } }
    else { myPlane.rotation.set(T>3?0.16:0,-Math.PI/2,0,'YXZ'); myPlane.position.x+=T*T*4.8*dt; myPlane.position.y=Math.max(0,(T-3.2)*9); myPlane.userData.prop.rotation.z+=30*dt;
      if(T>7){ myPlane.visible=false; police=makePolice(); police.position.set(openCar.position.x,0,openCar.position.z-40); SFX.siren(); go('police','The *police* are here. Keep the money out of sight.','Sirens.'); } } }
  else if(step==='police'){ const to=V3(p.x+7,p.z+4), d=to.clone().sub(police.position); d.y=0; const L=d.length();
    if(L>0.8){ police.position.add(d.multiplyScalar(Math.min(L,16*dt)/L)); police.rotation.y=Math.atan2(-d.x,-d.z); }
    else { if(!cop){ cop=make(police.position.x-2,police.position.z,look('marcus',0x1d2634,0x151a24)); SFX.door(); }
      if(walk(cop,V3(p.x+1.6,p.z),dt)){ face(cop,p); go('point','*1* "He ran *that way*, west."   *2* "He flew off in my plane."','Officer: "You seen Andres? Man who came in on that white plane."'); } } }
  else if(step==='point'&&k==='Digit2'){ lineEl.textContent='Officer: "YOUR plane?" ...Bad idea. That means explaining the money. Say something else.'; }
  else if(step==='point'&&k==='Digit1'){ go('away','Walk away, toward the *road*.','You point west. The opposite of where he went. "Appreciate it."'); }
  else if(step==='away'){ if(cop) walk(cop,V3(cop.g.position.x-40,cop.g.position.z),dt,1.4); if(T>2.2){ face(cop,p); go('hey','...','Officer: "HEY!"'); SFX.buzz(); } }
  else if(step==='hey'&&T>2.4) go('reply','Press *1* to answer.','Officer: "...Have a nice day."');
  else if(step==='reply'&&k){ go('take','Take the *open car* by the road. Press *E*.','You: "You too. Thank you."'); }
  else if(step==='drive'&&mode==='car'&&near(motelDoor,30)) objective(objEl,'Stop and press *E* to get out.');
  else if(step==='walkin'&&near(motelDoor,6)) objective(objEl,'Press *E* to ask for a *room*.');
  else if(step==='pay'&&k){ pay(-60); go('room','Go to *Room 1*. Press *E* to open the *door* and walk in.','Tere hands you a key.'); }
  if(step==='away'||step==='hey'||step==='reply'||step==='take'){ if(cop&&step==='take'){ if(walk(cop,police.position,dt,2.2)){ cop.g.visible=false; police.position.x-=10*dt; police.rotation.y=Math.PI/2; if(police.position.x<F[0]-200) police.visible=false; } } }
}

/* ================= driving, flying, walking ================= */
const fwd=()=>[-Math.sin(head),-Math.cos(head)];
let stepT=0, skidT=0;
/* does my car (nose, middle, tail) overlap this car's body? */
function touches(g,x,z,f){ const ax=-Math.sin(g.rotation.y), az=-Math.cos(g.rotation.y);
  return [-2.2,0,2.2].some(k=>{ const dx=x+f[0]*k-g.position.x, dz=z+f[1]*k-g.position.z; return Math.abs(dx*ax+dz*az)<2.9&&Math.abs(dx*az-dz*ax)<1.9; }); }
function control(dt){
  const lock=phoneOpen||step==='hey'||down>0||!!talking;
  const turn=lock?0:(K.KeyA||K.ArrowLeft?1:0)-(K.KeyD||K.ArrowRight?1:0), gas=lock?0:(K.KeyW||K.ArrowUp?1:0), brk=lock?0:(K.KeyS||K.ArrowDown?1:0);
  if(mode==='plane'){
    const p=myPlane.position, air=p.y>0.01; head+=turn*dt*0.55; spd=Math.max(air?26:0,Math.min(60,spd+(gas*12-brk*16-(air?0:10))*dt));
    const f=fwd(); p.x+=f[0]*spd*dt; p.z+=f[1]*spd*dt;
    if(air){ p.y+=(K.Space?9:(K.ShiftLeft?-11:-4.2))*dt; if(p.y<=0){ p.y=0;
        if(Math.abs(p.x-F[0])>260||Math.abs(p.z-F[1])>170){ reset(); lineEl.textContent='Missed the field. Try again.'; } else { SFX.crash(); } } }
    else if(spd<1){ onFoot(p.x-Math.cos(head)*11,p.z+Math.sin(head)*11); go('sell','Sit by your *plane* and *list it for sale*. Press *E* by it, or *P* for your phone.','Engine off. You need money.'); }
    myPlane.rotation.set(air?-0.04:0,head,turn*0.2,'YXZ'); myPlane.userData.prop.rotation.z+=(6+spd)*dt; AIR.set(38+spd*1.1,mode==='plane'?0.07:0);
    speedEl.innerHTML=Math.round(spd*3.6)+' km/h<br><small style="font-size:18px">height '+Math.round(p.y)+' m</small>';
    return p;
  }
  AIR.set(60,0);
  if(mode==='foot'){
    const mouse=document.pointerLockElement===renderer.domElement; if(!mouse) head+=turn*dt*2.4; const f=fwd(), v=(gas-brk)*(K.ShiftLeft||K.ShiftRight?7:3.2)*dt, m=me.g.position;
    if(mouse&&turn&&!down){ const s=turn*3*dt; if(!hit(m.x+f[1]*s,m.z,0.4)) m.x+=f[1]*s; if(!hit(m.x,m.z-f[0]*s,0.4)) m.z-=f[0]*s; }
    me.g.rotation.y=head+Math.PI;
    if(v){ if(!hit(m.x+f[0]*v,m.z,0.4)) m.x+=f[0]*v; if(!hit(m.x,m.z+f[1]*v,0.4)) m.z+=f[1]*v; if((stepT+=Math.abs(v))>1.4){stepT=0; SFX.step();} }
    DRIVE.set(40,0); speedEl.textContent=''; return m;
  }
  /* car */
  const p=ride.position; crank-=dt;
  const g_=crank>0?0:gas, hand=K.Space?1:0;
  spd+=(g_*(spd<0?24:15-Math.max(0,spd)*0.2)-brk*(spd>0?26:9))*dt; spd*=1-dt*(0.25+hand*1.8); if(!g_&&!brk&&Math.abs(spd)<0.3) spd=0; spd=Math.max(-9,Math.min(40,spd));
  head+=turn*dt*(1.7+hand*0.8)*Math.max(-1,Math.min(1,spd/9));
  if(((brk&&spd>12)||(turn&&Math.abs(spd)>24)||(hand&&Math.abs(spd)>8))&&(skidT-=dt)<0){ SFX.skid(); skidT=0.3; }
  const f=fwd(), nx=p.x+f[0]*spd*dt, nz=p.z+f[1]*spd*dt, front=spd>=0?2.6:-2.6;
  const bump=hit(nx+f[0]*front,nz+f[1]*front,0.8)||units.some(u=>touches(u.car,nx,nz,f)&&Math.hypot(u.car.position.x-nx,u.car.position.z-nz)<Math.hypot(u.car.position.x-p.x,u.car.position.z-p.z))||traffic.some(t=>t.g.visible&&touches(t.g,nx,nz,f)&&Math.hypot(t.g.position.x-nx,t.g.position.z-nz)<Math.hypot(t.g.position.x-p.x,t.g.position.z-p.z));
  if(bump){ if(Math.abs(spd)>5) SFX.crash(); spd*=-0.25; } else { p.x=nx; p.z=nz; }
  ride.rotation.y=head;
  /* gears: revs climb then drop at each change */
  const v=Math.abs(spd), gears=[0,9,17,26,41]; let gr=0; while(v>gears[gr+1]) gr++;
  const rpm=crank>0?0:v<0.5?(gas?0.8:0):0.25+0.75*(v-gears[gr])/(gears[gr+1]-gears[gr]);
  DRIVE.set(36+rpm*105+(v<0.5?0:gr*6),crank>0?0:0.045+g_*0.06);
  speedEl.innerHTML=Math.round(v*3.6)+' km/h<br><small style="font-size:18px">gear '+(spd<-0.5?'R':gr+1)+'</small>';
  return p;
}

/* a new car may only appear far off in the haze, or well behind the camera */
function spawn(t,o){ const look=new THREE.Vector3(); camera.getWorldDirection(look);
  for(let i=0;i<14;i++){ if(!place(t,o.x,o.z)) return false; const a=pos(t,t.s.w/4), dx=a[0]-o.x, dz=a[1]-o.z, d=Math.hypot(dx,dz), behind=dx*look.x+dz*look.z<0;
    if(d<380&&(d>230||(behind&&d>90))&&!traffic.some(q=>q!==t&&q.s&&Math.hypot(q.g.position.x-a[0],q.g.position.z-a[1])<16)){ t.fresh=true; return true; } }
  t.s=null; return false; }
function world(o,dt){
  for(const t of traffic){ if(!t.s||Math.hypot(t.g.position.x-o.x,t.g.position.z-o.z)>380){ revive(t); const c=callers.find(c=>c.who===t); if(c) endCall(c); if(!spawn(t,o)){t.g.visible=false; t.s=null; continue;} }
    if(t.busy||t.dead){ t.g.visible=true; continue; }
    t.g.visible=true; const a=pos(t,t.s.w/4), nose=[t.s.ux*t.dir,t.s.uz*t.dir];
    const stop=mode!=='plane'&&[mode==='car'?ride.position:me.g.position,...traffic.map(q=>q!==t&&q.dir===t.dir&&q.g.position)].some(q=>{if(!q)return false; const dx=q.x-a[0],dz=q.z-a[1],ah=dx*nose[0]+dz*nose[1]; return ah>1&&ah<12&&Math.abs(dx*nose[1]-dz*nose[0])<2.5;});
    if(!stop) move(t,t.sp,dt); const b=pos(t,t.s.w/4), yaw=Math.atan2(-t.s.ux*t.dir,-t.s.uz*t.dir), g=t.g;
    if(t.fresh){ t.fresh=false; g.position.set(b[0],0,b[1]); g.rotation.y=yaw; }
    else { const dx=b[0]-g.position.x, dz=b[1]-g.position.z, L=Math.hypot(dx,dz), k=L>0?Math.min(1,t.sp*1.6*dt/L):0; g.position.x+=dx*k; g.position.z+=dz*k;
      g.rotation.y+=Math.atan2(Math.sin(yaw-g.rotation.y),Math.cos(yaw-g.rotation.y))*Math.min(1,dt*5); } }
  for(const q of peds){ const g=q.p.g; if(!q.s||Math.hypot(g.position.x-o.x,g.position.z-o.z)>170){ revive(q); if(!place(q,o.x,o.z)){g.visible=false; continue;} q.k=Math.max(0,Math.min(q.s.L,along(o.x,o.z,q.s)+(Math.random()-0.5)*140)); }
    g.visible=true; if(q.busy||q.dead) continue; move(q,q.sp*(q.scared>0?3.2:1),dt); const b=pos(q,q.s.w/2+2.4); g.position.set(b[0],0,b[1]); g.rotation.y=Math.atan2(q.s.ux*q.dir,q.s.uz*q.dir); }
}

/* ================= minimap + GPS arrow ================= */
function radar(o){
  const n=big?Math.min(innerWidth,innerHeight)-30:200; if(mm.width!==n) mm.width=mm.height=n; mm.className=big?'big':'';
  const img=MAPIMG; if(!img.width) return; const u=x=>x/SC+1000, v=z=>z/SC+930, sc=big?n/1988:(mode==='plane'?0.45:1);
  mg.setTransform(1,0,0,1,0,0); mg.fillStyle='#33403a'; mg.fillRect(0,0,n,n);
  if(!big){ mg.translate(n/2,n/2); mg.rotate(head); mg.scale(sc,sc); mg.translate(-u(o.x),-v(o.z)); } else mg.scale(sc,sc);
  mg.drawImage(img,0,0,1988,1864);
  if(path){ mg.strokeStyle='#b44cff'; mg.lineWidth=(big?7:6)/sc; mg.lineJoin=mg.lineCap='round'; mg.beginPath(); path.forEach((q,i)=>mg[i?'lineTo':'moveTo'](u(q[0]),v(q[1]))); mg.stroke(); }
  const dot=(x,z,c)=>{mg.fillStyle=c; mg.beginPath(); mg.arc(u(x),v(z),6/sc,0,7); mg.fill();};
  if(step==='sell') dot(myPlane.position.x,myPlane.position.z,'#5ee06a'); if(step==='take') dot(openCar.position.x,openCar.position.z,'#5ee06a'); if(path) dot(target().x,target().z,'#5ee06a'); if(m2==='drive') dot(dDoor.x,dDoor.z,'#5ee06a'); markerBlips(dot); units.forEach(u=>{ if(!u.dead) dot(u.car.position.x,u.car.position.z,Math.floor(performance.now()/250)%2?'#ff3030':'#3060ff'); }); if(step==='room') dot(doorOut.x,doorOut.z,'#5ee06a'); if(step==='land') dot(F[0],F[1],'#5ee06a');
  mg.translate(u(o.x),v(o.z)); mg.rotate(-head); mg.fillStyle='#fff'; mg.strokeStyle='#000'; mg.lineWidth=2/sc; mg.beginPath(); mg.moveTo(0,-10/sc); mg.lineTo(7/sc,8/sc); mg.lineTo(-7/sc,8/sc); mg.closePath(); mg.fill(); mg.stroke();
}
let reT=0;
function guide(dt){
  if(!path||!gpsOn||mode!=='car') return; const p=ride.position;
  if((reT+=dt)>1.5){ reT=0; path=route(p.x,p.z,target().x,target().z); }
  let remain=0; for(let i=1;i<path.length;i++) remain+=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);
  /* first real bend ahead */
  let i=1; while(i<path.length-1&&Math.hypot(path[i][0]-p.x,path[i][1]-p.z)<14) i++;
  let travel=Math.hypot(path[i][0]-p.x,path[i][1]-p.z), msg='Straight on', arrow='↑', at=remain;
  for(let j=i;j<path.length-2;j++){ const a=Math.atan2(path[j][0]-path[j-1][0],path[j][1]-path[j-1][1]), b=Math.atan2(path[j+1][0]-path[j][0],path[j+1][1]-path[j][1]); let d=Math.atan2(Math.sin(b-a),Math.cos(b-a));
    if(Math.abs(d)>0.55){ msg=d>0?'Turn left':'Turn right'; arrow=d>0?'↰':'↱'; at=travel; break; } travel+=Math.hypot(path[j+1][0]-path[j][0],path[j+1][1]-path[j][1]); }
  const want=Math.atan2(-(path[i][0]-p.x),-(path[i][1]-p.z)), off=Math.atan2(Math.sin(want-head),Math.cos(want-head));
  if(Math.abs(off)>2){ msg='Turn around'; arrow='↶'; at=0; }
  if(remain<45){ msg='You have arrived'; arrow='★'; }
  gpsEl.innerHTML='<b>'+arrow+'</b>'+msg+(at?' · '+Math.round(at)+' m':'')+'<div style="font-size:12px;opacity:.7"> '+target().name+' · '+Math.round(remain)+' m</div>';
}

/* ================= main loop ================= */
let last=performance.now(), ready=false; const camAt=new THREE.Vector3(); let snap=true;
const KEYS={plane:'W/S throttle · A/D steer<br>Space climb · Shift descend',foot:'W/S walk · A/D turn · Shift run · E use<br>Click: mouse look · right click aim · left click fire<br>Q weapon (hold: wheel) · R reload · P phone · M map · Esc menu',car:'W gas · S brake/reverse · A/D steer<br>Space handbrake · H horn · G GPS · C look back · E get out'};
function frame(dt){
  if(m2Cine(dt)) return;
  T+=dt; story(dt); const o=control(dt); world(o,dt); guide(dt);
  if(step==='landing'){ hisPlane.userData.prop.rotation.z+=20*dt; OTHER.set(75,0.02+0.08*Math.min(1,T/9)); } else if(step==='leave'&&!andres.g.visible) OTHER.set(50+T*14,0.09); else OTHER.set(60,0);
  if(police&&police.visible){ const on=Math.floor(performance.now()/180)%2; police.userData.l[0].visible=!!on; police.userData.l[1].visible=!on; }
  keysEl.innerHTML=KEYS[mode];
  const f=fwd(), d=mode==='plane'?17:mode==='car'?11.5:5, h=mode==='plane'?5.5:mode==='car'?4.4:2.9;
  const want=V3(o.x-f[0]*d,o.z-f[1]*d,o.y+h);
  if(mode==='foot') for(let i=0;i<8&&hit(want.x,want.z,0.3);i++){ want.x+=(o.x-want.x)*0.2; want.z+=(o.z-want.z)*0.2; want.y+=0.25; }
  if(mode==='foot'&&myPlane.visible&&Math.hypot(want.x-myPlane.position.x,want.z-myPlane.position.z)<7) want.y=Math.max(want.y,6.5);   // look over the wings
  if(armed){ const b=aiming?1.9:3.4, s=aiming?0.75:0.9; want.set(o.x-f[0]*b-f[1]*s,(aiming?1.95:2.3)-pitch,o.z-f[1]*b+f[0]*s); }
  if(inRoom){ const [cx,cz]=rl(o.x-f[0]*2.4,o.z-f[1]*2.4); want.copy(rw(Math.max(-77,Math.min(73,cx)),Math.max(-90,Math.min(89,cz)),2.5)); }
  if(dinerIn&&mode==='foot'){ const [cx,cz]=DI.l(o.x-f[0]*3,o.z-f[1]*3); want.copy(DI.w(Math.max(-76,Math.min(76,cx)),Math.max(-84,Math.min(71,cz)),2.7)); camera.position.copy(want); }
  const fov=aiming?46:inRoom||dinerIn?74:62; if(camera.fov!==fov){ camera.fov=fov; camera.near=fov>62?0.2:0.5; camera.updateProjectionMatrix(); }
  if(snap||armed||inRoom||dinerIn){ camera.position.copy(want); snap=false; } else camera.position.lerp(want,1-Math.exp(-dt*(mode==='plane'?20:9)));
  if(step==='leave'&&andres&&!andres.g.visible) camera.lookAt(myPlane.position.x,myPlane.position.y+2,myPlane.position.z); else if(armed) camera.lookAt(camera.position.x+f[0]*10,camera.position.y+pitch*10-0.6,camera.position.z+f[1]*10); else camera.lookAt(o.x+f[0]*(inRoom?0.6:4),o.y+(inRoom?1.3:1.4),o.z+f[1]*(inRoom?0.6:4));
  if(mode==='car'&&K.KeyC){ camera.position.set(o.x+f[0]*9,4,o.z+f[1]*9); camera.lookAt(o.x-f[0]*6,1.4,o.z-f[1]*6); }
  if(sitting){ camera.position.copy(DI.w(20,4,2.1)); camera.lookAt(DI.w(69,2,1.25)); snap=true; }
  camera.updateMatrixWorld(); wantedUpdate(dt,o); m2Update(dt,o); gameUpdate(dt,o);
  cull(o); if(!window.__norender){ radar(o); renderer.render(scene,camera); }
}
function loop(now){ requestAnimationFrame(loop); const dt=Math.min(0.05,Math.max(0,(now-last)/1000)); last=now; if(ready&&!paused) frame(wheelOpen?dt*0.2:dt); }
Promise.all([buildingsReady,ASSET.load('player'),ASSET.load('andres'),ASSET.load('car'),ASSET.load('car_far'),ASSET.load('prop'),ASSET.load('motel'),ASSET.load('diner'),ASSET.load('roof'),ASSET.load('room'),ASSET.load('pistol'),new Promise(r=>MAPIMG.complete?r():MAPIMG.onload=r)]).then(()=>setTimeout(()=>{
  shot=photo(); loadEl.style.display='none'; ready=true;
  const car=store.get('car'); if(car){ parked=ASSET.car(car.hex); parked.position.copy(PARK); parked.rotation.y=car.yaw; scene.add(parked); }
  if(location.hash==='#free'||location.hash==='#mission2'){ if(location.hash==='#mission2'){ m2=null; m2T=6; store.set('passed',1); } const s=store.get('game')||{}; money=0; pay(s.money===undefined?1440:s.money); ammo=s.ammo===undefined?AMMO_START:s.ammo; myPlane.visible=false; go('end','','Tere No-Tell Motel.'); onFoot(roomSpawn.x,roomSpawn.z); head=Math.atan2(roomSpawn.x-bed.x,roomSpawn.z-bed.z); inRoom=true; } },300));
requestAnimationFrame(loop);
