'use strict';
/* systems.js: the wind-road fuel economy, part damage, landing grades,
   contracts, feats, career log and the flight recorder. Original to CANYON POST. */
let selContract=-1;
const fuelCap=()=>100+SAVE.up.tank*28;
function toggleView(){G.view=G.view==='cockpit'?'chase':'cockpit';
 document.body.classList.toggle('cockpit',G.view==='cockpit');
 if(G.mode==='playing')toast(G.view==='cockpit'?'🛩 Cockpit view':'🛩 Chase view',
  G.view==='cockpit'?'Lit dials: speed · attitude · radio alt · fuel — V to switch':'V for the cockpit',1800);
 return G.view}
function cycleFlaps(){G.flap=(G.flap+1)%3;AU.tone(520+G.flap*90,.12,'triangle',.1);
 toast('🪽 Flaps '+G.flap,G.flap?'More lift, more drag, slower stall':'Flaps up — clean wing',1300);return G.flap}
function toggleGear(){G.gear=!G.gear;AU.noise(.25,.12,700);AU.tone(G.gear?392:587,.16,'triangle',.1);
 toast(G.gear?'🦿 Gear down':'🦿 Gear up',G.gear?'Ready to land — mind the drag':'Cleaner and faster',1300);return G.gear}
const PARTS={wing:'wing',engine:'engine',tail:'tail'};
function damagePart(kind,power){const r=Math.random();
 const part=/wall|pine|cactus|rock|rival/.test(kind)?'wing':/rooftop|Thief/.test(kind)?(r<.5?'tail':'engine'):(r<.4?'wing':r<.7?'engine':'tail');
 G.dmg[part]=Math.max(18,G.dmg[part]-(4+power*.14)*(1-SAVE.up.armor*.07));return part}
function partEffect(part){return part==='wing'?'she pulls to one side now':part==='engine'?'cruise power is down':'pitch feels heavy and vague'}
/* touchdown judged on centreline, sink, speed and configuration */
function gradeLanding(){const stripZ=-W.L.len+80,cx=centerX(stripZ);
 const off=Math.abs(G.pos[0]-cx),sink=Math.max(0,-G.vy),kmh=Math.round(G.vel*3.6);
 let pts=100-off*(1.1-SAVE.up.trim*.12)-Math.max(0,Math.abs(G.windPush||0)-4)*1.6-Math.max(0,sink-3)*7-Math.max(0,G.vel-34)*1.5-Math.abs(G.roll)*26;
 pts+=SAVE.up.gear*4+(G.flap===2?6:G.flap===1?3:-6);
 if(!G.gear)pts=Math.min(pts,34);
 const grade=pts>=82?'S':pts>=64?'A':pts>=44?'B':'C';
 const note=!G.gear?'gear-up arrival!':grade==='S'?'greased it — the post office applauds':
  grade==='A'?'a professional touchdown':grade==='B'?'firm, but the letters are dry':'the gorge felt that one';
 if(!G.gear){G.hull=Math.max(20,G.hull-14);G.dmg.tail=Math.max(18,G.dmg.tail-16)}
 return{grade,note,off:Math.round(off),sink:sink.toFixed(1),kmh,
  bonus:grade==='S'?900:grade==='A'?550:grade==='B'?250:60,
  stamps:grade==='S'?30:grade==='A'?18:grade==='B'?8:2}}
function contractMet(c,rivalBeat,land){switch(c.check){
 case 'deliver2':return G.delivered>=2;case 'deliver3':return G.delivered>=3;
 case 'rings5':return G.ringsHit>=5;case 'fuel55':return G.fuel>=55;
 case 'clean':return G.collisions===0;case 'bullseye':return G.bullseyes>=1;
 case 'rival':return rivalBeat;case 'boss':return !!(G.boss&&!G.boss.alive);
 case 'gaps':return G.gaps>=3;case 'fast':return G.playT<140;
 case 'landingS':return land.grade==='S';
 case 'saved60':return G.fuelSaved>=60;case 'landingA':return land.grade==='S'||land.grade==='A';
 case 'deliverClean':return G.delivered>=3&&G.collisions===0;case 'rings6':return G.ringsHit>=6;
 case 'bingo':return G.fuel>=8&&G.fuel<=25;
 case 'parts70':return G.dmg.wing>70&&G.dmg.engine>70&&G.dmg.tail>70;
 default:return false}}
function contractProgress(){if(G.contract<0)return'';
 const c=CONTRACTS[G.contract];
 return '✉ '+c.name+' — '+c.goal+' (✦'+c.pay+')'}
function unlockFeat(id){if(SAVE.feats[id])return false;SAVE.feats[id]=1;save();
 const f=FEATS.find(f=>f[0]===id);
 setTimeout(()=>toast('🏅 Feat: '+f[1],f[2]+' — recorded in the career log',3600),600);return true}
function checkFeats(rivalBeat,land){const st=SAVE.stats;
 if(st.flights>=1)unlockFeat('firstFlight');
 if(st.deliveries>=10)unlockFeat('deliver10');if(st.deliveries>=30)unlockFeat('deliver30');
 if(G.bullseyes>0||st.bullseyes>0)unlockFeat('bullseye');
 if(st.rings>=25)unlockFeat('rings25');
 if(G.mode==='results'&&G.collisions===0)unlockFeat('clean');
 if(rivalBeat)unlockFeat('rival');
 if(G.boss&&!G.boss.alive)unlockFeat('boss');
 if(G.fuelSaved>=40)unlockFeat('windRoad');
 if(G.thermalFuel>=15)unlockFeat('thermal');
 if(G.gaps>0)unlockFeat('frontGap');if(G.cores>0)unlockFeat('frontCore');
 if(land){if(G.fuel<12)unlockFeat('lowFuel');if(G.fuel>=70)unlockFeat('fullTank');
  if(land.grade==='S')unlockFeat('landingS');
  if(land.grade==='S'||land.grade==='A')unlockFeat('landingA')}
 const done=Object.keys(SAVE.contracts).length;
 if(done>=4)unlockFeat('contracts4');if(done>=12)unlockFeat('contracts12');if(done>=18)unlockFeat('contracts18');
 if(Object.keys(st.blessings).length>=8)unlockFeat('blessings8');
 if(G.lvl===4&&G.mode==='results')unlockFeat('monsoon');
 if(G.fuelSaved>=80)unlockFeat('saved80');
 if(land&&(land.grade==='S'||land.grade==='A')&&Math.abs(G.windPush||0)>6)unlockFeat('crosswind');
 if(land&&G.fuel>=8&&G.fuel<=25)unlockFeat('bingo');
 if(G.mode==='results'&&G.dmg.wing>70&&G.dmg.engine>70&&G.dmg.tail>70)unlockFeat('parts');
 if(st.rings>=50)unlockFeat('rings50');if(st.deliveries>=60)unlockFeat('deliver60');
 if(REFITS.every(r=>SAVE.up[r[0]]>0))unlockFeat('refits18')}
/* flight recorder: route trace + altitude ribbon + fuel line */
function drawRecorder(){const cv=$('recorder');if(!cv||!G.trace.length)return;
 const c=cv.getContext('2d'),Wpx=cv.width,Hpx=cv.height;c.clearRect(0,0,Wpx,Hpx);
 const L=W.L,trace=G.trace;
 c.strokeStyle='rgba(255,214,150,.35)';c.lineWidth=2;c.beginPath();
 for(let s=0;s<=L.len;s+=90){const z=-s,x=40+(centerX(z)+260)/520*(Wpx-80),y=16+s/L.len*(Hpx-32);
  s===0?c.moveTo(x,y):c.lineTo(x,y)}c.stroke();
 c.strokeStyle='#ffd166';c.lineWidth=4;c.beginPath();
 trace.forEach((p,i)=>{const x=40+(p[0]+260)/520*(Wpx-80),y=16+clamp(-p[2]/L.len,0,1)*(Hpx-32);
  i===0?c.moveTo(x,y):c.lineTo(x,y)});c.stroke();
 W.fronts.forEach(f=>{const y=16+f.s/L.len*(Hpx-32);c.strokeStyle='rgba(126,224,210,.8)';c.lineWidth=3;
  c.beginPath();c.moveTo(40,y);c.lineTo(Wpx-40,y);c.stroke();
  c.fillStyle='#7ee0d2';c.font='22px Georgia';c.fillText('front',Wpx-108,y-6)});
 c.strokeStyle='#ffb35c';c.lineWidth=3;c.beginPath();
 trace.forEach((p,i)=>{const x=40+i/Math.max(1,trace.length-1)*(Wpx-80),y=Hpx-14-(p[4]/fuelCap())*46;
  i===0?c.moveTo(x,y):c.lineTo(x,y)});c.stroke();
 c.fillStyle='#ffe9b8';c.font='24px Georgia';
 c.fillText('max alt '+Math.round(G.maxAlt)+' m · max '+Math.round(G.maxSpd*3.6)+' km/h · lowest fuel '+Math.round(G.minFuel),44,34);
 c.fillStyle='#ffb35c';c.fillText('fuel',44,Hpx-56)}
