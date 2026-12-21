'use strict';
/* main.js: shot staging, self-test, main loop. */
/* ---------------- shot staging, self-test, main loop ---------------- */
const QS=new URLSearchParams(location.search);
function stageShot(name){G.shot=name;
 if(name==='hangar'){buildWorld(0);buildHangar();$('hangarBox').classList.remove('hidden');return}
 if(name==='title'){buildWorld(0);return}
 const lvlMap={cover:0,item:0,boss:3,snow:1,desert:2,storm:4,night:3,cockpit:0,front:4,landing:0};
 startLevel(lvlMap[name]!==undefined?lvlMap[name]:0,false);
 /* fly the opening seconds so the frame is alive, then pose the hero moment */
 for(let i=0;i<260;i++){G.demo=true;update(1/60)}G.demo=false;
 if(name==='cover'){G.objIdx=0;updateObjectiveHud();
  G.invuln=0;G.shield=0;const ring=W.rings[0];G.pos=[ring.pos[0]-4,ring.pos[1]-3,ring.pos[2]+118];G.yaw=.04;G.pitch=.03;G.roll=-.34;G.vel=52;
  G.rivalS=-ring.pos[2]+95;setItem(0,false);G.parcel=true;G.fuel=fuelCap()*.72;G.fuelSaved=23;G.windRoad=1;G.windPush=4;G.throttle=.85;
  G.camPos=[G.pos[0]-6,G.pos[1]+4.5,G.pos[2]+19];
  burst([G.pos[0],G.pos[1]+3,G.pos[2]-26],'#ffd166',30,13,1.4,.6,-2);
  toast('≋ On the wind road — burn ÷3','Saved 23 fuel · the wind pays your fuel bill',9000)}
 if(name==='cockpit'){G.view='cockpit';document.body.classList.add('cockpit');
  G.invuln=0;G.shield=0;const ring=W.rings[0];G.objIdx=0;updateObjectiveHud();
  G.pos=[ring.pos[0]-2,ring.pos[1]-2,ring.pos[2]+145];G.yaw=.03;G.pitch=.02;G.roll=-.22;G.vel=49;
  G.rivalS=-ring.pos[2]+80;setItem(1,false);G.parcel=true;G.fuel=fuelCap()*.64;G.throttle=.9;G.flap=1;G.windRoad=1;G.windPush=8;G.fuelSaved=19;
  toast('🛩 Cockpit — 9 instruments lit','Dials · warning matrix · XWIND · bingo computer. V switches view',9000)}
 if(name==='front'){G.invuln=0;G.shield=0;const fr=W.fronts[1];G.objIdx=5;updateObjectiveHud();
  G.pos=[centerX(fr.z+210)-26,88,fr.z+215];G.yaw=.06;G.pitch=.02;G.roll=.3;G.vel=51;
  G.rivalS=fr.s+120;setItem(5,false);G.parcel=true;G.fuel=fuelCap()*.58;G.fuelSaved=31;G.windPush=-9;G.windRoad=0;
  G.camPos=[G.pos[0]-7,G.pos[1]+6,G.pos[2]+22];
  banner('⚠ STORM FRONT AHEAD','Calm gap on the '+(fr.gapSide<0?'west':'east')+' wall — detour or pay in fuel',9000)}
 if(name==='landing'){G.invuln=0;G.shield=0;G.objIdx=W.objectives.length-1;updateObjectiveHud();
  const stripZ=-W.L.len+80;G.pos=[centerX(stripZ+230)+7,34,stripZ+235];G.yaw=-.03;G.pitch=-.06;G.roll=.1;G.vel=31;
  G.rivalS=W.L.len-420;setItem(3,false);G.parcel=false;G.gear=true;G.flap=2;G.throttle=.5;
  G.fuel=fuelCap()*.47;G.fuelSaved=38;G.windPush=7;G.windRoad=1;G.camPos=[G.pos[0]-6,G.pos[1]+5,G.pos[2]+21];
  toast('🦿 Gear down · flaps 2 · XWIND →7','Crab in, slow, centred — chasing the S-grade touchdown',9000)}
 if(name==='item'){G.pos=[centerX(-620),72,-620];G.yaw=-.05;G.roll=.3;G.vel=48;G.rivalS=700;
  G.objIdx=1;updateObjectiveHud();setItem(4,false);
  const c=W.caskets.find(c=>!c.taken);if(c)c.pos=[G.pos[0]+16,G.pos[1]+7,G.pos[2]-64];
  burst([G.pos[0]+10,G.pos[1]+5,G.pos[2]-44],'#c39bff',44,17,1.6,.65,0);
  toast('🔔 Wind-Chime Shockwave','Press C / ITEM — the whole canyon rings like a bell',9000)}
 if(name==='boss'||name==='night'){G.objIdx=W.objectives.findIndex(o=>o.type==='boss');updateObjectiveHud();
  const bz=-W.L.len*.66;G.pos=[centerX(bz)-10,100,bz+118];G.yaw=0;G.pitch=.06;G.roll=-.3;G.vel=50;
  if(G.boss){G.boss.active=true;G.boss.pos=[centerX(bz)+13,112,bz];G.boss.hp=G.boss.maxHp*.62;
   $('bossBar').style.display='block';$('bossFill').style.width='62%'}
  setItem(6,false);G.parcel=true;
  burst([G.pos[0]+18,G.pos[1]+8,G.pos[2]-90],'#ffb35c',40,16,1.6,.65,0)}
 if(name==='snow'){G.pos=[centerX(-640)+6,80,-640];G.yaw=.05;G.roll=.36;G.vel=50;G.rivalS=760;
  G.objIdx=1;updateObjectiveHud();setItem(1,false);G.parcel=true;
  burst([G.pos[0],G.pos[1]+4,G.pos[2]-30],'#7ee0d2',34,13,1.5,.6,3)}
 if(name==='storm'){G.pos=[centerX(-700),96,-700];G.roll=-.4;G.vel=58;G.flash=.28;setItem(5,false)}
 if(name==='desert'){G.pos=[centerX(-520),78,-520];G.roll=.3;G.vel=52;setItem(0,false);G.parcel=true}
 G.camPos=[G.pos[0]-Math.sin(G.yaw)*34,G.pos[1]+9,G.pos[2]+Math.cos(G.yaw)*34];
 G.playT=42;G.score=2450;G.delivered=1;G.ringsHit=3;
 for(let i=0;i<40;i++){const p=G.particles[i];if(p)p.t=p.life*.3}
}
function runSelfTest(){const out={items:[],errors:[]};
 try{startLevel(0,true);
  for(let i=0;i<600;i++)update(1/60);
  out.demoPos=G.pos.map(v=>Math.round(v));out.demoObj=G.objIdx;out.demoScore=G.score;
  for(let i=0;i<8;i++){setItem(i,false);out.items.push(ITEMS[i].id+':'+useItem());
   for(let k=0;k<30;k++)update(1/60)}
  const hullBefore=G.hull;G.invuln=0;G.shield=0;G.itemFx={};
  G.pos=[centerX(G.pos[2])+300,groundH(centerX(G.pos[2])+300,G.pos[2])+1,G.pos[2]];
  const px=G.pos[0];update(1/60);
  out.collision={hullBefore:Math.round(hullBefore),hullAfter:Math.round(G.hull),bounced:Math.round(Math.abs(G.pos[0]-px)),count:G.collisions};
  const tree=W.colliders.find(c=>c.kind==='tree');
  if(tree){G.invuln=0;G.pos=[tree.x+1,tree.y+5,tree.z];update(1/60);
   out.treeHit={pushed:Math.round(Math.hypot(G.pos[0]-tree.x,G.pos[2]-tree.z)),count:G.collisions}}
  G.parcel=true;out.drop=dropParcel();
  for(let i=0;i<240;i++)update(1/60);
  startLevel(3,true);G.objIdx=W.objectives.findIndex(o=>o.type==='boss');
  for(let i=0;i<900;i++)update(1/60);
  out.boss={active:!!(G.boss&&G.boss.active),hp:G.boss?Math.round(G.boss.hp):null};
  out.levels=LEVELS.length;out.objectives=W.objectives.length;
  out.contracts=CONTRACTS.length;out.refits=REFITS.length;out.feats=FEATS.length;
  out.fronts=W.fronts.length;
  startLevel(0,false);G.fuel=80;const f0=G.fuel;
  G.pos=[centerX(-400),70,-400];G.yaw=0;for(let i=0;i<120;i++)update(1/60);
  out.fuelBurn=Math.round((f0-G.fuel)*10)/10;out.windRoad=G.windRoad;out.fuelSaved=Math.round(G.fuelSaved*10)/10;
  const th=W.thermals[0];G.pos=[th.x,80,th.z];G.fuel=50;for(let i=0;i<120;i++)update(1/60);
  out.thermalFuel=Math.round(G.thermalFuel*10)/10;out.fuelAfterThermal=Math.round(G.fuel);
  out.view=toggleView();out.viewBack=toggleView();
  out.flap=cycleFlaps();out.gear=toggleGear();
  G.gear=true;G.flap=2;G.vel=30;G.vy=-2;G.roll=0;G.pos=[centerX(-W.L.len+80),14,-W.L.len+80];
  out.landing=gradeLanding().grade;
  G.gear=false;out.landingNoGear=gradeLanding().grade;
  const w0=G.dmg.wing;damagePart('canyon wall',40);out.wingDamage=Math.round(w0-G.dmg.wing);
  out.contractCheck=contractMet(CONTRACTS[2],false,{grade:'A'});
  out.ok=out.items.every(s=>s.endsWith(':true'))&&out.collision.count>0&&
   out.contracts===18&&out.refits===18&&out.feats===28&&out.fronts===3&&
   out.thermalFuel>0&&out.view==='cockpit'&&out.landingNoGear==='C'&&out.wingDamage>0;
 }catch(e){out.errors.push(String(e&&e.stack||e));out.ok=false}
 const el=document.createElement('div');el.id='testout';el.textContent=JSON.stringify(out,null,1);
 document.body.appendChild(el);document.title='TEST '+(out.ok?'OK':'FAIL');
 window.__test=out;return out}
buildWorld(0);buildLevelCards();
if(QS.get('shot'))stageShot(QS.get('shot'));
else if(QS.get('demo'))startLevel(clamp(parseInt(QS.get('level')||'0',10)||0,0,4),true);
else if(QS.get('level')){selLevel=clamp(parseInt(QS.get('level'),10)||0,0,4);buildWorld(selLevel);buildLevelCards()}
window.__game={G,W,ITEMS,LEVELS,CONTRACTS,REFITS,FEATS,startLevel,useItem,setItem,dropParcel,fire,barrelRoll,update,groundH,toggleView,cycleFlaps,toggleGear,gradeLanding,fuelCap};
let lastT=performance.now(),acc=0;
function frame(now){requestAnimationFrame(frame);
 let dt=Math.min(.05,(now-lastT)/1000);lastT=now;
  if(QS.get('shot')&&G.shot!=='hangar'&&G.shot!=='title'){$('toast').classList.add('show');if(G.shot==='front')$('banner').classList.add('show');G.time+=dt*.35;G.prop+=dt*22;
  for(const p of G.particles){p.t+=dt*.35;p.pos[0]+=p.vel[0]*dt*.35;p.pos[1]+=p.vel[1]*dt*.35;p.pos[2]+=p.vel[2]*dt*.35}
  G.particles=G.particles.filter(p=>p.t<p.life);
  const view=render();updateHud(view);return}
 acc+=dt;const step=1/60;let n=0;
 while(acc>=step&&n<4){update(step);acc-=step;n++}
 if(n===4)acc=0;
 const view=render();updateHud(view);
 if(G.mode==='title')AU.frame(0,false,false)}
requestAnimationFrame(frame);
if(QS.get('test'))setTimeout(runSelfTest,350);
