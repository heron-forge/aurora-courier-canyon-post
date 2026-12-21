'use strict';
/* scene.js: one painted frame — chase & cockpit cameras, fronts, PAPI, ribbons. */
/* ---------------- rendering one painted frame ---------------- */
function resize(){const dpr=Math.min(2,window.devicePixelRatio||1);
 canvas.width=Math.floor(innerWidth*dpr);canvas.height=Math.floor(innerHeight*dpr);
 gl.viewport(0,0,canvas.width,canvas.height)}
addEventListener('resize',resize);resize();
function render(){const L=W.L||LEVELS[0],t=G.time;
 const asp=canvas.width/canvas.height;
 let cam,look,up=[0,1,0];
 if(G.mode==='title'||G.mode==='results'){
  const z=-420+Math.sin(G.menuOrbit*.6)*160,cx=centerX(z);
  cam=[cx+Math.sin(G.menuOrbit)*120,128+Math.sin(t*.24)*12,z+170];
  look=[cx,52,z-320];
 }else if(G.view==='cockpit'&&G.mode==='playing'){
  const B=basis(G.yaw,G.pitch,G.roll*.85);
  cam=[G.pos[0]+B.f[0]*2.2+B.u[0]*1.7,G.pos[1]+B.f[1]*2.2+B.u[1]*1.7,G.pos[2]+B.f[2]*2.2+B.u[2]*1.7];
  if(G.shake>0){cam[0]+=(Math.random()-.5)*G.shake*1.2;cam[1]+=(Math.random()-.5)*G.shake*1.2}
  look=[cam[0]+B.f[0]*60,cam[1]+B.f[1]*60,cam[2]+B.f[2]*60];up=B.u;
 }else{cam=[...G.camPos];
  if(G.shake>0){cam[0]+=(Math.random()-.5)*G.shake*2.4;cam[1]+=(Math.random()-.5)*G.shake*2.4}
  const B=basis(G.yaw,G.pitch*.55,G.roll*.32);
  look=[G.pos[0]+B.f[0]*52,G.pos[1]+B.f[1]*52+5.5,G.pos[2]+B.f[2]*52];up=B.u}
 /* sky */
 gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.useProgram(SKYPROG);
 gl.bindBuffer(gl.ARRAY_BUFFER,skyBuf);
 const aP=gl.getAttribLocation(SKYPROG,'aP');gl.enableVertexAttribArray(aP);gl.vertexAttribPointer(aP,2,gl.FLOAT,false,0,0);
 const sky=L.sky.map(hex);
 gl.uniform3fv(SU.uC0,sky[0]);gl.uniform3fv(SU.uC1,sky[1]);gl.uniform3fv(SU.uC2,sky[2]);gl.uniform3fv(SU.uC3,sky[3]);
 const sp=L.sunPos;gl.uniform2f(SU.uSunP,clamp(sp[0]*1.15/Math.max(asp,.6),-1.1,1.1),sp[1]*1.15);
 gl.uniform3fv(SU.uSunC,hex(L.sun));gl.uniform1f(SU.uAsp,asp);gl.uniform1f(SU.uTime,t);
 gl.uniform1f(SU.uStars,(L.amb==='night'||L.amb==='storm')?1:.12);
 gl.uniform1f(SU.uAurora,L.amb==='storm'?1:L.amb==='night'?.55:.16);
 gl.uniform1f(SU.uFlash,G.flash);
 gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.disableVertexAttribArray(aP);
 /* world */
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 gl.useProgram(PROG);
 const mvp=mul(persp(1.02,asp,.6,2400),lookAt(cam,look,up));
 gl.uniformMatrix4fv(U.uMVP,false,mvp);
 const sl=Math.hypot(...L.sunPos);
 gl.uniform3f(U.uSun,L.sunPos[0]/sl,L.sunPos[1]/sl,L.sunPos[2]/sl);
 gl.uniform3fv(U.uCam,cam);gl.uniform3fv(U.uFog,hex(L.fog));
 gl.uniform1f(U.uFogD,L.fogD);gl.uniform3fv(U.uHemi,hex(L.hemi));
 gl.uniform1f(U.uTime,t);gl.uniform1f(U.uFlash,G.flash);
 gl.clearColor(...hex(L.fog),1);
 /* note: sky already painted; clear depth only */
 gl.clear(gl.DEPTH_BUFFER_BIT);
 if(W.ridges)for(const r of W.ridges)drawMesh(r,dynBuf);
 if(W.terr)drawMesh(W.terr,terrBuf,gl.DYNAMIC_DRAW);
 const m=new Mesh(),mt=new Mesh(); /* opaque, transparent */
 const pz=G.mode==='playing'?G.pos[2]:look[2];
 const near=(z,range)=>Math.abs(z-pz)<(range||900);
 /* runways: home strip + start strip with painted chevrons & windsock */
 for(const rz of[60,-L.len+80]){if(!near(rz,1100))continue;const cx=centerX(rz);
  m.abox(cx,2.6,rz,13,.5,95,hex('#4a3a52'));
  for(let i=-4;i<=4;i++)m.abox(cx,3.2,rz+i*19,1.1,.18,6,hex('#fff3d6'),.25);
  m.abox(cx-13.5,3.1,rz,.7,.3,95,hex('#ffd166'),.4);m.abox(cx+13.5,3.1,rz,.7,.3,95,hex('#ffd166'),.4);
  m.cyl(cx+19,2,rz-40,.3,17,6,INK);
  const wa=Math.sin(t*1.3)*.4;
  m.beam([cx+19,18.6,rz-40],[cx+19+Math.cos(wa)*7,17.8,rz-40+Math.sin(wa)*7],.75,hex('#f08a4b'),.3);
  for(let i=0;i<5;i++){m.sphere(cx-16,5,rz-70+i*35,.8,hex('#ffd98a'),1);m.sphere(cx+16,5,rz-70+i*35,.8,hex('#ffd98a'),1)}
  if(rz<0){const agl2=G.pos[1]-2,dist=Math.max(1,G.pos[2]-rz),glide=agl2/dist;
   for(let i=0;i<4;i++){const on=glide>.16+i*.07;
    m.sphere(cx-19+i*3.4,4.4,rz+34,1.05,hex(on?'#ffffff':'#ff5d5d'),1.2)}}}
 /* props with distance detail衰减: far props shrink to silhouettes */
 for(const p of W.props){const d=Math.abs(p.z-pz);if(d>950)continue;
  if(d>620&&p.kind!=='house'){const c=hex(L.tree);m.cone(p.x,p.y,p.z,3.4*p.sc,13*p.sc,5,c)}
  else drawProp(m,p,L,t)}
 /* depots: teal beacon + parcel stack + sign */
 for(const d of W.depots){if(!near(d.pos[2],1000))continue;const[x,y,z]=d.pos;
  m.abox(x,y+3,z,7,3,6,hex(L.wall));m.prism(x,y+6,z,8,3.4,7,hex('#2e86ab'));
  m.abox(x,y+10.6,z,3.4,1.1,.4,hex('#ffd98a'),.8);
  for(let i=0;i<3;i++)m.abox(x-5+i*2.6,y+1.2,z+6.5,1.1,1.1,1.1,hex('#c98a4b'));
  for(let i=0;i<3;i++){m.cyl(x+8.5,y,z-4+i*3.4,1.25,3.6,9,hex('#e4572e'),.35);
   m.cyl(x+8.5,y+3.6,z-4+i*3.4,1.3,.35,9,hex('#ffd166'),.8)}
  m.abox(x+8.5,y+8.6,z,4.6,1.5,.4,hex('#ffb35c'),.95); /* FUEL sign board */
  mt.cyl(x,y+8,z,4.6,52,12,hex('#7ee0d2'),.6,.08,true);
  m.ring(x,y+16,z,9,1,0,hex('#7ee0d2'),.9,.95)}
 /* drop targets: painted concentric rings + flag */
 for(const tg of W.targets){if(!near(tg.pos[2],1000))continue;const[x,y,z]=tg.pos;
  const cols=tg.done?['#7ee08a','#fff3d6','#7ee08a']:['#e4572e','#fff3d6','#e4572e'];
  m.disc(x,y+.25,z,26,hex(cols[0]),.25);m.disc(x,y+.45,z,17,hex(cols[1]),.25);m.disc(x,y+.65,z,8.5,hex(cols[2]),.4);
  m.cyl(x,y,z,.25,20,5,INK);
  const fw=Math.sin(t*3+x)*1.2;
  m.tri([x,y+20,z],[x+7,y+18.6+fw*.3,z],[x,y+17.2,z],hex('#ffd166'),.6);
  if(!tg.done)mt.cyl(x,y,z,2,64,8,hex('#ffd166'),.7,.09,true)}
 /* objective rings: golden, pulsing, ink-rimmed */
 W.rings.forEach((r,i)=>{if(!near(r.pos[2],1200))return;
  const o=objective(),isObj=o&&o.type==='ring'&&o.idx===i;
  const pulse=1+Math.sin(t*3+i)*.035,col=r.done?hex('#7ee08a'):isObj?hex('#ffd166'):hex('#f2b96e');
  m.ring(r.pos[0],r.pos[1],r.pos[2],r.r*pulse,1.02,0,INK,0);
  m.ring(r.pos[0],r.pos[1],r.pos[2]+.5,r.r*pulse,.8,0,col,isObj?.55:.3);
  for(let k=0;k<8;k++){const a=k/8*TAU+t*.7;
   m.sphere(r.pos[0]+Math.cos(a)*r.r*pulse,r.pos[1]+Math.sin(a)*r.r*pulse,r.pos[2]+.5,.85,col,1)}
  if(isObj)mt.cyl(r.pos[0],r.pos[1]-r.r,r.pos[2],1.6,150,8,hex('#ffd166'),.8,.14,true)});
 /* thermals: translucent column + rising spiral + wind ribbons */
 for(const th of W.thermals){if(!near(th.z,1050))continue;const gy=groundH(th.x,th.z);
  mt.cyl(th.x,gy,th.z,th.r*.8,190,14,hex('#fff3d6'),.28,.03,true);
  for(let i=0;i<26;i++){const f=((t*.14+i/26+th.phase)%1),a=f*TAU*3+th.phase;
   const rr=th.r*(.35+f*.45),yy=gy+6+f*175;
   mt.sphere(th.x+Math.cos(a)*rr,yy,th.z+Math.sin(a)*rr,1.5+f*2.2,hex('#ffe9b8'),.7,.34*(1-f))}
  for(let i=0;i<5;i++){const f=((t*.3+i/5)%1);
   mt.beam([th.x-th.r,gy+26+f*130,th.z],[th.x+th.r,gy+34+f*130,th.z+8],.5,hex('#ffffff'),.5,.3)}}
 /* three storm-front walls: dark gouache cloud, rain teeth, one calm lit gap */
 for(const fr of W.fronts){if(!near(fr.z,1250))continue;
  for(let i=0;i<26;i++){const fx=centerX(fr.z)-300+i*24+Math.sin(i*3.1+fr.ph)*9;
   if(Math.abs(fx-fr.gapX)<62)continue;
   const fy=86+Math.sin(i*1.7+t*.4+fr.ph)*26+((i*37)%40);
   mt.sphere(fx,fy,fr.z+Math.sin(i*2.3)*14,30+((i*29)%22),mixc(hex('#2c2444'),hex(L.sky[1]),.35),.12,.82,.62);
   mt.sphere(fx+10,fy-34,fr.z,22,mixc(hex('#3c3058'),hex(L.fog),.3),.1,.7,.7)}
  for(let i=0;i<40;i++){const fx=centerX(fr.z)-290+((i*61)%580);
   if(Math.abs(fx-fr.gapX)<56)continue;
   const fy=30+((i*47+t*60)%95);
   mt.beam([fx,fy,fr.z+6],[fx+4,fy-13,fr.z+6],.32,hex('#bcd9ee'),.65,.55)}
  mt.cyl(fr.gapX,0,fr.z,17,175,12,hex('#7ee0d2'),.8,.07,true);
  m.ring(fr.gapX,72,fr.z,24,1.1,0,hex('#7ee0d2'),.95,.9)}
 /* wind ribbons streaming down the canyon — the visible wind road */
 for(let i=0;i<34;i++){const s=((i*173+t*(26+W.L.wind*3))%(1050));
  const z=pz+120-s,x=centerX(z)+Math.sin(i*7.3)*86,y=44+((i*37)%76)+Math.sin(t*2+i)*3;
  const len=15+G.vel*.14;
  const onRoad=G.windRoad>0&&G.mode==='playing';
  mt.beam([x,y,z],[x+G.windPush*.5,y+2,z-len],onRoad?.85:.34,hex(onRoad?'#7ee0d2':'#ffffff'),onRoad?1.15:.55,onRoad?.8:.38)}
 /* wind-chime caskets: glowing box, bell, ribbon, halo */
 for(const c of W.caskets){if(c.taken||!near(c.pos[2],1100))continue;
  const bob=Math.sin(t*2.2+c.spin)*1.6,[x,y0,z]=c.pos,y=y0+bob,rot=t*1.4+c.spin;
  const bx=[Math.cos(rot),0,Math.sin(rot)],bz=[-Math.sin(rot),0,Math.cos(rot)];
  m.box([x,y,z],[2.5,2.5,2.5],bx,[0,1,0],bz,hex('#7a2e4d'),.25);
  m.box([x,y,z],[2.75,.8,2.75],bx,[0,1,0],bz,hex('#ffd166'),.85);
  m.box([x,y,z],[.8,2.75,2.75],bx,[0,1,0],bz,hex('#ffd166'),.85);
  m.sphere(x,y-3.6,z,1.25,hex('#ffb35c'),1.15,1,1.2);
  m.cone(x,y+2.5,z,2.6,2.6,8,hex('#e4572e'),.5);
  mt.ring(x,y,z,6.4+Math.sin(t*3+c.spin)*.7,.4,rot,hex('#ffd166'),1,.55);
  mt.cyl(x,y-46,z,1,92,8,hex('#ffd166'),.7,.08,true)}
 /* clouds: flat gouache puffs */
 for(const c of W.clouds){if(!near(c.z,1500))continue;
  const cx2=c.x+Math.sin(t*.02*c.drift+c.z)*18,col=mixc(hex(L.sky[3]),[1,1,1],.45);
  const shade=mixc(col,hex(L.sky[1]),.4);
  mt.sphere(cx2,c.y,c.z,c.sc*.85,shade,.04,.5,.46);
  mt.sphere(cx2-c.sc*.5,c.y+3,c.z+4,c.sc*.55,col,.06,.58,.48);
  mt.sphere(cx2+c.sc*.45,c.y+5,c.z-3,c.sc*.6,col,.06,.58,.48);
  mt.sphere(cx2,c.y+8,c.z,c.sc*.48,[1,1,1],.08,.62,.5)}
 /* birds: little ink chevrons */
 for(const b of W.birds){const s=(b.s+t*b.sp)%(L.len),z=-s;if(!near(z,800))continue;
  const x=centerX(z)+b.off+Math.sin(t+b.ph)*16,y=b.y+Math.sin(t*1.7+b.ph)*4,fl=Math.sin(t*9+b.ph)*1.6;
  m.beam([x,y,z],[x-3.4,y+fl,z+1.6],.3,INK);m.beam([x,y,z],[x+3.4,y+fl,z+1.6],.3,INK)}
 /* snow / rain / dust weather */
 if(L.amb==='snow'||L.amb==='storm'||L.amb==='desert'){
  const n=L.amb==='storm'?170:110,col=L.amb==='desert'?hex('#f2d49a'):[1,1,1];
  for(let i=0;i<n;i++){const fx=((i*97.3)%140)-70,fy=((i*57.7+t*(L.amb==='snow'?9:44))%90),fz=((i*131.9)%160)-80;
   const x=cam[0]+fx,y=cam[1]+45-fy,z=cam[2]+fz-30;
   mt.beam([x,y,z],[x+(L.amb==='storm'?3:0),y-(L.amb==='snow'?1.2:3.4),z],.14,col,.4,L.amb==='snow'?.85:.5)}}
 /* rival courier */
 if(G.mode==='playing'){const rp=rivalPos();
  const rYaw=Math.atan2(Math.cos(G.rivalS*.004+2)*.14,1)*.4;
  drawPlane(m,rp,rYaw,Math.sin(G.rivalS*.006)*.12,Math.sin(t*1.8)*.34,'#2e86ab','#7ee0d2',.96,t*26,false,G.rivalSlow>0?.7:0);
  if(G.rivalSlow>0)for(let i=0;i<5;i++)m.sphere(rp[0]+Math.sin(t*6+i*2)*4,rp[1]+3+Math.cos(t*5+i)*2,rp[2],.9,INK,.2);
  /* rival name pennant */
  m.tri([rp[0],rp[1]+6,rp[2]],[rp[0]+6,rp[1]+5,rp[2]],[rp[0],rp[1]+4,rp[2]],hex('#7ee0d2'),.7)}
 /* boss */
 if(G.boss&&G.boss.alive&&G.boss.active)drawBoss(m,G.boss,t);
 /* player plane (title: hero plane circling the canyon) */
 if(G.mode==='playing'){
  const paint=PAINTS[SAVE.paint];
  const blink=G.invuln>0&&Math.floor(t*14)%2===0;
  if(!blink&&G.view!=='cockpit')drawPlane(m,G.pos,G.yaw,G.pitch,G.roll,paint[0],paint[1],1,G.prop,G.parcel,G.itemFx.veil>0?.85:0);
  if(G.view==='cockpit'){const B=basis(G.yaw,G.pitch,G.roll*.85);
   const nose=[G.pos[0]+B.f[0]*9-B.u[0]*3.4,G.pos[1]+B.f[1]*9-B.u[1]*3.4,G.pos[2]+B.f[2]*9-B.u[2]*3.4];
   m.sphere(nose[0],nose[1],nose[2],1.5,hex(paint[0]),.25,1,.72); /* painted nose cowling */
   const pa=G.prop;for(let i=0;i<2;i++){const a=pa+i*Math.PI;
    m.beam(nose,[nose[0]+B.r[0]*Math.cos(a)*4.6+B.u[0]*Math.sin(a)*4.6,
     nose[1]+B.r[1]*Math.cos(a)*4.6+B.u[1]*Math.sin(a)*4.6,
     nose[2]+B.r[2]*Math.cos(a)*4.6+B.u[2]*Math.sin(a)*4.6],.3,INK)}}
  /* shield / veil bubble + thermal lift rings */
  if(G.shield>0)mt.sphere(G.pos[0],G.pos[1],G.pos[2],7.4,hex('#a8c4ee'),.8,.2);
  if(G.itemFx.veil>0)mt.sphere(G.pos[0],G.pos[1],G.pos[2],8.6,hex('#7ef0a8'),.9,.16);
  if(G.thermalIn)for(let i=0;i<3;i++){const f=((t*1.4+i/3)%1);
   mt.ring(G.pos[0],G.pos[1]-6+f*13,G.pos[2],5+f*7,.4,0,hex('#ffe9b8'),.9,.5*(1-f))}
  /* snapped blob shadow (texel-snapped to a 2 m grid: no swimming) */
  const sx=Math.round(G.pos[0]/2)*2,sz=Math.round(G.pos[2]/2)*2,sy=groundH(sx,sz);
  const hgt=clamp(1-(G.pos[1]-sy)/170,.12,.8);
  mt.disc(sx,sy+1.1,sz,7.5,INK,0,hgt*.5)}
 else{const z=-420+Math.sin(G.menuOrbit*.6)*160,cx=centerX(z);
  const hp=[cx-58+Math.sin(t*.32)*30,86+Math.sin(t*.8)*7,z-40+Math.cos(t*.32)*24];
  drawPlane(m,hp,Math.cos(t*.32)*.9,Math.sin(t*.8)*.1,-.55,PAINTS[SAVE.paint][0],PAINTS[SAVE.paint][1],1.25,t*24,true,.15)}
 /* parcels, projectiles, particles */
 for(const p of G.parcels){m.abox(p.pos[0],p.pos[1],p.pos[2],1.05,1.05,1.05,hex('#c98a4b'));
  m.abox(p.pos[0],p.pos[1],p.pos[2],1.18,.3,1.18,hex('#e4572e'),.2)}
 for(const p of G.projectiles){m.sphere(p.pos[0],p.pos[1],p.pos[2],p.r,hex(p.col),p.foe?1.1:.3);
  mt.beam(p.pos,[p.pos[0]-p.vel[0]*.05,p.pos[1]-p.vel[1]*.05,p.pos[2]-p.vel[2]*.05],p.r*.55,hex(p.col),.7,.5)}
 for(const p of G.particles){const f=1-p.t/p.life;
  mt.sphere(p.pos[0],p.pos[1],p.pos[2],p.size*(0.6+f*.7),p.col,.75,f*.85)}
 drawMesh(m,dynBuf);
 gl.depthMask(false);drawMesh(mt,dynBuf);gl.depthMask(true);
 return{cam,look,mvp}}
