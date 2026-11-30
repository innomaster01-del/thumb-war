// ===== core: canvas, profile, sound, small helpers =====
'use strict';
const PI=Math.PI,TAU=PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[(Math.random()*a.length)|0];
const ease=t=>1-Math.pow(1-clamp(t,0,1),3),easeIO=t=>{t=clamp(t,0,1);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const $=id=>document.getElementById(id);

// ---------- canvas ----------
const cv=$('c'),ctx=cv.getContext('2d');let W=0,H=0,DPR=1;
const SAFE={t:0,b:0};
function resize(){DPR=Math.min(2.5,window.devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);
  const cs=getComputedStyle(document.documentElement);SAFE.t=parseFloat(cs.getPropertyValue('--sat'))||0;SAFE.b=parseFloat(cs.getPropertyValue('--sab'))||0;
  if(window.onResize)window.onResize();}
addEventListener('resize',resize);

// ---------- profile ----------
const KEY='thumbwar-v1';
const PROF=Object.assign({name:'',coins:120,owned:['hat_none','face_none','skin_peach','eyes_round','sleeve_blue'],
  look:{skin:'skin_peach',hat:'hat_none',face:'face_none',eyes:'eyes_round',sleeve:'sleeve_blue'},
  career:{stars:{},unlocked:1},sfx:true,voice:true,vib:true,stats:{w:0,l:0,pins:0,bonks:0},tut:false},(()=>{try{return JSON.parse(localStorage.getItem(KEY))||{};}catch(e){return{};}})());
function save(){try{localStorage.setItem(KEY,JSON.stringify(PROF));}catch(e){}}
function buzz(p){if(PROF.vib===false)return;try{navigator.vibrate&&navigator.vibrate(p);}catch(e){}}

// ---------- sound: soft synth effects + announcer voice ----------
let AC=null,BUS=null;
function initAudio(){if(AC){if(AC.state==='suspended')AC.resume();return;}try{AC=new(window.AudioContext||window.webkitAudioContext)();
  const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=4200;const g=AC.createGain();g.gain.value=.9;lp.connect(g);g.connect(AC.destination);BUS=lp;}catch(e){AC=null;}}
const canPlay=()=>AC&&PROF.sfx!==false;
function tone(fr,type,vol,dur,step){if(!canPlay())return;const t0=AC.currentTime;(Array.isArray(fr)?fr:[fr]).forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain(),t=t0+i*(step||0);
  o.type=type||'sine';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol||.1,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+(dur||.15));o.connect(g);g.connect(BUS);o.start(t);o.stop(t+(dur||.15)+.02);});}
function sweep(f0,f1,type,vol,dur){if(!canPlay())return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(g);g.connect(BUS);o.start(t);o.stop(t+dur+.02);}
let NB=null;function noise(vol,dur,f,q){if(!canPlay())return;if(!NB){NB=AC.createBuffer(1,AC.sampleRate*.6,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
  const t=AC.currentTime,s=AC.createBufferSource(),bp=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;bp.type='bandpass';bp.frequency.value=f||1200;bp.Q.value=q||.8;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(bp);bp.connect(g);g.connect(BUS);s.start(t);s.stop(t+dur+.02);}
const SFX={
  bonk(p){sweep(420,120,'sine',.42*(p||1),.16);noise(.22*(p||1),.09,900,1.4);tone([1320],'triangle',.05,.07);},
  pin(){sweep(300,70,'sine',.5,.3);noise(.3,.2,500,.9);},
  whoosh(){noise(.09,.13,2400,.7);},
  clash(){tone([1568,2093],'triangle',.09,.18,.02);noise(.18,.08,3000,2);},
  squeak(){sweep(900,1500,'sine',.07,.09);},
  boing(){sweep(220,560,'sine',.14,.18);},
  tick(){tone([880],'sine',.05,.06);},
  coin(){tone([988,1319],'sine',.08,.12,.07);},
  click(){tone([660],'sine',.05,.05);},
  win(){tone([523,659,784,1047],'triangle',.09,.25,.09);},
  lose(){tone([392,330,262],'triangle',.08,.3,.13);},
  heart(){tone([330,247],'sine',.1,.16,.05);}};
function sfx(n,p){try{SFX[n]&&SFX[n](p);}catch(e){}}
const VO={},VOLIST=['declare','fight','pinned','escape','one','two','three','ko','youwin','youlose','perfect','clash','bonk','round','finalr'];
function loadVO(){VOLIST.forEach(k=>{const a=new Audio('vo/'+k+'.mp3');a.preload='auto';VO[k]=a;});}
function playVO(k){if(!AC||PROF.voice===false||PROF.sfx===false||!VO[k])return;try{const a=VO[k];a.volume=.75;a.currentTime=0;a.play().catch(()=>{});}catch(e){}}
function stopVO(){VOLIST.forEach(k=>{try{VO[k]&&VO[k].pause();}catch(e){}});}

// ---------- screens ----------
function show(id){document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('hide',s.id!==id));}
function toast(txt){const el=document.createElement('div');el.className='toast';el.textContent=txt;document.body.appendChild(el);setTimeout(()=>el.remove(),2200);}
