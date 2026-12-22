/* ===== js/28-ch8-city.js ===== */
'use strict';
/* FILE: js/28-ch8-city.js  (Chapter8m)
   THE CITY (placeholder, NOTHING IS ENTERABLE YET). Past the hotel the long road runs into a city, x=-150..150, z=-5154..-6336.
   Main Avenue is the old road (x=2). Two side avenues (x=-84 and x=88) and 10 cross streets (z=-5160-130*k) cut it into 9 rows x 4 columns of blocks.
   Blocks are filled edge to edge with buildings (lot()): shops on the ground floor, flats/offices above. Kinds: D downtown (glass towers, setbacks, billboards), C commercial mid-rise, R residential (stoops, doors), H suburban houses, K park.
   Streets have curbs, crosswalks, traffic lights, street lamps, street trees and parked cars. Every building is solid (col) but has no door you can use and no interior.
   Performance: everything is merged into a few meshes per row of blocks (put/quad below), so it costs very little. Lit windows glow at night (cityUpdate, called from h9Update).
   Block layout is the arrays KW / KE / KO / KO2 near the bottom (D, C, R, H, K as above). Shop types are the SH list.
   TO MAKE A BUILDING ENTERABLE LATER: build that one building with its own code (like js/27) instead of shops()/tower()/house(), and register its objects so campHideAshby skips them. */
const CITY={mW:null,mG:null};
function cityUpdate(){ if(CITY.mW){ const e=1-0.85*(typeof DAYK==='number'?DAYK:0); CITY.mW.emissiveIntensity=e; CITY.mG.emissiveIntensity=e; CITY.walls.forEach(m=>m.emissiveIntensity=e); } }
(function(){
  const C0=-5160, PT=130, NR=9;
  let sd=987654; const rnd=()=>{ sd=(sd*1664525+1013904223)>>>0; return sd/4294967296; };
  const pick=a=>a[(rnd()*a.length)|0];
  const tex=(w,h,fn,rep)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; fn(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); t.magFilter=t.minFilter=THREE.NearestFilter; t.generateMipmaps=false; if(rep) t.wrapS=t.wrapT=THREE.RepeatWrapping; return t; };
  /* window tile: 4x4 windows, repeats every 12.8 m. The emissive copy has the lit ones. */
  const wt=tex(256,256,g=>{ g.fillStyle='#cfcac0'; g.fillRect(0,0,256,256);
    for(let r=0;r<4;r++) for(let c=0;c<4;c++){ const x=c*64, y=r*64; g.fillStyle='#b5b0a6'; g.fillRect(x,y+57,64,7); g.fillStyle='#1e2733'; g.fillRect(x+14,y+10,36,38); g.strokeStyle='#e8e4da'; g.lineWidth=3; g.strokeRect(x+14,y+10,36,38); g.fillStyle='#e8e4da'; g.fillRect(x+31,y+10,2,38); } },1);
  const et=tex(256,256,g=>{ g.fillStyle='#000'; g.fillRect(0,0,256,256);
    for(let r=0;r<4;r++) for(let c=0;c<4;c++) if(rnd()<0.4){ g.fillStyle='#ffcf80'; g.fillRect(c*64+17,r*64+13,30,32); } },1);
  const facade=key=>{ const c=document.createElement('canvas'); c.width=c.height=512; const g=c.getContext('2d'), t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=8;
    const draw=img=>{ g.fillStyle='#b8b0a4'; g.fillRect(0,0,512,512); if(img) for(let i=0;i<4;i++) g.drawImage(img,(i%2)*256,(i>>1)*256,256,256);
      for(let r=0;r<4;r++) for(let k=0;k<4;k++){ const x=k*128, y=r*128;
        g.fillStyle='rgba(0,0,0,0.35)'; g.fillRect(x+24,y+14,80,88); g.fillStyle='#d9d3c6'; g.fillRect(x+26,y+16,76,84);
        const gr=g.createLinearGradient(x,y+20,x+70,y+96); gr.addColorStop(0,'#6f8598'); gr.addColorStop(0.45,'#263442'); gr.addColorStop(1,'#141b24'); g.fillStyle=gr; g.fillRect(x+31,y+21,66,74);
        if((r*3+k*5)%4===1){ g.fillStyle='#a89878'; g.fillRect(x+31,y+21,66,30); }
        g.fillStyle='#d9d3c6'; g.fillRect(x+62,y+21,4,74); g.fillRect(x+31,y+52,66,4);
        g.fillStyle='#eee9dd'; g.fillRect(x+20,y+100,88,7); g.fillStyle='rgba(0,0,0,0.4)'; g.fillRect(x+20,y+107,88,5);
        g.fillStyle='rgba(40,30,20,0.16)'; g.fillRect(x+28,y+112,6,16); g.fillRect(x+92,y+112,5,12); }
      t.needsUpdate=true; };
    draw(null); const im=new Image(); im.onload=()=>draw(im); im.src=TEXDATA[key]; return t; };
  /* shop fronts: 4 x 8 cells of 256x128 */
  const SH=[['PHARMACY','#2a8a5c'],['BAKERY','#b8742e'],['GROCERY','#4a8a2a'],['BANK','#27456b'],['DINER','#b03030'],['CAFE','#6b4a2e'],['PIZZA','#c04a22'],['BOOKS','#5a3a7a'],
    ['HARDWARE','#a8641c'],['FLORIST','#b04a7a'],['BARBER','#2a5a8a'],['LAUNDRY','#3a8a9a'],['PAWN SHOP','#7a6a1c'],['ELECTRONICS','#2a3a8a'],['CLOTHING','#8a2a6a'],['SHOES','#8a4a2a'],
    ['TOYS','#d0502a'],['PET SHOP','#4a7a3a'],['BUTCHER','#8a1c1c'],['CINEMA','#1c1c4a'],['POST OFFICE','#2a4a9a'],['LIQUOR','#5a1c3a'],['CLINIC','#2a8aa0'],['BAR','#3a2a1c'],
    ['ANTIQUES','#6a4a1c'],['RECORDS','#1c1c1c'],['BIKE SHOP','#2a7a3a'],['DENTIST','#3a9ab0'],['AUTO PARTS','#9a2a1c'],['TAILOR','#4a4a6a'],['NOODLES','#b04a1c'],['GIFT SHOP','#a04a8a']];
  const at=tex(1024,1024,g=>{ SH.forEach((s,i)=>{ const x=(i%4)*256, y=((i/4)|0)*128;
    g.fillStyle='#2a2622'; g.fillRect(x,y,256,128); g.fillStyle=s[1]; g.fillRect(x,y,256,38);
    g.fillStyle='#fff'; g.font='bold 24px Georgia,serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(s[0],x+128,y+20,240);
    for(let k=0;k<8;k++){ g.fillStyle=k%2?'#f2efe8':s[1]; g.fillRect(x+k*32,y+38,32,14); }
    const gl=g.createLinearGradient(0,y+56,0,y+124); gl.addColorStop(0,'#ffe2a8'); gl.addColorStop(1,'#c88a4a'); g.fillStyle=gl; g.fillRect(x+12,y+58,150,62);
    g.fillStyle='rgba(60,35,20,0.5)'; for(let j=0;j<3;j++) g.fillRect(x+16,y+76+j*14,142,4);
    g.fillStyle='#1b1613'; g.fillRect(x+184,y+58,52,70); g.fillStyle='#ffd070'; g.fillRect(x+190,y+90,4,10); }); });
  const wg=tex(256,256,g=>{ g.fillStyle='#8aa4bc'; g.fillRect(0,0,256,256);
    for(let r=0;r<4;r++) for(let c=0;c<4;c++){ const x=c*64, y=r*64; const gr=g.createLinearGradient(0,y,0,y+50); gr.addColorStop(0,'#3d6a8c'); gr.addColorStop(1,'#1f3a52'); g.fillStyle=gr; g.fillRect(x+3,y+3,58,46); g.fillStyle='#6f7f8c'; g.fillRect(x,y+52,64,12); } },1);
  const eg=tex(256,256,g=>{ g.fillStyle='#000'; g.fillRect(0,0,256,256);
    for(let r=0;r<4;r++) for(let c=0;c<4;c++) if(rnd()<0.35){ g.fillStyle=rnd()<0.5?'#ffe2a0':'#bfe4ff'; g.fillRect(c*64+5,r*64+5,54,42); } },1);
  const mC=ps1(new THREE.MeshLambertMaterial({vertexColors:true}));
  const mW=ps1(new THREE.MeshLambertMaterial({vertexColors:true,map:wt,emissiveMap:et,emissive:0xffffff})); CITY.mW=mW;
  const mG=ps1(new THREE.MeshLambertMaterial({vertexColors:true,map:wg,emissiveMap:eg,emissive:0xffffff})); CITY.mG=mG;
  const fm=k=>new THREE.MeshLambertMaterial({vertexColors:true,map:facade(k),emissiveMap:et,emissive:0xffffff});
  const FM={brick:fm('brick'),plaster:fm('plaster'),conc:fm('conc')}; CITY.walls=Object.values(FM);
  const mL=new THREE.MeshBasicMaterial({vertexColors:true}), mS=new THREE.MeshBasicMaterial({map:at});
  /* ---- merged geometry: one mesh per material per row of blocks ---- */
  const BX=new THREE.BoxGeometry(1,1,1), bat={}, ROW=z=>Math.max(0,Math.min(NR-1,Math.floor((C0-z)/PT)));
  const batch=(m,z)=>{ const k=m.uuid+':'+ROW(z); return bat[k]||(bat[k]={m:m,p:[],n:[],c:[],u:[],i:[]}); };
  const v=new THREE.Vector3();
  function put(m,x,y,z,w,h,d,hex,o){ o=o||{}; const b=batch(m,z), q=new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx||0,0,0)), cc=new THREE.Color(hex);
    const mt=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),q,new THREE.Vector3(w,h,d)), P0=BX.attributes.position, N0=BX.attributes.normal, U0=BX.attributes.uv, base=b.p.length/3;
    for(let k=0;k<P0.count;k++){
      v.fromBufferAttribute(P0,k).applyMatrix4(mt); b.p.push(v.x,v.y,v.z);
      v.fromBufferAttribute(N0,k).applyQuaternion(q); b.n.push(v.x,v.y,v.z); b.c.push(cc.r,cc.g,cc.b);
      const f=k>>2; let su=1, sv=1; if(o.win){ su=(f<2?d:w)/12.8; sv=((f>1&&f<4)?d:h)/12.8; }
      b.u.push(U0.getX(k)*su,U0.getY(k)*sv); }
    BX.index.array.forEach(i=>b.i.push(i+base)); }
  const flat=(x0,x1,z0,z1,y,hex)=>put(mC,(x0+x1)/2,y-0.01,(z0+z1)/2,Math.abs(x1-x0),0.02,Math.abs(z1-z0),hex);
  /* a shop front picture facing (nx,nz) (one of them is +-1), cell t of the shop atlas */
  function quad(x,y,z,w,h,nx,nz,t){ const b=batch(mS,z), base=b.p.length/3, rs=nx?-nx:nz, ax=nx?0:1, az=nx?1:0, h2=w/2*rs, cu=t%4, cv=(t/4)|0, u0=cu/4+0.002, u1=(cu+1)/4-0.002, vt=1-cv/8-0.002, vb=1-(cv+1)/8+0.002;
    b.p.push(x-ax*h2,y-h/2,z-az*h2, x+ax*h2,y-h/2,z+az*h2, x+ax*h2,y+h/2,z+az*h2, x-ax*h2,y+h/2,z-az*h2); for(let k=0;k<4;k++) b.n.push(nx,0,nz);
    b.u.push(u0,vb, u1,vb, u1,vt, u0,vt); b.i.push(base,base+1,base+2,base,base+2,base+3); }
  /* ---- pieces ---- */
  const BR=[0x8a4a3a,0x9a6a4a,0x6e4a3e,0xa07a58,0x7c8088,0x5f6670,0x8a8a78], PA=[0xd8c8a8,0xc8d4c0,0xd0b8b8,0xb8c8d8,0xe0d0a0],
        ST=[0xb8b4a8,0x9a9a9a,0xa89888,0x8a8a90,0xc0b8a0], GL=[0xc0d4e8,0xa8d0d0,0xd0d8e0,0xb8c8dc], RS=[0xa8644a,0x9a8a6a,0xb08a7a,0x8a6a5a,0xc0a888,0x7a8a98], NEON=[0xff5fa0,0x58f0e6,0xffd070,0xff7a3a], CARS=[0xb02a2a,0x2a4a9a,0xd8d8d0,0x1c1c20,0x6a6e74,0x2a7a4a,0xc8a02a,0x8a8e94];
  const lamp=(x,z,s,alongZ)=>{ put(mC,x,2.6,z,0.18,5.2,0.18,0x2b2b30); if(alongZ){ put(mC,x,5.15,z+s*0.6,0.12,0.12,1.3,0x2b2b30); put(mL,x,5.0,z+s*1.2,0.4,0.16,0.6,0xffe9a8); } else { put(mC,x+s*0.6,5.15,z,1.3,0.12,0.12,0x2b2b30); put(mL,x+s*1.2,5.0,z,0.6,0.16,0.4,0xffe9a8); } };
  const tree=(x,z)=>{ put(mC,x,1.2,z,0.45,2.4,0.45,0x4a3322); put(mC,x,3.6,z,2.8,2.6,2.8,0x2e5a30); put(mC,x,5.2,z,1.8,1.4,1.8,0x376a38); };
  const stree=(x,z)=>{ put(mC,x,1.0,z,0.3,2.0,0.3,0x4a3322); put(mC,x,2.9,z,2.0,1.8,2.0,0x2e5a30); put(mC,x,4.1,z,1.2,0.9,1.2,0x376a38); };
  function car(x,z,alongX){ const ty=CARGEO.pickType(rnd), T=CARGEO.T[ty], c=pick(CARS), sg=rnd()<0.5?1:-1, fx=alongX?sg:0, fz=alongX?0:sg, g=CARGEO.build(ty,c);
    CARGEO.add(batch(mC,z),g.lit,x,z,fx,fz); CARGEO.add(batch(mL,z),g.glow,x,z,fx,fz);
    const hl=T.L/2, hw=T.W/2, ex=alongX?hl:hw, ez=alongX?hw:hl; col(x-ex,x+ex,z-ez,z+ez); }
  /* ---- one building lot. faces = streets it fronts onto, [nx,nz] ---- */
  function lot(x0,x1,zlo,zhi,faces,kind,core){
    const w=x1-x0, d=zhi-zlo, cx=(x0+x1)/2, cz=(zlo+zhi)/2, retail=kind==='D'||kind==='C';
    let fl= kind==='D' ? (core?14+((rnd()*14)|0):5+((rnd()*10)|0)+(rnd()<0.12?8:0)) : kind==='C' ? (core?3+((rnd()*3)|0):2+((rnd()*4)|0)) : 4+((rnd()*4)|0);
    const gh=retail?5.5:1.0, glass=kind==='D'&&fl>=10, style=kind==='D'?(rnd()<0.7?'conc':'brick'):(rnd()<0.55?'brick':'plaster'), mat=glass?mG:FM[style], tint=glass?pick(GL):pick(style==='brick'?[0xffffff,0xe8d8d0,0xc8b0a4,0xf0e0c0]:style==='conc'?[0xffffff,0xd8d4cc,0xc0c8d0,0xe8dcc4]:[0xf0d8b0,0xd0dcc8,0xe8c4bc,0xc4d4e4,0xf4ecd8]);
    const s1=fl>9?6:fl, H1=gh+s1*3.2; let top=H1+0.5;
    put(mC,cx,gh/2,cz,w,gh,d,retail?pick(ST):0x7a6a5a);
    put(mat,cx,gh+(H1-gh)/2,cz,w,H1-gh,d,tint,{win:1});
    put(mC,cx,H1+0.25,cz,w+0.4,0.5,d+0.4,0x3c3c42);
    if(fl>9){ const n=(fl-s1)*3.2, iw=w-5, id=d-5; put(mat,cx,H1+0.5+n/2,cz,iw,n,id,tint,{win:1}); top=H1+0.5+n; put(mC,cx,top+0.25,cz,iw+0.4,0.5,id+0.4,0x3c3c42); top+=0.5;
      if(fl>16){ put(mC,cx,top+4,cz,0.3,8,0.3,0x888890); put(mL,cx,top+8.2,cz,0.5,0.5,0.5,0xff3030); } }
    const iw2=fl>9?w-5:w, id2=fl>9?d-5:d;
    if(rnd()<0.6) put(mC,cx+(rnd()-0.5)*iw2*0.4,top+0.6,cz+(rnd()-0.5)*id2*0.4,3,1.2,2.4,0x55585e);
    if(rnd()<0.3) put(mC,cx+(rnd()-0.5)*iw2*0.5,top+1.5,cz+(rnd()-0.5)*id2*0.5,2,3,2,0x6a4a34);
    faces.forEach(f=>{ const nx=f[0], nz=f[1], px=nx?(nx>0?x1:x0):cx, pz=nz?(nz>0?zhi:zlo):cz, span=nx?d:w;
      /* slab on face: along = offset sideways, out = distance from wall */
      const on=(along,y,out,wid,h,dep,c,m)=>put(m||mC,px+nx*out+(nx?0:along),y,pz+nz*out+(nx?along:0),nx?dep:wid,h,nx?wid:dep,c);
      on(0,gh+0.12,0.15,span,0.34,0.3,0xcfc8b8); on(0,H1-0.15,0.2,span+0.3,0.3,0.4,0xcfc8b8);
      if(glass) return;
      [-1,1].forEach(q=>on(q*(span/2-0.22),(gh+H1)/2,0.08,0.44,H1-gh,0.16,0xb9b1a2));
      if(retail&&rnd()<0.65){ const c=pick([0x8a2a24,0x245a3a,0x24406a,0xb8862a]); on(0,4.05,0.55,span*0.72,0.14,1.1,c); on(0,3.86,1.1,span*0.72,0.3,0.05,c); }
      const floors=Math.floor((H1-gh)/3.2);
      if(!retail){ if(rnd()<0.6) for(let n=1;n<floors;n++) [-span/4,span/4].forEach(a=>{ const y=gh+n*3.2+0.1; on(a,y,0.55,2.4,0.14,1.1,0x9a948a); on(a,y+1.0,1.07,2.4,0.07,0.07,0x26262a); [-1.15,0,1.15].forEach(b=>on(a+b,y+0.5,1.07,0.06,1.0,0.06,0x26262a)); }); }
      else if(kind==='C'&&floors>1&&rnd()<0.4){ const a=(rnd()-0.5)*(span-5); for(let n=1;n<=floors;n++){ const y=gh+(n-1)*3.2+0.9; on(a,y,0.5,2.8,0.1,1.0,0x2a2624); on(a,y+1.0,0.97,2.8,0.06,0.06,0x2a2624); on(a+(n%2?0.7:-0.7),y-1.55,0.6,0.5,3.1,0.08,0x2a2624); } } });
    /* parapet and rooftop gear */
    { const rw=fl>9?w-5:w, rd=fl>9?d-5:d; [[0,rd/2,rw,0.25],[0,-rd/2,rw,0.25],[rw/2,0,0.25,rd],[-rw/2,0,0.25,rd]].forEach(e=>put(mC,cx+e[0],top+0.4,cz+e[1],e[2],0.8,e[3],0x8f887c));
      for(let n=0;n<2;n++) put(mC,cx+(rnd()-0.5)*rw*0.6,top+0.4,cz+(rnd()-0.5)*rd*0.6,1.3,0.8,1.0,0xaeb2b4);
      if(rnd()<0.18){ const tx=cx+(rnd()-0.5)*rw*0.4, tz=cz+(rnd()-0.5)*rd*0.4; [[-1,-1],[1,1],[-1,1],[1,-1]].forEach(q=>put(mC,tx+q[0],top+0.8,tz+q[1],0.15,1.6,0.15,0x2b2b30)); put(mC,tx,top+2.8,tz,2.6,2.4,2.6,0x7a5a3c); put(mC,tx,top+4.2,tz,2.9,0.4,2.9,0x4a3a2c); } }
    faces.forEach((f,i)=>{ const nx=f[0], nz=f[1], px=nx?(nx>0?x1:x0):cx, pz=nz?(nz>0?zhi:zlo):cz, span=(nx?d:w);
      if(retail){ quad(px+nx*0.04,gh/2,pz+nz*0.04,span-0.3,gh,nx,nz,(rnd()*32)|0);
        if(rnd()<0.4){ const l=(rnd()<0.5?-1:1)*(span/2-1); put(mL,px+nx*0.5+(nx?0:l),4.6,pz+nz*0.5+(nx?l:0),nx?0.9:0.15,1.6,nx?0.15:0.9,pick(NEON)); } }
      else if(i===0){ put(mC,px-nx*0.05,1.5,pz-nz*0.05,nx?0.3:1.3,2.2,nx?1.3:0.3,0x4a2c1a); put(mL,px+nx*0.12,1.5,pz+nz*0.12,nx?0.06:1.0,1.9,nx?1.0:0.06,0xffd98a); put(mC,px+nx*0.8,0.2,pz+nz*0.8,nx?1.6:3,0.4,nx?3:1.6,0x8a8a86); } });
    if(kind==='D'&&fl<12&&faces.length&&rnd()<0.2){ const nx=faces[0][0]; put(mC,cx,top+1.2,cz,nx?0.3:1,2.4,nx?1:0.3,0x333338); put(mL,cx,top+3.8,cz,nx?0.3:8,3.2,nx?8:0.3,pick(NEON)); }
    col(x0,x1,zlo,zhi); }
  function house(xf,dir,zc,w){ const d=10, h=4+rnd()*0.8, cx=xf+dir*d/2, c=pick(PA), an=0.5, hw=w/2, rise=hw*Math.tan(an);
    put(mC,cx,h/2,zc,d,h,w,c);
    [1,-1].forEach(s=>put(mC,cx,h+rise/2+0.1,zc+s*hw/2,d+1.2,0.22,hw/Math.cos(an)+0.3,0x5a3a32,{rx:s*an}));
    for(let i=0;i<3;i++) put(mC,cx,h+rise*(i+0.5)/3,zc,d-0.2,rise/3,w*(1-(i+0.5)/3),c);
    put(mC,xf-dir*0.05,1.05,zc,0.3,2.1,1.1,0x4a2c1a); [-1,1].forEach(s=>put(mL,xf-dir*0.05,1.9,zc+s*3.2,0.2,1.2,1.5,0xffd98a));
    col(cx-d/2,cx+d/2,zc-w/2,zc+w/2); }
  function houses(x0,x1,a,b,dir){ const xin=dir<0?x1:x0, xf1=xin+dir*7, xf2=xf1+dir*22;
    flat(x0+3,x1-3,b+3,a-3,0.05,0x2f4a2c); flat(Math.min(xf1+dir*10,xf2)+3,Math.max(xf1+dir*10,xf2)-3,b+3,a-3,0.055,0x3a3a40);
    [xf1,xf2].forEach(xf=>{ for(let z=a-4;z-12>b+4;z-=17){ const w=10+((rnd()*3)|0); house(xf,dir,z-w/2,w); } });
    for(let i=0;i<4;i++) tree(xf2+dir*(12+rnd()*8),b+8+rnd()*(a-b-16)); }
  function park(x0,x1,a,b){ const cx=(x0+x1)/2, cz=(a+b)/2;
    flat(x0+3,x1-3,b+3,a-3,0.05,0x2f4a2c); flat(cx-1.5,cx+1.5,b+3,a-3,0.06,0x9a9588); flat(x0+3,x1-3,cz-1.5,cz+1.5,0.06,0x9a9588);
    put(mC,cx,0.3,cz,9,0.6,9,0x8a8a86); put(mL,cx,0.6,cz,7.6,0.04,7.6,0x37a8c0); col(cx-4.5,cx+4.5,cz-4.5,cz+4.5);
    [[-8,-3],[8,3],[-3,8],[3,-8]].forEach(p=>put(mC,cx+p[0],0.4,cz+p[1],1.8,0.8,0.6,0x6a4a2a));
    for(let i=0;i<18;i++){ const tx=x0+8+rnd()*(x1-x0-16), tz=b+8+rnd()*(a-b-16); if(Math.abs(tx-cx)<5||Math.abs(tz-cz)<5) continue; tree(tx,tz); } }
  const zA=k=>C0-k*PT-6, zB=k=>C0-(k+1)*PT+6;
  const run=(p0,p1,wmin,wmax,fn)=>{ let p=p0; while(p1-p>=wmin){ let w=wmin+rnd()*(wmax-wmin); if(p1-p-w<wmin) w=p1-p; fn(p,p+w); p+=w; } };
  function block(x0,x1,k,kind,dir){ const a=zA(k), b=zB(k);
    flat(x0,x1,b,a,0.04,0x6b6b6e);
    [[(x0+x1)/2,a-0.15,x1-x0,0.3],[(x0+x1)/2,b+0.15,x1-x0,0.3],[x0+0.15,(a+b)/2,0.3,a-b],[x1-0.15,(a+b)/2,0.3,a-b]].forEach(c=>put(mC,c[0],0.06,c[1],c[2],0.12,c[3],0xa0a0a0));
    if(kind==='K') return park(x0,x1,a,b);
    if(kind==='H') return houses(x0,x1,a,b,dir);
    const bx0=x0+3, bx1=x1-3, za=a-3, zb=b+3, D=Math.min(18,(bx1-bx0)/3);
    run(zb,za,9,17,(p,q)=>{ const f=[[-1,0]]; if(p===zb) f.push([0,-1]); if(Math.abs(q-za)<0.01) f.push([0,1]); lot(bx0,bx0+D,p,q,f,kind); });
    run(zb,za,9,17,(p,q)=>{ const f=[[1,0]]; if(p===zb) f.push([0,-1]); if(Math.abs(q-za)<0.01) f.push([0,1]); lot(bx1-D,bx1,p,q,f,kind); });
    run(bx0+D,bx1-D,9,17,(p,q)=>{ lot(p,q,za-D,za,[[0,1]],kind); lot(p,q,zb,zb+D,[[0,-1]],kind); });
    const ix0=bx0+D, ix1=bx1-D, izb=zb+D, iza=za-D;
    if(kind==='R'){ flat(ix0,ix1,izb,iza,0.05,0x2f4a2c); for(let i=0;i<4;i++) tree(ix0+3+rnd()*(ix1-ix0-6),izb+4+rnd()*(iza-izb-8)); }
    else run(izb,iza,28,40,(p,q)=>lot(ix0,ix1,p,q,[],kind,true));
    /* street trees along the block edges */
    if(kind!=='D') for(let z=zb+9;z<za-6;z+=18){ stree(x0+1.2,z); stree(x1-1.2,z); }
    for(let x=x0+14;x<x1-10;x+=18){ stree(x,a-1.2); stree(x,b+1.2); } }
  /* ---- streets ---- */
  for(let k=0;k<=NR;k++){ const zs=C0-k*PT; flat(-150,150,zs-6,zs+6,0.025,0x2a2a2f);
    for(let x=-148;x<150;x+=8){ if(Math.abs(x-2)<12||Math.abs(x+84)<9||Math.abs(x-88)<9) continue; flat(x,x+4,zs-0.1,zs+0.1,0.065,0xc9b458); } }
  for(let k=0;k<NR;k++){ const a=C0-k*PT, b=a-PT; flat(-6,-1.5,b,a,0.025,0x2a2a2f); flat(5.5,10,b,a,0.025,0x2a2a2f);
    [-84,88].forEach(ax=>{ flat(ax-6,ax+6,b,a,0.025,0x2a2a2f); for(let z=a-8;z>b+8;z-=8) flat(ax-0.1,ax+0.1,z-4,z,0.065,0xc9b458); }); }
  /* ---- crosswalks and traffic lights at all 30 intersections ---- */
  [-84,2,88].forEach(ax=>{ const wa=ax===2?8:6; for(let k=0;k<=NR;k++){ const zs=C0-k*PT;
    [zs+7.5,zs-7.5].forEach(zc=>{ for(let x=ax-wa+0.8;x<ax+wa-0.5;x+=1.5) flat(x,x+0.7,zc-1.5,zc+1.5,0.065,0xd8d8d0); });
    [ax-wa-1.5,ax+wa+1.5].forEach(xc=>{ for(let z=zs-5.2;z<zs+5.2;z+=1.5) flat(xc-1.5,xc+1.5,z,z+0.7,0.065,0xd8d8d0); });
    [[-1,-1],[1,1],[-1,1],[1,-1]].forEach((s,i)=>{ const x=ax+s[0]*(wa+1), z=zs+s[1]*7, r=i%2?0xff3030:0x30e060, g=i%2?0x30e060:0xff3030;
      put(mC,x,2.7,z,0.18,5.4,0.18,0x2b2b30); put(mC,x,4.6,z,0.5,1.3,0.5,0x15151a); put(mL,x,5.0,z,0.3,0.3,0.55,r); put(mL,x,4.3,z,0.55,0.3,0.3,g); }); } });
  /* ---- street lamps ---- */
  [[-6.4,1],[10.4,-1],[-78.4,-1],[-89.6,1],[82.4,1],[93.6,-1]].forEach((l,i)=>{ for(let z=C0-14-(i%2)*16;z>C0-NR*PT;z-=32){ const d=(C0-z)%PT; if(d>9&&d<PT-9) lamp(l[0],z,l[1]); } });
  for(let k=1;k<NR;k++){ const zs=C0-k*PT; [-1,1].forEach(s=>{ for(let x=-132;x<140;x+=32){ if([-84,2,88].some(ax=>Math.abs(x-ax)<14)) continue; lamp(x,zs+s*5.6,-s,true); } }); }
  /* ---- parked cars (solid) ---- */
  const okZ=z=>{ const d=(C0-z)%PT; return d>16&&d<PT-16; };
  [[-3.75,0],[7.75,0],[-80,0],[-88,0],[84,0],[92,0]].forEach(c=>{ for(let z=C0-18;z>C0-NR*PT;z-=11.5) if(okZ(z)&&rnd()<0.3) car(c[0],z+(rnd()-0.5)*2,false); });
  for(let k=1;k<NR;k++){ const zs=C0-k*PT; [-4,4].forEach(o=>{ for(let x=-140;x<142;x+=11.5){ if([-84,2,88].some(ax=>Math.abs(x-ax)<14)) continue; if(rnd()<0.3) car(x+(rnd()-0.5)*2,zs+o,true); } }); }
  /* ---- blocks. W2, W1 | Main Avenue | E1, E2 ---- */
  const KW=['C','C','D','K','D','D','C','C','R'], KE=['C','C','D','D','K','D','C','C','R'], KO=['R','R','R','C','C','R','R','H','H'], KO2=['R','R','C','C','R','R','H','H','K'];
  for(let k=0;k<NR;k++){ block(-150,-90,k,KO[k],-1); block(-78,-6,k,KW[k],-1); block(10,82,k,KE[k],1); block(94,150,k,KO2[k],1); }
  col(-150.2,-149.8,-6700,-5100); col(149.8,150.2,-6700,-5100);
  /* ---- turn the batches into meshes ---- */
  for(const key in bat){ const b=bat[key], g=new THREE.BufferGeometry(), n=b.p.length/3;
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));
    if(b.m.vertexColors) g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    g.setIndex(new THREE.BufferAttribute(new (n>65535?Uint32Array:Uint16Array)(b.i),1)); scene.add(new THREE.Mesh(g,b.m)); }
})();

