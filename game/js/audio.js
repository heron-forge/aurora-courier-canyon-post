'use strict';
/* audio.js: synthesized engine, wind, chimes, postal waltz. */
/* ---------------- WebAudio: engine, wind, chimes, a postal waltz ---------------- */
const AU={ctx:null,muted:false,
 init(){if(this.ctx)return;if(navigator.userActivation&&!navigator.userActivation.hasBeenActive)return;try{this.ctx=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  const c=this.ctx;this.master=c.createGain();this.master.gain.value=.9;this.master.connect(c.destination);
  const nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=nb.getChannelData(0);let last=0;
  for(let i=0;i<d.length;i++){const w=Math.random()*2-1;last=(last+.02*w)/1.02;d[i]=last*3.2}
  this.noiseBuf=nb;
  const mk=(type,freq,g)=>{const src=c.createBufferSource();src.buffer=nb;src.loop=true;const f=c.createBiquadFilter();f.type=type;f.frequency.value=freq;const gn=c.createGain();gn.gain.value=g;src.connect(f);f.connect(gn);gn.connect(this.master);src.start();return{f,gn}};
  this.wind=mk('bandpass',700,0);this.rain=mk('highpass',2400,0);
  this.engOsc=c.createOscillator();this.engOsc.type='sawtooth';this.engOsc.frequency.value=70;
  this.engOsc2=c.createOscillator();this.engOsc2.type='square';this.engOsc2.frequency.value=35;
  const ef=c.createBiquadFilter();ef.type='lowpass';ef.frequency.value=520;this.engGain=c.createGain();this.engGain.gain.value=0;
  this.engOsc.connect(ef);this.engOsc2.connect(ef);ef.connect(this.engGain);this.engGain.connect(this.master);
  this.engOsc.start();this.engOsc2.start();this.nextNote=0;this.step=0;},
 resume(){if(this.ctx&&this.ctx.state==='suspended')this.ctx.resume()},
 tone(f,dur,type,vol,slide,delay){if(!this.ctx||this.muted)return;const c=this.ctx,t=c.currentTime+(delay||0);
  const o=c.createOscillator(),g=c.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);
  if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,slide),t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol||.18,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g);g.connect(this.master);o.start(t);o.stop(t+dur+.05)},
 noise(dur,vol,freq,type,delay){if(!this.ctx||this.muted)return;const c=this.ctx,t=c.currentTime+(delay||0);
  const s=c.createBufferSource();s.buffer=this.noiseBuf;s.loop=true;const f=c.createBiquadFilter();f.type=type||'lowpass';f.frequency.value=freq||900;
  const g=c.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  s.connect(f);f.connect(g);g.connect(this.master);s.start(t);s.stop(t+dur+.05)},
 pickup(){[880,1174,1568].forEach((f,i)=>this.tone(f,.35,'sine',.16,null,i*.07))},
 ring(){[659,988].forEach((f,i)=>this.tone(f,.5,'triangle',.2,null,i*.09));this.noise(.25,.05,5000,'highpass')},
 drop(){this.tone(1400,.7,'sine',.1,300)},
 deliver(good){(good?[523,659,784,1046]:[392,523,659]).forEach((f,i)=>this.tone(f,.45,'triangle',.2,null,i*.1));if(good)this.noise(.5,.08,6000,'highpass',.2)},
 crash(){this.noise(.35,.5,300);this.tone(70,.4,'sine',.5,38)},
 shoot(){this.tone(920,.16,'square',.07,240);this.noise(.1,.06,3000,'highpass')},
 hit(){this.tone(220,.2,'square',.14,90);this.noise(.18,.16,1200)},
 bossHit(){this.tone(156,.3,'sawtooth',.16,70);this.tone(1244,.25,'sine',.12,null,.03)},
 fanfare(){[523,659,784,1046,784,1046,1318].forEach((f,i)=>this.tone(f,.55,'triangle',.22,null,i*.13))},
 thunder(){this.noise(1.6,.4,140);this.noise(.8,.25,500,'bandpass',.1)},
 itemSfx(i){const base=[523,440,587,349,784,659,698,494][i],wave=['triangle','sine','square','triangle','sine','sine','triangle','sine'][i];
  const seqs=[[0,4,7,12,16],[0,7,12,19],[0,12,7,12,19],[0,3,7,10],[12,7,4,0,12],[0,9,14,21],[0,5,12,17,24],[12,11,9,7,4]];
  seqs[i].forEach((s,k)=>this.tone(base*Math.pow(2,s/12),.5,wave,.17,null,k*(i===7?.16:.085)));
  if(i===4)this.noise(.7,.3,2400,'bandpass');if(i===0)this.noise(.8,.2,900,'bandpass');if(i===6)this.noise(.6,.12,7000,'highpass')},
 frame(speed01,playing,storm){if(!this.ctx)return;const t=this.ctx.currentTime,m=this.muted?0:1;
  this.master.gain.setTargetAtTime(.9*m,t,.05);
  this.engGain.gain.setTargetAtTime(playing?.05+speed01*.075:0,t,.12);
  this.engOsc.frequency.setTargetAtTime(58+speed01*95,t,.1);this.engOsc2.frequency.setTargetAtTime(29+speed01*48,t,.1);
  this.wind.gn.gain.setTargetAtTime(playing?.03+speed01*speed01*.22:0,t,.2);
  this.wind.f.frequency.setTargetAtTime(500+speed01*1400,t,.2);
  this.rain.gn.gain.setTargetAtTime(storm&&playing?.07:0,t,.4);
  if(playing&&!this.muted){const scale=[0,2,4,7,9,12,14,16,19,21,24],mel=[4,5,7,5,4,2,4,-1,5,7,9,7,5,4,2,-1,4,5,7,9,10,9,7,5,4,2,1,2,4,-1,-1,-1];
   if(t>this.nextNote){this.nextNote=t+.27;const s=mel[this.step%mel.length];
    if(s>=0)this.tone(392*Math.pow(2,scale[s]/12),.5,'triangle',.055);
    if(this.step%8===0)this.tone(196*Math.pow(2,[0,5,7,4][(this.step/8|0)%4]/12),1.6,'sine',.05);
    if(this.step%2===0)this.noise(.05,.012,8000,'highpass');this.step++}}}};
