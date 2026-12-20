'use strict';
/* menus.js: route cards, contract board, 12-refit hangar, career log & feats. */
/* ---------------- menus: route cards, hangar, paint shop ---------------- */
let selLevel=0;
function buildLevelCards(){const box=$('levels');box.innerHTML='';
 LEVELS.forEach((L,i)=>{const locked=i>=SAVE.unlocked,best=SAVE.best[i];
  const card=document.createElement('div');card.className='card panel'+(i===selLevel?' sel':'')+(locked?' locked':'');
  const sunL=38+L.sunPos[0]*22,sunT=46-L.sunPos[1]*34;
  card.innerHTML=`<div class="art" style="background:linear-gradient(${L.sky[0]},${L.sky[1]} 45%,${L.sky[2]} 75%,${L.sky[3]})">
   <div style="position:absolute;left:${sunL}%;top:${sunT}%;width:30px;height:30px;border-radius:50%;background:${L.sun};box-shadow:0 0 18px ${L.sun}"></div>
   <div style="position:absolute;left:-12%;bottom:-32px;width:75%;height:78px;background:${L.rock[1]};transform:rotate(16deg);border-radius:40%"></div>
   <div style="position:absolute;right:-14%;bottom:-36px;width:78%;height:86px;background:${L.rock[0]};transform:rotate(-15deg);border-radius:40%"></div>
   <div style="position:absolute;left:44%;bottom:6px;font-size:19px">✈</div></div>
   <h3>${i+1}. ${L.name}</h3><p>${locked?'🔒 Finish the previous route to unlock this post.':L.desc}</p>
   <div class="stars">${best?'★★★'.slice(0,best.stars)+'☆☆☆'.slice(0,3-best.stars)+' · '+best.grade:locked?'':'☆☆☆'}</div>`;
  card.onclick=()=>{if(locked){toast('🔒 Locked route','Finish the previous postal route first',2200);return}
   selLevel=i;selContract=-1;AU.init();AU.tone(740,.18,'triangle',.12);buildLevelCards();buildWorld(i)};
  box.appendChild(card)})}
const UPS=REFITS; /* 18 refits, defined in data.js */
function buildHangar(){const box=$('hangarBox');
 box.innerHTML=`<h2>🛠 The Hangar — 18 refits · ✦ ${SAVE.stamps} stamps</h2><div class="upRow">`+
  UPS.map(([k,name,desc,icon])=>{const lv=SAVE.up[k],cost=lv>=3?null:30+lv*35;
   return`<div class="up panel"><b>${icon} ${name}</b><div class="pips">${'●'.repeat(lv)}${'○'.repeat(3-lv)}</div>
   <p>${desc}</p><button class="btn small" data-up="${k}" ${cost===null||SAVE.stamps<cost?'disabled':''}>${cost===null?'MAXED':'Upgrade ✦'+cost}</button></div>`}).join('')+
  `</div><h2 style="margin-top:16px">Paint Shop</h2><div class="paints">`+
  PAINTS.map((p,i)=>`<div class="swatch${i===SAVE.paint?' sel':''}" data-paint="${i}" title="${p[2]}"
    style="background:linear-gradient(135deg,${p[0]} 55%,${p[1]} 55%)"></div>`).join('')+
  `</div><p style="font-style:italic">${PAINTS[SAVE.paint][2]} — earn stamps by delivering parcels and finishing routes.</p>`;
 box.querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>{const k=b.dataset.up,cost=30+SAVE.up[k]*35;
  if(SAVE.stamps>=cost&&SAVE.up[k]<3){SAVE.stamps-=cost;SAVE.up[k]++;save();AU.init();AU.pickup();buildHangar()}});
 box.querySelectorAll('[data-paint]').forEach(s=>s.onclick=()=>{SAVE.paint=+s.dataset.paint;save();AU.init();AU.tone(880,.2,'triangle',.12);buildHangar()})}

function buildContracts(){const box=$('contractBox');
 const done=Object.keys(SAVE.contracts).length;
 box.innerHTML='<h2>✉ The Contract Board — '+done+' / 12 signed &amp; delivered</h2>'+
  '<p style="font-style:italic;margin-bottom:10px">Twelve contracts stand between Vermilion Gorge and the monsoon. Sign one, fly its route, meet the condition on landing.</p>'+
  '<div class="cgrid">'+CONTRACTS.map((c,i)=>{const locked=c.route>=SAVE.unlocked;
   return '<div class="contract panel'+(i===selContract?' sel':'')+(SAVE.contracts[i]?' done':'')+(locked?' locked':'')+'" data-contract="'+i+'">'+
   '<b>'+(SAVE.contracts[i]?'✓ ':'')+(i+1)+'. '+c.name+'</b><p>'+LEVELS[c.route].name+' — '+c.goal+'</p>'+
   '<span class="pay">'+(locked?'🔒 finish earlier routes':'pays ✦'+c.pay+' on landing')+'</span></div>'}).join('')+'</div>';
 box.querySelectorAll('[data-contract]').forEach(el=>el.onclick=()=>{const i=+el.dataset.contract,c=CONTRACTS[i];
  if(c.route>=SAVE.unlocked){toast('🔒 Contract locked','Finish the earlier routes first',2200);return}
  selContract=i;selLevel=c.route;AU.init();AU.tone(740,.18,'triangle',.12);
  buildContracts();buildLevelCards();buildWorld(c.route);
  toast('✉ Signed: '+c.name,c.goal+' — press Take Flight',3200)})}
function buildLog(){const box=$('logBox');const st=SAVE.stats;
 const got=Object.keys(SAVE.feats).length;
 box.innerHTML='<h2>📖 Career Log — '+got+' / 28 feats</h2>'+
  '<p style="font-style:italic">'+st.flights+' flights · '+st.deliveries+' parcels delivered · '+st.rings+' rings · '+
  st.bullseyes+' bullseyes · '+st.landingsS+' S-landings · '+Object.keys(SAVE.contracts).length+'/18 contracts</p>'+
  '<div id="logList">'+(SAVE.log.length?SAVE.log.map(e=>
   '✉ '+e.when+' · <b>'+e.route+'</b> · grade '+e.grade+' · landing '+e.landing+' · '+e.score+' pts · fuel '+e.fuel+
   ' (wind saved '+e.saved+')'+(e.contract!=='—'?' · '+e.contract:'')).join('<br>')
   :'No flights logged yet — the gorge is waiting.')+'</div>'+
  '<div class="featgrid">'+FEATS.map(f=>'<div class="feat panel'+(SAVE.feats[f[0]]?' got':'')+'"><b>'+
   (SAVE.feats[f[0]]?'🏅 ':'○ ')+f[1]+'</b>'+f[2]+'</div>').join('')+'</div>'}
