'use strict';
/* missions.js: game state, objective chain, contracts in flight, landing, damage. */
/* ---------------- game state ---------------- */
const G={mode:'title',lvl:0,time:0,playT:0,score:0,stamps:0,delivered:0,ringsHit:0,collisions:0,objIdx:0,
 pos:[0,64,60],yaw:0,pitch:0,roll:0,vel:34,vy:0,hull:100,boost:1,parcel:false,item:-1,itemFx:{},shield:0,
 rivalS:0,rivalSlow:0,boss:null,shake:0,flash:0,demo:false,shot:null,finished:false,raceMsgT:0,slowmo:0,
 projectiles:[],parcels:[],particles:[],floaters:[],invuln:0,rollAnim:0,rollDir:1,fireCd:0,prop:0,camPos:[0,80,110],
 camYaw:0,stall:0,thermalIn:0,windPush:0,startedAt:0,menuOrbit:0,usedItems:{},tutorialShown:false,
 view:'chase',fuel:100,throttle:.85,flap:0,gear:false,dmg:{wing:100,engine:100,tail:100},
 contract:-1,windRoad:0,fuelSaved:0,thermalFuel:0,bullseyes:0,gaps:0,cores:0,trace:[],traceT:0,
 lowFuelWarned:false,emptyWarned:false,landing:null,maxAlt:0,maxSpd:0,minFuel:100,featT:0};
const keys={};let dragSteer=null,mouseSteer=null;
const objective=()=>W.objectives[G.objIdx]||null;
function objTarget(){const o=objective();if(!o)return null;
 if(o.type==='ring')return W.rings[o.idx].pos;
 if(o.type==='casket'){const c=W.caskets.find(c=>!c.taken);return c?c.pos:null}
 if(o.type==='depot')return W.depots[o.idx].pos.map((v,i)=>i===1?v+16:v);
 if(o.type==='drop')return W.targets[o.idx].pos;
 if(o.type==='boss')return G.boss?G.boss.pos:null;
 if(o.type==='finish')return[centerX(-W.L.len+80),20,-W.L.len+80];
 return null}
function addScore(n,label,pos){const mult=G.itemFx.veil>0?2:1;G.score+=n*mult;
 if(label&&pos)G.floaters.push({pos:[...pos],text:(n>0?'+':'')+(n*mult)+' '+label,t:0,col:n>=0?'#ffd98a':'#ff9a8a'})}
function burst(pos,col,n,spd,life,size,grav){for(let i=0;i<n;i++){const a=Math.random()*TAU,e=(Math.random()-.5)*Math.PI,s=spd*(.35+Math.random()*.85);
 G.particles.push({pos:[...pos],vel:[Math.cos(a)*Math.cos(e)*s,Math.sin(e)*s+4,Math.sin(a)*Math.cos(e)*s],
  t:0,life:life*(.6+Math.random()*.7),col:hex(col),size:size*(0.6+Math.random()*.8),grav:grav||0})}}
let toastTimer=null;
function toast(title,body,ms){$('toastTitle').textContent=title;$('toastBody').textContent=body;
 $('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),ms||3400)}
let bannerTimer=null;
function banner(title,body,ms){$('bannerTitle').textContent=title;$('bannerBody').textContent=body;
 $('banner').classList.add('show');clearTimeout(bannerTimer);bannerTimer=setTimeout(()=>$('banner').classList.remove('show'),ms||3000)}
function setItem(i,fromCasket){G.item=i;const it=ITEMS[i];
 $('itemIcon').textContent=it.icon;$('itemName').textContent=it.name;$('itemDesc').textContent=it.desc;
 $('itemSlot').style.borderColor=it.col;$('itemIcon').style.color=it.col;
 if(fromCasket){AU.pickup();burst(G.pos,it.col,34,15,.9,.55,-4);
  if(!SAVE.seenItem){SAVE.seenItem=true;save();
   toast('✦ '+it.name+' — '+it.desc,'Press C on keyboard, or tap the ITEM button, to release the blessing!',5200)}
  else toast('✦ '+it.name,it.line,2600)}}
function clearItem(){$('itemIcon').textContent='✉';$('itemName').textContent='No blessing';
 $('itemDesc').textContent='Fly through a wind-chime casket';$('itemSlot').style.borderColor='rgba(255,214,150,.55)';G.item=-1}
function useItem(){if(G.mode!=='playing'||G.item<0)return false;const i=G.item,it=ITEMS[i];clearItem();
 G.usedItems[it.id]=(G.usedItems[it.id]||0)+1;SAVE.stats.blessings[it.id]=1;AU.itemSfx(i);
 toast(it.icon+' '+it.name,it.line,2800);
 if(i===0){G.itemFx.tailwind=5;G.vel=Math.min(88,G.vel+30);burst(G.pos,'#ffd166',46,20,.8,.6,0)}
 if(i===1){G.itemFx.thermal=6;burst(G.pos,'#7ee0d2',40,11,1.3,.7,6)}
 if(i===2){G.itemFx.magnet=14;burst(G.pos,'#ff8fab',36,13,1,.55,0)}
 if(i===3){G.shield=3;G.itemFx.shield=20;burst(G.pos,'#a8c4ee',36,10,1,.6,0)}
 if(i===4){G.rivalSlow=Math.max(G.rivalSlow,6);if(G.boss&&G.boss.alive)damageBoss(9);
  burst(G.pos,'#c39bff',70,34,.9,.7,0);G.shake=Math.max(G.shake,.5);
  for(let k=0;k<3;k++)setTimeout(()=>burst(G.pos,'#c39bff',30,22+k*9,.8,.5,0),k*140)}
 if(i===5){G.itemFx.veil=10;burst(G.pos,'#7ef0a8',52,14,1.4,.65,3)}
 if(i===6){G.rivalSlow=Math.max(G.rivalSlow,5);if(G.boss&&G.boss.alive){damageBoss(6);G.boss.stun=4}
  G.itemFx.lantern=8;G.flash=Math.max(G.flash,.8);burst(G.pos,'#ffb35c',64,26,1,.7,0)}
 if(i===7){G.slowmo=6;G.itemFx.echo=6;burst(G.pos,'#6ee7ff',44,12,1.6,.6,0)}
 addScore(40,'blessing',G.pos);return true}
function damageBoss(n){if(!G.boss||!G.boss.alive)return;G.boss.hp-=n;AU.bossHit();
 burst(G.boss.pos,'#ffb35c',22,16,.8,.6,-6);addScore(60,'sting!',G.boss.pos);
 if(G.boss.hp<=0){G.boss.alive=false;AU.fanfare();G.flash=.7;G.shake=1;
  burst(G.boss.pos,'#ffd166',130,34,1.8,.8,-5);burst(G.boss.pos,'#ff8fab',80,24,1.6,.7,-5);
  banner('The Lantern Thief flees!','Stolen parcels rain back to their villages ✉',3600);
  addScore(1500,'mail recovered',G.boss.pos);G.stamps+=25;
  if(objective()&&objective().type==='boss')advanceObjective()}}
function advanceObjective(){G.objIdx++;const o=objective();
 if(o){toast('✉ '+o.text,o.sub,3600)}updateObjectiveHud()}
function updateObjectiveHud(){const o=objective();
 $('objTitle').textContent=o?'✉ '+o.text:'Route complete!';
 $('objSub').textContent=o?o.sub:'Well flown, courier.'}
function startLevel(li,demo){buildWorld(li);const L=W.L;G.lvl=li;G.mode='playing';G.demo=!!demo;G.finished=false;
 G.playT=0;G.score=0;G.stamps=0;G.delivered=0;G.ringsHit=0;G.collisions=0;G.objIdx=0;
 G.pos=[centerX(60),62,60];G.yaw=0;G.pitch=0;G.roll=0;G.vel=36;G.vy=0;
 G.hull=100+SAVE.up.armor*22;G.boost=1;G.parcel=false;G.shield=0;G.itemFx={};G.slowmo=0;G.invuln=0;
 G.rivalS=-30;G.rivalSlow=0;G.projectiles=[];G.parcels=[];G.particles=[];G.floaters=[];G.usedItems={};
 G.fuel=fuelCap();G.throttle=.85;G.flap=0;G.gear=false;G.dmg={wing:100,engine:100,tail:100};
 G.contract=(typeof selContract==='number'&&CONTRACTS[selContract]&&CONTRACTS[selContract].route===li)?selContract:-1;
 G.windRoad=0;G.fuelSaved=0;G.thermalFuel=0;G.bullseyes=0;G.gaps=0;G.cores=0;G.trace=[];G.traceT=0;
 G.lowFuelWarned=false;G.emptyWarned=false;G.landing=null;G.maxAlt=0;G.maxSpd=0;G.minFuel=G.fuel;
 document.body.classList.toggle('cockpit',G.view==='cockpit');
 clearItem();G.camPos=[G.pos[0],G.pos[1]+9,G.pos[2]+34];
 G.boss=L.boss?{pos:[centerX(-L.len*.72),118,-L.len*.72],hp:26*L.boss,maxHp:26*L.boss,alive:true,active:false,fireT:3,stun:0,ph:0}:null;
 $('title').classList.add('hidden');$('results').classList.add('hidden');$('pause').classList.add('hidden');
 $('hud').style.display='block';$('touch').classList.add('on');$('bossBar').style.display='none';
 updateObjectiveHud();
 banner(L.name.toUpperCase(),L.sub+' — the wind is the road ✉',3200);
 if(G.contract>=0)setTimeout(()=>toast('✉ Contract: '+CONTRACTS[G.contract].name,CONTRACTS[G.contract].goal+' · pays ✦'+CONTRACTS[G.contract].pay,4200),900);
 AU.init();AU.resume();
 if(demo)toast('Demo flight','The courier flies itself — press any key or tap to take over',4000)}
function finishLevel(){if(G.finished)return;G.finished=true;G.mode='results';AU.fanfare();
 const L=W.L,timeBonus=Math.max(0,Math.round((L.len/34-G.playT)*22));
 const rivalBeat=(-G.pos[2])>=G.rivalS;
 const land=G.landing||gradeLanding();G.landing=land;
 const contractDone=G.contract>=0&&contractMet(CONTRACTS[G.contract],rivalBeat,land);
 if(contractDone&&!SAVE.contracts[G.contract])SAVE.contracts[G.contract]=1;
 G.score+=timeBonus+(rivalBeat?900:0)+Math.round(G.hull*6)+land.bonus+(contractDone?CONTRACTS[G.contract].pay*10:0);
 const maxScore=9000,frac=G.score/maxScore;
 const grade=frac>.78?'S':frac>.58?'A':frac>.38?'B':'C';
 const stars=grade==='S'||grade==='A'?3:grade==='B'?2:1;
 const stampsEarned=G.stamps+stars*12+(rivalBeat?15:0)+land.stamps+(contractDone?CONTRACTS[G.contract].pay:0);
 SAVE.stamps+=stampsEarned;SAVE.unlocked=Math.max(SAVE.unlocked,Math.min(5,G.lvl+2));
 const prev=SAVE.best[G.lvl];if(!prev||G.score>prev.score)SAVE.best[G.lvl]={score:G.score,grade,stars};
 SAVE.stats.flights++;SAVE.stats.deliveries+=G.delivered;SAVE.stats.rings+=G.ringsHit;
 SAVE.stats.bullseyes+=G.bullseyes;if(land.grade==='S')SAVE.stats.landingsS++;
 if(G.boss&&!G.boss.alive)SAVE.stats.bossWins++;
 SAVE.log.unshift({route:L.name,contract:G.contract>=0?CONTRACTS[G.contract].name:'—',grade,landing:land.grade,
  score:G.score,time:Math.round(G.playT),fuel:Math.round(G.fuel),saved:Math.round(G.fuelSaved),when:new Date().toISOString().slice(0,10)});
 SAVE.log=SAVE.log.slice(0,30);checkFeats(rivalBeat,land);save();buildLevelCards();
 $('resTitle').textContent=L.name+' — Route Complete';
 $('resGrade').textContent=grade;$('resStars').textContent='★★★'.slice(0,stars)+'☆☆☆'.slice(0,3-stars);
 $('resQuote').textContent=rivalBeat?'You beat the rival courier to the strip. The post office sings your name.':'The rival touched down first — but every letter arrived. That is the job.';
 const mm=Math.floor(G.playT/60),ss=String(Math.floor(G.playT%60)).padStart(2,'0');
 $('resultStats').innerHTML=
  `<span>Flight time</span><b>${mm}:${ss}</b><span>Parcels delivered</span><b>${G.delivered} / 3</b>`+
  `<span>Rings threaded</span><b>${G.ringsHit}</b><span>Crashes</span><b>${G.collisions}</b>`+
  `<span>Hull remaining</span><b>${Math.max(0,Math.round(G.hull))}</b><span>Time bonus</span><b>${timeBonus}</b>`+
  `<span>Final score</span><b>${G.score}</b><span>Stamps earned ✦</span><b>+${stampsEarned}</b>`+
  `<span>Landing grade</span><b>${land.grade} · ${land.note}</b><span>Touchdown</span><b>${land.kmh} km/h · sink ${land.sink} m/s · off-centre ${land.off} m</b>`+
  `<span>Fuel remaining</span><b>${Math.round(G.fuel)} / ${fuelCap()}</b><span>Wind-road fuel saved</span><b>${Math.round(G.fuelSaved)}</b>`+
  `<span>Contract</span><b>${G.contract>=0?(contractDone?'✓ '+CONTRACTS[G.contract].name:'✗ '+CONTRACTS[G.contract].goal):'none signed'}</b>`+
  `<span>Damage W/E/T</span><b>${Math.round(G.dmg.wing)}/${Math.round(G.dmg.engine)}/${Math.round(G.dmg.tail)}</b>`;
 drawRecorder();
 $('btnNext').style.display=G.lvl<4?'':'none';
 $('hud').style.display='none';$('touch').classList.remove('on');$('results').classList.remove('hidden')}
function crash(kind,nx,nz,power){if(G.invuln>0||G.itemFx.veil>0)return;
 if(G.shield>0){G.shield--;G.invuln=1.2;AU.hit();burst(G.pos,'#a8c4ee',30,15,.8,.6,0);
  toast('🛡 Ink-Line Shield','The ink shell took the hit — '+G.shield+' layers left',2200);
  G.pos[0]+=nx*6;G.pos[2]+=nz*6;G.vel*=.72;return}
 G.invuln=1.1;G.collisions++;G.shake=Math.max(G.shake,.9);AU.crash();
 const dmg=(7+power*.16)*(1-SAVE.up.armor*.09);G.hull-=dmg;const part=damagePart(kind,power);
 $('dmg').style.opacity=1;setTimeout(()=>$('dmg').style.opacity=0,180);
 burst(G.pos,'#ffb35c',34,18,.8,.6,-9);burst(G.pos,'#8a7a72',20,10,1,.8,-6);
 addScore(-120,'crash!',G.pos);
 toast('💥 You clipped the '+kind+'!','Hull -'+Math.round(dmg)+' · '+part+' damaged — '+partEffect(part),2800);
 G.pos[0]+=nx*9;G.pos[2]+=nz*9;G.pos[1]+=4;G.vel=Math.max(19,G.vel*.55);G.pitch=Math.max(G.pitch,.14);
 if(G.hull<=0){G.hull=38;G.pos=[centerX(G.pos[2]),Math.max(G.pos[1],groundH(G.pos[0],G.pos[2])+70),G.pos[2]];
  G.vel=34;banner('Patched up mid-air!','The canyon spares its couriers — hull restored to 38',3000);addScore(-600,'repairs',G.pos)}}
