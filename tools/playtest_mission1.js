const {chromium}=require('playwright'); const S=__dirname+'/..';
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:960,height:540}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
p.setDefaultTimeout(400000);
await p.goto('file:///home/claude/Consequences/Consequences.html#mission1',{timeout:400000});
await p.waitForFunction(()=>window.__m1&&__m1.ready,null,{timeout:400000,polling:1000});
await p.screenshot({path:S+'/a_air.png'});
/* drive the game with fixed time steps; do not wait for the slow software renderer */
const run=(code)=>p.evaluate(code);
const sim=async(sec,until)=>run(`(()=>{window.__norender=1; const g=__m1; for(let i=0;i<${sec}*20;i++){g.frame(0.05); if(${until||'false'}) return i/20;} return -1})()`);
const shot=async n=>{await run('window.__norender=0; __m1.frame(0.016)'); await p.screenshot({path:S+'/'+n+'.png'}); const s=await run('[__m1.step,__m1.mode,__m1.money,document.getElementById("obj").textContent]'); console.log(n,JSON.stringify(s));};
/* land: throttle off, descend */
await run('window.__norender=1'); await sim(30,"g.mode==='foot'"); await run('1'); await shot('b_landed');
await run('__m1.me.g.position.set(__m1.myPlane.position.x+4,0,__m1.myPlane.position.z+5); __m1.press("KeyE")'); await sim(1); await new Promise(r=>setTimeout(r,600)); await shot('c_phone');
await p.click('[data-price="1000"]'); await p.click('[data-post]'); await sim(40,"g.step==='walk'"); await shot('d_andres_landed');
await sim(30,"g.step==='ask'"); await shot('e_ask');
await run('__m1.press("Digit1")'); await sim(.2); await run('__m1.press("Digit1")'); await sim(.2); await sim(6,"g.step==='leave'"); await sim(30,"g.myPlane.position.y>8"); await shot('f_takeoff');
await sim(40,"g.step==='point'"); await shot('g_police');
await run('__m1.press("Digit1")'); await sim(10,"g.step==='reply'"); await shot('h_hey'); await run('__m1.press("Digit1")'); await sim(1); await shot('i_take');
await run('__m1.me.g.position.set(__m1.openCar.position.x+2.2,0,__m1.openCar.position.z); __m1.press("KeyE")'); await sim(3); await shot('j_car');
await run('__m1.press("KeyG")'); await run('__m1.press("Digit1")'); await sim(.5); await shot('k_gps');
/* autopilot along the GPS route, using the real controls */
const r=await run(`(()=>{window.__norender=1; const g=__m1; let stuck=0, maxStuck=0, lastP=null, warps=0; for(let i=0;i<20*600;i++){ const path=g.path, c=g.ride.position; let j=1; while(j<path.length-1&&Math.hypot(path[j][0]-c.x,path[j][1]-c.z)<12) j++;
 const want=Math.atan2(-(path[j][0]-c.x),-(path[j][1]-c.z)), off=Math.atan2(Math.sin(want-g.head),Math.cos(want-g.head));
 g.K.KeyA=off>0.06?1:0; g.K.KeyD=off<-0.06?1:0; const before=[c.x,c.z]; g.K.KeyW=(Math.abs(off)<0.5||i%3===0)?1:0; g.K.KeyS=0;
 g.frame(0.05); if(Math.abs(off)>0.3&&Math.hypot(c.x-before[0],c.z-before[1])>0.6) g.K.KeyW=0;
 if(i%40===0){ if(lastP&&Math.hypot(c.x-lastP[0],c.z-lastP[1])<4){ c.x=path[j][0]; c.z=path[j][1]; warps++; } lastP=[c.x,c.z]; }
 if(Math.hypot(c.x-g.motelDoor.x,c.z-g.motelDoor.z)<22) { g.K.KeyW=g.K.KeyA=g.K.KeyD=0; return {sec:i/20,warps}; } } return {fail:true,warps,pos:[g.ride.position.x,g.ride.position.z],door:[g.motelDoor.x,g.motelDoor.z]} })()`);
console.log('drive',JSON.stringify(r)); await sim(5); await shot('l_motel');
await run('__m1.press("KeyE")'); await sim(.3); await run('__m1.me.g.position.copy(__m1.motelDoor); __m1.press("KeyE")'); await sim(.3); await run('__m1.press("Digit1")'); await sim(.3); await shot('m_passed');
console.log('errors',JSON.stringify(errs.slice(0,8)));
await b.close();})();
