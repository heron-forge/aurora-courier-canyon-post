'use strict';
/* CANYON POST — Vermilion Gorge. data.js: routes, blessings, 18 contracts, 18 refits, 28 feats, save. */
const $=id=>document.getElementById(id), clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const TAU=Math.PI*2, D2R=Math.PI/180;
const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
function mulberry(seed){let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function hash2(x,z){let h=Math.sin(x*127.1+z*311.7)*43758.5453;return h-Math.floor(h)}
function vnoise(x,z){const xi=Math.floor(x),zi=Math.floor(z),xf=x-xi,zf=z-zi,u=xf*xf*(3-2*xf),v=zf*zf*(3-2*zf);
 return lerp(lerp(hash2(xi,zi),hash2(xi+1,zi),u),lerp(hash2(xi,zi+1),hash2(xi+1,zi+1),u),v)}
function fbm(x,z){return vnoise(x,z)*.55+vnoise(x*2.13+7,z*2.13+3)*.3+vnoise(x*4.7+13,z*4.7+9)*.15}
const hex=h=>[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255];
const mixc=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const INK=[.13,.07,.16];

/* ---------------- the five postal routes: one painting each ---------------- */
const LEVELS=[
 {name:'Dusk Canyon',sub:'Vermilion Gorge · first post of the evening',desc:'Golden thermals, sleepy villages, a gentle rival. Learn the wind.',seed:1103,len:4600,rival:.86,wind:2,boss:0,
  sky:['#2c1a52','#8a3b6e','#f08a4b','#ffd98a'],sun:'#ffe3a3',sunPos:[-.38,.42,-1],fog:'#e88a5c',fogD:.00042,hemi:'#ffd9b0',
  rock:['#5c2e4a','#8a4460','#c96f4a','#eda15c','#f7cf8e'],floor:'#7a9a52',tree:'#2e6b4f',roof:'#a63d40',wall:'#f2ddba',water:'#4fb3a9',amb:'dusk'},
 {name:'Snowcap Post',sub:'Vermilion Gorge · letters over the white pass',desc:'Thin air, tall thermals, pine forests under a pale sun. Mind the gusts.',seed:2207,len:5000,rival:.92,wind:5,boss:0,
  sky:['#27436e','#5d84b8','#bcd9ee','#fff3d6'],sun:'#fff6da',sunPos:[.5,.55,-1],fog:'#cfe2f2',fogD:.0005,hemi:'#eaf4ff',
  rock:['#3c4a66','#5d6f8f','#8fa5c4','#c9d9ec','#ffffff'],floor:'#eef4fa',tree:'#1f4d3d',roof:'#7a4a3a',wall:'#e8dcc4',water:'#7fc4dd',amb:'snow'},
 {name:'Ember Dunes',sub:'Vermilion Gorge · heat, mirages and strong lift',desc:'Desert thermals boil upward. Cactus towns, dust devils, a faster rival.',seed:3313,len:5000,rival:.97,wind:7,boss:0,
  sky:['#3a2a6e','#b8526e','#f59a4e','#ffe0a0'],sun:'#fff0b0',sunPos:[.15,.62,-1],fog:'#f2b27a',fogD:.00046,hemi:'#ffe6c0',
  rock:['#6e3a4a','#a85a44','#d98a4e','#f2b96e','#ffe3a8'],floor:'#eec27e',tree:'#3f7a4a',roof:'#c96f3a',wall:'#f7e8c8',water:'#57b8a6',amb:'desert'},
 {name:'Lantern Night',sub:'Vermilion Gorge · the festival route — and a thief',desc:'A thousand lanterns light the gorge. Someone is stealing the mail…',seed:4421,len:5200,rival:1.0,wind:4,boss:1,
  sky:['#060a2a','#14204e','#2c3a72','#6e4a7a'],sun:'#f4ecd8',sunPos:[-.4,.6,-1],fog:'#232c56',fogD:.00044,hemi:'#8fa5dd',
  rock:['#141c3c','#26305c','#3c4478','#5c5a94','#8a86b8'],floor:'#2c4a4a',tree:'#14332e',roof:'#8a3b5c',wall:'#e8d9b8',water:'#2c6e8a',amb:'night'},
 {name:'Storm Aurora',sub:'Vermilion Gorge · the last post before the monsoon',desc:'Aurora fire, storm walls, the Lantern Thief at full sail. Fly brave.',seed:5531,len:5600,rival:1.06,wind:11,boss:2,
  sky:['#0a1030','#1c2c5c','#3a4a7a','#7a5a8a'],sun:'#dfe8ff',sunPos:[.45,.5,-1],fog:'#3c4a72',fogD:.00055,hemi:'#a8c4ee',
  rock:['#1c2444','#323e66','#4e5c8a','#7688b4','#b4c4e2'],floor:'#3c5c54',tree:'#1a3d34',roof:'#6e3a5c',wall:'#ded2b4',water:'#35708e',amb:'storm'}];
/* ---------------- the eight Canyon Blessings ---------------- */
const ITEMS=[
 {id:'tailwind',icon:'🎀',name:'Tailwind Ribbon',col:'#ffd166',desc:'A ribbon of pure hurry — huge speed surge!',line:'The wind itself pushes your tail.'},
 {id:'thermal',icon:'🫧',name:'Thermal Heart',col:'#7ee0d2',desc:'A warm heart of rising air lifts you anywhere.',line:'Warm air blooms beneath your wings.'},
 {id:'magnet',icon:'🧲',name:'Magnet Postmark',col:'#ff8fab',desc:'Parcels home in on their targets; caskets drift to you.',line:'Every stamp pulls toward its letter.'},
 {id:'shield',icon:'🛡',name:'Ink-Line Shield',col:'#a8c4ee',desc:'A shell of living ink swallows the next crashes.',line:'Ink hardens into armour.'},
 {id:'shock',icon:'🔔',name:'Wind-Chime Shockwave',col:'#c39bff',desc:'A bell-blast that spins the rival and stings the Thief.',line:'The whole canyon rings like a bell.'},
 {id:'veil',icon:'🌌',name:'Aurora Veil',col:'#7ef0a8',desc:'Untouchable, and every point counts double.',line:'You slip behind the aurora curtain.'},
 {id:'lantern',icon:'🏮',name:'Star Lantern Flare',col:'#ffb35c',desc:'Blinding festival light — rival & Thief dazzled, route lit.',line:'A small sun joins the postal service.'},
 {id:'echo',icon:'🌀',name:'Canyon Echo',col:'#6ee7ff',desc:'Time thickens; the rival crawls while you glide free.',line:'The canyon repeats your name, slowly.'}];
const PAINTS=[['#e4572e','#ffd166','Ember Post'],['#2e86ab','#f6f7eb','River Post'],['#7b2d8b','#ffb35c','Plum Post'],['#2a9d5c','#fff3b0','Meadow Post'],['#22223b','#e4572e','Midnight Post'],['#f2f2f2','#e4572e','Snow Post']];
/* 18 refits — every one changes how the little courier actually flies */
const REFITS=[
 ['engine','Engine','Faster cruise on every throttle setting.','🚀'],
 ['armor','Hull Plating','More hull, softer crashes.','🛡'],
 ['wings','Feather Wings','Sharper turns, tighter thermal circles.','🪶'],
 ['tank','Long-Range Tank','+28 fuel capacity per level.','⛽'],
 ['carb','Lean Carburettor','Burns 12% less fuel per level.','🔧'],
 ['flaps','Barn-Door Flaps','Flaps bite harder: slower stall, gentler landings.','🪽'],
 ['gear','Sprung Gear Legs','Forgives firm touchdowns; landing grade tolerance up.','🦿'],
 ['radio','Gorge Radio Set','Route chart & marker reach further.','📻'],
 ['cargo','Cargo Net & Chute','Parcels fall truer; bullseye ring grows.','📦'],
 ['inkpump','Ink Pump','Ink darts cycle faster.','🖋'],
 ['sailcloth','Thermal Sailcloth','Thermals lift 18% stronger per level.','⛵'],
 ['vanes','Storm Vanes','Gusts and front cores shove you less.','🧭'],
 ['prop','Carved Propeller','Bites harder: +3 cruise speed per level.','🌀'],
 ['trim','Trim Tabs','Crosswind shoves less; landing centreline tolerance up.','🎚'],
 ['beacon','Depot Beacon','Route chart reach grows; depots call from further.','🔦'],
 ['patch','Patch Kit','Depot crews patch +14 more per part per level.','🩹'],
 ['compass','Brass Compass','Ring and target markers read true from further.','🧭'],
 ['keel','Ballast Keel','Lower stall, gentler sink on final approach.','⚓']];
/* 18 contracts across the 5 routes of Vermilion Gorge — pick one on the board;
   meet its condition on landing and the post office pays the bonus */
const CONTRACTS=[
 {name:'First Post of the Evening',route:0,goal:'Deliver 2 parcels',check:'deliver2',pay:40},
 {name:'Ribbon Runner',route:0,goal:'Thread 5 rings',check:'rings5',pay:45},
 {name:'Wind Pays the Bill',route:0,goal:'Land with 55+ fuel left',check:'fuel55',pay:60},
 {name:'White Pass Letters',route:1,goal:'Deliver all 3 parcels',check:'deliver3',pay:70},
 {name:'Clean Wings over Snow',route:1,goal:'Finish with no crashes',check:'clean',pay:75},
 {name:'Bullseye at Ember Dunes',route:2,goal:'Score a bullseye drop',check:'bullseye',pay:80},
 {name:'Beat the Heat',route:2,goal:'Beat the rival courier home',check:'rival',pay:80},
 {name:'Festival Mail Run',route:3,goal:'Deliver 3 parcels at night',check:'deliver3',pay:95},
 {name:'Thief of Lanterns',route:3,goal:'Drive off the Lantern Thief',check:'boss',pay:120},
 {name:'Thread the Fronts',route:4,goal:'Slip all 3 storm-front gaps',check:'gaps',pay:130},
 {name:'Monsoon Deadline',route:4,goal:'Finish under 2:20',check:'fast',pay:130},
 {name:'The Last Post',route:4,goal:'S-grade landing in the storm',check:'landingS',pay:160},
 {name:'Thermal Accountant',route:0,goal:'Save 60 fuel on the wind road',check:'saved60',pay:85},
 {name:'Crosswind Apprentice',route:1,goal:'Land A-grade or better in crosswind',check:'landingA',pay:95},
 {name:'Double Post at the Dunes',route:2,goal:'Deliver 3 parcels, no crashes',check:'deliverClean',pay:110},
 {name:'Lantern Ledger',route:3,goal:'Thread 6 rings at night',check:'rings6',pay:115},
 {name:'Bingo Fuel',route:4,goal:'Land with 8-25 fuel (bingo discipline)',check:'bingo',pay:150},
 {name:'Unbent Wings',route:4,goal:'Finish with all parts above 70',check:'parts70',pay:170}];
/* 28 feats of the gorge courier — recorded for good */
const FEATS=[
 ['firstFlight','First Post','Finish any route'],['deliver10','Ten Letters Home','Deliver 10 parcels in your career'],
 ['deliver30','Postmaster of the Gorge','Deliver 30 parcels'],['bullseye','◎ Dead Centre','Score a bullseye drop'],
 ['rings25','Ring Threader','Thread 25 rings'],['clean','Not a Scratch','Finish a route with no crashes'],
 ['rival','Faster Than the Rival','Beat the rival home'],['boss','Lanterns Returned','Drive off the Lantern Thief'],
 ['windRoad','The Wind Pays','Save 40 fuel on the wind road in one flight'],['thermal','Thermal Dividend','Refill 15 fuel inside thermals in one flight'],
 ['frontGap','Gap Runner','Slip a storm-front gap'],['frontCore','Punched the Front','Fly through a front core and survive'],
 ['lowFuel','Running on Fumes','Land with under 12 fuel'],['fullTank','Full and Frugal','Land with 70+ fuel'],
 ['landingS','Greased It','Earn an S-grade landing'],['landingA','Professional','Earn an A-grade landing or better'],
 ['contracts4','Contract Courier','Complete 4 contracts'],['contracts12','All Twelve Signed','Complete all 12 contracts'],
 ['blessings8','Every Blessing','Use all 8 Canyon Blessings'],['monsoon','Before the Monsoon','Finish Storm Aurora'],
 ['saved80','Wind Baron','Save 80 fuel on the wind road in one flight'],
 ['contracts18','All Eighteen Signed','Complete all 18 contracts'],
 ['crosswind','Crabbing In','A-grade landing with crosswind above 6'],
 ['bingo','Bingo Discipline','Land with 8-25 fuel after a bingo call'],
 ['parts','Unbent','Finish with wing/engine/tail all above 70'],
 ['rings50','Fifty Rings','Thread 50 rings in your career'],
 ['deliver60','Sixty Letters','Deliver 60 parcels'],
 ['refits18','Fully Refitted','Own every one of the 18 refits']];
let SAVE={unlocked:1,stamps:60,up:{},paint:0,best:{},seenItem:false,contracts:{},feats:{},log:[],
 stats:{flights:0,deliveries:0,rings:0,bullseyes:0,landingsS:0,bossWins:0,blessings:{}}};
try{const s=localStorage.getItem('auroraCourierSave');if(s)SAVE=Object.assign(SAVE,JSON.parse(s))}catch(e){}
SAVE.up=SAVE.up||{};REFITS.forEach(r=>{if(typeof SAVE.up[r[0]]!=='number')SAVE.up[r[0]]=0});
SAVE.contracts=SAVE.contracts||{};SAVE.feats=SAVE.feats||{};SAVE.log=SAVE.log||[];SAVE.best=SAVE.best||{};
SAVE.stats=Object.assign({flights:0,deliveries:0,rings:0,bullseyes:0,landingsS:0,bossWins:0,blessings:{}},SAVE.stats||{});
SAVE.stats.blessings=SAVE.stats.blessings||{};
const save=()=>{try{localStorage.setItem('auroraCourierSave',JSON.stringify(SAVE))}catch(e){}};
