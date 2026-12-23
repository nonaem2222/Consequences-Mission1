/* Shared by the prologue and mission 1: Meshy model loading, car colours, sounds, objective text. */
const ASSET=(function(){
  const cache={};
  const bytes=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer;};
  /* every model: materials become Lambert, textures stay linear (same look as the characters) */
  function load(n){
    return cache[n]||(cache[n]=new Promise((ok,no)=>new THREE.GLTFLoader().parse(bytes(GLB[n]),'',g=>{
      g.scene.traverse(o=>{ if(!o.isMesh) return; const m=o.material.map; if(m){m.encoding=THREE.LinearEncoding; m.anisotropy=8;}
        o.material=new THREE.MeshLambertMaterial({map:m}); o.castShadow=o.receiveShadow=true; });
      ok(g.scene);},no)));
  }
  /* scale so that `axis` is `len` metres, sit on the ground, centre it, turn it by yaw */
  function fit(src,len,axis,yaw){
    const m=src.clone(), b=new THREE.Box3().setFromObject(m), s=b.getSize(new THREE.Vector3()), c=b.getCenter(new THREE.Vector3());
    const k=len/(axis==='max'?Math.max(s.x,s.z):s[axis]);
    m.position.set(-c.x*k,-b.min.y*k,-c.z*k); m.scale.setScalar(k);
    const g=new THREE.Group(); g.add(m); g.rotation.y=yaw||0; const w=new THREE.Group(); w.add(g);
    w.userData.size=[s.x*k,s.y*k,s.z*k]; return w;
  }
  /* ---- cars: the one Meshy car, repainted ---- */
  const paints={};
  function paintMap(tex,hex){
    if(hex==null) return tex; if(paints[hex]) return paints[hex];
    const c=document.createElement('canvas'); c.width=c.height=1024; const g=c.getContext('2d'); g.drawImage(tex.image,0,0,1024,1024);
    const d=g.getImageData(0,0,1024,1024), a=d.data, R=hex>>16&255, G=hex>>8&255, B=hex&255;
    for(let i=0;i<a.length;i+=4){ const r=a[i],gg=a[i+1],b=a[i+2];
      if(gg>r+12&&b>r+10){ const k=(r*0.3+gg*0.59+b*0.11)/128; a[i]=R*k; a[i+1]=G*k; a[i+2]=B*k; } }
    g.putImageData(d,0,0);
    const t=new THREE.CanvasTexture(c); t.flipY=tex.flipY; t.anisotropy=8; return (paints[hex]=t);
  }
  /* returns a group at once; the model appears in it when loaded. Front of the car is -z. */
  function car(hex,name){
    const g=new THREE.Group(); g.userData.hex=hex;
    load(name||'car').then(src=>{ const m=fit(src,6.1,'max',-Math.PI/2);
      m.traverse(o=>{ if(o.isMesh) o.material=new THREE.MeshLambertMaterial({map:paintMap(o.material.map,hex)}); }); g.add(m); });
    return g;
  }
  /* the player's yellow crop duster (+ Meshy propeller) and Andres's plane. Nose is -z. No ground under either. */
  function plane(kind){
    const g=new THREE.Group(); g.userData.prop=new THREE.Group(); g.add(g.userData.prop);
    load(kind).then(src=>{
      const m=fit(src,kind==='player'?10:12,'z',0);           // wingspan is the z axis before turning
      m.children[0].rotation.y=-Math.PI/2; g.add(m);
      if(kind!=='player') return;
      m.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(g.matrixWorld).invert(), v=new THREE.Vector3();
      let nose=1e9; const pts=[];
      m.traverse(o=>{ if(!o.isMesh) return; const p=o.geometry.attributes.position;
        for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).applyMatrix4(inv); pts.push(v.x,v.y,v.z); nose=Math.min(nose,v.z); } });
      let y=0,n=0; for(let i=0;i<pts.length;i+=3) if(pts[i+2]<nose+0.25){ y+=pts[i+1]; n++; }
      load('prop').then(ps=>{ const p=fit(ps,2.1,'x',Math.PI), h=p.userData.size[1]; p.position.y=-h/2; g.userData.prop.add(p);
        g.userData.prop.position.set(0,y/n,nose-0.05); });
    });
    return g;
  }
  return {load,fit,car,plane};
})();

/* ---- settings, key bindings, saves (used by the main menu and the pause menu) ---- */
const LS={get(k){try{return JSON.parse(localStorage.getItem('consq_'+k))}catch(e){return null}}, set(k,v){try{localStorage.setItem('consq_'+k,JSON.stringify(v))}catch(e){}}, del(k){try{localStorage.removeItem('consq_'+k)}catch(e){}}};
const CFG=Object.assign({subs:true,sens:1,invert:false,vol:0.7,keys:{}},LS.get('settings')||{});
const ACTIONS=[['KeyW','Walk / accelerate'],['KeyS','Back / brake'],['KeyA','Left'],['KeyD','Right'],['ShiftLeft','Run'],['KeyE','Use / get in'],['KeyQ','Weapon (hold: wheel)'],['KeyR','Reload'],['KeyP','Phone'],['KeyM','Big map'],['KeyG','GPS'],['KeyH','Horn'],['Space','Handbrake / climb'],['KeyC','Look back']];
const keyFor=a=>CFG.keys[a]||a, keyName=c=>c.replace(/^Key|^Digit/,'').replace('ShiftLeft','Shift').replace('Arrow','');
let binding=null;
for(const type of ['keydown','keyup']) addEventListener(type,e=>{
  if(!e.isTrusted) return;
  if(binding){ e.preventDefault(); e.stopImmediatePropagation(); if(type==='keydown') binding(e.code); return; }
  const to=ACTIONS.find(a=>keyFor(a[0])===e.code), moved=ACTIONS.some(a=>a[0]===e.code&&keyFor(a[0])!==e.code);
  const code=to?to[0]:(moved?'':e.code); if(code===e.code) return;
  e.preventDefault(); e.stopImmediatePropagation(); if(code) dispatchEvent(new KeyboardEvent(type,{code,repeat:e.repeat}));
},true);
function applyCfg(){ LS.set('settings',CFG); document.body.classList.toggle('nosubs',!CFG.subs); if(typeof SFX!=='undefined') SFX.volume(CFG.vol); }
function settingsUI(box,back){
  box.innerHTML='<h2>Settings</h2><label>Subtitles <input type="checkbox" id="s-sub" '+(CFG.subs?'checked':'')+'></label><label>Mouse sensitivity <input type="range" id="s-sens" min="0.3" max="2.5" step="0.1" value="'+CFG.sens+'"></label><label>Invert mouse up/down <input type="checkbox" id="s-inv" '+(CFG.invert?'checked':'')+'></label><label>Volume <input type="range" id="s-vol" min="0" max="1" step="0.05" value="'+CFG.vol+'"></label><h3>Controls (click one, then press a key)</h3><div class="binds">'+ACTIONS.map(a=>'<div><span>'+a[1]+'</span><button data-bind="'+a[0]+'">'+keyName(keyFor(a[0]))+'</button></div>').join('')+'</div><button id="s-reset">Reset controls</button><button id="s-back">Back</button>';
  const q=id=>box.querySelector('#'+id);
  q('s-sub').onchange=e=>{CFG.subs=e.target.checked; applyCfg();}; q('s-inv').onchange=e=>{CFG.invert=e.target.checked; applyCfg();};
  q('s-sens').oninput=e=>{CFG.sens=+e.target.value; applyCfg();}; q('s-vol').oninput=e=>{CFG.vol=+e.target.value; applyCfg();};
  q('s-reset').onclick=()=>{CFG.keys={}; applyCfg(); settingsUI(box,back);}; q('s-back').onclick=back;
  box.querySelectorAll('[data-bind]').forEach(b=>b.onclick=()=>{ b.textContent='press a key...'; binding=code=>{ binding=null; if(code!=='Escape'){ const a=b.dataset.bind, old=keyFor(a), other=ACTIONS.find(x=>keyFor(x[0])===code); if(other) CFG.keys[other[0]]=old; CFG.keys[a]=code; applyCfg(); } settingsUI(box,back); }; });
}
const SAVED=['game','passed','passed2','car'];
function saveSlot(i){ const data={}; SAVED.forEach(k=>data[k]=LS.get(k)); LS.set('slot'+i,{when:new Date().toLocaleString(),data}); }
function loadSlot(i){ const s=LS.get('slot'+i); if(!s) return; SAVED.forEach(k=>s.data[k]===null?LS.del(k):LS.set(k,s.data[k])); location.hash='free'; location.reload(); }
const slotText=i=>{ const s=LS.get('slot'+i); return 'Slot '+i+(s?' · $'+((s.data.game&&s.data.game.money)||0)+' · '+(s.data.passed2?'Brunch done':'Make an Offer done')+' · '+s.when:' · empty'); };

/* ---- sound, all made in the browser ---- */
const SFX=(function(){
  let ac, out, buf;
  function init(){
    if(!ac){ ac=new (window.AudioContext||window.webkitAudioContext)(); out=ac.createGain(); out.gain.value=CFG.vol; out.connect(ac.destination);
      buf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate); const d=buf.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; }
    if(ac.state==='suspended') ac.resume(); return ac;
  }
  addEventListener('keydown',init); addEventListener('pointerdown',init);
  function env(g,t,peak,len){ g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(peak,t+0.012); g.gain.exponentialRampToValueAtTime(0.0001,t+len); }
  function tone(type,f0,f1,len,vol,at){ init(); const t=ac.currentTime+(at||0), o=ac.createOscillator(), g=ac.createGain();
    o.type=type; o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(f1,t+len); env(g,t,vol,len); o.connect(g); g.connect(out); o.start(t); o.stop(t+len+0.05); }
  function hiss(freq,len,vol,at,type){ init(); const t=ac.currentTime+(at||0), s=ac.createBufferSource(), f=ac.createBiquadFilter(), g=ac.createGain();
    s.buffer=buf; f.type=type||'lowpass'; f.frequency.value=freq; env(g,t,vol,len); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t+len+0.05); }
  /* a running engine: two detuned saws + sub, through a low-pass */
  function motor(){
    let n=null;
    return {
      set(freq,vol){
        if(!n){ if(vol<=0) return; init(); const g=ac.createGain(), f=ac.createBiquadFilter(); g.gain.value=0; f.type='lowpass'; f.connect(g); g.connect(out);
          const os=[['sawtooth',1],['sawtooth',1.012],['square',0.5]].map(a=>{ const o=ac.createOscillator(); o.type=a[0]; o.k=a[1]; o.connect(f); o.start(); return o; }); n={g,f,os}; }
        const t=ac.currentTime; n.os.forEach(o=>o.frequency.setTargetAtTime(freq*o.k,t,0.05)); n.f.frequency.setTargetAtTime(freq*6,t,0.08); n.g.gain.setTargetAtTime(Math.max(0,vol),t,0.08);
      }
    };
  }
  return {
    motor, volume(v){ if(out) out.gain.value=v; },
    door(){ hiss(500,0.16,0.7); tone('sine',120,50,0.14,0.5); },
    start(){ for(let i=0;i<6;i++){ tone('sawtooth',62,38,0.13,0.28,0.25+i*0.17); hiss(900,0.09,0.2,0.25+i*0.17); }
      tone('sawtooth',55,190,0.45,0.4,1.3); tone('sawtooth',190,60,0.7,0.35,1.75); hiss(700,0.9,0.25,1.3); },
    horn(){ tone('square',392,390,0.5,0.14); tone('square',494,492,0.5,0.14); },
    skid(){ hiss(2600,0.35,0.22,0,'bandpass'); },
    crash(){ hiss(900,0.3,0.6); tone('sine',90,35,0.25,0.6); },
    ding(){ tone('sine',880,878,0.18,0.25); tone('sine',1320,1318,0.3,0.25,0.13); },
    buzz(){ tone('square',150,148,0.22,0.12); tone('square',150,148,0.22,0.12,0.32); },
    tap(){ tone('sine',600,500,0.05,0.12); },
    shot(v){ const k=v||1; hiss(3200,0.12,0.9*k); tone('square',170,45,0.14,0.5*k); },
    cash(){ hiss(5000,0.08,0.2,0,'highpass'); tone('sine',1500,1498,0.25,0.18,0.06); },
    siren(){ for(let i=0;i<3;i++){ tone('triangle',620,1150,0.42,0.16,i*0.84); tone('triangle',1150,620,0.42,0.16,i*0.84+0.42); } },
    step(){ hiss(350,0.05,0.12); }
  };
})();

/* objective text: words written *like this* are highlighted green */
const objective=(el,text)=>{ el.innerHTML=text.replace(/\*([^*]+)\*/g,'<span style="color:#5ee06a">$1</span>'); };
applyCfg();
