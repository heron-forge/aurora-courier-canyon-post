'use strict';
/* render.js: raw WebGL programs, matrices, ink-and-gouache mesh builder. */
/* ---------------- raw WebGL: toon bands, ink strata, hatching, tight depth ---------------- */
const canvas=$('gl');let gl=null;
try{gl=canvas.getContext('webgl',{antialias:true,depth:true,stencil:false,alpha:false,powerPreference:'high-performance'})}catch(e){}
if(!gl){document.body.innerHTML='<p style="padding:40px;font-size:20px">Aurora Courier needs WebGL. Please try a modern browser.</p>';throw new Error('no webgl')}
function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s}
function program(vs,fs){const p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,vs));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,fs));
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));return p}
const PROG=program(
`attribute vec3 aPos;attribute vec3 aNorm;attribute vec4 aCol;attribute float aGlow;
uniform mat4 uMVP;varying vec3 vN;varying vec3 vW;varying vec4 vC;varying float vG;
void main(){vN=aNorm;vW=aPos;vC=aCol;vG=aGlow;gl_Position=uMVP*vec4(aPos,1.0);}`,
`precision highp float;varying vec3 vN;varying vec3 vW;varying vec4 vC;varying float vG;
uniform vec3 uSun;uniform vec3 uCam;uniform vec3 uFog;uniform float uFogD;uniform vec3 uHemi;uniform float uTime;uniform float uFlash;
void main(){vec3 N=normalize(vN);float d=max(dot(N,uSun),0.0);
 float band=d>0.72?1.06:d>0.42?0.86:d>0.16?0.64:0.46;
 vec3 col=vC.rgb*(uHemi*0.42+band*0.78);
 float steep=1.0-abs(N.y);
 float strata=smoothstep(0.90,1.0,fract(vW.y/15.0))*steep*(1.0-clamp(vG,0.0,1.0));
 col*=1.0-strata*0.24;
 float hatch=smoothstep(0.82,0.97,fract((vW.x+vW.y*1.7+vW.z)*0.09))*steep*(1.0-d)*(1.0-clamp(vG,0.0,1.0));
 col*=1.0-hatch*0.13;
 vec3 V=normalize(uCam-vW);float rim=pow(1.0-abs(dot(N,V)),3.0);
 col+=rim*vec3(1.0,0.82,0.58)*0.20;
 col+=vC.rgb*vG*1.35+vec3(1.0,0.9,0.7)*vG*0.35;
 col+=uFlash*0.55;
 float dist=length(uCam-vW);float fd=dist*uFogD*2.1;float f=1.0-exp(-fd*fd);
 col=mix(col,uFog,clamp(f,0.0,1.0));
 gl_FragColor=vec4(col,vC.a);}`);
const SKYPROG=program(
`attribute vec2 aP;varying vec2 vP;void main(){vP=aP;gl_Position=vec4(aP,0.999,1.0);}`,
`precision highp float;varying vec2 vP;uniform vec3 uC0;uniform vec3 uC1;uniform vec3 uC2;uniform vec3 uC3;
uniform vec2 uSunP;uniform vec3 uSunC;uniform float uAsp;uniform float uTime;uniform float uStars;uniform float uAurora;uniform float uFlash;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){float y=vP.y*0.5+0.5;
 vec3 col=y<0.42?mix(uC3,uC2,y/0.42):y<0.72?mix(uC2,uC1,(y-0.42)/0.30):mix(uC1,uC0,(y-0.72)/0.28);
 float sd=length((vP-uSunP)*vec2(uAsp,1.0));
 col+=uSunC*smoothstep(0.34,0.0,sd)*0.55;
 col=mix(col,uSunC*1.25,smoothstep(0.115,0.10,sd));
 col=mix(col,vec3(0.16,0.08,0.20),smoothstep(0.125,0.118,sd)*smoothstep(0.10,0.108,sd)*0.0);
 if(uStars>0.01){vec2 g=floor(vP*vec2(160.0,90.0));float h=hash(g);
  float star=step(0.992,h)*smoothstep(0.35,0.8,y)*(0.6+0.4*sin(uTime*2.0+h*40.0));
  col+=vec3(1.0,0.97,0.9)*star*uStars;}
 if(uAurora>0.01){for(int i=0;i<3;i++){float fi=float(i);
  float wave=sin(vP.x*2.6+uTime*0.35+fi*1.7)*0.09+sin(vP.x*6.0-uTime*0.22+fi)*0.035;
  float band=exp(-pow((y-(0.78-fi*0.10)+wave)*7.5,2.0));
  vec3 ac=i==0?vec3(0.25,1.0,0.62):i==1?vec3(0.30,0.75,1.0):vec3(0.85,0.45,1.0);
  col+=ac*band*0.34*uAurora*(0.75+0.25*sin(uTime*0.8+vP.x*9.0+fi*2.0));}}
 col+=uFlash*0.6;
 gl_FragColor=vec4(col,1.0);}`);
const U={};['uMVP','uSun','uCam','uFog','uFogD','uHemi','uTime','uFlash'].forEach(n=>U[n]=gl.getUniformLocation(PROG,n));
const SU={};['uC0','uC1','uC2','uC3','uSunP','uSunC','uAsp','uTime','uStars','uAurora','uFlash'].forEach(n=>SU[n]=gl.getUniformLocation(SKYPROG,n));
const dynBuf=gl.createBuffer(),terrBuf=gl.createBuffer(),skyBuf=gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER,skyBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
/* matrix helpers (column-major) */
function persp(fov,asp,n,f){const t=1/Math.tan(fov/2),o=new Float32Array(16);o[0]=t/asp;o[5]=t;o[10]=(f+n)/(n-f);o[11]=-1;o[14]=2*f*n/(n-f);return o}
function lookAt(e,c,up){let zx=e[0]-c[0],zy=e[1]-c[1],zz=e[2]-c[2];let l=Math.hypot(zx,zy,zz)||1;zx/=l;zy/=l;zz/=l;
 let xx=up[1]*zz-up[2]*zy,xy=up[2]*zx-up[0]*zz,xz=up[0]*zy-up[1]*zx;l=Math.hypot(xx,xy,xz)||1;xx/=l;xy/=l;xz/=l;
 const yx=zy*xz-zz*xy,yy=zz*xx-zx*xz,yz=zx*xy-zy*xx,o=new Float32Array(16);
 o[0]=xx;o[1]=yx;o[2]=zx;o[4]=xy;o[5]=yy;o[6]=zy;o[8]=xz;o[9]=yz;o[10]=zz;
 o[12]=-(xx*e[0]+xy*e[1]+xz*e[2]);o[13]=-(yx*e[0]+yy*e[1]+yz*e[2]);o[14]=-(zx*e[0]+zy*e[1]+zz*e[2]);o[15]=1;return o}
function mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o}
/* ---------------- mesh builder: flat-shaded ink-and-gouache solids ---------------- */
class Mesh{constructor(){this.d=[]}
 tri(a,b,c,col,glow,alpha){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
  let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
  const al=alpha===undefined?1:alpha,g=glow||0;
  for(const p of[a,b,c])this.d.push(p[0],p[1],p[2],nx,ny,nz,col[0],col[1],col[2],al,g)}
 quad(a,b,c,d,col,glow,alpha){this.tri(a,b,c,col,glow,alpha);this.tri(a,c,d,col,glow,alpha)}
 /* oriented box: centre, half-extents, basis vectors (unit) */
 box(c,h,bx,by,bz,col,glow,alpha){const P=(sx,sy,sz)=>[c[0]+bx[0]*h[0]*sx+by[0]*h[1]*sy+bz[0]*h[2]*sz,
    c[1]+bx[1]*h[0]*sx+by[1]*h[1]*sy+bz[1]*h[2]*sz,c[2]+bx[2]*h[0]*sx+by[2]*h[1]*sy+bz[2]*h[2]*sz];
  const a=P(-1,-1,-1),b=P(1,-1,-1),cc=P(1,1,-1),d=P(-1,1,-1),e=P(-1,-1,1),f=P(1,-1,1),g=P(1,1,1),h2=P(-1,1,1);
  const sh=(k)=>[col[0]*k,col[1]*k,col[2]*k];
  this.quad(e,f,g,h2,col,glow,alpha);this.quad(b,a,d,cc,sh(.72),glow,alpha);
  this.quad(f,b,cc,g,sh(.88),glow,alpha);this.quad(a,e,h2,d,sh(.8),glow,alpha);
  this.quad(h2,g,cc,d,sh(1.08),glow,alpha);this.quad(a,b,f,e,sh(.6),glow,alpha)}
 abox(x,y,z,hx,hy,hz,col,glow,alpha){this.box([x,y,z],[hx,hy,hz],[1,0,0],[0,1,0],[0,0,1],col,glow,alpha)}
 cone(x,y,z,r,h,seg,col,glow,alpha){for(let i=0;i<seg;i++){const a1=i/seg*TAU,a2=(i+1)/seg*TAU;
   const shade=.78+.34*Math.abs(Math.sin(a1*1.5));
   this.tri([x+Math.cos(a1)*r,y,z+Math.sin(a1)*r],[x+Math.cos(a2)*r,y,z+Math.sin(a2)*r],[x,y+h,z],
    [col[0]*shade,col[1]*shade,col[2]*shade],glow,alpha)}}
 cyl(x,y,z,r,h,seg,col,glow,alpha,open){for(let i=0;i<seg;i++){const a1=i/seg*TAU,a2=(i+1)/seg*TAU;
   const p1=[x+Math.cos(a1)*r,y,z+Math.sin(a1)*r],p2=[x+Math.cos(a2)*r,y,z+Math.sin(a2)*r];
   this.quad(p1,p2,[p2[0],y+h,p2[2]],[p1[0],y+h,p1[2]],col,glow,alpha);
   if(!open)this.tri([x,y+h,z],[p1[0],y+h,p1[2]],[p2[0],y+h,p2[2]],col,glow,alpha)}}
 sphere(x,y,z,r,col,glow,alpha,sy){const seg=12,rings=8;sy=sy||1;
  for(let j=0;j<rings;j++){const p1=j/rings*Math.PI,p2=(j+1)/rings*Math.PI;
   for(let i=0;i<seg;i++){const a1=i/seg*TAU,a2=(i+1)/seg*TAU;
    const P=(p,a)=>[x+Math.sin(p)*Math.cos(a)*r,y+Math.cos(p)*r*sy,z+Math.sin(p)*Math.sin(a)*r];
    const shade=.8+.3*Math.sin(p1);
    this.quad(P(p1,a1),P(p1,a2),P(p2,a2),P(p2,a1),[col[0]*shade,col[1]*shade,col[2]*shade],glow,alpha)}}}
 disc(x,y,z,r,col,glow,alpha,seg){seg=seg||20;for(let i=0;i<seg;i++){const a1=i/seg*TAU,a2=(i+1)/seg*TAU;
   this.tri([x,y,z],[x+Math.cos(a1)*r,y,z+Math.sin(a1)*r],[x+Math.cos(a2)*r,y,z+Math.sin(a2)*r],col,glow,alpha)}}
 ring(cx,cy,cz,r,tube,yaw,col,glow,alpha){const seg=26,cs=Math.cos(yaw),sn=Math.sin(yaw);
  for(let i=0;i<seg;i++){const a1=i/seg*TAU,a2=(i+1)/seg*TAU;
   const P=(a,rr)=>[cx+Math.cos(a)*rr*cs,cy+Math.sin(a)*rr,cz-Math.cos(a)*rr*sn];
   this.quad(P(a1,r-tube),P(a2,r-tube),P(a2,r+tube),P(a1,r+tube),col,glow,alpha)}}
 prism(x,y,z,hx,hy,hz,col,glow){ /* roof: ridge along z */
  const a=[x-hx,y,z-hz],b=[x+hx,y,z-hz],c=[x+hx,y,z+hz],d=[x-hx,y,z+hz],e=[x,y+hy,z-hz],f=[x,y+hy,z+hz];
  this.quad(a,e,f,d,col,glow);this.quad(b,c,f,e,[col[0]*.85,col[1]*.85,col[2]*.85],glow);
  this.tri(a,b,e,[col[0]*.7,col[1]*.7,col[2]*.7],glow);this.tri(d,f,c,[col[0]*.7,col[1]*.7,col[2]*.7],glow)}
 beam(a,b,w,col,glow,alpha){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz)||1;
  let px=-dz/l,pz=dx/l;if(Math.abs(px)+Math.abs(pz)<.01){px=1;pz=0}
  const p=[px*w,0,pz*w],q=[0,w,0];
  const A=(s,t)=>[a[0]+p[0]*s+q[0]*t,a[1]+p[1]*s+q[1]*t,a[2]+p[2]*s+q[2]*t];
  const B=(s,t)=>[b[0]+p[0]*s+q[0]*t,b[1]+p[1]*s+q[1]*t,b[2]+p[2]*s+q[2]*t];
  this.quad(A(-1,0),A(1,0),B(1,0),B(-1,0),col,glow,alpha);
  this.quad(A(0,-1),B(0,-1),B(0,1),A(0,1),col,glow,alpha)}
 count(){return this.d.length/11}}
function drawMesh(mesh,buf,usage){if(!mesh.d.length)return;
 gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh.d),usage||gl.DYNAMIC_DRAW);
 const stride=44;
 const aP=gl.getAttribLocation(PROG,'aPos'),aN=gl.getAttribLocation(PROG,'aNorm'),aC=gl.getAttribLocation(PROG,'aCol'),aG=gl.getAttribLocation(PROG,'aGlow');
 gl.enableVertexAttribArray(aP);gl.enableVertexAttribArray(aN);gl.enableVertexAttribArray(aC);gl.enableVertexAttribArray(aG);
 gl.vertexAttribPointer(aP,3,gl.FLOAT,false,stride,0);gl.vertexAttribPointer(aN,3,gl.FLOAT,false,stride,12);
 gl.vertexAttribPointer(aC,4,gl.FLOAT,false,stride,24);gl.vertexAttribPointer(aG,1,gl.FLOAT,false,stride,40);
 gl.drawArrays(gl.TRIANGLES,0,mesh.count())}
