'use strict';
/* FILE: js/18b-gfx.js  (Chapter8p graphics)
   Everything that makes the picture: multisampled render target, colour grade + bloom, sky dome with clouds and sun,
   sun shadows that follow the camera, and a one-time pass over new meshes (shadow flags, smooth texture filtering).
   It only READS the game's lighting (hemi, dirL, scene.fog, DAYK, FARK, outK, G.clk). The old code still decides the mood,
   this file decides how it is drawn. Loaded after 18-death-debug-loop.js and before 19-cinematic-start.js. */
const GFX=(function(){
  const GL2=renderer.capabilities.isWebGL2;
  let rt=null;
  /* ----- final pass -----
     Techniques of the PS2 era (see the SkyGfx notes): "radiosity" glow = bright parts only, blurred, added back;
     a colour filter that blends two colours from the top to the bottom of the screen; contrast; film grain. Written from scratch. */
  const FS_QUAD='varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }';
  const brightMat=new THREE.ShaderMaterial({uniforms:{tDiffuse:{value:null},uLimit:{value:0.62}},depthTest:false,depthWrite:false,vertexShader:FS_QUAD,
    fragmentShader:'uniform sampler2D tDiffuse; uniform float uLimit; varying vec2 vUv; void main(){ vec3 c=texture2D(tDiffuse,vUv).rgb; gl_FragColor=vec4(clamp(c*2.0-vec3(uLimit*2.0),0.0,1.0),1.0); }'});
  const blurU={tDiffuse:{value:null},uDir:{value:new THREE.Vector2(1,0)}};
  const blurMat=new THREE.ShaderMaterial({uniforms:blurU,depthTest:false,depthWrite:false,vertexShader:FS_QUAD,
    fragmentShader:'uniform sampler2D tDiffuse; uniform vec2 uDir; varying vec2 vUv; void main(){ vec3 c=texture2D(tDiffuse,vUv).rgb*0.2270; c+=(texture2D(tDiffuse,vUv+uDir*1.3846).rgb+texture2D(tDiffuse,vUv-uDir*1.3846).rgb)*0.3162; c+=(texture2D(tDiffuse,vUv+uDir*3.2308).rgb+texture2D(tDiffuse,vUv-uDir*3.2308).rgb)*0.0703; gl_FragColor=vec4(c,1.0); }'});
  const U={tDiffuse:{value:null},tGlow:{value:null},uDay:{value:0},uTint:{value:0},uTime:{value:0},uRes:{value:new THREE.Vector2(1,1)},uTop:{value:new THREE.Vector3(1,1,1)},uBot:{value:new THREE.Vector3(1,1,1)},uGlow:{value:0.55}};
  const gradeMat=new THREE.ShaderMaterial({
    uniforms:U, depthTest:false, depthWrite:false, vertexShader:FS_QUAD,
    fragmentShader:[
      'uniform sampler2D tDiffuse,tGlow; uniform float uDay,uTint,uTime,uGlow; uniform vec2 uRes; uniform vec3 uTop,uBot; varying vec2 vUv;',
      'float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }',
      'void main(){',
      '  vec3 c=texture2D(tDiffuse,vUv).rgb;',
      '  c+=texture2D(tGlow,vUv).rgb*uGlow;',
      '  float l=dot(c,vec3(0.299,0.587,0.114));',
      '  c=mix(vec3(l),c,1.0-0.12*uDay);',
      '  vec3 filt=mix(uBot,uTop,vUv.y); c*=filt;',                                  /* colour filter, top to bottom */
      '  c=c*(1.0-0.08*uDay)+0.08*uDay*vec3(0.78,0.74,0.66);',                      /* hazy lifted blacks */
      '  c*=mix(vec3(1.0),vec3(1.12,0.95,0.78),uTint*0.7);',
      '  c=(c-0.5)*(1.07+0.06*uDay)+0.5;',                                           /* contrast */
      '  vec2 q=vUv-0.5; c*=1.0-dot(q,q)*0.5;',
      '  c+=(hash(vUv*uRes+fract(uTime))-0.5)*0.03;',                                /* grain */
      '  gl_FragColor=vec4(clamp(c,0.0,1.0),1.0);',
      '}'].join('\n')
  });
  const quadScene=new THREE.Scene(), quadCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),gradeMat); quad.frustumCulled=false; quadScene.add(quad);
  let rtG1=null, rtG2=null;
  function resize(w,h){
    if(rt) rt.dispose(); if(rtG1) rtG1.dispose(); if(rtG2) rtG2.dispose();
    rt=new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,samples:GL2?4:0});
    const gw=Math.max(8,w>>2), gh=Math.max(8,h>>2), o={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,depthBuffer:false};
    rtG1=new THREE.WebGLRenderTarget(gw,gh,o); rtG2=new THREE.WebGLRenderTarget(gw,gh,o);
    U.uRes.value.set(w,h); blurU.uDir.value.set(1/gw,0); GFX_GW=gw; GFX_GH=gh;
  }
  let GFX_GW=8, GFX_GH=8;
  function glow(){
    quad.material=brightMat; brightMat.uniforms.tDiffuse.value=rt.texture; renderer.setRenderTarget(rtG1); renderer.render(quadScene,quadCam);
    for(let i=0;i<2;i++){
      quad.material=blurMat; blurU.tDiffuse.value=rtG1.texture; blurU.uDir.value.set(1.5/GFX_GW,0); renderer.setRenderTarget(rtG2); renderer.render(quadScene,quadCam);
      blurU.tDiffuse.value=rtG2.texture; blurU.uDir.value.set(0,1.5/GFX_GH); renderer.setRenderTarget(rtG1); renderer.render(quadScene,quadCam);
    }
    quad.material=gradeMat;
  }

  /* ----- sky dome ----- */
  const SU={uHor:{value:new THREE.Color()},uZen:{value:new THREE.Color()},uSun:{value:new THREE.Vector3(0,1,0)},uSunCol:{value:new THREE.Color(1,0.9,0.7)},
            uDay:{value:0},uCloud:{value:0},uTime:{value:0}};
  const skyMat=new THREE.ShaderMaterial({
    uniforms:SU, side:THREE.BackSide, depthWrite:false, depthTest:false, fog:false,
    vertexShader:'varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader:[
      'uniform vec3 uHor,uZen,uSun,uSunCol; uniform float uDay,uCloud,uTime; varying vec3 vD;',
      'float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }',
      'float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }',
      'float fbm(vec2 p){ float a=0.5,s=0.0; for(int i=0;i<5;i++){ s+=a*vn(p); p=p*2.03+vec2(7.1,3.3); a*=0.5; } return s; }',
      'void main(){',
      '  vec3 d=normalize(vD); float h=clamp(d.y,0.0,1.0);',
      '  vec3 col=mix(uHor,uZen,pow(h,0.5));',
      '  col=mix(uHor,col,smoothstep(-0.05,0.12,d.y)); if(d.y<0.0) col=uHor;',
      '  float sd=max(dot(d,normalize(uSun)),0.0);',
      '  col+=uSunCol*(pow(sd,900.0)*3.0+pow(sd,24.0)*0.30+pow(sd,4.0)*0.10)*uDay;',
      '  if(d.y>0.01&&uCloud>0.0){',
      '    vec2 uv=d.xz/(d.y+0.18)*1.5+vec2(uTime*0.012,uTime*0.004);',
      '    float n=fbm(uv); float cl=smoothstep(0.46,0.74,n)*uCloud*smoothstep(0.01,0.2,d.y);',
      '    float lit=clamp(0.55+0.7*(n-0.5)+0.3*pow(sd,3.0),0.0,1.0);',
      '    vec3 cc=mix(uHor*0.62+vec3(0.07,0.08,0.11),mix(uHor,vec3(1.0),0.7)*1.04+uSunCol*0.06,lit);',
      '    col=mix(col,cc,cl*0.9);',
      '  }',
      '  gl_FragColor=vec4(col,1.0);',
      '}'].join('\n')
  });
  const sky=new THREE.Mesh(new THREE.SphereGeometry(210,24,16),skyMat);
  sky.frustumCulled=false; sky.renderOrder=-100; scene.add(sky);

  /* ----- sun and shadows ----- */
  dirL.castShadow=true;
  dirL.shadow.mapSize.set(2048,2048);
  const sc=dirL.shadow.camera; sc.left=-46; sc.right=46; sc.top=46; sc.bottom=-46; sc.near=1; sc.far=190;
  dirL.shadow.bias=-0.0004; dirL.shadow.normalBias=0.04;
  scene.add(dirL.target);
  const sunDir=new THREE.Vector3(), dayDir=new THREE.Vector3(), nightDir=new THREE.Vector3(-0.35,0.8,0.5).normalize(), fwd=new THREE.Vector3();
  const tmpC=new THREE.Color(), zenMul=new THREE.Color(0.52,0.70,1.05), zenNight=new THREE.Color(0x05080f);
  const SUNCOL_DAY=new THREE.Color(1.0,0.86,0.62), SUNCOL_DUSK=new THREE.Color(1.0,0.62,0.34);

  /* ----- one time pass over new meshes ----- */
  function prep(){
    scene.traverse(m=>{
      if(!m.isMesh||m.userData.gfx||m===sky) return;
      m.userData.gfx=1;
      const mats=Array.isArray(m.material)?m.material:[m.material];
      const mt=mats[0]; if(!mt) return;
      mats.forEach(x=>{
        const t=x&&x.map;
        if(t&&t.magFilter===THREE.NearestFilter&&!(t.userData&&t.userData.keep)){
          t.magFilter=THREE.LinearFilter; t.minFilter=THREE.LinearMipmapLinearFilter; t.generateMipmaps=true; t.anisotropy=MAXANISO; t.needsUpdate=true;
        }
      });
      const basic=mt.isMeshBasicMaterial, ghost=mt.transparent||mt.opacity<1;
      m.receiveShadow=!basic;
      let cast=!ghost&&!(basic&&mt.fog===false);
      if(cast){ const g=m.geometry; if(!g.boundingSphere) g.computeBoundingSphere(); if(g.boundingSphere&&g.boundingSphere.radius*Math.max(m.scale.x,m.scale.y,m.scale.z)>70) cast=false; }
      m.castShadow=cast;
    });
  }
  let seen=-1, tick=0;

  function frame(now){
    const dk=typeof DAYK==='number'?DAYK:0, fk=typeof FARK==='number'?FARK:0, ok=typeof outK==='number'?outK:0;
    const t=now/1000;
    if(scene.children.length!==seen||++tick>=45){ seen=scene.children.length; tick=0; prep(); }

    /* sun direction from the game clock when it runs, otherwise a fixed late morning / evening */
    const clkOn=G.nights>=1&&G.rented;
    const hour=clkOn?G.clk/60:(fk>0.5?17.6:10.4);
    const ang=clamp((hour-6)/12,0,1)*Math.PI;
    dayDir.set(-Math.cos(ang)*0.95,Math.max(0.22,Math.sin(ang)),0.42).normalize();
    sunDir.copy(nightDir).lerp(dayDir,sstep(dk*1.4)).normalize();

    camera.getWorldDirection(fwd);
    const tx=Math.round((camera.position.x+fwd.x*16)*4)/4, tz=Math.round((camera.position.z+fwd.z*16)*4)/4;
    dirL.target.position.set(tx,0,tz); dirL.target.updateMatrixWorld();
    dirL.position.set(tx+sunDir.x*80,sunDir.y*80,tz+sunDir.z*80);

    /* sky follows the camera; its horizon is the fog colour so distant things melt into it */
    sky.position.copy(camera.position);
    SU.uHor.value.copy(scene.fog.color);
    tmpC.copy(scene.fog.color).multiply(zenMul); tmpC.lerp(zenNight,0.55*(1-dk));
    SU.uZen.value.copy(tmpC);
    SU.uSun.value.copy(sunDir);
    SU.uSunCol.value.copy(SUNCOL_DAY).lerp(SUNCOL_DUSK,fk);
    SU.uDay.value=dk; SU.uCloud.value=dk>0.02?0.95*dk*(1-0.25*fk):0; SU.uTime.value=t;

    const wantShadow=dirL.intensity>0.08&&ok>0.25;
    if(wantShadow) renderer.shadowMap.needsUpdate=true;

    /* the old code sets flat, ambient heavy light; in full daylight give the sun more weight so shadows read */
    const h0=hemi.intensity, d0=dirL.intensity, outdoorDay=dk*ok;
    hemi.intensity=h0*(1-0.30*outdoorDay); dirL.intensity=d0*(1+0.75*outdoorDay);

    if(typeof RIG!=='undefined') RIG.sync();
    renderer.setRenderTarget(rt); renderer.render(scene,camera);
    hemi.intensity=h0; dirL.intensity=d0;
    glow();
    renderer.setRenderTarget(null);
    /* colour filter: daytime sky end is a little blue-white, ground end a little warm; dusk warms both */
    U.uTop.value.set(lerp(1.0,1.0,dk)+0.0,lerp(1.0,1.02,dk),lerp(1.0,1.08,dk)).lerp(new THREE.Vector3(1.1,0.98,0.85),fk*0.7);
    U.uBot.value.set(lerp(1.0,1.08,dk),lerp(1.0,1.02,dk),lerp(1.0,0.9,dk)).lerp(new THREE.Vector3(1.12,0.96,0.8),fk*0.7);
    U.uGlow.value=lerp(0.45,0.7,dk);
    U.tDiffuse.value=rt.texture; U.tGlow.value=rtG1.texture; U.uDay.value=dk; U.uTint.value=fk; U.uTime.value=t;
    renderer.render(quadScene,quadCam);
  }
  resize(ZRES.value.x,ZRES.value.y);
  return {frame:frame,resize:resize,sky:sky,prep:prep};
})();
