const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const S=path.resolve(__dirname,'..'), J=S+'/npm/node_modules/three';
(async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:600,height:400}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route('http://x.test/**',r=>{let u=decodeURIComponent(new URL(r.request().url()).pathname.slice(1));
 if(u==='')return r.fulfill({body:'<body style="margin:0">',contentType:'text/html'});
 r.fulfill({body:fs.readFileSync(S+'/'+u)});});
await p.goto('http://x.test/');
const L=J+'/examples/js/';
for(const f of [J+'/build/three.min.js',L+'libs/fflate.min.js',L+'curves/NURBSUtils.js',L+'curves/NURBSCurve.js',L+'loaders/FBXLoader.js',L+'loaders/GLTFLoader.js',L+'exporters/GLTFExporter.js',L+'utils/BufferGeometryUtils.js']) await p.addScriptTag({path:f});
const list=[];for(const d of fs.readdirSync(S+'/m')){const full=S+'/m/'+d;
 if(d.endsWith('.glb'))list.push([d.slice(0,-4),'m/'+d,null]);
 else{const walk=x=>fs.statSync(x).isDirectory()?fs.readdirSync(x).flatMap(y=>walk(x+'/'+y)):[x];const fl=walk(full);const fbx=fl.find(f=>f.endsWith('.fbx'));list.push([d,path.relative(S,fbx),path.relative(S,fbx.replace('.fbx','.png'))]);}}
for(const [name,src,tex] of list){
 const r=await p.evaluate(async([src,tex])=>{
  let obj;
  if(src.endsWith('.glb')) obj=(await new Promise((o,n)=>new THREE.GLTFLoader().load('http://x.test/'+src,o,undefined,n))).scene;
  else obj=await new Promise((o,n)=>new THREE.FBXLoader().load('http://x.test/'+src,o,undefined,n));
  let map=null; if(tex){map=await new Promise(o=>new THREE.TextureLoader().load('http://x.test/'+tex,o));}
  obj.updateMatrixWorld(true);
  const out=new THREE.Group();let tris=0;
  obj.traverse(o=>{if(!o.isMesh)return;let g=o.geometry.clone();g.applyMatrix4(o.matrixWorld);
   for(const k of Object.keys(g.attributes)) if(!['position','normal','uv'].includes(k)) g.deleteAttribute(k);
   g.morphAttributes={};g.clearGroups();g=THREE.BufferGeometryUtils.mergeVertices(g);
   const om=[].concat(o.material)[0];const t=map||om.map;if(t){t.format=THREE.RGBFormat;t.encoding=THREE.sRGBEncoding;}
   out.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:t,roughness:.75,metalness:.05})));tris+=g.index.count/3;});
  const bb=new THREE.Box3().setFromObject(out),s=bb.getSize(new THREE.Vector3()),c=bb.getCenter(new THREE.Vector3());
  const glb=await new Promise(o=>new THREE.GLTFExporter().parse(out,o,{binary:true,maxTextureSize:2048}));
  // previews: 3/4, side(+x), top
  const R=window.R||(window.R=new THREE.WebGLRenderer({preserveDrawingBuffer:true,antialias:true}));R.setSize(300,240);R.outputEncoding=THREE.sRGBEncoding;
  const sc=new THREE.Scene();sc.background=new THREE.Color(0x8899aa);sc.add(new THREE.HemisphereLight(0xffffff,0x555555,1.2));sc.add(out);
  const m=Math.max(s.x,s.y,s.z),cam=new THREE.OrthographicCamera(-m*.65,m*.65,m*.52,-m*.52,-m*10,m*10);
  const c2=document.createElement('canvas');c2.width=900;c2.height=240;const x=c2.getContext('2d');
  [[1,.6,1],[1,0,0],[0,1,.001]].forEach((v,i)=>{cam.position.set(c.x+v[0]*m,c.y+v[1]*m,c.z+v[2]*m);cam.lookAt(c);R.render(sc,cam);x.drawImage(R.domElement,i*300,0);});
  let bin='';const u=new Uint8Array(glb);for(let i=0;i<u.length;i+=32768)bin+=String.fromCharCode.apply(null,u.subarray(i,i+32768));
  return {tris,size:[s.x,s.y,s.z].map(v=>+v.toFixed(2)),glb:btoa(bin),png:c2.toDataURL()};
 },[src,tex]);
 fs.writeFileSync(S+'/glb/'+name+'.glb',Buffer.from(r.glb,'base64'));fs.writeFileSync(S+'/glb/'+name+'.png',Buffer.from(r.png.split(',')[1],'base64'));
 console.log(name,r.tris,r.size.join('x'),(r.glb.length*.75/1e6).toFixed(1)+'MB');
}
await b.close();})();
