/* ===== js/05-people-audio.js ===== */
'use strict';
/* FILE: js/05-people-audio.js
   Actors (patient, workers, guards), all sound effects and audio setup
   All js files share one global scope and must load in numbered order (see index.html and README.md). */
/* ---------- people ---------- */
const patient=person({top:0xcdd4d6,bottom:0xcdd4d6,bare:true,bareArms:true,skin:0xcaa98f,hair:0x2a2220});
patient.g.position.set(-4,0,-14); patient.g.visible=true;
const workers=[0,1,2].map(i=>({p:person({top:i===1?0xe2e6e4:0x5f93b0,bottom:i===1?0x3e4a52:0x5f93b0,skin:i===2?0x8a6448:0xc9a98d,hair:i===0?0x2a2018:0x6a5a40}),path:[],speed:6,running:false,ph:i*1.3,onDone:null,wait:0}));
const guards=[0,1].map(i=>({p:person({top:0x1d2634,bottom:0x151b25,cap:0x10151d,skin:i?0xbf9a80:0xc9a98d}),path:[],speed:5.0,running:false,ph:i*2.1,onDone:null,wait:0,atFence:false}));
function moveActor(a,dt){
  if(a.wait>0){ a.wait-=dt; return; }
  if(!a.path.length){ a.running=false; return; }
  const w=a.path[0], g=a.p.g;
  const dx=w.x-g.position.x, dz=w.z-g.position.z, d=Math.hypot(dx,dz), step=a.speed*dt;
  a.running=true;
  if(d<=step){ g.position.x=w.x; g.position.z=w.z; a.path.shift(); if(!a.path.length){ a.running=false; if(a.onDone) a.onDone(); } }
  else { g.position.x+=dx/d*step; g.position.z+=dz/d*step; g.rotation.y=Math.atan2(dx,dz); }
}
function animRun(a){
  const p=a.p, s=Math.sin(T*13+a.ph);
  p.legL.rotation.x=s*0.95; p.legR.rotation.x=-s*0.95;
  p.armL.rotation.x=-s*0.85; p.armR.rotation.x=s*0.85;
  p.torso.rotation.x=0.12; p.g.position.y=Math.abs(s)*0.06;
}

/* ---------- audio ---------- */
const OPT={sens:1,vol:0.75,inv:false};
try{ const o=JSON.parse(localStorage.getItem('tlwh_opts')||'{}'); if(typeof o.sens==='number') OPT.sens=Math.min(2.5,Math.max(0.3,o.sens)); if(typeof o.vol==='number') OPT.vol=Math.min(1,Math.max(0,o.vol)); OPT.inv=!!o.inv; }catch(e){}
let AC=null,master=null,noiseBuf=null,droneG=null,windG=null,alarmG=null,alarmOsc=null,engG=null,engF=null,engO1=null,engO2=null,distCurve=null;
function initAudio(){
  if(AC) return;
  const Ctx=window.AudioContext||window.webkitAudioContext; if(!Ctx) return;
  AC=new Ctx();
  master=AC.createGain(); master.gain.value=OPT.vol;
  const comp=AC.createDynamicsCompressor(); master.connect(comp); comp.connect(AC.destination);
  noiseBuf=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);
  const d=noiseBuf.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
  distCurve=new Float32Array(256); for(let i=0;i<256;i++){ const x=i/128-1; distCurve[i]=Math.tanh(x*4); }
  droneG=AC.createGain(); droneG.gain.value=0.0; droneG.connect(master);
  const lp=AC.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=170; lp.connect(droneG);
  [49,49.6,73.4].forEach((f,i)=>{ const o=AC.createOscillator(); o.type=i<2?'sawtooth':'triangle'; o.frequency.value=f; const g=AC.createGain(); g.gain.value=i<2?0.5:0.3; o.connect(g); g.connect(lp); o.start(); });
  windG=AC.createGain(); windG.gain.value=0;
  const wf=AC.createBiquadFilter(); wf.type='bandpass'; wf.frequency.value=380; wf.Q.value=0.6;
  const ws=AC.createBufferSource(); ws.buffer=noiseBuf; ws.loop=true; ws.connect(wf); wf.connect(windG); windG.connect(master); ws.start();
  const lfo=AC.createOscillator(); lfo.frequency.value=0.13; const lg=AC.createGain(); lg.gain.value=180; lfo.connect(lg); lg.connect(wf.frequency); lfo.start();
  alarmG=AC.createGain(); alarmG.gain.value=0;
  const af=AC.createBiquadFilter(); af.type='lowpass'; af.frequency.value=1500;
  alarmOsc=AC.createOscillator(); alarmOsc.type='square'; alarmOsc.frequency.value=720; alarmOsc.connect(af); af.connect(alarmG); alarmG.connect(master); alarmOsc.start();
  engG=AC.createGain(); engG.gain.value=0; engF=AC.createBiquadFilter(); engF.type='lowpass'; engF.frequency.value=300;
  engO1=AC.createOscillator(); engO1.type='sawtooth'; engO1.frequency.value=36;
  engO2=AC.createOscillator(); engO2.type='sawtooth'; engO2.frequency.value=19;
  engO1.connect(engF); engO2.connect(engF); engF.connect(engG); engG.connect(master); engO1.start(); engO2.start();
}
function bus(pan,vol){
  const g=AC.createGain(); g.gain.value=vol;
  if(AC.createStereoPanner){ const p=AC.createStereoPanner(); p.pan.value=clamp(pan||0,-1,1); g.connect(p); p.connect(master); } else g.connect(master);
  return g;
}
function noise(dur,type,f0,f1,q,vol,pan,delay){
  if(!AC||vol<0.005) return;
  const t=AC.currentTime+(delay||0);
  const s=AC.createBufferSource(); s.buffer=noiseBuf; s.loop=true;
  const f=AC.createBiquadFilter(); f.type=type; f.Q.value=q;
  f.frequency.setValueAtTime(f0,t); f.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
  const g=AC.createGain(); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+0.012); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  s.connect(f); f.connect(g); g.connect(bus(pan,1)); s.start(t,Math.random()*1.4); s.stop(t+dur+0.05);
}
function tone(type,f0,f1,dur,vol,pan,delay,dist){
  if(!AC||vol<0.005) return;
  const t=AC.currentTime+(delay||0);
  const o=AC.createOscillator(); o.type=type;
  o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
  const g=AC.createGain(); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+0.012); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  let n=o; if(dist){ const w=AC.createWaveShaper(); w.curve=distCurve; o.connect(w); n=w; }
  n.connect(g); g.connect(bus(pan,1)); o.start(t); o.stop(t+dur+0.05);
}
function sfxStep(grass){ noise(0.09,'bandpass',grass?420:300,grass?200:140,0.9,grass?0.1:0.16,0); }
function sfxClick(){ tone('square',1900,800,0.05,0.12,0); noise(0.05,'highpass',3000,3000,0.5,0.08,0); }
function sfxThud(vol,pan){ noise(0.35,'lowpass',260,90,0.8,0.45*vol,pan); tone('sine',95,38,0.3,0.5*vol,pan); }
function sfxCrash(vol,pan){ noise(0.7,'bandpass',2000,400,0.4,0.4*vol,pan); sfxThud(vol,pan); }
function sfxScream(vol,pan){
  if(!AC||vol<0.03) return;
  const t=AC.currentTime, dur=1.2+Math.random()*0.8;
  const o=AC.createOscillator(); o.type='sawtooth';
  const f=380+Math.random()*120;
  o.frequency.setValueAtTime(f,t); o.frequency.linearRampToValueAtTime(f*2,t+0.25); o.frequency.linearRampToValueAtTime(f*1.4,t+dur);
  const v=AC.createOscillator(); v.frequency.value=7+Math.random()*3; const vg=AC.createGain(); vg.gain.value=40; v.connect(vg); vg.connect(o.frequency); v.start(t); v.stop(t+dur+0.05);
  const w=AC.createWaveShaper(); w.curve=distCurve;
  const bp=AC.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=1300; bp.Q.value=1.1;
  const g=AC.createGain(); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol*0.5,t+0.08); g.gain.setValueAtTime(vol*0.5,t+dur-0.4); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(w); w.connect(bp); bp.connect(g); g.connect(bus(pan,1)); o.start(t); o.stop(t+dur+0.05);
  noise(dur*0.9,'bandpass',2600,1800,0.8,vol*0.22,pan);
}
function sfxShout(f0,vol,pan){
  if(!AC||vol<0.03) return;
  const t=AC.currentTime, dur=0.7;
  const o=AC.createOscillator(); o.type='sawtooth';
  o.frequency.setValueAtTime(f0,t); o.frequency.linearRampToValueAtTime(f0*1.25,t+0.2); o.frequency.linearRampToValueAtTime(f0*0.9,t+dur);
  const g=AC.createGain(); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol*0.35,t+0.05); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  [650,1150].forEach(fr=>{ const b=AC.createBiquadFilter(); b.type='bandpass'; b.Q.value=6; b.frequency.setValueAtTime(fr,t); b.frequency.linearRampToValueAtTime(fr*1.25,t+0.3); b.frequency.linearRampToValueAtTime(fr*0.85,t+dur); o.connect(b); b.connect(g); });
  g.connect(bus(pan,1)); o.start(t); o.stop(t+dur+0.05);
}
function sfxRattle(dur,vol,pan){
  if(!AC) return;
  const t=AC.currentTime;
  const s=AC.createBufferSource(); s.buffer=noiseBuf; s.loop=true;
  const f=AC.createBiquadFilter(); f.type='bandpass'; f.frequency.value=3400; f.Q.value=3;
  const g=AC.createGain(); g.gain.setValueAtTime(0,t);
  for(let i=0;i<dur*18;i++) g.gain.setValueAtTime(Math.random()*vol,t+i/18);
  g.gain.setValueAtTime(0,t+dur);
  s.connect(f); f.connect(g); g.connect(bus(pan,1)); s.start(t,Math.random()); s.stop(t+dur+0.05);
}
function sfxCreak(dur,vol){
  if(!AC) return;
  const t=AC.currentTime;
  const o=AC.createOscillator(); o.type='sawtooth'; o.frequency.setValueAtTime(70,t); o.frequency.linearRampToValueAtTime(130,t+dur*0.5); o.frequency.linearRampToValueAtTime(85,t+dur);
  const b=AC.createBiquadFilter(); b.type='bandpass'; b.frequency.value=420; b.Q.value=4;
  const g=AC.createGain(); g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(vol,t+0.2); g.gain.linearRampToValueAtTime(0.0001,t+dur);
  o.connect(b); b.connect(g); g.connect(bus(0,1)); o.start(t); o.stop(t+dur+0.05);
}
function sfxBeat(vol){ tone('sine',72,40,0.16,vol,0); tone('sine',64,38,0.18,vol*0.7,0,0.17); }
function sfxCrank(){ for(let i=0;i<9;i++){ tone('sawtooth',34,22,0.1,0.35,0,i*0.14,true); noise(0.08,'lowpass',500,200,0.6,0.15,0,i*0.14); } }
function setEngine(vol,rpm){
  if(!AC) return; const t=AC.currentTime;
  engG.gain.setTargetAtTime(vol,t,0.12);
  engO1.frequency.setTargetAtTime(30+rpm*80,t,0.1); engO2.frequency.setTargetAtTime(15+rpm*40,t,0.1);
  engF.frequency.setTargetAtTime(160+rpm*900,t,0.1);
}


