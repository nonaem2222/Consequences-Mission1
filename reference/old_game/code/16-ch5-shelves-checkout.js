/* ===== js/16-ch5-shelves-checkout.js ===== */
'use strict';
/* FILE: js/16-ch5-shelves-checkout.js
   Chapter 5: shelves menu, paying, greedy jumpscare, store update, ch5Start
   All js files share one global scope and must load in numbered order (see index.html and README.md). */
/* ---- shelves: stand in an aisle, press E ---- */
let HSA=0;
function hsAisle(){ const lx=P.x-SX, lz=P.z-SZ; if(lz<-32||lz>5) return -1; for(let i=0;i<HS_AISLES.length;i++){ if(Math.abs(lx-HS_AISLES[i][1])<2.6) return i; } return -1; }
function hsCartTotal(){ return HS.cart.reduce((a,id)=>a+((HS.items[id]||{}).p||0),0); }
function hsShelfOpen(a){
  if(UI.open) return; HSA=a; UI.open=true; $('pawn').hidden=false; try{ document.exitPointerLock(); }catch(e){} sfxClick(); hsShelfRender('');
}
function hsShelfRender(msg){
  $('shopTitle').textContent=HS_AISLES[HSA][0];
  $('pawnMoney').textContent='Money: $'+ST.money+'     Cart: '+HS.cart.length+' items, $'+hsCartTotal()+(msg?'     '+msg:'');
  $('shopSellL').hidden=false; $('shopSellL').textContent='In your cart (click one to put it back)';
  const ce=$('pawnSell'); ce.hidden=false; ce.textContent='';
  const counts={}; HS.cart.forEach(id=>{ counts[id]=(counts[id]||0)+1; });
  const ids=Object.keys(counts);
  if(!ids.length){ const p=document.createElement('p'); p.className='fine'; p.textContent='Your cart is empty.'; ce.appendChild(p); }
  ids.forEach(id=>{
    const b=document.createElement('button'); b.className='btn sm'; b.type='button'; b.textContent=HS.items[id].n+' x'+counts[id];
    b.onclick=()=>{ HS.cart.splice(HS.cart.indexOf(id),1); sfxClick(); hsShelfRender(''); };
    ce.appendChild(b);
  });
  const buy=$('pawnBuy'); buy.textContent='';
  HSM.filter(m=>m[3]===HSA).forEach(m=>{
    const b=document.createElement('button'); b.className='btn sm'; b.type='button'; b.textContent=m[1]+'  $'+m[2]+(HS.items[m[0]].need&&!G.shopDone?'  (on your list)':'');
    b.onclick=()=>{
      if(hsCartDist()>7){ hsShelfRender('Take a cart first, and keep it close.'); return; }
      hsAddToCart(m[0]); hsShelfRender('');
    };
    buy.appendChild(b);
  });
}
/* paid cart next to the car: everything goes into the car by itself */
function hsLoadCar(){
  G.mats=G.mats||{}; let n=0; HS.cart.forEach(id=>{ G.mats[id]=(G.mats[id]||0)+1; n++; });
  HS.cart.length=0; G.paid=false;
  sfxClick(); tone('sine',900,900,0.1,0.06,0); tone('sine',1300,1300,0.12,0.06,0,0.08);
  if(hsCheckDone()){ toast('Loaded '+n+' item'+(n===1?'':'s')+'. You have everything for the tent and the campfire.',true,5600); after(6.2,()=>toast('The gate at the east end of the parking lot is open',false,4200)); } else toast('Loaded '+n+' item'+(n===1?'':'s')+' into the car',false,3400); saveNow(false);
}
function hsAddToCart(id){ HS.cart.push(id); G.paid=false; sfxClick(); toast('Added to cart: '+((HS.items[id]||{}).n||id),false,1800); }
function hsCartDist(){ const c=HS.cart3d; return Math.hypot(P.x-c.position.x,P.z-c.position.z); }
function hsCashNear(){ return Math.hypot(P.x-(SX+12.4),P.z-(SZ+24))<2.6; }
function hsInside(){ return HS.built&&P.x>SX-85&&P.x<SX+205&&P.z>SZ-55&&P.z<SZ+105; }
function hsPrompt(){
  if(!hsInside()||F.cut||F.locked||UI.open||!F.walk||F.van) return '';
  if(hsCashNear()) return G.paid?'E  Talk to the cashier':'E  Pay at the register';
  { const ai=hsAisle(); if(ai>=0) return 'E  Browse the shelves ('+HS_AISLES[ai][0]+')'; }
  if(!HS.hold&&hsCartDist()<2.4) return 'E  Take the cart';
  if(HS.hold&&HS.still>0.8&&!nearVan()) return 'E  Let go of the cart';
  return '';
}
function hsInteract(){
  if(!hsInside()||F.cut||F.locked||F.van) return false;
  if(hsCashNear()){ hsPay(); return true; }
  { const ai=hsAisle(); if(ai>=0){ hsShelfOpen(ai); return true; } }
  if(!HS.hold&&hsCartDist()<2.4){ HS.hold=true; sfxClick(); toast('You have a cart. Press E to let go.',false,2600); return true; }
  if(HS.hold&&!nearVan()){ HS.hold=false; sfxClick(); return true; }
  return false;
}
function hsPay(){
  if(T<HS.lastCash) return; HS.lastCash=T+1.2;
  if(G.paid){ sayN('"All paid. Have a lovely day."','voice',3200); return; }
  const miss=G.shopDone?[]:HS.need.filter(n=>!hsHave(n.id));
  if(miss.length){ sayN('"I cannot ring this up yet. You are missing: '+miss.map(m=>m.n).join(', ')+'."','voice',4800); toast('You are missing something.',false,2600); return; }
  if(!HS.cart.length){ sayN('"Hi there. Did you find everything you need?"','voice',3600); return; }
  if(HS.cart3d&&Math.hypot(HS.cart3d.position.x-(SX+HS.cx),HS.cart3d.position.z-(SZ+HS.cz))>4.5){ sayN('"Bring your cart up to the belt, please."','voice',3400); return; }
  const total=HS.cart.reduce((a,id)=>a+((HS.items[id]||{}).p||0),0);
  if(ST.money<total){ sayN('"That comes to $'+total+'. You are short."','voice',3600); return; }
  ST.money-=total; shareMoney(-total); drawHud(); sfxClick(); G.paid=true;
  if(total) toast('-$'+total,false,2200); sayN('"Paid in full. Thank you, have a nice day."','voice',3600); saveNow(true);
}
function hsGreedy(){
  if(HS.greed) return; HS.greed=true; F.locked=true; HS.hold=false;
  D.cause='The Something caught you. Do not be greedy.';
  cs4Jump();
  const t=document.createElement('div'); t.textContent="DON'T BE GREEDY."; t.style.cssText='position:fixed;inset:0;display:flex;align-items:center;justify-content:center;z-index:15;pointer-events:none;color:#c8201a;font:bold min(11vw,96px) Helvetica,Arial,sans-serif;letter-spacing:.05em;text-shadow:0 0 18px #000,0 0 6px #000;opacity:0;transition:opacity .25s';
  document.body.appendChild(t); after(0.7,()=>{ t.style.opacity=1; }); after(2.2,()=>{ t.style.opacity=0; });
  after(2.9,()=>{ t.remove(); P.x=SX+12.4; P.z=SZ+21; P.yaw=0; P.pitch=0; F.locked=false; HS.cart3d.position.set(SX+12.4,0,SZ+19.6); HS.cart3d.rotation.y=0; sayN('The doors beep behind you. It is still in here with me.','inner',3800); });
  after(6.5,()=>{ HS.greed=false; });
}
function hsNpcUpdate(dt){
  HS.npcs.forEach(n=>{
    const p=n.p, g=p.g;
    if(n.mode==='wander'){
      if(n.wait>0) n.wait-=dt;
      else if(!n.path.length){ const j=HS_AX[(Math.random()*HS_AX.length)|0]; n.path=[{x:n.ax,z:6},{x:j,z:6},{x:j,z:-26+Math.random()*(j===1?30:26)}]; n.ax=j; }
      let mv=false;
      if(n.wait<=0&&n.path.length){
        const w=n.path[0], dx=SX+w.x-g.position.x, dz=SZ+w.z-g.position.z, d=Math.hypot(dx,dz), st=n.sp*dt;
        if(d<=st){ g.position.x=SX+w.x; g.position.z=SZ+w.z; n.path.shift(); if(!n.path.length) n.wait=2+Math.random()*5; }
        else { g.position.x+=dx/d*st; g.position.z+=dz/d*st; g.rotation.y=Math.atan2(dx,dz); mv=true; }
      }
      const sw=mv?Math.sin(T*6.5*n.sp+n.ph)*0.55:0;
      p.legL.rotation.x=sw; p.legR.rotation.x=-sw; p.armL.rotation.x=-sw*0.6; p.armR.rotation.x=sw*0.6;
    } else if(!n.sit){ p.head.rotation.y=Math.sin(T*0.5+n.ph)*0.45; }
  });
}
function hsUpdate(dt){
  hsRoadUpdate(dt); campUpdate(dt);
  const inS=hsInside();
  if(inS){
    scene.fog.color.setHex(0xaecbe3); bgCol.copy(scene.fog.color); scene.fog.near=45; scene.fog.far=190;
    hemi.color.setHex(0xffffff); hemi.groundColor.setHex(0xbcb8ad); hemi.intensity=1.3; dirL.color.setHex(0xfff2dc); dirL.intensity=0.5;
    moon.visible=false; stars.visible=false; HS.env=true;
  } else if(HS.env){ HS.env=false; hemi.color.setHex(0x5f7aa8); hemi.groundColor.setHex(0x1a1e24); dirL.color.setHex(0x9db4e8); }
  if(!inS) return;
  // automatic doors
  HS.doors.forEach(d=>{
    const near=Math.hypot(P.x-(SX+d.x),P.z-(SZ+33))<7;
    d.open+=((near?1:0)-d.open)*Math.min(1,dt*4);
    d.l.position.x=SX+d.x-2-d.open*3.8; d.r.position.x=SX+d.x+2+d.open*3.8; d.col.off=d.open>0.5;
  });
  hsNpcUpdate(dt);
  // the cart you push
  if(HS.hold&&!F.cut&&F.walk&&!F.van){
    const fx=-Math.sin(P.yaw), fz=-Math.cos(P.yaw);
    HS.cart3d.position.set(P.x+fx*1.35,0,P.z+fz*1.35); HS.cart3d.rotation.y=P.yaw;
  }
  if(G.paid&&HS.cart.length&&HS.cart3d&&Math.hypot(HS.cart3d.position.x-van.position.x,HS.cart3d.position.z-van.position.z)<5) hsLoadCar();
  const mvd=Math.hypot(P.x-HS.lx,P.z-HS.lz); HS.lx=P.x; HS.lz=P.z; HS.still=mvd<0.004?HS.still+dt:0;
  // trying to walk out with things you did not pay for
  if(G.c5&&F.walk&&!F.van&&!F.cut&&!F.locked&&!HS.greed&&HS.cart.length&&!G.paid&&P.z>SZ+33.7&&P.z<SZ+38){
    const lx=P.x-SX; if((lx>-20&&lx<-12)||(lx>12&&lx<20)) hsGreedy();
  }
}
function ch5Start(){
  F.locked=true; const f=$('fade'); f.style.background='#000'; f.style.transition='opacity 1.4s linear'; f.style.opacity=1;
  after(1.8,()=>{
    hsEnsure(); G.c5=true; G.paid=false; HS.cart.length=0; HS.hold=false; G.auto=false; CS4.auto=false; Vn.v=0; setEngine(0,0.2); spots.forEach(l=>{ l.intensity=0; });
    van.position.set(SX-16,0,SZ+47); van.rotation.y=0; setVanCol();
    F.cut=''; F.van=false; F.walk=true; P.x=SX-18.4; P.z=SZ+47; P.yaw=0; P.pitch=0; P.y=1.65; UI.open=false;
    toast('Chapter 5',true,5200);
    f.style.transition='opacity 2.4s ease'; f.style.opacity=0; F.locked=false; saveNow(false);
  });
}


