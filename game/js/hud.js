'use strict';
/* hud.js: 9 instruments — attitude, compass tape, radio alt, fuel, throttle, flap, gear, crosswind, bingo-fuel computer — plus route chart. */
/* ---------------- HUD: instruments, race bar, objective marker ---------------- */
function project(p,mvp){const v=[p[0],p[1],p[2],1],o=[0,0,0,0];
 for(let r=0;r<4;r++)o[r]=mvp[r]*v[0]+mvp[4+r]*v[1]+mvp[8+r]*v[2]+mvp[12+r]*v[3];
 if(o[3]<=0)return null;return[(o[0]/o[3]*.5+.5)*innerWidth,(-o[1]/o[3]*.5+.5)*innerHeight,o[3]]}
function updateHud(view){if(G.mode!=='playing')return;
 $('gAlt').textContent=Math.max(0,Math.round(G.pos[1]-groundH(G.pos[0],G.pos[2])));
 $('gSpd').textContent=Math.round(G.vel*3.6);
 let hdg=Math.round(((G.yaw/D2R)%360+360)%360);$('gHdg').textContent=String(hdg).padStart(3,'0')+'°';
 $('horizonIn').style.transform=`translateY(${-G.pitch*46}px) rotate(${-G.roll/D2R}deg)`;
 $('score').textContent=G.score;$('deliv').textContent=G.delivered;$('rings').textContent=G.ringsHit;
 $('stamps').textContent=SAVE.stamps+G.stamps;
 const mm=Math.floor(G.playT/60),ss=String(Math.floor(G.playT%60)).padStart(2,'0');$('clock').textContent=mm+':'+ss;
 const maxHull=100+SAVE.up.armor*22;
 $('hullFill').style.width=clamp(G.hull/maxHull*100,0,100)+'%';
 $('hullFill').style.background=G.hull<32?'#ff6b5c':G.hull<60?'#ffb35c':'#7ee08a';
 $('boostFill').style.width=(G.boost*100)+'%';
 $('cargo').textContent='CARGO: '+(G.parcel?'✉ parcel aboard — X to drop':'—')+(G.shield>0?' · 🛡×'+G.shield:'')+(G.thermalIn?' · ↑ THERMAL':'')
  +(G.contract>=0?'\n'+contractProgress():'');
 updateInstruments();
 const you=clamp(-G.pos[2]/W.L.len,0,1),riv=clamp(G.rivalS/W.L.len,0,1);
 $('raceYou').style.left=(you*100)+'%';$('raceRiv').style.left=(riv*100)+'%';
 $('raceMsg').textContent=G.rivalSlow>0?'RIVAL INKED!':you>riv+.02?'YOU LEAD ✦':riv>you+.02?'RIVAL LEADS':'NECK AND NECK';
 $('speedlines').style.opacity=G.vel>58||G.itemFx.tailwind>0?clamp((G.vel-54)/40,0,.9):0;
 const tgt=objTarget(),mk=$('marker');
 if(tgt&&view){const s=project(tgt,view.mvp);
  const dist=Math.round(Math.hypot(tgt[0]-G.pos[0],tgt[1]-G.pos[1],tgt[2]-G.pos[2]));
  if(s){mk.style.display='flex';
   mk.style.left=clamp(s[0],44,innerWidth-44)+'px';mk.style.top=clamp(s[1],120,innerHeight-90)+'px';
   $('markerDist').textContent=dist+' m'}else mk.style.display='none'}
 else mk.style.display='none';
 /* floating score text, projected as DOM */
 document.querySelectorAll('.floater').forEach(e=>e.remove());
 if(view)for(const f of G.floaters){const s=project(f.pos,view.mvp);if(!s)continue;
  const el=document.createElement('div');el.className='floater';el.textContent=f.text;
  el.style.cssText=`position:fixed;left:${s[0]}px;top:${s[1]}px;transform:translate(-50%,-50%);color:${f.col};font-size:19px;font-weight:bold;text-shadow:0 2px 5px #000;pointer-events:none;z-index:6;opacity:${1-f.t/1.7}`;
  document.body.appendChild(el)}}

/* the nine instruments + route chart, redrawn each frame */
function needle(id,frac){const el=$(id);if(el)el.style.transform=
 'translate(-50%,-100%) rotate('+(-120+clamp(frac,0,1)*240)+'deg)'}
function updateInstruments(){const agl=Math.max(0,G.pos[1]-groundH(G.pos[0],G.pos[2]));
 const cap=fuelCap(),fuelFrac=clamp(G.fuel/cap,0,1);
 $('fuelFill').style.width=(fuelFrac*100)+'%';
 $('fuelFill').style.background=G.fuel<15?'#ff6b5c':G.fuel<30?'#ffb35c':'#7ee08a';
 $('fuelNum').textContent=Math.round(G.fuel)+'/'+cap;
 $('thrFill').style.width=(G.throttle*100)+'%';
 const fl=$('flapLamp');fl.textContent='FLAP '+G.flap;fl.className='lamp'+(G.flap?' on':'');
 const gl2=$('gearLamp');gl2.textContent=G.gear?'GEAR ▼ DOWN':'GEAR UP';gl2.className='lamp'+(G.gear?' on':'');
 const fu=$('fuelLamp');fu.textContent=G.fuel<=0?'TANKS DRY':G.fuel<25?'⛽ LOW FUEL':'FUEL OK';
 fu.className='lamp'+(G.fuel<25?' warn':' on');
 $('dmgWing').textContent=Math.round(G.dmg.wing);$('dmgEng').textContent=Math.round(G.dmg.engine);
 $('dmgTail').textContent=Math.round(G.dmg.tail);
 $('windRoad').textContent=G.thermalIn?'≋ THERMAL DIVIDEND — fuel refilling':
  G.windRoad?'≋ WIND ROAD — burn ÷3 · saved '+Math.round(G.fuelSaved):
  '≋ off the wind road — full burn · saved '+Math.round(G.fuelSaved);
 $('windRoad').style.color=G.windRoad?'#7ee0d2':'#ffb35c';
 const remain=Math.max(0,(W.L.len+G.pos[2])/Math.max(20,G.vel));
 const bingo=Math.round(8+remain*.30*(.55+G.throttle)*(G.windRoad?.32:1)); /* fuel to reach the strip at current burn + reserve */
 $('windRoad').textContent+=' · XWIND '+(G.windPush>=0?'→':'←')+Math.abs(Math.round(G.windPush||0))+' · BINGO '+bingo+(G.fuel<bingo?' ⚠ DIVERT':'');
 /* cockpit dials */
 needle('ckSpdN',G.vel/90);needle('ckAltN',agl/220);needle('ckFuelN',fuelFrac);
 $('ckSpd').textContent=Math.round(G.vel*3.6);$('ckAlt').textContent=Math.round(agl);
 $('ckFuel').textContent=Math.round(G.fuel);
 let hdg=Math.round(((G.yaw/D2R)%360+360)%360);
 $('ckHdg').textContent=String(hdg).padStart(3,'0')+'°';
 $('ckAttIn').style.transform='translateY('+(-50+G.pitch*46)+'%) rotate('+(-G.roll/D2R)+'deg)';
 const wm=(id,on,warn)=>{const e=$(id);if(e)e.className='lamp'+(warn?' warn':on?' on':'')};
 wm('wFuel',G.fuel>=25,G.fuel<25);wm('wGear',G.gear,false);wm('wFlap',G.flap>0,false);
 wm('wXwind',Math.abs(G.windPush||0)<=6,Math.abs(G.windPush||0)>6);
 wm('wDmg',G.dmg.wing>70&&G.dmg.engine>70&&G.dmg.tail>70,!(G.dmg.wing>70&&G.dmg.engine>70&&G.dmg.tail>70));
 wm('wWind',!!G.windRoad,false);
 drawCompass(hdg);drawChart()}
function drawCompass(hdg){const cv=$('compassCv');if(!cv)return;const c=cv.getContext('2d');
 c.clearRect(0,0,cv.width,cv.height);c.fillStyle='#ffe9b8';c.font='bold 30px Courier New';c.textAlign='center';
 const names={0:'N',45:'NE',90:'E',135:'SE',180:'S',225:'SW',270:'W',315:'NW'};
 for(let a=0;a<360;a+=5){const d=((a-hdg+540)%360)-180;if(Math.abs(d)>70)continue;const x=cv.width/2+d*5.2;
  if(a%45===0)c.fillText(names[a],x,27);
  else if(a%15===0)c.fillText(String(Math.round(a/10)%36).padStart(2,'0'),x,27);
  else{c.fillRect(x-1,a%10===0?22:27,2,a%10===0?13:8)}}
 c.fillStyle='#ffd166';c.beginPath();c.moveTo(cv.width/2-9,0);c.lineTo(cv.width/2+9,0);
 c.lineTo(cv.width/2,13);c.fill()}
function drawChart(){const cv=$('chartCv');if(!cv||!W.L)return;const c=cv.getContext('2d');
 const L=W.L,Wpx=cv.width,Hpx=cv.height,reach=1+SAVE.up.radio*.12;
 c.clearRect(0,0,Wpx,Hpx);
 const X=x=>Wpx/2+x/560*Wpx*reach*.92, Y=s=>14+clamp(s/L.len,0,1)*(Hpx-28);
 c.strokeStyle='rgba(255,214,150,.55)';c.lineWidth=3;c.beginPath();
 for(let s=0;s<=L.len;s+=80){const x=X(centerX(-s)-centerX(G.pos[2])),y=Y(s);
  s===0?c.moveTo(x,y):c.lineTo(x,y)}c.stroke();
 W.fronts.forEach(fr=>{c.strokeStyle=fr.passed?'rgba(126,224,210,.35)':'#7ee0d2';c.lineWidth=5;
  c.beginPath();c.moveTo(8,Y(fr.s));c.lineTo(Wpx-8,Y(fr.s));c.stroke();
  c.fillStyle='#0d2b26';const gx=X(fr.gapX-centerX(G.pos[2]));
  c.fillRect(gx-13,Y(fr.s)-4,26,8)});
 const dot=(x,s,col,r)=>{c.fillStyle=col;c.beginPath();
  c.arc(X(x-centerX(G.pos[2])),Y(s),r,0,TAU);c.fill()};
 W.depots.forEach(d=>dot(d.pos[0],-d.pos[2],'#ffb35c',7));
 W.targets.forEach(t=>{if(!t.done)dot(t.pos[0],-t.pos[2],'#ff8fab',6)});
 const tgt=objTarget();if(tgt)dot(tgt[0],-tgt[2],'#ffd166',8);
 dot(rivalPos()[0],G.rivalS,'#7ee0d2',6);
 /* player arrow */
 const px=X(G.pos[0]-centerX(G.pos[2])),py=Y(-G.pos[2]);
 c.save();c.translate(px,py);c.rotate(G.yaw);c.fillStyle='#ffe9b8';
 c.beginPath();c.moveTo(0,-13);c.lineTo(8,9);c.lineTo(-8,9);c.fill();c.restore();
 c.fillStyle='#ffd98a';c.font='19px Georgia';c.textAlign='left';
 c.fillText('⛽ depot  ◎ goal',8,Hpx-6)}
