/* FILE: js/18c-cars.js  (Chapter8u)  CAR SHAPES
   Real car silhouettes instead of boxes: a lofted body (hood, trunk, tapered cabin with sloped windshield and rear window), wheels with
   arches, bumpers, grille, lights, plates and door lines. Types: sedan, hatch, coupe, suv, pickup, van. Pure numbers, no THREE needed.
   CARGEO.build(type, paintHex) -> { lit:{p,n,c,i}, glow:{p,n,c,i} }   (lit = body, glow = head and tail lights, drawn unlit)
   CARGEO.add(batch, geo, x, z, fx, fz) copies a built car into a city batch; (fx,fz) is the facing, one of (+-1,0) or (0,+-1).
   CARGEO.pickType(rnd) picks a type by weight. For drivable cars later, build() output can be wrapped into a normal THREE.BufferGeometry. */
const CARGEO=(function(){
  const GLASS=0x1a2430, TYRE=0x121216, HUB=0x8c9098, DARK=0x16161a, ARCH=0x0a0a0c, PLATE=0xe6e2d4, HEAD=0xfff0b8, TAIL=0xd02020, TRIM=0x2a2a30;
  const rgb=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
  const G=()=>({p:[],n:[],c:[],i:[]});
  function face(o,pts,hex,cen){
    let nx=0,ny=0,nz=0; const m=pts.length;
    for(let k=0;k<m;k++){ const a=pts[k], b=pts[(k+1)%m]; nx+=(a[1]-b[1])*(a[2]+b[2]); ny+=(a[2]-b[2])*(a[0]+b[0]); nz+=(a[0]-b[0])*(a[1]+b[1]); }
    const len=Math.hypot(nx,ny,nz); if(len<1e-6) return;
    nx/=len; ny/=len; nz/=len;
    let mx=0,my=0,mz=0; pts.forEach(q=>{ mx+=q[0]; my+=q[1]; mz+=q[2]; }); mx/=m; my/=m; mz/=m;
    if(nx*(mx-cen[0])+ny*(my-cen[1])+nz*(mz-cen[2])<0){ pts=pts.slice().reverse(); nx=-nx; ny=-ny; nz=-nz; }
    const col=rgb(hex), base=o.p.length/3;
    pts.forEach(q=>{ o.p.push(q[0],q[1],q[2]); o.n.push(nx,ny,nz); o.c.push(col[0],col[1],col[2]); });
    for(let k=1;k<m-1;k++) o.i.push(base,base+k,base+k+1);
  }
  function box(o,cx,cy,cz,sx,sy,sz,hex){
    const x0=cx-sx/2,x1=cx+sx/2,y0=cy-sy/2,y1=cy+sy/2,z0=cz-sz/2,z1=cz+sz/2, c=[cx,cy,cz];
    face(o,[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],hex,c); face(o,[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],hex,c);
    face(o,[[x0,y0,z0],[x0,y1,z0],[x0,y1,z1],[x0,y0,z1]],hex,c); face(o,[[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]],hex,c);
    face(o,[[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],hex,c); face(o,[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],hex,c);
  }
  /* loft: stations st = [{x,y0,y1,w0,w1}] (w0 = half width at the bottom, w1 at the top); seg[i] = {top,side,bot} colours of segment i */
  function loft(o,st,seg,cap,cen){
    for(let i=0;i<st.length-1;i++){
      const a=st[i], b=st[i+1], s=seg[i]||seg[seg.length-1];
      const P=(q,y,w)=>[q.x,y,w];
      if(s.side!=null){ face(o,[P(a,a.y0,a.w0),P(b,b.y0,b.w0),P(b,b.y1,b.w1),P(a,a.y1,a.w1)],s.side,cen);
                        face(o,[P(a,a.y0,-a.w0),P(b,b.y0,-b.w0),P(b,b.y1,-b.w1),P(a,a.y1,-a.w1)],s.side,cen); }
      if(s.top!=null) face(o,[P(a,a.y1,-a.w1),P(b,b.y1,-b.w1),P(b,b.y1,b.w1),P(a,a.y1,a.w1)],s.top,cen);
      if(s.bot!=null) face(o,[P(a,a.y0,-a.w0),P(b,b.y0,-b.w0),P(b,b.y0,b.w0),P(a,a.y0,a.w0)],s.bot,cen);
    }
    if(cap!=null) [st[0],st[st.length-1]].forEach(q=>face(o,[[q.x,q.y0,-q.w0],[q.x,q.y0,q.w0],[q.x,q.y1,q.w1],[q.x,q.y1,-q.w1]],cap,cen));
  }
  function wheel(o,cx,cy,cz,r,wd){
    const n=10, ring=(z,rr)=>{ const a=[]; for(let k=0;k<n;k++){ const t=k/n*Math.PI*2; a.push([cx+rr*Math.cos(t),cy+rr*Math.sin(t),z]); } return a; };
    const a=ring(cz-wd/2,r), b=ring(cz+wd/2,r), c=[cx,cy,cz];
    for(let k=0;k<n;k++){ const k2=(k+1)%n; face(o,[a[k],a[k2],b[k2],b[k]],TYRE,c); }
    face(o,a,TYRE,c); face(o,b,TYRE,c);
    const s=cz>0?1:-1, outer=ring(cz+s*(wd/2+0.012),r*0.58); face(o,outer,HUB,[cx,cy,cz]);
  }
  /* each type: L length, W width, hull stations [x,y0,y1,halfwidth], cab stations [x,yBase,yTop,halfwidthBase,halfwidthTop], wheels */
  const T={
    sedan:{L:4.6,W:1.84,w:3,
      hull:[[-2.30,0.32,0.70,0.78],[-2.22,0.28,0.82,0.86],[-1.80,0.26,0.93,0.90],[-0.90,0.26,0.92,0.91],[0.60,0.26,0.92,0.91],[1.30,0.26,0.90,0.90],[2.10,0.28,0.80,0.86],[2.30,0.30,0.66,0.78]],
      cab:[[0.95,0.90,0.90,0.80,0.80],[0.40,0.90,1.42,0.80,0.66],[-0.75,0.90,1.42,0.80,0.66],[-1.30,0.92,0.92,0.80,0.80]],
      wx:1.38,wr:0.33,wz:0.80,seams:[0.35,-0.45,-1.05],grille:1},
    hatch:{L:3.9,W:1.72,w:2,
      hull:[[-1.95,0.32,0.72,0.74],[-1.88,0.28,0.88,0.82],[-1.50,0.26,0.92,0.85],[0.40,0.26,0.90,0.86],[1.20,0.26,0.86,0.85],[1.80,0.28,0.78,0.82],[1.95,0.30,0.64,0.74]],
      cab:[[0.80,0.88,0.88,0.77,0.77],[0.30,0.90,1.46,0.77,0.62],[-1.10,0.90,1.46,0.77,0.62],[-1.72,0.92,0.92,0.77,0.77]],
      wx:1.18,wr:0.30,wz:0.76,seams:[0.25,-0.55],grille:1},
    coupe:{L:4.4,W:1.86,w:1,
      hull:[[-2.20,0.30,0.66,0.80],[-2.12,0.26,0.84,0.88],[-1.70,0.24,0.90,0.92],[-0.60,0.24,0.90,0.92],[0.90,0.24,0.88,0.92],[1.70,0.26,0.76,0.88],[2.20,0.28,0.60,0.78]],
      cab:[[0.75,0.88,0.88,0.80,0.80],[0.10,0.90,1.30,0.80,0.64],[-0.80,0.90,1.30,0.80,0.64],[-1.45,0.90,0.90,0.80,0.80]],
      wx:1.32,wr:0.32,wz:0.82,seams:[0.1,-0.7],grille:1},
    suv:{L:4.7,W:1.96,w:2,
      hull:[[-2.35,0.40,0.90,0.84],[-2.28,0.34,1.05,0.92],[-1.90,0.34,1.12,0.96],[1.20,0.34,1.10,0.96],[1.90,0.36,0.98,0.93],[2.35,0.40,0.80,0.84]],
      cab:[[1.10,1.08,1.08,0.88,0.88],[0.60,1.10,1.82,0.88,0.76],[-2.00,1.10,1.82,0.88,0.76],[-2.22,1.10,1.12,0.88,0.88]],
      wx:1.45,wr:0.40,wz:0.88,seams:[0.35,-0.55,-1.4],grille:1},
    pickup:{L:5.0,W:1.92,w:1.5,bed:1,
      hull:[[-2.50,0.38,0.80,0.88],[-2.44,0.34,0.96,0.95],[-0.75,0.34,0.96,0.95],[-0.70,0.34,1.04,0.95],[1.30,0.34,1.04,0.95],[2.00,0.36,0.96,0.93],[2.50,0.40,0.82,0.86]],
      cab:[[0.60,1.04,1.04,0.83,0.83],[0.15,1.04,1.62,0.83,0.70],[-0.52,1.04,1.62,0.83,0.70],[-0.70,1.04,1.04,0.83,0.83]],
      wx:1.62,wr:0.40,wz:0.90,seams:[0.1],grille:1},
    van:{L:4.6,W:1.92,w:1,van:1,
      hull:[[-2.30,0.36,1.00,0.88],[-2.25,0.34,2.00,0.94],[1.25,0.34,2.00,0.94],[1.75,0.34,1.12,0.93],[2.30,0.38,0.92,0.86]],
      cab:[[1.98,1.12,1.12,0.88,0.88],[1.36,1.12,1.96,0.90,0.84]],
      wx:1.45,wr:0.38,wz:0.88,seams:[0.7,-0.6],grille:1}
  };
  function hwAt(h,x){ for(let i=0;i<h.length-1;i++){ if(x>=h[i][0]&&x<=h[i+1][0]){ const t=(x-h[i][0])/(h[i+1][0]-h[i][0]); return h[i][3]+(h[i+1][3]-h[i][3])*t; } } return h[0][3]; }
  function build(type,paint){
    const t=T[type], lit=G(), glow=G(), cen=[0,0.9,0], hs=t.hull.map(h=>({x:h[0],y0:h[1],y1:h[2],hw:h[3]}));
    const ym=h=>h.y0+(h.y1-h.y0)*0.5;
    const low=hs.map(h=>({x:h.x,y0:h.y0,y1:ym(h),w0:h.hw*0.97,w1:h.hw})), up=hs.map(h=>({x:h.x,y0:ym(h),y1:h.y1,w0:h.hw,w1:h.hw*0.93}));
    loft(lit,low,[{side:paint,bot:DARK,top:null}],paint,cen);
    loft(lit,up,[{side:paint,top:paint}],paint,cen);
    const cabst=t.cab.map(c=>({x:c[0],y0:c[1],y1:c[2],w0:c[3],w1:c[4]}));
    const segs=cabst.length===2?[{top:GLASS,side:paint}]:[{top:GLASS,side:paint},{top:paint,side:GLASS},{top:GLASS,side:paint}];
    loft(lit,cabst,segs,null,cen);
    const f=t.L/2, hwf=t.W/2;
    /* bumpers, grille, plates */
    box(lit,f+0.02,0.42,0,0.18,0.20,t.W*0.92,TRIM); box(lit,-f-0.02,0.42,0,0.18,0.20,t.W*0.92,TRIM);
    box(lit,f-0.02,0.66,0,0.05,0.16,t.W*0.36,DARK);
    box(lit,f+0.05,0.44,0,0.02,0.12,0.32,PLATE); box(lit,-f-0.05,0.44,0,0.02,0.12,0.32,PLATE);
    /* lights */
    [-1,1].forEach(s=>{ box(glow,f-0.03,0.72,s*(t.W*0.34),0.05,0.12,0.34,HEAD); box(glow,-f+0.02,0.72,s*(t.W*0.36),0.05,0.11,0.30,TAIL); });
    /* wheels and arches, door lines, mirrors */
    [t.wx,-t.wx].forEach(x=>[-1,1].forEach(s=>{
      wheel(lit,x,t.wr,s*t.wz,t.wr,0.24);
      const hw=hwAt(t.hull,x)+0.012, ra=t.wr+0.07, ring=[]; for(let k=0;k<12;k++){ const a=k/12*Math.PI*2; ring.push([x+ra*Math.cos(a),Math.max(t.hull[0][1]+0.001,t.wr+ra*Math.sin(a)),s*hw]); }
      face(lit,ring,ARCH,[x,t.wr,0]); }));
    t.seams.forEach(x=>[-1,1].forEach(s=>box(lit,x,0.62,s*(hwAt(t.hull,x)+0.01),0.03,0.50,0.014,DARK)));
    [-1,1].forEach(s=>box(lit,0.55,1.0,s*(hwf+0.06),0.10,0.10,0.10,paint));
    if(t.bed){ const y=1.10; box(lit,-1.60,0.98,0,1.62,0.04,1.62,DARK);
      [-1,1].forEach(s=>box(lit,-1.60,y,s*0.87,1.78,0.28,0.06,paint)); box(lit,-2.46,y,0,0.06,0.28,1.80,paint); box(lit,-0.80,y+0.02,0,0.06,0.32,1.80,paint); }
    if(t.van){ [-1,1].forEach(s=>box(lit,1.05,1.58,s*(0.94+0.008),0.9,0.5,0.014,GLASS)); }
    return {lit:lit,glow:glow};
  }
  function add(b,g,x,z,fx,fz){
    const base=b.p.length/3;
    for(let k=0;k<g.p.length;k+=3){ const lx=g.p[k], ly=g.p[k+1], lz=g.p[k+2], nx=g.n[k], nz=g.n[k+2];
      b.p.push(x+lx*fx-lz*fz,ly,z+lx*fz+lz*fx); b.n.push(nx*fx-nz*fz,g.n[k+1],nx*fz+nz*fx); b.c.push(g.c[k],g.c[k+1],g.c[k+2]); b.u.push(0,0); }
    for(let k=0;k<g.i.length;k++) b.i.push(g.i[k]+base);
  }
  function pickType(r){ let tot=0; for(const k in T) tot+=T[k].w; let v=r()*tot; for(const k in T){ v-=T[k].w; if(v<=0) return k; } return 'sedan'; }
  return {T:T,build:build,add:add,pickType:pickType};
})();
if(typeof module!=='undefined') module.exports=CARGEO;
