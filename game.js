// ===== the match: two thumbs, slams, bonks, pins, clashes, rounds, the computer opponent =====
'use strict';
const T_WIND=105,T_DOWN=105,T_HOLD=70,T_REC_MISS=440,T_REC_HIT=230,T_HURT=420,T_STUN=480,T_CD=110;
const LEAN_IN=.85,LEAN_OUT=-.95,SLAM_A=.92,SLAM_B=1.3,SLAM_SQ=1.24,HP=100,PIN_STEP=650,PIN_NEED=7,BONK=20,PIN_DMG=48;
const G={phase:'idle',t:0,pt:0,round:1,wins:[0,0],th:[],mode:'cpu',rival:null,arena:'sky',names:['You','CPU'],hitstop:0,shake:0,slow:1,slowT:0,zoom:1,zx:0,zy:0,pin:null,paused:false,said:null};
let LY=layout();
window.onResize=()=>{LY=layout();};

function skinned(look){return Object.assign({},look,{_sk:(ITEM[look.skin]||ITEM.skin_peach).c});}
function mkThumb(i,look,ai){return{i,s:i===0?1:-1,look:skinned(look),hp:HP,st:'ready',stT:0,a1:.1,a2:.08,sq:1,sqv:0,a1v:0,a2v:0,tgt:.1,hold:false,expr:'idle',exprT:0,hurt:0,
  hpLag:HP,blink:false,blinkT:rnd(1500,3500),cd:0,impT:0,windA:0,miss:false,reach:(ai&&ai.reach)||1,ai:ai||null,aiS:{wander:0,inRange:0,reacted:-1,slamN:0,punT:-1},combo:0,heartPop:-1,lastHitT:-9999};}

// ---------- geometry ----------
const VIEWFLIP=()=>!!G.netGuest;                       // the online guest sees itself on the left
const vSide=i=>VIEWFLIP()?1-i:i;
const LUNGE=.6;
function pts(T,view){const L=LY.L,{P,D,TW}=thumbDims(L),side=view?vSide(T.i):T.i,s=side===0?1:-1,px=LY.px[side]+s*(T.lunge||0)*LUNGE*L,py=LY.py;
  const pl=P*T.sq*(T.sp||1),dl=D*T.sq*(T.sd||1),d1x=s*Math.sin(T.a1),d1y=-Math.cos(T.a1),jx=px+d1x*pl,jy=py+d1y*pl,a=T.a1+T.a2,d2x=s*Math.sin(a),d2y=-Math.cos(a);
  const tl=dl-TW*.5,tx=jx+d2x*tl,ty=jy+d2y*tl;
  return{px,py,jx,jy,tx,ty,topx:jx+d2x*dl,topy:jy+d2y*dl,s,bx:px+d1x*P*.7,by:py+d1y*P*.7};}
function segDist(x,y,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy,u=l?clamp(((x-ax)*dx+(y-ay)*dy)/l,0,1):0;return Math.hypot(x-(ax+dx*u),y-(ay+dy*u));}
// ---- the slam: the thumb rears back, then arches over and brings its head DOWN onto the rival's head ----
// It aims where the rival's head is when the slam starts, so leaning away at the right moment makes it miss.
function rootAt(T,lg){const L=LY.L,s=T.i===0?1:-1;return[LY.px[T.i]+s*lg*LUNGE*L,LY.py];}
function reachOf(T){const{P,D}=thumbDims(LY.L);return(P+D)*1.25*(1+.15*clamp(T.windA!=null?T.windA:T.a1,0,1))*(T.reach||1);}
function aimAt(V){const p=pts(V);return[p.tx,p.ty-thumbDims(LY.L).TW*.3];}
// two-link pose whose tip centre lands on `aim`, coming from above
function ikPose(T,aim){const L=LY.L,{P,D,TW}=thumbDims(L),s=T.i===0?1:-1,K=rootAt(T,1),sq=1.05;
  let dx=(aim[0]-K[0])*s,dy=aim[1]-K[1];const dist=Math.hypot(dx,dy),R=reachOf(T);if(dist>R){dx*=R/dist;dy*=R/dist;}
  // the knuckle rides high and a little behind the target, so the head comes down on it
  const jx=dx-L*.1,jy=dy-L*.22,a1=Math.atan2(jx,-jy),pl=Math.hypot(jx,jy),ex=dx-jx,ey=dy-jy,a=Math.atan2(ex,-ey),dl=Math.hypot(ex,ey)+TW*.5;
  return{a1,a2:a-a1,sp:clamp(pl/(P*sq),.8,3.4),sd:clamp(dl/(D*sq),.8,2.4),sq,miss:dist>R};}
// would a slam from here reach the victim? (0 = yes; otherwise how far short)
function contact(att,vic,pose){if(pose){const K=rootAt(att,1),h=aimAt(vic);return Math.max(0,Math.hypot(h[0]-K[0],h[1]-K[1])-reachOf(att));}
  const A=pts(att),V=pts(vic);let m=1e9;
  // heads meet: the slamming head against the rival's head and upper thumb
  for(let k=.75;k<=1.001;k+=.125){const x=lerp(A.jx,A.tx,k),y=lerp(A.jy,A.ty,k);m=Math.min(m,segDist(x,y,lerp(V.jx,V.tx,.4),lerp(V.jy,V.ty,.4),V.tx,V.ty));}
  const tipD=Math.hypot(A.tx-V.tx,A.ty-V.ty);return Math.min(m,tipD);}
const HIT_R=()=>LY.L*.2;

// ---------- match flow ----------
function startMatch(opts){Object.assign(G,{mode:opts.mode,rival:opts.rival||null,arena:opts.arena||'sky',names:opts.names||[PROF.name||'You','CPU'],round:1,wins:[0,0],
  paused:false,over:false,online:!!opts.online,netGuest:!!opts.netGuest,stats:{bonks:0,pins:0,taken:0}});
  const ai=opts.ai||null;G.th=[mkThumb(0,opts.looks[0],null),mkThumb(1,opts.looks[1],opts.online?null:ai)];
  FX.length=0;show('play');startRound();}
function startRound(){G.th.forEach(T=>Object.assign(T,{hp:HP,hpLag:HP,sp:1,sd:1,lunge:0,st:'ready',stT:0,a1:.1,a2:.08,sq:1,tgt:.1,hold:false,expr:'idle',hurt:0,cd:0,combo:0}));
  G.pin=null;G.slow=1;G.zoom=1;G.zoomK=1;if(G.round>1)FX.length=0;setPhase('intro');
  if(!G.netGuest)emit({k:'rstart',i:0,r:G.round,fin:G.wins[0]===1&&G.wins[1]===1?1:0});
  if(G.rival&&G.round===1&&!G.online)G.said={txt:G.rival.lines[0],t:G.t};}
function setPhase(p){G.phase=p;G.pt=G.t;if(window.onPhase)window.onPhase(p);}
const INTRO=()=>G.round===1?3900:1900;
const BEATS=[120,560,1000,1480];

function hurtThumb(V,dmg,kind){V.hp=Math.max(0,V.hp-dmg);V.heartPop=G.t;V.hurt=1;V.lastHitT=G.t;}
function setSt(T,st){T.st=st;T.stT=0;}

// ---------- actions ----------
function canAct(T){return G.phase==='fight'&&T.st==='ready'&&T.cd<=0;}
function slam(i,feint){const T=G.th[i];if(!canAct(T))return false;T.windA=T.a1;T.feint=!!feint;setSt(T,'wind');T.impSeq=(T.impSeq||0)+1;T.expr='angry';T.exprT=0;emit({k:'wind',i});return true;}
function lean(i,tgt,hold){const T=G.th[i];if(!T)return;T.tgt=clamp(tgt,LEAN_OUT,LEAN_IN);T.hold=hold;}
function mash(i){if(G.phase!=='pin'||!G.pin||G.pin.vic!==i)return;G.pin.esc+=1;emit({k:'mash',i});}

// ---------- events: everything visible or audible goes through here, so the online guest can replay it ----------
function emit(e){if(window.netEmit)window.netEmit(e);fx(e);}
function fx(e){const T=G.th[e.i],O=G.th[1-e.i];if(!T)return;const P=T&&pts(T,true);
  switch(e.k){
  case'wind':sfx('whoosh');break;
  case'bonk':{const V=G.th[e.v],p=pts(V,true);sfx('bonk',e.c>1?1.15:1);comic(lerp(p.jx,p.tx,.5),p.ty-LY.L*.55,e.c>1?'COMBO x'+e.c:pick(['BONK!','POW!','WHAM!','BOP!','THWACK!']),pick(['#ffd23f','#ff5ca8','#7de3ff','#7dff8a']),e.c>1?36:46);
    burst(p.tx,p.ty,'#ffd23f',12,.55);ring(p.tx,p.ty);G.shake=11;G.hitstop=75;G.zoomK=1.06;G.zx=p.tx;G.zy=p.ty;buzz(30);if(Math.random()<.22)playVO('bonk');
    if(G.rival&&e.v===0&&!G.online&&Math.random()<.35)G.said={txt:G.rival.lines[2],t:G.t};break;}
  case'clash':{const a=pts(G.th[0],true),b=pts(G.th[1],true),x=(a.tx+b.tx)/2,y=(a.ty+b.ty)/2;sfx('clash');comic(x,y-LY.L*.6,'CLANG!','#ffffff',40);burst(x,y,'#fff6a0',14,.7);G.shake=7;G.hitstop=60;buzz(20);if(Math.random()<.4)playVO('clash');break;}
  case'miss':sfx('boing');break;
  case'pin':{const V=G.th[e.v],p=pts(V,true);sfx('pin');comic(p.jx,p.jy-LY.L*.7,'GOTCHA!','#ff5ca8',42);burst(p.tx,p.ty,'#ffffff',10,.4);G.shake=12;G.hitstop=90;buzz([40,30,40]);break;}
  case'count':playVO(['one','two','three'][e.n]);sfx('tick');buzz(18);break;
  case'pinned':{const V=G.th[e.v],p=pts(V,true);playVO('pinned');comic(W/2,H*.34,'PINNED!','#ff4757',52);burst(p.jx,p.jy,'#ffd23f',18,.7);G.shake=16;G.hitstop=120;buzz([60,40,80]);break;}
  case'escape':{const V=G.th[e.v],p=pts(V,true);playVO('escape');comic(p.jx,p.jy-LY.L*.8,'ESCAPED!','#7dff8a',40);burst(p.jx,p.jy,'#7dff8a',12,.6);sfx('boing');buzz(25);break;}
  case'mash':sfx('squeak');{const p=pts(T,true);burst(p.jx,p.jy,'#fff',2,.35);}break;
  case'ko':{const V=G.th[e.v],p=pts(V,true);playVO('ko');comic(W/2,H*.34,'K.O.!','#ffd23f',64);burst(p.tx,p.ty,'#ffd23f',24,.9);G.slow=.3;G.slowT=900;G.zoomK=1.18;G.zx=p.tx;G.zy=p.ty;G.shake=18;buzz([80,50,120]);break;}
  case'rstart':playVO(e.r===1?'declare':e.fin?'finalr':'round');break;
  case'fight':playVO('fight');comic(W/2,H*.34,'FIGHT!','#ff4757',60);break;}}

// ---------- the simulation ----------
const spring=(x,v,to,k,d,dt)=>{const a=(to-x)*k-v*d;v+=a*dt;x+=v*dt;return[x,v];};
function stepThumb(T,O,dt){T.stT+=dt;T.cd=Math.max(0,T.cd-dt);T.hurt=Math.max(0,T.hurt-dt/260);T.exprT+=dt;
  T.blinkT-=dt;if(T.blinkT<0){T.blink=!T.blink;T.blinkT=T.blink?110:rnd(1800,4200);}
  let ta1=T.a1,ta2=.08,tsq=1,tsp=1,tsd=1,k=.00055,dmp=.045;const u=T.stT;
  switch(T.st){
  case'ready':{if(!T.hold&&!T.ai&&!(G.online&&T.i===1))T.tgt=lerp(T.tgt,.12,1-Math.pow(.9985,dt));
    ta1=T.tgt+.06+Math.sin(G.t*.0042+T.i*2)*.05;ta2=.22+.7*Math.min(0,T.tgt)+Math.sin(G.t*.006+T.i)*.05;tsq=1+Math.sin(G.t*.0075+T.i*3)*.035;
    if(T.expr!=='idle'&&T.exprT>(T.expr==='smug'?900:500))T.expr='idle';
    if(O.st==='wind'&&contact(O,T,true)<HIT_R()*1.4)T.expr='scared';break;}
  case'wind':ta1=T.windA-.38;ta2=-.28;tsq=1.1;k=.0018;
    if(u>=T_WIND){if(T.feint){T.feint=false;setSt(T,'ready');T.cd=0;if(T.ai)T.aiS.after=G.t+rnd(90,170);break;}T.w0={a1:T.a1,a2:T.a2,sq:T.sq};T.ik=ikPose(T,aimAt(O));setSt(T,'down');}break;
  case'down':{const e=clamp(u/T_DOWN,0,1),f=1-Math.pow(1-e,2),w=T.w0,q=T.ik;T.a1=lerp(w.a1,q.a1,f);T.a2=lerp(w.a2,q.a2,f);T.sq=lerp(w.sq,q.sq,f);T.sp=lerp(1,q.sp,f);T.sd=lerp(1,q.sd,f);T.lunge=e;
    if(u>=T_DOWN||(e>.45&&contact(T,O,false)<HIT_R())){T.impT=G.t;impact(T,O);}return;}
  case'hold':ta1=T.hitA;ta2=T.hitB;tsq=T.hitSq||1;tsp=T.ik.sp;tsd=T.ik.sd;k=.003;if(u>=T_HOLD){setSt(T,'rec');}break;
  case'rec':{const dur=T.miss?T_REC_MISS:T_REC_HIT,e=u/dur;ta1=e<.6?T.hitA:lerp(T.hitA,T.tgt,(e-.6)/.4);ta2=e<.6?T.hitB:lerp(T.hitB,.3,(e-.6)/.4);tsq=e<.6?(T.hitSq||1):1;if(e<.6){tsp=T.ik.sp;tsd=T.ik.sd;}k=.0012;
    if(T.miss&&e<.65)T.expr='scared';if(u>=dur){setSt(T,'ready');T.cd=T_CD;}break;}
  case'clinch':ta1=T.a1+Math.sin(G.t*.06)*.01;ta2=T.a2;tsq=T.sq;tsp=T.sp;tsd=T.sd;k=.003;T.expr='angry';if(u>=280){setSt(T,'stun');T.a1v=-.004;}break;
  case'hurt':ta1=-.7;ta2=-.2;tsq=.9;k=.0012;T.expr='hurt';if(u>=T_HURT){setSt(T,'ready');T.expr='idle';T.tgt=Math.min(T.tgt,0);}break;
  case'stun':ta1=-.55;ta2=-.35;tsq=1.08;k=.0011;T.expr='hurt';if(u>=T_STUN){setSt(T,'ready');T.expr='idle';}break;
  case'pinning':{const q=ikPose(T,aimAt(O));q.a2+=.12;ta1=q.a1+Math.sin(G.t*.05)*.03;ta2=q.a2;tsq=q.sq*.97;tsp=q.sp;tsd=q.sd;}k=.003;T.expr='angry';break;
  case'pinned':ta1=-.12+Math.sin(G.t*.045)*.05;ta2=.85;tsq=.66;k=.003;T.expr='pinned';break;
  case'ko':ta1=-.28+Math.sin(G.t*.003)*.12;ta2=1.05;tsq=.88;k=.0008;T.expr='dizzy';break;
  case'win':ta1=Math.sin(G.t*.012)*.45;ta2=Math.sin(G.t*.012+1)*.25;tsq=1+Math.abs(Math.sin(G.t*.012))*.08;k=.002;T.expr='win';break;
  case'intro':{const e=G.t-G.pt;let tl=.05;if(G.round===1){BEATS.forEach((b,n)=>{if(e>b)tl=n%2?-.28:.3;});if(e>2050)tl=.55;if(e>3150)tl=.08;}else{tl=e<900?.5:.08;}
    ta1=tl;ta2=e>2050&&e<3150&&G.round===1?.35:.06;k=.0016;break;}}
  const lt={wind:.2,down:1,hold:1,pinning:1,clinch:1,rec:T.miss?1-clamp(u/T_REC_MISS,0,1):1-clamp(u/T_REC_HIT,0,1)}[T.st]||0;
  if(T.st==='down')T.lunge=Math.max(T.lunge||0,clamp(u/T_DOWN,0,1));else T.lunge=lerp(T.lunge||0,lt,1-Math.pow(.985,dt));
  [T.a1,T.a1v]=spring(T.a1,T.a1v,ta1,k,dmp,dt);[T.a2,T.a2v]=spring(T.a2,T.a2v,ta2,k*.9,dmp,dt);[T.sq,T.sqv]=spring(T.sq,T.sqv,tsq,.0016,.05,dt);T.sp=lerp(T.sp||1,tsp,1-Math.pow(.98,dt));T.sd=lerp(T.sd||1,tsd,1-Math.pow(.98,dt));}

function impact(T,O){const d=contact(T,O,false);T.hitA=T.a1;T.hitB=T.a2;T.hitSq=T.sq;T.ik={sp:T.sp,sd:T.sd};
  // clash: both slams land at once
  if((O.st==='down'&&O.stT>T_DOWN-95)||(O.st==='hold'&&G.t-O.impT<95)){setSt(T,'clinch');setSt(O,'clinch');emit({k:'clash',i:T.i});return;}
  if(d<HIT_R()&&['ready','wind','hurt','stun','rec','hold'].includes(O.st)){
    if(O.st==='rec'&&O.miss){startPin(T,O);return;}
    T.combo=(G.t-T.lastBonk<1300)?T.combo+1:1;T.lastBonk=G.t;hurtThumb(O,BONK+(T.combo-1)*5);setSt(O,'hurt');O.a1v=-.006;O.sqv=-.004;setSt(T,'hold');T.miss=false;T.expr='smug';T.exprT=-400;
    if(T.i===0)G.stats.bonks++;else G.stats.taken+=BONK;
    emit({k:'bonk',i:T.i,v:O.i,c:T.combo});checkKO();return;}
  setSt(T,'hold');T.miss=true;emit({k:'miss',i:T.i});}
function startPin(T,O){setSt(T,'pinning');setSt(O,'pinned');G.pin={by:T.i,vic:O.i,t0:G.t,esc:0,n:-1};setPhase('pin');emit({k:'pin',i:T.i,v:O.i});}
function stepPin(dt){const p=G.pin,e=G.t-p.t0,n=Math.floor(e/PIN_STEP);
  if(n!==p.n&&n<3){p.n=n;emit({k:'count',i:p.by,n});}
  const V=G.th[p.vic],A=G.th[p.by];if(V.ai)p.esc+=V.ai.mash*dt/1000*rnd(.6,1.4);
  V.hp=Math.max(0,V.hp-PIN_DMG*dt/(PIN_STEP*3));V.hurt=Math.max(V.hurt,.25);if(V.hp<=0){setSt(A,'rec');A.miss=false;G.pin=null;setPhase('fight');emit({k:'pinned',i:A.i,v:V.i});checkKO();return;}
  if(p.esc>=PIN_NEED){setSt(V,'ready');V.a1v=-.008;V.tgt=-.4;setSt(A,'stun');A.a1v=-.01;G.pin=null;setPhase('fight');emit({k:'escape',i:V.i,v:V.i});return;}
  if(e>=PIN_STEP*3){V.heartPop=G.t;setSt(V,'hurt');V.a1v=-.006;setSt(A,'rec');A.miss=false;A.stT=T_REC_HIT*.6;G.pin=null;setPhase('fight');
    if(A.i===0){G.stats.pins++;}else G.stats.taken+=PIN_DMG;emit({k:'pinned',i:A.i,v:V.i});checkKO();}}
function checkKO(){const lo=G.th.findIndex(T=>T.hp<=0);if(lo<0)return;const w=1-lo;G.wins[w]++;setSt(G.th[lo],'ko');setSt(G.th[w],'win');G.pin=null;setPhase('ko');emit({k:'ko',i:w,v:lo});}

// ---------- the computer opponent ----------
function stepAI(T,O,dt){const ai=T.ai,S=T.aiS;if(!ai||G.phase!=='fight')return;
  if(T.st!=='ready'){S.inRange=0;return;}
  // react to the player's slam: slip out of reach
  if((O.st==='wind'||O.st==='down')&&S.reacted!==O.impSeq){S.reacted=O.impSeq;S.dodgeAt=G.t+ai.react*rnd(.55,.9);S.willDodge=Math.random()<ai.dodge;}
  if(S.willDodge&&G.t>=S.dodgeAt){T.tgt=LEAN_OUT;S.willDodge=false;S.backT=G.t+rnd(350,700);}
  // punish a missed slam with a pin
  if(O.st==='rec'&&O.miss){if(S.punT<0){S.punT=G.t+ai.react*rnd(.5,.85);S.willPun=Math.random()<ai.punish;}
    if(S.willPun&&G.t>=S.punT){T.tgt=Math.max(T.tgt,.3);if(contact(T,O,true)<HIT_R()*.6){slam(T.i);S.willPun=false;}}}else S.punT=-1;
  if(T.st!=='ready')return;
  // wander, lean in and out
  if(G.t>(S.backT||0)&&G.t>S.wander){S.wander=G.t+rnd(380,1100)/(ai.wiggle||1);T.tgt=clamp(rnd(-.55,.25+ai.lean*.9),LEAN_OUT,LEAN_IN);}
  // in reach → slam, after a human-ish delay
  const inR=contact(T,O,true)<HIT_R()*.55;S.inRange=inR?S.inRange+dt:0;
  if(inR&&S.inRange>ai.react*.55&&Math.random()<ai.aggr*dt/1000*2.2){const f=ai.feint&&Math.random()<ai.feint;slam(T.i,f);S.slamN++;}
  // weaker rivals get impatient and swing at thin air — a chance for you to pin them
  else if(!inR&&T.st==='ready'&&Math.random()<Math.max(0,(ai.react-200)/400)*.9*dt/1000){slam(T.i);}
  // King Thumb: the fake is followed by the real thing
  if(S.after&&G.t>S.after){S.after=0;if(T.st==='ready')slam(T.i);}
  // El Pulgar: the second slam right after the first
  if(G.rival&&G.rival.sig==='double'&&S.dbl&&G.t>S.dbl){S.dbl=0;if(T.cd<=0)slam(T.i);}}

// ---------- main loop ----------
let last=performance.now();
function frame(now){let dt=Math.min(50,now-last);last=now;
  if(!G.paused&&G.phase!=='idle'){
    if(G.hitstop>0){G.hitstop-=dt;dt=0;}
    if(G.slowT>0){G.slowT-=dt;if(G.slowT<=0)G.slow=1;}
    const sdt=dt*G.slow;G.t+=sdt;
    if(!G.netGuest)sim(sdt);else if(window.guestStep)window.guestStep(sdt);
    updFX(sdt);G.shake=Math.max(0,G.shake-dt*.04);}
  render(now);requestAnimationFrame(frame);}
function sim(dt){const[A,B]=G.th;const e=G.t-G.pt;
  if(G.phase==='intro'){A.st=B.st='intro';if(e>INTRO()){A.st=B.st='ready';A.stT=B.stT=0;setPhase('fight');emit({k:'fight',i:0});}}
  if(G.phase==='pin')stepPin(dt);
  [A,B].forEach(T=>{const prev=T.st;stepThumb(T,T===A?B:A,dt);
    if(prev==='hold'&&T.st==='rec'&&G.rival&&G.rival.sig==='double'&&T.ai&&Math.random()<.6)T.aiS.dbl=G.t+T_REC_HIT+T_CD+20;});
  if(G.phase==='fight'){stepAI(B,A,dt);stepAI(A,B,dt);}
  if(G.phase==='ko'&&e>2300){if(G.wins[0]>=2||G.wins[1]>=2){setPhase('over');matchOver(G.wins[0]>=2?0:1);}else{G.round++;startRound();}}}

// ---------- drawing ----------
function render(now){const c=ctx;c.setTransform(DPR,0,0,DPR,0,0);
  if(G.phase==='idle'||!G.th.length){if(window.drawMenuScene)window.drawMenuScene(c,now);else drawArena(c,'harbor',now);return;}
  const sh=G.shake,ox=sh?rnd(-sh,sh):0,oy=sh?rnd(-sh,sh):0;
  drawArena(c,G.arena,now);
  if(G.phase==='pin')G.zoomK=Math.max(G.zoomK||1,1.22);
  G.zoom=lerp(G.zoom,G.zoomK||1,.14);G.zoomK=lerp(G.zoomK||1,1,G.phase==='ko'||G.phase==='pin'?.01:.08);
  c.save();c.translate(ox,oy);if(G.zoom>1.001){const zx=G.zx||W/2,zy=G.zy||LY.py;c.translate(zx,zy);c.scale(G.zoom,G.zoom);c.translate(-zx,-zy);}
  drawHands(c,G.th[VIEWFLIP()?1:0],G.th[VIEWFLIP()?0:1],now);
  drawFX(c);c.restore();
  // the pin: everything else washes out
  if(G.phase==='pin'&&G.pin){const e=G.t-G.pin.t0;c.fillStyle=`rgba(255,255,255,${e<120?.8*(1-e/120):0})`;c.fillRect(0,0,W,H);}
  drawHUD(c,now);}
const rank=T=>({pinning:3,down:2,hold:2,clinch:2,wind:1,rec:1}[T.st]||0);
// both hands: mounds, the wrapped finger, then the thumbs (the attacking one on top)
function drawHands(c,TL,TR,now,lay){const LYs=lay||LY,L=LYs.L;
  const list=[[TL,0],[TR,1]].sort((a,b)=>rank(a[0])-rank(b[0])||b[1]-a[1]);
  list.forEach(([T,side])=>{const s=side===0?1:-1,hx=LYs.px[side],px=hx+s*(T.lunge||0)*LUNGE*L,py=LYs.py+Math.sin(now*.002+side*2)*L*.006;
    const r=drawHandGroup(c,{L,s,hx,px,py,cx:LYs.cx,look:T.look,a1:T.a1,a2:T.a2,sq:T.sq,sp:T.sp,sd:T.sd,expr:T.expr,blink:T.blink&&T.expr!=='dizzy'&&T.expr!=='win',hurt:T.hurt},now);
    if(T.st==='ko'){const p=r.tip;for(let k=0;k<3;k++){const a=now*.004+k*TAU/3;c.fillStyle='#ffd23f';c.strokeStyle=INK;c.lineWidth=2;drawStar(c,p[0]+Math.cos(a)*L*.3,p[1]-L*.32+Math.sin(a)*L*.08,L*.06,a);c.fill();c.stroke();}}});
  drawCurl(c,L,LYs.cx,LYs.py,TR.look._sk||(ITEM[TR.look.skin]||ITEM.skin_peach).c,-1);}

// ---------- HUD: long health bars, names, round markers, centre badge ----------
function drawHUD(c,now){const top=SAFE.t+10,mid=W/2,bw=Math.max(120,W/2-90),bh=Math.max(16,H*.05);
  [0,1].forEach(side=>{const idx=VIEWFLIP()?1-side:side,T=G.th[idx],dir=side?1:-1,x0=mid+dir*62,x1=x0+dir*bw;
    T.hpLag=T.hpLag>T.hp?Math.max(T.hp,T.hpLag-.06*16):T.hp;
    c.save();const l=Math.min(x0,x1);
    c.fillStyle='#fff';rr(c,l-4,top-4,bw+8,bh+8,bh);c.fill();c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=2;c.stroke();
    c.fillStyle='#55606e';rr(c,l,top,bw,bh,bh/2);c.fill();
    c.save();rr(c,l,top,bw,bh,bh/2);c.clip();
    const w=bw*T.hp/HP,wl=bw*T.hpLag/HP;c.fillStyle='#ff3b7a';c.fillRect(side?x0:x0-wl,top,wl,bh);
    const g=c.createLinearGradient(0,top,0,top+bh);const low=T.hp<30;g.addColorStop(0,low?'#ff8a5c':'#d7ff3a');g.addColorStop(1,low?'#ff3b3b':'#62d62a');c.fillStyle=g;c.fillRect(side?x0:x0-w,top,w,bh);
    c.fillStyle='rgba(255,255,255,.35)';c.fillRect(l,top+2,bw,bh*.3);c.restore();
    // name + round wins
    c.font=`italic 900 ${Math.max(14,H*.045)}px ${FONT}`;c.textAlign=side?'right':'left';c.textBaseline='top';c.lineJoin='round';c.lineWidth=4;c.strokeStyle='rgba(20,10,40,.55)';
    const nx=side?x1-4:x1+4;c.strokeText(G.names[idx],nx,top+bh+8);c.fillStyle='#fff';c.fillText(G.names[idx],nx,top+bh+8);
    for(let r=0;r<2;r++){const cx=x0+dir*(16+r*24),cy=top+bh+20,on=G.wins[idx]>r;c.beginPath();c.arc(cx,cy,9,0,TAU);c.fillStyle=on?'#ffd23f':'rgba(255,255,255,.25)';c.fill();c.lineWidth=2.5;c.strokeStyle='#fff';c.stroke();
      if(on){c.strokeStyle=INK;c.lineWidth=2.5;c.beginPath();c.moveTo(cx-4,cy);c.lineTo(cx-1,cy+3.5);c.lineTo(cx+5,cy-4);c.stroke();}}
    c.restore();});
  // centre badge
  c.save();c.translate(mid,top+bh*.55);c.rotate(-.03);c.fillStyle='#fff';c.strokeStyle=INK;c.lineWidth=3;rr(c,-56,-bh*.9,112,bh*2.3,8);c.fill();c.stroke();
  c.font=`900 ${Math.round(bh*.95)}px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.fillStyle=INK;c.fillText('THUMB',0,-bh*.15);c.fillStyle='#e8253f';c.fillText('WAR!',0,bh*.85);c.restore();
  const e=G.t-G.pt;
  if(G.phase==='intro'){BEATS.forEach((b,n)=>{if(G.round===1&&e>b&&e<b+420){const u=(e-b)/420;bigText(c,String(n+1),W/2,H*.4,H*.2*(1+(1-ease(u))*.4),'#fff',1-u*u);}});
    if(G.round===1&&e>2050&&e<3500)bigText(c,'I DECLARE A',W/2,H*.3,H*.07,'#fff',clamp((e-2050)/200,0,1));
    if(G.round===1&&e>2500&&e<3800)bigText(c,'THUMB WAR!',W/2,H*.43,H*.13,'#ffd23f',clamp((e-2500)/150,0,1));
    if(G.round>1&&e<1500)bigText(c,G.wins[0]===1&&G.wins[1]===1?'FINAL ROUND':'ROUND '+G.round,W/2,H*.4,H*.12,'#fff',clamp(e/200,0,1)*(e>1200?1-(e-1200)/300:1));}
  if(G.phase==='pin'&&G.pin){const p=G.pin,me=VIEWFLIP()?1:0,n=Math.min(2,Math.floor((G.t-p.t0)/PIN_STEP));
    bigText(c,String(n+1),W/2,H*.36,H*.22,n===2?'#ff4757':'#fff',1);
    const bw2=W*.3,bx=W/2-bw2/2,by=H-SAFE.b-H*.16;c.fillStyle='rgba(20,10,40,.55)';rr(c,bx,by,bw2,16,8);c.fill();c.fillStyle='#7dff8a';rr(c,bx,by,bw2*clamp(p.esc/PIN_NEED,0,1),16,8);c.fill();c.strokeStyle='#fff';c.lineWidth=3;rr(c,bx,by,bw2,16,8);c.stroke();
    bigText(c,p.vic===me?'TAP FAST TO ESCAPE!':'HOLD HIM DOWN!',W/2,by+H*.08,H*.065,p.vic===me?'#7dff8a':'#fff',.6+.4*Math.abs(Math.sin(now*.012)));}
  if(G.said&&G.t-G.said.t<2400){const u=(G.t-G.said.t)/2400,a=u<.08?u/.08:u>.85?(1-u)/.15:1;
    c.save();c.globalAlpha=a;c.font=`800 ${Math.max(14,H*.042)}px ${FONT}`;const tw=c.measureText(G.said.txt).width+24,bh2=Math.max(30,H*.085),bx=W-tw-24,by=top+bh+40;
    c.fillStyle='#fff';c.strokeStyle=INK;c.lineWidth=3;rr(c,bx,by,tw,bh2,bh2/2);c.fill();c.stroke();c.beginPath();c.moveTo(bx+tw*.62-8,by+bh2);c.lineTo(bx+tw*.6,by+bh2+14);c.lineTo(bx+tw*.62+8,by+bh2);c.fill();c.stroke();c.fillRect(bx+tw*.62-6,by+bh2-4,13,5);
    c.fillStyle=INK;c.textAlign='center';c.textBaseline='middle';c.fillText(G.said.txt,bx+tw/2,by+bh2/2);c.restore();}
  if(!PROF.tut&&G.phase==='fight'&&G.mode!=='online')bigText(c,'TAP = SLAM     DRAG = LEAN',W/2,H-SAFE.b-H*.07,H*.05,'#fff',.85);}

// ---------- touch: drag anywhere to lean, tap to slam, mash to escape ----------
const TOUCH={id:null,x0:0,a0:0,t0:0,moved:false,lastX:0,dir:0};
const myIdx=()=>G.netGuest?1:0;
function leanDir(){return 1;}  // in view space, dragging right always leans toward the opponent (you are on the left)
cv.addEventListener('pointerdown',e=>{initAudio();if(G.paused||G.phase==='idle')return;const me=myIdx();
  if(G.phase==='pin'&&G.pin&&G.pin.vic===me){doMash();return;}
  if(TOUCH.id!==null&&TOUCH.id!==e.pointerId){doSlam();return;}   // a second finger taps = slam
  TOUCH.id=e.pointerId;TOUCH.x0=TOUCH.lastX=e.clientX;TOUCH.t0=performance.now();TOUCH.moved=false;TOUCH.a0=G.th[me]?G.th[me].tgt:0;});
cv.addEventListener('pointermove',e=>{if(e.pointerId!==TOUCH.id)return;const dx=e.clientX-TOUCH.x0;if(Math.abs(dx)>10)TOUCH.moved=true;
  if(TOUCH.moved){const tgt=clamp(TOUCH.a0+dx/(W*.26),LEAN_OUT,LEAN_IN);doLean(tgt,true);}
  if(G.phase==='pin'&&G.pin&&G.pin.vic===myIdx()){const d=Math.sign(e.clientX-TOUCH.lastX);if(d&&d!==TOUCH.dir&&Math.abs(e.clientX-TOUCH.lastX)>6){TOUCH.dir=d;doMash();}}
  TOUCH.lastX=e.clientX;});
const up=e=>{if(e.pointerId!==TOUCH.id)return;TOUCH.id=null;if(!TOUCH.moved&&performance.now()-TOUCH.t0<380)doSlam();else doLean(G.th[myIdx()]?G.th[myIdx()].tgt:0,false);};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
function doSlam(){if(G.netGuest){window.netSend&&window.netSend({k:'in',slam:1});return;}if(slam(0)){if(!PROF.tut&&G.stats&&G.stats.bonks>=2){PROF.tut=true;save();}}}
function doLean(t,h){if(G.netGuest){G.th[1].tgt=t;window.netSend&&window.netSend({k:'in',lean:+t.toFixed(3),hold:h?1:0});return;}lean(0,t,h);}
function doMash(){if(G.netGuest){window.netSend&&window.netSend({k:'in',mash:1});sfx('squeak');return;}mash(0);}
addEventListener('keydown',e=>{if(G.phase==='idle')return;if(e.code==='Space')doSlam();if(e.code==='ArrowLeft')doLean(G.th[myIdx()].tgt-.25,false);if(e.code==='ArrowRight')doLean(G.th[myIdx()].tgt+.25,false);});

// ---------- end of a match ----------
function matchOver(w){G.over=true;const me=myIdx(),won=w===me;setTimeout(()=>{playVO(won?'youwin':'youlose');sfx(won?'win':'lose');},250);
  if(window.onMatchOver)window.onMatchOver(won,w);}
function quitMatch(){G.phase='idle';G.paused=false;stopVO();FX.length=0;}

resize();loadVO();requestAnimationFrame(frame);
