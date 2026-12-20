'use strict';
/* world.js: Vermilion Gorge heightfield, course furniture, 3 storm fronts, fuel depots. */
/* ---------------- the canyon: one heightfield paints and collides ---------------- */
const W={lvl:0,L:null,terr:null,rings:[],caskets:[],thermals:[],targets:[],depots:[],props:[],colliders:[],objectives:[],clouds:[],birds:[],fronts:[]};
const centerX=z=>Math.sin(z*.0011+W.L.seed)*70+Math.sin(z*.0031+W.L.seed*2)*26;
const valleyHalf=z=>105+Math.sin(z*.0017+W.L.seed*3)*34;
function groundH(x,z){const L=W.L,cx=centerX(z),d=Math.abs(x-cx),half=valleyHalf(z);
 const t=sstep(half,half+330,d);
 let h=Math.pow(t,1.65)*(190+fbm(x*.004+L.seed,z*.004)*230);
 h+=sstep(half*.55,half,d)*fbm(x*.02,z*.02+L.seed)*14;
 h+=(1-t)*fbm(x*.015+L.seed,z*.015)*5;
 if(L.amb==='desert')h+=(1-t)*Math.sin(x*.05+z*.02)*2.2;
 const flat=sstep(240,90,Math.abs(z-60))+sstep(240,90,Math.abs(z+(L.len-60)));
 return lerp(h,2,clamp(flat,0,1))}
function buildWorld(li){W.lvl=li;const L=W.L=LEVELS[li];const rng=mulberry(L.seed);
 const rock=L.rock.map(hex),floor=hex(L.floor);
 const m=new Mesh(),X0=-560,X1=560,STEPX=28,Z0=340,Z1=-L.len-420,STEPZ=34;
 const colAt=(x,z,h)=>{const cx=centerX(z),d=Math.abs(x-cx),half=valleyHalf(z),t=sstep(half,half+330,d);
  let c;const hn=clamp(h/300,0,1);
  if(t<.06)c=mixc(floor,rock[3],fbm(x*.03,z*.03)*.35);
  else{const band=clamp(hn*4.4+fbm(x*.01+L.seed,z*.01)*.9,0,3.99),bi=Math.floor(band);
   c=mixc(rock[bi],rock[Math.min(4,bi+1)],band-bi)}
  if(L.amb==='snow'&&h>95)c=mixc(c,[1,1,1],sstep(95,190,h));
  if(L.amb==='night'||L.amb==='storm'){if(h>210)c=mixc(c,[.85,.88,1],.35)}
  const river=Math.abs(x-(cx+Math.sin(z*.008)*22))<9&&t<.05;
  if(river&&L.amb!=='desert')c=hex(L.water);
  const v=.92+hash2(Math.floor(x/STEPX),Math.floor(z/STEPZ))*.16;
  return[c[0]*v,c[1]*v,c[2]*v]};
 for(let z=Z0;z>Z1;z-=STEPZ)for(let x=X0;x<X1;x+=STEPX){
  const p=(xx,zz)=>[xx,groundH(xx,zz),zz];
  const a=p(x,z),b=p(x+STEPX,z),c=p(x+STEPX,z-STEPZ),d=p(x,z-STEPZ);
  const cc=colAt(x+STEPX/2,z-STEPZ/2,(a[1]+c[1])/2);
  m.tri(a,b,c,cc);m.tri(a,c,d,[cc[0]*.94,cc[1]*.94,cc[2]*.94])}
 W.terr=m;
 /* silhouette ridge layers: flat ink mountains hugging both horizons */
 W.ridges=[];
 for(const side of[-1,1])for(let layer=0;layer<2;layer++){const rm=new Mesh(),base=430+layer*260;
  const shade=mixc(rock[0],hex(L.sky[1]),.25+layer*.3);
  for(let z=Z0+200;z>Z1-200;z-=90){const h1=170+fbm(z*.002+layer*9+side*3,L.seed)*260+layer*120;
   const h2=170+fbm((z-90)*.002+layer*9+side*3,L.seed)*260+layer*120;
   const x1=centerX(z)+side*(base+fbm(z*.003,L.seed)*90),x2=centerX(z-90)+side*(base+fbm((z-90)*.003,L.seed)*90);
   rm.quad([x1,-10,z],[x2,-10,z-90],[x2,h2,z-90],[x1,h1,z],shade)}
  W.ridges.push(rm)}
 /* course furniture along the postal route */
 W.rings=[];W.caskets=[];W.thermals=[];W.targets=[];W.depots=[];W.props=[];W.colliders=[];W.clouds=[];W.birds=[];
 const at=(s,off,y)=>{const z=-s;return[centerX(z)+off,y,z]};
 const ringS=[.06,.16,.30,.44,.58,.72,.86];
 ringS.forEach((f,i)=>{const s=L.len*f,p=at(s,Math.sin(i*2.1+L.seed)*46,58+((i*37)%50));
  W.rings.push({pos:p,r:17,done:false,id:i})});
 [.12,.36,.52,.66,.80,.93].forEach((f,i)=>{const s=L.len*f,p=at(s,Math.sin(i*3.3+L.seed)*60,64+((i*29)%44));
  W.caskets.push({pos:p,taken:false,spin:rng()*TAU})});
 [.10,.26,.47,.63,.82].forEach((f,i)=>{const s=L.len*f,p=at(s,Math.cos(i*2.7+L.seed)*52,0);
  W.thermals.push({x:p[0],z:p[2],r:34,str:15+(i%3)*4,phase:rng()*TAU})});
 [.20,.55,.78].forEach((f,i)=>{const s=L.len*f,z=-s,x=centerX(z)+((i%2)?-58:58);
  W.depots.push({pos:[x,groundH(x,z),z],id:i})});
 [.34,.68,.90].forEach((f,i)=>{const s=L.len*f,z=-s,x=centerX(z)+((i%2)?52:-52);
  W.targets.push({pos:[x,groundH(x,z)+.4,z],id:i,done:false})});
 /* villages, pines, cacti, lanterns, rocks — all collidable */
 for(let s=180;s<L.len-120;s+=26+rng()*30){const z=-s,side=rng()<.5?-1:1;
  const off=side*(58+rng()*130),x=centerX(z)+off,y=groundH(x,z),roll=rng();
  if(Math.abs(off)<72&&roll<.45)continue;
  let kind='tree';
  if(L.amb==='desert'&&roll<.4)kind='cactus';else if(roll<.22)kind='house';else if(roll<.3)kind='rock';
  else if((L.amb==='night')&&roll<.5)kind='lantern';
  const sc=.8+rng()*.9;
  W.props.push({kind,x,y,z,sc,rot:rng()*TAU,hue:rng()});
  const rad=kind==='house'?11*sc:kind==='rock'?6*sc:3.2*sc,hh=kind==='house'?15*sc:kind==='tree'?17*sc:kind==='cactus'?10*sc:8*sc;
  W.colliders.push({x,z,y,r:rad,h:hh,kind})}
 for(let i=0;i<26;i++){const z=-rng()*L.len,x=centerX(z)+(rng()-.5)*700;
  W.clouds.push({x,y:190+rng()*130,z,sc:26+rng()*46,drift:.6+rng()})}
 for(let i=0;i<14;i++)W.birds.push({s:rng()*L.len,off:(rng()-.5)*160,y:80+rng()*70,ph:rng()*TAU,sp:9+rng()*7});
 /* three storm fronts bar every route; each leaves one calm gap to slip through */
 W.fronts=[.30,.55,.80].map((f,i)=>{const s=L.len*f,z=-s,gapSide=(i+L.seed)%2?1:-1;
  return{s,z,gapSide,gapX:centerX(z)+gapSide*92,warned:false,passed:false,threaded:false,core:false,ph:rng()*TAU}});
 /* the mission chain: a story in objectives */
 W.objectives=[
  {type:'ring',idx:0,text:'Thread the dawn ring',sub:'Follow the golden marker — drag or WASD to steer'},
  {type:'casket',text:'Snatch a wind-chime casket',sub:'Blessings live inside. Press C / ITEM to release one'},
  {type:'depot',idx:0,text:'Load a parcel at the depot',sub:'Swoop low through the teal beacon'},
  {type:'drop',idx:0,text:'Drop the parcel on the target',sub:'Press X / DROP above the painted rings'},
  {type:'ring',idx:2,text:'Climb the thermal, thread the ring',sub:'Spiral columns of rising air lift you for free'},
  {type:'ring',idx:3,text:'Race checkpoint — catch the rival!',sub:'Ink darts (Space / FIRE) slow a rival courier'},
  {type:'depot',idx:1,text:'Second parcel, second village',sub:'The post never rests'},
  {type:'drop',idx:1,text:'Deliver to the far target',sub:'Bullseye pays triple stamps'},
  {type:'ring',idx:5,text:'Thread the high ring',sub:'Boost (Shift) through the headwind'},
  {type:'depot',idx:2,text:'Final parcel of the route',sub:'Almost home, courier'},
  {type:'drop',idx:2,text:'Last delivery',sub:'Make it sing'},
  {type:'finish',text:'Land on the home strip',sub:'G gear down · F flaps · − throttle · cross slow, centred, gentle for grade S'}];
 if(L.boss)W.objectives.splice(8,0,{type:'boss',text:'Drive off the Lantern Thief!',sub:'Ink darts and blessings sting — mind the lantern bombs'});
 return W}
