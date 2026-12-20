'use strict';
/* aircraft.js: courier plane, rival, Lantern Thief, village props. */
/* ---------------- drawing the little courier plane & friends ---------------- */
function basis(yaw,pitch,roll){const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const f=[sy*cp,sp,-cy*cp];
 let r=[cy,0,sy];let u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]];
 const cr=Math.cos(roll),sr=Math.sin(roll);
 const r2=[r[0]*cr+u[0]*sr,r[1]*cr+u[1]*sr,r[2]*cr+u[2]*sr];
 const u2=[u[0]*cr-r[0]*sr,u[1]*cr-r[1]*sr,u[2]*cr-r[2]*sr];
 return{f,r:r2,u:u2}}
function drawPlane(m,pos,yaw,pitch,roll,paint,accent,scale,prop,parcel,glow){
 const B=basis(yaw,pitch,roll),s=scale||1;
 const P=(x,y,z)=>[pos[0]+(B.r[0]*x+B.u[0]*y+B.f[0]*z)*s,pos[1]+(B.r[1]*x+B.u[1]*y+B.f[1]*z)*s,pos[2]+(B.r[2]*x+B.u[2]*y+B.f[2]*z)*s];
 const body=hex(paint),acc=hex(accent),cream=hex('#fff3d6'),dark=hex('#2c2038');
 /* ink outline shell: slightly larger dark copy of the silhouette core */
 m.box(P(0,-.06,.2),[.9*s,.68*s,3.15*s],B.r,B.u,B.f,INK,0);
 m.box(P(0,0,1.5),[.82*s,.78*s,1.9*s],B.r,B.u,B.f,body,glow||0);          /* nose + cabin block */
 m.box(P(0,.12,-1.7),[.58*s,.55*s,1.7*s],B.r,B.u,B.f,body,glow||0);       /* tapering tail */
 m.box(P(0,.66,.75),[.62*s,.46*s,1.15*s],B.r,B.u,B.f,hex('#bfe6f2'),.35);   /* canopy glass */
 m.box(P(0,-.15,3.35),[.72*s,.66*s,.4*s],B.r,B.u,B.f,acc,glow||0);        /* engine cowling */
 m.box(P(0,0,.55),[4.6*s,.14*s,1.05*s],B.r,B.u,B.f,body,glow||0);
 m.box(P(0,.1,.55),[4.62*s,.06*s,.34*s],B.r,B.u,B.f,acc,.25);          /* main wing */
 m.box(P(-4.35,0,.55),[.5*s,.2*s,1.1*s],B.r,B.u,B.f,body,0);
 m.box(P(4.35,0,.55),[.5*s,.2*s,1.1*s],B.r,B.u,B.f,body,0);
 m.box(P(0,.28,-3.15),[1.9*s,.11*s,.75*s],B.r,B.u,B.f,acc,0);             /* tailplane */
 m.box(P(0,.85,-3.2),[.12*s,.85*s,.8*s],B.r,B.u,B.f,body,0);              /* fin */
 m.box(P(0,.95,-3.2),[.16*s,.3*s,.82*s],B.r,B.u,B.f,cream,.3);
 /* mail stripe + roundel */
 m.box(P(0,-.35,1.2),[.86*s,.22*s,2.6*s],B.r,B.u,B.f,cream,.12);
 m.box(P(-.86,.1,.4),[.06*s,.42*s,.42*s],B.r,B.u,B.f,cream,.4);
 m.box(P(.86,.1,.4),[.06*s,.42*s,.42*s],B.r,B.u,B.f,cream,.4);
 /* landing skids */
 m.beam(P(-.7,-1.05,1.9),P(-.7,-1.05,-.6),.09*s,dark);m.beam(P(.7,-1.05,1.9),P(.7,-1.05,-.6),.09*s,dark);
 m.beam(P(-.7,-1.0,1.4),P(-.5,-.5,1.2),.07*s,dark);m.beam(P(.7,-1.0,1.4),P(.5,-.5,1.2),.07*s,dark);
 /* propeller: two blades + translucent disc */
 const pa=prop||0;
 for(let i=0;i<2;i++){const a=pa+i*Math.PI;
  m.beam(P(0,0,3.85),P(Math.cos(a)*1.85,Math.sin(a)*1.85,3.85),.17*s,hex('#6e4a2f'))}
 m.sphere(...P(0,0,3.9),.3*s,acc,.2);
 if(parcel){m.box(P(0,-1.05,.2),[.62*s,.5*s,.62*s],B.r,B.u,B.f,hex('#c98a4b'),0);
  m.box(P(0,-1.05,.2),[.66*s,.14*s,.66*s],B.r,B.u,B.f,hex('#e4572e'),.15)}
 /* fluttering courier scarf */
 const w=Math.sin(prop*1.7)*.3;
 m.beam(P(0,.75,.1),P(w,.95,-1.5),.16*s,hex('#ffd166'),.25);
 m.beam(P(w,.95,-1.5),P(w*1.8,.8+Math.cos(prop*1.3)*.2,-2.6),.13*s,hex('#f08a4b'),.25);
 return B}
function drawBoss(m,b,t){const[x,y,z]=b.pos;
 const sway=Math.sin(t*.7)*.06;
 /* great stolen lantern balloon, banded like a festival drum */
 const cols=['#c93b3b','#f08a2e','#a62b4d','#e4572e','#f2b13c','#c93b3b'];
 for(let i=0;i<6;i++){const yy=y+13-i*4.4,r=13.5*Math.sin(Math.acos(clamp((i-2.5)/3.2,-1,1)))+2;
  m.cyl(x,yy-2.2,z,r,4.4,14,hex(cols[i]),.34)}
 m.cone(x,y+15.5,z,5,5,10,hex('#7a2e4d'),.3);
 m.sphere(x,y+21,z,1.6,hex('#ffd166'),1.2);
 for(let i=0;i<8;i++){const a=i/8*TAU+sway;
  m.beam([x+Math.cos(a)*10,y-12,z+Math.sin(a)*10],[x+Math.cos(a)*4.4,y-19,z+Math.sin(a)*4.4],.14,INK);
  m.sphere(x+Math.cos(a)*11.5,y-13.5+Math.sin(t*2+i)*.6,z+Math.sin(a)*11.5,1.15,hex('#ffb35c'),1.1)}
 m.box([x,y-21.5,z],[4.6,2.4,4.6],[Math.cos(sway),0,Math.sin(sway)],[0,1,0],[-Math.sin(sway),0,Math.cos(sway)],hex('#5c3a54'),0);
 m.box([x,y-18.6,z],[4.9,.5,4.9],[1,0,0],[0,1,0],[0,0,1],hex('#ffd166'),.4);
 /* stolen parcels dangling as trophies + side propellers */
 for(let i=-1;i<=1;i++){m.beam([x+i*3.4,y-23.5,z],[x+i*3.4,y-27,z],.1,INK);
  m.abox(x+i*3.4,y-28.2,z,1,1,1,hex('#c98a4b'),0)}
 for(const sd of[-1,1]){m.beam([x+sd*4.6,y-21,z],[x+sd*8,y-21,z],.3,INK);
  const a=t*22*sd;m.beam([x+sd*8,y-21,z],[x+sd*8,y-21+Math.cos(a)*3.4,z+Math.sin(a)*3.4],.28,hex('#6e4a2f'));
  m.beam([x+sd*8,y-21,z],[x+sd*8,y-21-Math.cos(a)*3.4,z-Math.sin(a)*3.4],.28,hex('#6e4a2f'))}
 /* thief's mask lantern face */
 for(let i=0;i<10;i++){const a=i/10*TAU;m.beam([x+Math.cos(a)*12.8,y+12,z+Math.sin(a)*12.8],[x+Math.cos(a)*11,y-12,z+Math.sin(a)*11],.32,INK)}
 m.sphere(x,y+2,z+12.4,3.4,hex('#fff3d6'),.75);
 m.abox(x-1.3,y+2.8,z+15.2,.65,.65,.3,INK,.2);m.abox(x+1.3,y+2.8,z+15.2,.65,.65,.3,INK,.2);
 m.abox(x,y+.4,z+15.4,1.7,.45,.3,hex('#c93b5c'),.35)}
function drawProp(m,p,L,t){const{x,y,z,sc}=p,night=L.amb==='night'||L.amb==='storm';
 if(p.kind==='tree'){m.cyl(x,y,z,.42*sc,4.5*sc,6,hex('#5c4030'));
  const tc=hex(L.tree);
  m.cone(x,y+3.4*sc,z,3.4*sc,7*sc,8,tc);m.cone(x,y+7*sc,z,2.5*sc,6*sc,8,mixc(tc,[1,1,1],L.amb==='snow'?.45:.12));
  m.cone(x,y+10.4*sc,z,1.5*sc,4.6*sc,8,mixc(tc,[1,1,1],L.amb==='snow'?.7:.2))}
 else if(p.kind==='cactus'){const c=hex('#3f7a4a');m.cyl(x,y,z,.8*sc,8*sc,7,c);
  m.cyl(x-1.7*sc,y+3.4*sc,z,.5*sc,3.4*sc,6,c);m.cyl(x+1.7*sc,y+4.4*sc,z,.5*sc,2.8*sc,6,c);
  m.beam([x,y+4.6*sc,z],[x-1.7*sc,y+4.6*sc,z],.45*sc,c);m.beam([x,y+5.6*sc,z],[x+1.7*sc,y+5.6*sc,z],.45*sc,c);
  m.sphere(x,y+8.4*sc,z,.55*sc,hex('#ff8fab'),.5)}
 else if(p.kind==='house'){const wall=hex(L.wall),roof=hex(L.roof);
  m.abox(x,y+4*sc,z,5.4*sc,4*sc,4.6*sc,wall);
  m.prism(x,y+8*sc,z,6.2*sc,3.6*sc,5.4*sc,roof);
  m.abox(x,y+2.6*sc,z+4.65*sc,1.1*sc,2.6*sc,.18,hex('#6e4a2f'));
  const win=night?.95:.25;
  m.abox(x-2.8*sc,y+4.6*sc,z+4.65*sc,.95*sc,.95*sc,.16,hex('#ffd98a'),win);
  m.abox(x+2.8*sc,y+4.6*sc,z+4.65*sc,.95*sc,.95*sc,.16,hex('#ffd98a'),win);
  m.abox(x+3.4*sc,y+10.6*sc,z-2*sc,.7*sc,1.8*sc,.7*sc,hex('#8a7a72'));
  if(night)m.sphere(x,y+12.6*sc,z,1*sc,hex('#ffb35c'),1.1)}
 else if(p.kind==='rock'){const c=mixc(hex(L.rock[1]),hex(L.rock[3]),p.hue);
  m.cone(x,y,z,5.5*sc,8*sc,6,c);m.cone(x+2.6*sc,y,z+1.6*sc,3.4*sc,5.4*sc,5,mixc(c,[1,1,1],.15))}
 else if(p.kind==='lantern'){m.cyl(x,y,z,.22*sc,9*sc,5,hex('#3a2a44'));
  m.sphere(x,y+9.8*sc,z,1.25*sc,hex(p.hue<.5?'#ffb35c':'#ff8fab'),1.25,1,1.18);
  m.abox(x,y+11.4*sc,z,.7*sc,.3*sc,.7*sc,hex('#7a2e4d'))}}
