'use strict';
/* input.js: keys (V view, F flaps, G gear, -/= throttle), drag, touch. */
/* ---------------- input: keys, mouse drag, touch ---------------- */
addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=true;AU.init();AU.resume();
 if(G.demo&&G.mode==='playing'&&!['shift'].includes(k)){G.demo=false;toast('You have the stick!','Steer with WASD or drag — good luck, courier',2800)}
 if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();
 if(k===' ')fire();
 if(k==='v'&&G.mode==='playing')toggleView();
 if(k==='f'&&G.mode==='playing')cycleFlaps();
 if(k==='g'&&G.mode==='playing')toggleGear();
 if((k==='-'||k==='_')&&G.mode==='playing'){G.throttle=clamp(G.throttle-.1,.3,1.15);toast('Throttle '+Math.round(G.throttle*100)+'%','− / = to adjust',900)}
 if((k==='='||k==='+')&&G.mode==='playing'){G.throttle=clamp(G.throttle+.1,.3,1.15);toast('Throttle '+Math.round(G.throttle*100)+'%','− / = to adjust',900)}
 if(k==='c')useItem();
 if(k==='x')dropParcel();
 if(k==='q'||k==='e')barrelRoll();
 if(k==='m')toggleMute();
 if(k==='p'||k==='escape'){if(G.mode==='playing'){G.mode='paused';$('pause').classList.remove('hidden')}
  else if(G.mode==='paused'){G.mode='playing';$('pause').classList.add('hidden')}}
 if(k==='r'&&G.mode==='playing')startLevel(G.lvl,false);
 if(k==='enter'){if(G.mode==='title')startLevel(selLevel,false);
  else if(G.mode==='results')startLevel(Math.min(4,G.lvl+1),false)}});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
let dragStart=null;
canvas.addEventListener('pointerdown',e=>{AU.init();AU.resume();dragStart={x:e.clientX,y:e.clientY};
 if(G.demo&&G.mode==='playing'){G.demo=false;toast('You have the stick!','Drag to steer',2200)}});
addEventListener('pointermove',e=>{if(!dragStart)return;
 dragSteer={x:clamp((e.clientX-dragStart.x)/130,-1,1),y:clamp(-(e.clientY-dragStart.y)/130,-1,1)}});
addEventListener('pointerup',()=>{dragStart=null;dragSteer=null});
addEventListener('pointercancel',()=>{dragStart=null;dragSteer=null});
document.querySelectorAll('.tbtn').forEach(b=>{const k=b.dataset.k;
 const down=e=>{e.preventDefault();AU.init();AU.resume();
  if(k==='fire')fire();if(k==='item')useItem();if(k==='drop')dropParcel();if(k==='view')toggleView();
  if(k==='roll')barrelRoll();if(k==='boost')keys['touch_boost']=true};
 const up=()=>{if(k==='boost')keys['touch_boost']=false};
 b.addEventListener('pointerdown',down);b.addEventListener('pointerup',up);b.addEventListener('pointerleave',up)});
$('itemSlot').addEventListener('click',()=>useItem());
function toggleMute(){AU.muted=!AU.muted;$('btnMute').textContent=AU.muted?'♪ Sound Off':'♪ Sound On'}
$('btnFly').onclick=()=>{AU.init();startLevel(selLevel,false)};
$('btnDemo').onclick=()=>{AU.init();startLevel(selLevel,true)};
$('btnHangar').onclick=()=>{AU.init();buildHangar();$('hangarBox').classList.toggle('hidden');$('helpBox').classList.add('hidden');$('contractBox').classList.add('hidden');$('logBox').classList.add('hidden')};
$('btnContracts').onclick=()=>{AU.init();buildContracts();$('contractBox').classList.toggle('hidden');$('hangarBox').classList.add('hidden');$('logBox').classList.add('hidden');$('helpBox').classList.add('hidden')};
$('btnLog').onclick=()=>{AU.init();buildLog();$('logBox').classList.toggle('hidden');$('hangarBox').classList.add('hidden');$('contractBox').classList.add('hidden');$('helpBox').classList.add('hidden')};
$('btnHelp').onclick=()=>{$('helpBox').classList.toggle('hidden');$('hangarBox').classList.add('hidden');$('contractBox').classList.add('hidden');$('logBox').classList.add('hidden')};
$('btnMute').onclick=()=>{AU.init();toggleMute()};
$('btnNext').onclick=()=>startLevel(Math.min(4,G.lvl+1),false);
$('btnRetry').onclick=()=>startLevel(G.lvl,false);
$('btnMenu').onclick=toTitle;$('btnQuit').onclick=toTitle;
$('btnResume').onclick=()=>{G.mode='playing';$('pause').classList.add('hidden')};
function toTitle(){G.mode='title';G.demo=false;$('hud').style.display='none';$('touch').classList.remove('on');
 $('results').classList.add('hidden');$('pause').classList.add('hidden');$('title').classList.remove('hidden');
 buildWorld(selLevel);buildLevelCards()}
