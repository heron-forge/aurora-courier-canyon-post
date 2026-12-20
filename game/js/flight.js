'use strict';
/* flight.js: wind-road fuel economy, thermals, fronts, collisions, rival, boss. */
/* ---------------- flight model: energy, thermals, wind, bounce ---------------- */
function rivalPos(){const s=G.rivalS,z=-s;return[centerX(z)+Math.sin(s*.004+2)*34,66+Math.sin(s*.006)*16,z]}
function update(dt){G.time+=dt;
 if(G.mode==='title'||G.mode==='results'){G.menuOrbit+=dt*.05;return}
 if(G.mode!=='playing')return;
 const slow=G.slowmo>0?.45:1;if(G.slowmo>0)G.slowmo-=dt;
 G.playT+=dt;const L=W.L;
 for(const k in G.itemFx)if(G.itemFx[k]>0)G.itemFx[k]-=dt;
 if(G.invuln>0)G.invuln-=dt;if(G.fireCd>0)G.fireCd-=dt;if(G.shake>0)G.shake=Math.max(0,G.shake-dt*1.8);
 if(G.flash>0)G.flash=Math.max(0,G.flash-dt*2.2);
 /* --- steering input (keys / drag / demo autopilot) --- */
 let turn=0,climb=0,boosting=false;
 if(G.demo){const tgt=objTarget()||[centerX(G.pos[2]-300),70,G.pos[2]-300];
  const dx=tgt[0]-G.pos[0],dy=tgt[1]-G.pos[1],dz=tgt[2]-G.pos[2];
  let wantYaw=Math.atan2(dx,-dz);let dyaw=wantYaw-G.yaw;
  while(dyaw>Math.PI)dyaw-=TAU;while(dyaw<-Math.PI)dyaw+=TAU;
  turn=clamp(dyaw*1.6,-1,1);
  const wantPitch=clamp(Math.atan2(dy,Math.hypot(dx,dz)),-.42,.45);
  climb=clamp((wantPitch-G.pitch)*2.4,-1,1);
  boosting=Math.abs(dyaw)<.25&&G.boost>.35&&G.fuel>35;
  const o=objective();
  if(o&&o.type==='drop'&&G.parcel){const t=W.targets[o.idx].pos;
   if(Math.hypot(G.pos[0]-t[0],G.pos[2]-t[2])<46)dropParcel()}
  if(G.item>=0&&Math.random()<dt*.25)useItem();
  if(G.boss&&G.boss.active&&G.boss.alive&&Math.random()<dt*1.6)fire();
  const fo=objective();
  if(fo&&fo.type==='finish'){G.gear=true;G.flap=2;G.throttle=.55}else{G.throttle=.9}
 }else{
  if(keys['arrowleft']||keys['a'])turn-=1;if(keys['arrowright']||keys['d'])turn+=1;
  if(keys['arrowup']||keys['w'])climb+=1;if(keys['arrowdown']||keys['s'])climb-=1;
  if(dragSteer){turn+=dragSteer.x;climb+=dragSteer.y}
  boosting=!!(keys['shift']||keys['touch_boost'])}
 const agility=(1+SAVE.up.wings*.14)*(0.55+G.dmg.wing/100*.45);
 turn+=(100-G.dmg.wing)*.0008; /* bent wing pulls */
 G.yaw+=turn*1.05*agility*dt*(G.vel<24?.7:1);
 G.yaw+=Math.sin(G.time*2.3)*(100-G.dmg.tail)*.00012; /* vague tail hunts */
 G.pitch=clamp(G.pitch+climb*1.25*agility*(0.6+G.dmg.tail/100*.4)*dt,-.62,.58);
 if(!climb)G.pitch=lerp(G.pitch,0,dt*.55);
 const targetRoll=clamp(-turn*.95,-1.15,1.15)+(G.rollAnim>0?Math.sin((1-G.rollAnim)*TAU)*G.rollDir*2.2:0);
 G.roll=lerp(G.roll,targetRoll,dt*5.5);
 if(G.rollAnim>0)G.rollAnim-=dt*1.15;
 /* --- energy: dive to speed, climb to slow, engine + boost --- */
 let maxV=(46+SAVE.up.engine*4+SAVE.up.prop*3)*(.55+.5*G.throttle)*(0.62+G.dmg.engine/100*.38)
  *(G.itemFx.tailwind>0?1.75:1)-(G.gear?4:0)-G.flap*3;
 if(G.fuel<=0)maxV=Math.min(maxV,26); /* dead engine: glide home on the wind */
 let accel=(maxV-G.vel)*.32-Math.sin(G.pitch)*26;
 const canBoost=boosting&&G.boost>0&&G.fuel>0;
 if(canBoost){accel+=30;G.boost=Math.max(0,G.boost-dt*.34)}
 else G.boost=Math.min(1,G.boost+dt*(G.thermalIn?.3:.11));
 G.vel=clamp(G.vel+accel*dt,13,96);
 const stallV=21-G.flap*(2.4+SAVE.up.flaps*.8)-SAVE.up.keel*1.1;
 G.stall=G.vel<stallV?1:0;if(G.stall)G.pitch=lerp(G.pitch,-.3,dt*2);
 /* --- wind: canyon ribbons, gusts, thermals --- */
 const gust=(Math.sin(G.time*.6+G.pos[2]*.004)*L.wind+Math.sin(G.time*1.7)*L.wind*.4)*(1-SAVE.up.vanes*.14)*(1-SAVE.up.trim*.1);
 G.windPush=gust;
 let lift=0;G.thermalIn=0;
 for(const th of W.thermals){const d=Math.hypot(G.pos[0]-th.x,G.pos[2]-th.z);
  if(d<th.r){lift+=th.str*(1+SAVE.up.sailcloth*.18)*(1-d/th.r);G.thermalIn=1}}
 if(G.itemFx.thermal>0)lift+=17;
 if(G.flap&&G.vel<40)lift+=G.flap*2.4*(1+SAVE.up.flaps*.25);
 /* --- THE WIND ROAD: our signature. Slipstream ribbons + thermals pay the fuel bill --- */
 const agl=G.pos[1]-groundH(G.pos[0],G.pos[2]);
 const onRibbon=Math.abs(G.pos[0]-centerX(G.pos[2]))<58&&agl<105&&Math.abs(((G.yaw+Math.PI)%TAU+TAU)%TAU-Math.PI)<.55;
 G.windRoad=G.thermalIn?2:onRibbon?1:0;
 let frontCore=0;
 for(const fr of W.fronts){const dz=G.pos[2]-fr.z;
  if(!fr.warned&&dz>0&&dz<300){fr.warned=true;AU.thunder();
   banner('⚠ STORM FRONT AHEAD','Calm gap on the '+(fr.gapSide<0?'west':'east')+' wall — detour, or punch the core and pay in fuel',3600)}
  if(Math.abs(dz)<46){const gapDist=Math.abs(G.pos[0]-fr.gapX);
   if(gapDist<58){if(!fr.passed){fr.passed=true;fr.threaded=true;G.gaps++;
     toast('≋ Through the gap!','The front lets its couriers pass — no fuel wasted',2600);addScore(250,'front gap!',G.pos)}}
   else{frontCore=1;
    if(!fr.passed&&dz<0){fr.passed=true;fr.core=true;G.cores++;
     toast('🌩 You punched the front','Fuel, shake and wing paid the toll',2600)}}}}
 const vane=1-SAVE.up.vanes*.16;
 if(frontCore){G.shake=Math.max(G.shake,.55*vane);
  G.pos[0]+=Math.sin(G.time*7.3)*22*vane*dt;G.vel=Math.max(17,G.vel-7*vane*dt);
  G.dmg.wing=Math.max(18,G.dmg.wing-dt*1.1*vane)}
 const baseBurn=.30*(.55+G.throttle)*(canBoost?2.0:1)*(1-SAVE.up.carb*.12)*(1+(100-G.dmg.engine)*.004);
 let burn=baseBurn*(G.thermalIn?0:G.windRoad?0.32:1)*(frontCore?1.9:1);
 G.fuelSaved+=Math.max(0,baseBurn-burn)*dt;
 if(G.thermalIn&&G.fuel<fuelCap()){const gain=Math.min(fuelCap()-G.fuel,.85*dt);
  G.fuel+=gain;G.thermalFuel+=gain} /* thermal dividend */
 G.fuel=Math.max(0,G.fuel-burn*dt);G.minFuel=Math.min(G.minFuel,G.fuel);
 if(G.fuel<25&&G.fuel>0&&!G.lowFuelWarned){G.lowFuelWarned=true;AU.tone(880,.3,'square',.12);
  toast('⛽ LOW FUEL','Ride a thermal or the ribbon line — depots refuel',3800)}
 if(G.fuel<=0&&!G.emptyWarned){G.emptyWarned=true;AU.tone(220,.6,'square',.14);
  banner('⛽ TANKS DRY','Glide the wind road to a depot — thermals still pay',3800)}
 G.traceT+=dt;if(G.traceT>.5){G.traceT=0;G.trace.push([G.pos[0],G.pos[1],G.pos[2],G.vel,G.fuel])}
 G.maxAlt=Math.max(G.maxAlt,agl);G.maxSpd=Math.max(G.maxSpd,G.vel);
 G.featT+=dt;if(G.featT>1){G.featT=0;checkFeats(false,null)}
 const B=basis(G.yaw,G.pitch,0);
 G.pos[0]+=(B.f[0]*G.vel+gust*.55)*dt;
 G.pos[2]+=(B.f[2]*G.vel)*dt;
 G.vy=B.f[1]*G.vel+lift-(G.stall?9:0);
 G.pos[1]+=G.vy*dt;
 G.pos[1]=clamp(G.pos[1],4,330);
 G.prop+=dt*(14+G.vel*.55);
 /* exhaust + wind streak particles */
 if(Math.random()<.75)G.particles.push({pos:[G.pos[0]-B.f[0]*4,G.pos[1]-.4,G.pos[2]-B.f[2]*4],
  vel:[-B.f[0]*9+(Math.random()-.5)*2,1.4,-B.f[2]*9],t:0,life:.75,
  col:G.itemFx.tailwind>0?hex('#ffd166'):G.itemFx.veil>0?hex('#7ef0a8'):[.95,.92,.88],size:.5,grav:2});
 if(G.vel>52||G.itemFx.tailwind>0)for(let i=0;i<2;i++){const a=Math.random()*TAU;
  G.particles.push({pos:[G.pos[0]+Math.cos(a)*9,G.pos[1]+Math.sin(a)*6,G.pos[2]+(Math.random()-.5)*14],
   vel:[-B.f[0]*G.vel*.9,-B.f[1]*G.vel*.9,-B.f[2]*G.vel*.9],t:0,life:.4,col:[1,1,1],size:.32,grav:0})}
 /* --- collisions: terrain, then props; bounce, never tunnel --- */
 const gh=groundH(G.pos[0],G.pos[2]);
 if(G.pos[1]<gh+2.2){const e=6;
  let nx=groundH(G.pos[0]-e,G.pos[2])-groundH(G.pos[0]+e,G.pos[2]);
  let nz=groundH(G.pos[0],G.pos[2]-e)-groundH(G.pos[0],G.pos[2]+e);
  const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;
  G.pos[1]=gh+2.4;crash('canyon wall',nx,nz,G.vel);
  /* reflect heading away from the slope so the plane visibly bounces off */
  const fx=Math.sin(G.yaw),fz=-Math.cos(G.yaw),dot=fx*nx+fz*nz;
  if(dot<0){const rx=fx-2*dot*nx,rz=fz-2*dot*nz;G.yaw=Math.atan2(rx,-rz)}}
 for(const c of W.colliders){if(Math.abs(c.z-G.pos[2])>26||Math.abs(c.x-G.pos[0])>26)continue;
  const dx=G.pos[0]-c.x,dz=G.pos[2]-c.z,d=Math.hypot(dx,dz);
  if(d<c.r+1.6&&G.pos[1]<c.y+c.h&&G.pos[1]>c.y-3){
   const nx=d>.01?dx/d:1,nz=d>.01?dz/d:0;
   G.pos[0]=c.x+nx*(c.r+2.2);G.pos[2]=c.z+nz*(c.r+2.2);
   crash(c.kind==='house'?'rooftop':c.kind==='tree'?'pine tree':c.kind==='cactus'?'cactus':'rock',nx,nz,G.vel)}}
 /* soft canyon bounds */
 const cx=centerX(G.pos[2]);
 if(Math.abs(G.pos[0]-cx)>430){G.pos[0]=cx+Math.sign(G.pos[0]-cx)*430;G.yaw=lerp(G.yaw,0,dt*2)}
 if(G.pos[2]>160)G.pos[2]=160;
 /* --- rival courier --- */
 const rubber=clamp(((-G.pos[2])-G.rivalS)*.0016,-.14,.17);
 let rSpeed=33*L.rival*(1+rubber)*(G.rivalSlow>0?.32:1)*slow;
 if(G.rivalSlow>0)G.rivalSlow-=dt;
 G.rivalS=Math.min(L.len+60,G.rivalS+rSpeed*dt);
 const rp=rivalPos();
 if(Math.hypot(rp[0]-G.pos[0],rp[1]-G.pos[1],rp[2]-G.pos[2])<9&&G.invuln<=0)
  crash('rival courier',Math.sign(G.pos[0]-rp[0])||1,0,20);
 /* --- boss --- */
 if(G.boss&&G.boss.alive){const b=G.boss,o=objective();
  if(!b.active&&(o&&o.type==='boss'||-G.pos[2]>L.len*.6)){b.active=true;$('bossBar').style.display='block';
   banner('🏮 The Lantern Thief!','Sting the balloon with ink darts — Space / FIRE',3400);AU.thunder()}
  if(b.active){b.ph+=dt*(b.stun>0?.15:1);if(b.stun>0)b.stun-=dt;
   const anchorS=Math.min(L.len*.88,Math.max(L.len*.62,-G.pos[2]+330));
   const tx=centerX(-anchorS)+Math.sin(b.ph*.45)*85,tz=-anchorS;
   b.pos[0]=lerp(b.pos[0],tx,dt*.5);b.pos[2]=lerp(b.pos[2],tz,dt*.5);
   b.pos[1]=lerp(b.pos[1],112+Math.sin(b.ph*.9)*13,dt*.8);
   b.fireT-=dt*slow;
   if(b.fireT<=0&&b.stun<=0){b.fireT=2.6/Math.max(1,L.boss);
    const dx=G.pos[0]-b.pos[0],dy=G.pos[1]-(b.pos[1]-24),dz=G.pos[2]-b.pos[2],l=Math.hypot(dx,dy,dz)||1;
    G.projectiles.push({pos:[b.pos[0],b.pos[1]-24,b.pos[2]],vel:[dx/l*42,dy/l*42+4,dz/l*42],t:0,foe:true,col:'#ffb35c',r:1.5});
    AU.tone(340,.35,'sine',.12,120)}
   $('bossFill').style.width=clamp(b.hp/b.maxHp*100,0,100)+'%';
   if(Math.hypot(b.pos[0]-G.pos[0],b.pos[1]-24-G.pos[1],b.pos[2]-G.pos[2])<13&&G.invuln<=0)
    crash('Lantern Thief',Math.sign(G.pos[0]-b.pos[0])||1,0,26)}}
 /* --- pickups & objectives --- */
 for(const r of W.rings){if(r.done)continue;
  if(Math.hypot(r.pos[0]-G.pos[0],r.pos[1]-G.pos[1],r.pos[2]-G.pos[2])<r.r){
   r.done=true;G.ringsHit++;AU.ring();burst(r.pos,'#ffd166',40,17,1,.6,-3);
   addScore(300,'ring!',r.pos);G.boost=Math.min(1,G.boost+.35);
   const o=objective();if(o&&o.type==='ring'&&W.rings[o.idx]===r)advanceObjective()}}
 for(const c of W.caskets){if(c.taken)continue;
  if(G.itemFx.magnet>0){const d=Math.hypot(c.pos[0]-G.pos[0],c.pos[1]-G.pos[1],c.pos[2]-G.pos[2]);
   if(d<70){c.pos[0]=lerp(c.pos[0],G.pos[0],dt*2.2);c.pos[1]=lerp(c.pos[1],G.pos[1],dt*2.2);c.pos[2]=lerp(c.pos[2],G.pos[2],dt*2.2)}}
  if(Math.hypot(c.pos[0]-G.pos[0],c.pos[1]-G.pos[1],c.pos[2]-G.pos[2])<11){
   c.taken=true;setItem(Math.floor(Math.random()*8),true);
   const o=objective();if(o&&o.type==='casket')advanceObjective()}}
 for(const d of W.depots){const p=[d.pos[0],d.pos[1]+16,d.pos[2]];
  if(Math.hypot(p[0]-G.pos[0],p[1]-G.pos[1],p[2]-G.pos[2])<21){
   const needFuel=G.fuel<fuelCap()-6,needPatch=G.dmg.wing<96||G.dmg.engine<96||G.dmg.tail<96;
   if((!G.parcel||needFuel||needPatch)&&G.time-(d.servicedAt||-99)>6){
    d.servicedAt=G.time;const loaded=!G.parcel;G.parcel=true;
    const got=Math.min(fuelCap()-G.fuel,70);G.fuel+=got;G.lowFuelWarned=G.fuel<25;G.emptyWarned=false;
    ['wing','engine','tail'].forEach(k=>G.dmg[k]=Math.min(100,G.dmg[k]+20+SAVE.up.patch*14));
    AU.pickup();burst(p,'#ffb35c',34,13,.9,.55,0);
    toast('⛽ Depot stop','+'+Math.round(got)+' fuel · patched W/E/T'+(loaded?' · parcel loaded — X / DROP':''),3000);
    const o=objective();if(o&&o.type==='depot'&&W.depots[o.idx]===d)advanceObjective()}}}
 const o=objective();
 if(o&&o.type==='finish'){const t=objTarget();
  const overStrip=Math.abs(G.pos[2]-t[2])<115&&Math.abs(G.pos[0]-t[0])<105&&agl<52;
  if(overStrip||-G.pos[2]>L.len+30){G.landing=gradeLanding();finishLevel()}}
 if(-G.pos[2]>L.len+90){G.landing=gradeLanding();finishLevel()}
 /* --- projectiles & parcels & particles --- */
 for(const p of G.projectiles){p.t+=dt;p.pos[0]+=p.vel[0]*dt;p.pos[1]+=p.vel[1]*dt;p.pos[2]+=p.vel[2]*dt;
  if(!p.foe){if(G.boss&&G.boss.alive&&G.boss.active&&
     Math.hypot(p.pos[0]-G.boss.pos[0],p.pos[1]-G.boss.pos[1],p.pos[2]-G.boss.pos[2])<17){p.t=99;damageBoss(3)}
   else if(Math.hypot(p.pos[0]-rp[0],p.pos[1]-rp[1],p.pos[2]-rp[2])<8){p.t=99;G.rivalSlow=Math.max(G.rivalSlow,3.2);
    AU.hit();burst(rp,'#2c2038',26,13,.8,.6,-6);addScore(150,'rival inked!',rp);
    toast('🖋 Rival inked!','They wobble and lose speed',2000)}}
  else if(Math.hypot(p.pos[0]-G.pos[0],p.pos[1]-G.pos[1],p.pos[2]-G.pos[2])<5.5){p.t=99;
   if(G.itemFx.veil<=0){if(G.shield>0){G.shield--;AU.hit();toast('🛡 Shield ate a lantern bomb','',1800)}
    else{G.hull-=9;G.shake=.8;AU.crash();$('dmg').style.opacity=1;setTimeout(()=>$('dmg').style.opacity=0,180);
     toast('🏮 Lantern bomb!','Hull -9',2000);burst(G.pos,'#ffb35c',30,16,.8,.6,-8)}}}}
 G.projectiles=G.projectiles.filter(p=>p.t<3.2&&p.pos[1]>groundH(p.pos[0],p.pos[2]));
 for(const p of G.parcels){p.vel[1]-=26*dt;
  if(G.itemFx.magnet>0){const t=W.targets[p.target];if(t&&!t.done){
   p.vel[0]+=(t.pos[0]-p.pos[0])*dt*2.4;p.vel[2]+=(t.pos[2]-p.pos[2])*dt*2.4}}
  p.pos[0]+=p.vel[0]*dt;p.pos[1]+=p.vel[1]*dt;p.pos[2]+=p.vel[2]*dt;p.rot+=dt*3;
  const gh2=groundH(p.pos[0],p.pos[2]);
  if(p.pos[1]<=gh2+1&&!p.landed){p.landed=true;p.pos[1]=gh2+1;
   const t=W.targets[p.target],d=t?Math.hypot(p.pos[0]-t.pos[0],p.pos[2]-t.pos[2]):999;
   if(t&&d<30){t.done=true;G.delivered++;
    const bullR=9+SAVE.up.cargo*2.2,bull=d<bullR,pts=bull?900:d<18+SAVE.up.cargo*2?600:350,st=bull?18:d<18?10:6;
    if(bull)G.bullseyes++;
    G.stamps+=st;AU.deliver(bull);burst(t.pos,bull?'#ffd166':'#7ee0d2',56,19,1.2,.65,-7);
    addScore(pts,bull?'BULLSEYE!':'delivered',t.pos);
    banner(bull?'◎ Bullseye delivery!':'✉ Parcel delivered',bull?'The village erupts — +'+st+' stamps':'+'+st+' stamps, nicely dropped',2400);
    const oo=objective();if(oo&&oo.type==='drop'&&oo.idx===p.target)advanceObjective()}
   else{AU.noise(.3,.2,500);burst(p.pos,'#c98a4b',20,10,.8,.6,-8);
    toast('📦 Parcel in the dust','Missed the rings — the depot will reload you',2800);
    const oo=objective();if(oo&&oo.type==='drop'){G.objIdx--;updateObjectiveHud()}}}}
 G.parcels=G.parcels.filter(p=>!p.landed||(p.landT=(p.landT||0)+dt)<4);
 for(const p of G.particles){p.t+=dt;p.vel[1]-=(p.grav||0)*dt;
  p.pos[0]+=p.vel[0]*dt;p.pos[1]+=p.vel[1]*dt;p.pos[2]+=p.vel[2]*dt}
 G.particles=G.particles.filter(p=>p.t<p.life);
 for(const f of G.floaters){f.t+=dt;f.pos[1]+=dt*7}
 G.floaters=G.floaters.filter(f=>f.t<1.7);
 /* storm lightning */
 if(L.amb==='storm'&&Math.random()<dt*.14){G.flash=Math.max(G.flash,.55);setTimeout(()=>AU.thunder(),240)}
 /* camera follow */
 const back=21+G.vel*.09;
 const want=[G.pos[0]-B.f[0]*back,G.pos[1]+5.2-B.f[1]*back*.4,G.pos[2]-B.f[2]*back];
 const k=1-Math.pow(.0018,dt);
 G.camPos=[lerp(G.camPos[0],want[0],k),lerp(G.camPos[1],want[1],k),lerp(G.camPos[2],want[2],k)];
 const cgh=groundH(G.camPos[0],G.camPos[2])+3.5;
 if(G.camPos[1]<cgh)G.camPos[1]=cgh;
 AU.frame(clamp(G.vel/85,0,1),true,L.amb==='storm'||L.amb==='night')}
function fire(){if(G.mode!=='playing'||G.fireCd>0)return;G.fireCd=.22*(1-SAVE.up.inkpump*.16);AU.shoot();
 const B=basis(G.yaw,G.pitch,0);
 G.projectiles.push({pos:[G.pos[0]+B.f[0]*5,G.pos[1]+B.f[1]*5,G.pos[2]+B.f[2]*5],
  vel:[B.f[0]*130+G.vel*B.f[0]*.4,B.f[1]*130,B.f[2]*130+G.vel*B.f[2]*.4],t:0,foe:false,col:'#2c2038',r:.55})}
function dropParcel(){if(G.mode!=='playing'||!G.parcel)return false;G.parcel=false;AU.drop();
 const o=objective();let target=0;
 if(o&&o.type==='drop')target=o.idx;
 else{let best=1e9;W.targets.forEach((t,i)=>{if(t.done)return;
   const d=Math.hypot(t.pos[0]-G.pos[0],t.pos[2]-G.pos[2]);if(d<best){best=d;target=i}})}
 const B=basis(G.yaw,G.pitch,0);
 G.parcels.push({pos:[G.pos[0],G.pos[1]-2,G.pos[2]],vel:[B.f[0]*G.vel*(.82-SAVE.up.cargo*.05),B.f[1]*G.vel*.5,B.f[2]*G.vel*(.82-SAVE.up.cargo*.05)],
  rot:0,target,landed:false});
 toast('📦 Away she goes…','',1300);return true}
function barrelRoll(){if(G.mode!=='playing'||G.rollAnim>0)return;G.rollAnim=1;G.rollDir=Math.random()<.5?-1:1;
 AU.noise(.45,.14,1400,'bandpass');addScore(25,'barrel roll!',G.pos)}
