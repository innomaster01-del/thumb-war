// ===== drawing: illustrated arenas, the clasped hands, big cartoon thumbs with faces and hats, comic effects =====
'use strict';
const INK='#1a1020';
const hex2=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255];};
const mix=(a,b,t)=>{const A=hex2(a),B=hex2(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const shade=(h,k)=>k<0?mix(h,'#000000',-k):mix(h,'#ffffff',k);
const lineOf=sk=>mix(sk,'#7a2406',.6);                 // warm brown outline, like ink on paper
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h);}
const FONT="'Arial Rounded MT Bold','Nunito','Baloo 2',ui-rounded,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif";

// ---------- layout (landscape) ----------
function layout(){const L=Math.min(H*.54,W*.3),cx=W/2,py=H*.74;return{L,cx,py,gap:L*1.3,px:[cx-L*.65,cx+L*.65]};}

// ---------- arenas: painted backdrops, drawn once per size ----------
const BGC={};
function drawArena(c,ar,t){const k=ar+'|'+W+'|'+H+'|'+DPR;let b=BGC[k];
  if(!b){b=document.createElement('canvas');b.width=Math.round(W*DPR);b.height=Math.round(H*DPR);const g=b.getContext('2d');g.setTransform(DPR,0,0,DPR,0,0);paintArena(g,ar);BGC[k]=b;}
  c.drawImage(b,0,0,W,H);
  // slow drifting light rays from behind the thumbs
  c.save();c.globalAlpha=.10;c.translate(W/2,H*.2);c.rotate(t*.00004);c.fillStyle='#fff';for(let i=0;i<12;i++){c.rotate(TAU/12);c.beginPath();c.moveTo(0,0);c.lineTo(W*1.2,-W*.09);c.lineTo(W*1.2,W*.09);c.closePath();c.fill();}c.restore();}
function cloud(g,x,y,s,col){g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=col||'#fff';g.beginPath();[[0,0,40],[38,-14,34],[76,0,30],[-36,6,26],[110,8,22]].forEach(([a,b,r])=>{g.moveTo(a+r,b);g.arc(a,b,r,0,TAU);});g.fill();
  g.fillStyle='rgba(120,170,230,.25)';g.fillRect(-64,14,200,20);g.restore();}
function hills(g,y,amp,col,seed,step){g.fillStyle=col;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W+step;x+=step){g.lineTo(x,y-Math.abs(Math.sin(x*.004+seed)*amp+Math.sin(x*.011+seed*2)*amp*.4));}g.lineTo(W,H);g.closePath();g.fill();}
function paintArena(g,ar){const A=ARENAS[ar]||ARENAS.harbor,hz=H*.58;
  const sky=g.createLinearGradient(0,0,0,hz);sky.addColorStop(0,A.sky[0]);sky.addColorStop(1,A.sky[1]);g.fillStyle=sky;g.fillRect(0,0,W,H);
  if(A.stars){g.fillStyle='#fff';for(let i=0;i<90;i++){const x=(i*137.5)%W,y=(i*71.3)%(hz*.9);g.globalAlpha=.4+(i%5)*.12;g.beginPath();g.arc(x,y,(i%3)*.6+.6,0,TAU);g.fill();}g.globalAlpha=1;}
  if(A.sun){g.fillStyle=A.sun;g.beginPath();g.arc(W*.78,H*.22,H*.09,0,TAU);g.fill();g.globalAlpha=.25;g.beginPath();g.arc(W*.78,H*.22,H*.15,0,TAU);g.fill();g.globalAlpha=1;}
  if(A.clouds!==false){cloud(g,W*.12,H*.16,H/520,A.cloud);cloud(g,W*.55,H*.1,H/700,A.cloud);cloud(g,W*.86,H*.32,H/620,A.cloud);}
  hills(g,hz-H*.02,H*.1,A.far,1,24);
  (SCENERY[A.land]||(()=>{}))(g,hz,A);
  hills(g,hz+H*.08,H*.05,A.near,3,20);g.fillStyle=A.ground;g.fillRect(0,hz+H*.12,W,H);
  const v=g.createRadialGradient(W/2,H*.45,H*.3,W/2,H*.5,W*.75);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(10,0,30,.28)');g.fillStyle=v;g.fillRect(0,0,W,H);}
// landmarks — all our own: a lighthouse, pyramids, a skyline, a volcano, pines, a pagoda, arches, planets, a castle
const SCENERY={
  lighthouse(g,hz){const x=W*.84,b=hz+H*.05,h=H*.42,w=H*.06;g.fillStyle='#2f7fbf';g.fillRect(0,hz,W,H*.12);g.fillStyle='#fff';g.beginPath();g.moveTo(x-w,b);g.lineTo(x-w*.6,b-h);g.lineTo(x+w*.6,b-h);g.lineTo(x+w,b);g.fill();
    g.fillStyle='#e8413c';for(let i=0;i<3;i++){const y0=b-h*(i*.3+.1),y1=y0-h*.14,f=y=>w-(w*.4)*((b-y)/h);g.beginPath();g.moveTo(x-f(y0),y0);g.lineTo(x-f(y1),y1);g.lineTo(x+f(y1),y1);g.lineTo(x+f(y0),y0);g.fill();}
    g.fillStyle='#3b3b52';g.fillRect(x-w*.8,b-h-H*.07,w*1.6,H*.07);g.fillStyle='#ffe066';g.fillRect(x-w*.5,b-h-H*.06,w,H*.045);g.fillStyle='#e8413c';g.beginPath();g.moveTo(x-w*.9,b-h-H*.07);g.lineTo(x,b-h-H*.12);g.lineTo(x+w*.9,b-h-H*.07);g.fill();
    g.fillStyle='rgba(255,255,255,.5)';for(let i=0;i<8;i++){g.fillRect((i*W/7+20)%W,hz+H*.03+(i%3)*H*.025,W*.04,2);}},
  pyramids(g,hz){[[.18,.3,'#e7b968'],[.3,.2,'#d9a352'],[.8,.26,'#e7b968']].forEach(([x,s,col])=>{const X=W*x,S=H*s*1.3;g.fillStyle=col;g.beginPath();g.moveTo(X-S,hz+H*.06);g.lineTo(X,hz+H*.06-S);g.lineTo(X+S,hz+H*.06);g.fill();
    g.fillStyle='rgba(120,60,10,.22)';g.beginPath();g.moveTo(X,hz+H*.06-S);g.lineTo(X+S,hz+H*.06);g.lineTo(X+S*.2,hz+H*.06);g.fill();});
    g.fillStyle='#3e8f3e';[[.93,.16]].forEach(([x,s])=>{const X=W*x,S=H*s;g.fillRect(X-S*.08,hz+H*.06-S,S*.16,S);g.fillRect(X-S*.35,hz+H*.06-S*.65,S*.3,S*.1);g.fillRect(X-S*.35,hz+H*.06-S*.85,S*.1,S*.3);g.fillRect(X+S*.08,hz+H*.06-S*.5,S*.27,S*.1);g.fillRect(X+S*.25,hz+H*.06-S*.72,S*.1,S*.3);});},
  skyline(g,hz){let x=0,i=0;while(x<W){const w=H*(.06+(i*37%7)*.012),h=H*(.12+(i*53%9)*.035);g.fillStyle=i%2?'#2c2a6b':'#3a378a';g.fillRect(x,hz+H*.06-h,w,h);
    g.fillStyle='#ffe58a';for(let yy=hz+H*.06-h+8;yy<hz+H*.04;yy+=12)for(let xx=x+5;xx<x+w-6;xx+=10)if((xx*7+yy*3+i)%5<2)g.fillRect(xx,yy,4,6);x+=w+H*.012;i++;}},
  volcano(g,hz){const X=W*.82,S=H*.36;g.fillStyle='#5b3b2e';g.beginPath();g.moveTo(X-S*1.3,hz+H*.06);g.lineTo(X-S*.18,hz+H*.06-S);g.lineTo(X+S*.18,hz+H*.06-S);g.lineTo(X+S*1.3,hz+H*.06);g.fill();
    g.fillStyle='#ff6a2b';g.beginPath();g.moveTo(X-S*.18,hz+H*.06-S);g.lineTo(X-S*.05,hz+H*.06-S*.6);g.lineTo(X+S*.06,hz+H*.06-S*.8);g.lineTo(X+S*.18,hz+H*.06-S);g.fill();
    g.fillStyle='rgba(90,90,100,.5)';[[0,1.15,.12],[.1,1.32,.1],[-.05,1.48,.08]].forEach(([dx,dy,r])=>{g.beginPath();g.arc(X+dx*S,hz+H*.06-S*dy,S*r*1.4,0,TAU);g.fill();});
    [[.1,.17],[.22,.13],[.93,.15]].forEach(([x,s])=>palm(g,W*x,hz+H*.08,H*s));},
  pines(g,hz){g.fillStyle='#fff';g.beginPath();g.moveTo(W*.55,hz);g.lineTo(W*.7,hz-H*.3);g.lineTo(W*.85,hz);g.fill();g.fillStyle='#dfefff';g.beginPath();g.moveTo(W*.7,hz-H*.3);g.lineTo(W*.85,hz);g.lineTo(W*.72,hz);g.fill();
    [[.08,.22],[.16,.17],[.88,.2],[.95,.15],[.3,.12]].forEach(([x,s])=>{const X=W*x,S=H*s,b=hz+H*.07;g.fillStyle='#2f6b4f';for(let k=0;k<3;k++){g.beginPath();g.moveTo(X-S*.45*(1-k*.2),b-S*k*.32);g.lineTo(X,b-S*(k*.32+.5));g.lineTo(X+S*.45*(1-k*.2),b-S*k*.32);g.fill();}
      g.fillStyle='#fff';g.beginPath();g.moveTo(X-S*.12,b-S*.82);g.lineTo(X,b-S*1.14);g.lineTo(X+S*.12,b-S*.82);g.fill();});},
  pagoda(g,hz){const X=W*.84,b=hz+H*.07,S=H*.11;for(let k=0;k<4;k++){const y=b-k*S*.9,w=S*(1.3-k*.22);g.fillStyle='#c8372d';g.fillRect(X-w*.6,y-S*.55,w*1.2,S*.55);g.fillStyle='#3b2a3e';g.beginPath();g.moveTo(X-w*1.05,y-S*.5);g.quadraticCurveTo(X,y-S*.95,X+w*1.05,y-S*.5);g.lineTo(X+w*.8,y-S*.62);g.quadraticCurveTo(X,y-S*1.05,X-w*.8,y-S*.62);g.fill();}
    [[.12,.2],[.25,.14]].forEach(([x,s])=>{const X2=W*x,S2=H*s,b2=hz+H*.08;g.strokeStyle='#5a3a2a';g.lineWidth=S2*.08;g.beginPath();g.moveTo(X2,b2);g.quadraticCurveTo(X2+S2*.1,b2-S2*.5,X2-S2*.1,b2-S2*.8);g.stroke();
      g.fillStyle='#ffb6d1';for(let i=0;i<9;i++){g.beginPath();g.arc(X2-S2*.1+Math.cos(i*1.7)*S2*.38,b2-S2*.85+Math.sin(i*2.3)*S2*.22,S2*.2,0,TAU);g.fill();}});},
  arches(g,hz){const X=W*.82,b=hz+H*.08,w=H*.5,h=H*.32;g.fillStyle='#d9b48a';g.beginPath();g.ellipse(X,b-h,w*.6,h*.12,0,PI,TAU);g.lineTo(X+w*.6,b);g.lineTo(X-w*.6,b);g.closePath();g.fill();
    g.fillStyle='#8a6a4a';for(let r=0;r<3;r++)for(let i=0;i<7;i++){const ax=X-w*.52+i*w*.16,ay=b-h*.12-r*h*.29;g.beginPath();g.moveTo(ax,ay);g.lineTo(ax,ay-h*.13);g.arc(ax+w*.05,ay-h*.13,w*.05,PI,TAU);g.lineTo(ax+w*.1,ay);g.fill();}},
  planets(g,hz){g.fillStyle='#ff8a5c';g.beginPath();g.arc(W*.16,H*.25,H*.1,0,TAU);g.fill();g.strokeStyle='#ffd6a8';g.lineWidth=H*.015;g.beginPath();g.ellipse(W*.16,H*.25,H*.17,H*.04,-.3,0,TAU);g.stroke();
    g.fillStyle='#9ad7ff';g.beginPath();g.arc(W*.86,H*.18,H*.06,0,TAU);g.fill();g.fillStyle='#c9c9d9';g.fillRect(0,hz+H*.02,W,H);
    g.fillStyle='#a9a9bd';[[.2,.04],[.5,.03],[.82,.05]].forEach(([x,r])=>{g.beginPath();g.ellipse(W*x,hz+H*.1,H*r*2,H*r*.6,0,0,TAU);g.fill();});},
  castle(g,hz){const X=W*.82,b=hz+H*.08,S=H*.3;g.fillStyle='#b9a6d6';g.fillRect(X-S*.7,b-S*.55,S*1.4,S*.55);[-.75,-.05,.65].forEach(k=>{g.fillRect(X+k*S-S*.1,b-S*(k===-.05?1.05:.85),S*.22,S*(k===-.05?1.05:.85));g.fillStyle='#7d5fb3';g.beginPath();g.moveTo(X+k*S-S*.16,b-S*(k===-.05?1.05:.85));g.lineTo(X+k*S+S*.01,b-S*(k===-.05?1.4:1.15));g.lineTo(X+k*S+S*.18,b-S*(k===-.05?1.05:.85));g.fill();g.fillStyle='#b9a6d6';});
    g.fillStyle='#6a4f9a';g.beginPath();g.arc(X,b,S*.16,PI,TAU);g.fill();g.fillStyle='#ffd23f';g.fillRect(X-S*.05,b-S*1.75,S*.02,S*.35);g.beginPath();g.moveTo(X-S*.03,b-S*1.75);g.lineTo(X+S*.15,b-S*1.68);g.lineTo(X-S*.03,b-S*1.6);g.fill();}};
function palm(g,x,b,s){g.strokeStyle='#7a4a24';g.lineWidth=s*.08;g.beginPath();g.moveTo(x,b);g.quadraticCurveTo(x+s*.15,b-s*.6,x+s*.05,b-s);g.stroke();g.fillStyle='#2f9a4a';for(let i=0;i<6;i++){const a=-PI/2+(i-2.5)*.55;g.beginPath();g.ellipse(x+s*.05+Math.cos(a)*s*.32,b-s+Math.sin(a)*s*.18,s*.36,s*.08,a,0,TAU);g.fill();}}

// ---------- tubes: one smooth outlined shape along a curved spine ----------
// spine = [[x,y],...], wid(u) = width at 0..1; open (buried) at the start, round at the end
function tubePath(c,sp,wid){const n=sp.length,L=[],R=[];for(let i=0;i<n;i++){const a=sp[Math.max(0,i-1)],b=sp[Math.min(n-1,i+1)],tx=b[0]-a[0],ty=b[1]-a[1],l=Math.hypot(tx,ty)||1,nx=-ty/l,ny=tx/l,w=wid(i/(n-1))/2;
    L.push([sp[i][0]+nx*w,sp[i][1]+ny*w]);R.push([sp[i][0]-nx*w,sp[i][1]-ny*w]);}
  const e=sp[n-1],p=sp[n-2],ang=Math.atan2(e[1]-p[1],e[0]-p[0]),w=wid(1)/2;
  c.beginPath();c.moveTo(L[0][0],L[0][1]);for(let i=1;i<n;i++)c.lineTo(L[i][0],L[i][1]);c.arc(e[0],e[1],w,ang+PI/2,ang-PI/2,true);for(let i=n-1;i>=0;i--)c.lineTo(R[i][0],R[i][1]);c.closePath();}
const bez=(p0,p1,p2,u)=>[(1-u)*(1-u)*p0[0]+2*(1-u)*u*p1[0]+u*u*p2[0],(1-u)*(1-u)*p0[1]+2*(1-u)*u*p1[1]+u*u*p2[1]];
const bez3=(p0,p1,p2,p3,u)=>{const v=1-u;return[v*v*v*p0[0]+3*v*v*u*p1[0]+3*v*u*u*p2[0]+u*u*u*p3[0],v*v*v*p0[1]+3*v*v*u*p1[1]+3*v*u*u*p2[1]+u*u*u*p3[1]];};

// ---------- the clasped hands ----------
// Each player's hand is ONE shape: the back of the fist rises smoothly into the thumb, the front of the thumb
// runs down into the clasp in the middle, where the other hand's fingers curl over it.
function thumbDims(L){return{P:L*.26,D:L*.3,TW:L*.64};}
function handFill(c,sk,y0){const g=c.createLinearGradient(0,y0,0,H);g.addColorStop(0,shade(sk,.05));g.addColorStop(1,shade(sk,-.14));return g;}
function thumbSpine(L,th){const{P:P0,D:D0}=thumbDims(L),P=P0*(th.sp||1),D=D0*(th.sd||1),sq=th.sq||1,s=th.s;
  const B=[th.x-s*L*.1,th.y+L*.42],K=[th.x,th.y],J=[th.x+s*Math.sin(th.a1)*P*sq,th.y-Math.cos(th.a1)*P*sq],a=th.a1+th.a2,T=[J[0]+s*Math.sin(a)*D*sq,J[1]-Math.cos(a)*D*sq];
  const sp=[];for(let i=0;i<=6;i++)sp.push([lerp(B[0],K[0],i/6),lerp(B[1],K[1],i/6)]);
  const ctl=[J[0]*1.6-(K[0]+T[0])*.3,J[1]*1.6-(K[1]+T[1])*.3];for(let i=1;i<=20;i++)sp.push(bez(K,ctl,T,i/20));return{sp,J,T,a};}
function thumbWid(TW,n,wide){return u=>{const k=u*(n-1);if(k<6){const e=k/6;return TW*wide*(1+1.6*Math.pow(1-e,2));}const v=(k-6)/(n-7);return TW*wide*(v<.4?lerp(1,.93,v/.4):lerp(.93,1.05,Math.min(1,(v-.4)/.4)));};}
function handPath(c,o){const{L,s,hx,py,cx}=o;c.beginPath();
  c.moveTo(hx-s*L*1.7,H+L);c.lineTo(hx-s*L*1.7,py+L*.5);
  c.bezierCurveTo(hx-s*L*1.15,py+L*.2,hx-s*L*.62,py+L*.06,hx-s*L*.22,py+L*.12);
  c.lineTo(hx+s*L*.22,py+L*.14);
  c.bezierCurveTo(hx+s*L*.42,py+L*.2,cx+s*L*.02,py+L*.3,cx+s*L*.1,py+L*.58);
  c.lineTo(cx+s*L*.16,H+L);c.closePath();}
// o: {L,s,hx (hand), px,py (thumb root), cx (middle of the clasp), look, a1,a2,sq,expr,blink,hurt}
function drawHandGroup(c,o,t){const L=o.L,{TW}=thumbDims(L),lk=o.look,sk=(ITEM[lk.skin]||ITEM.skin_peach),col=sk.c,ln=lineOf(col),ol=Math.max(2.5,L*.022),wide=1/Math.sqrt(o.sq||1);
  const th={x:o.px,y:o.py,s:o.s,a1:o.a1,a2:o.a2,sq:o.sq||1,sp:o.sp||1,sd:o.sd||1};const{sp}=thumbSpine(L,th),n=sp.length,wid=thumbWid(TW,n,wide),cap=TW*.5*wide;
  const fill=handFill(c,col,o.py-L*.3);c.save();c.lineJoin='round';c.lineCap='round';
  // outline both shapes, then fill both: the inner outlines disappear and hand + thumb read as one
  c.strokeStyle=ln;c.lineWidth=ol*2;if(!o.noHand){handPath(c,o);c.stroke();}tubePath(c,sp,wid);c.stroke();
  c.fillStyle=fill;if(!o.noHand){handPath(c,o);c.fill();}tubePath(c,sp,wid);c.fill();
  // the fold where the fingers curl under the thumb
  if(!o.noHand){c.strokeStyle=mix(ln,col,.25);c.lineWidth=ol;c.beginPath();c.moveTo(o.hx+o.s*L*.3,o.py+L*.3);c.bezierCurveTo(o.hx+o.s*L*.1,o.py+L*.42,o.hx+o.s*L*.05,o.py+L*.62,o.hx+o.s*L*.2,o.py+L*.8);c.stroke();
    c.lineWidth=ol*.8;c.strokeStyle=mix(ln,col,.45);c.beginPath();c.moveTo(o.hx-o.s*L*1.05,o.py+L*.55);c.quadraticCurveTo(o.hx-o.s*L*.8,o.py+L*.42,o.hx-o.s*L*.6,o.py+L*.48);c.stroke();}
  // shading on the thumb (fades out where it joins the hand)
  c.save();tubePath(c,sp,wid);c.clip();
  const off=(k,w,st,from)=>{c.beginPath();for(let i=from;i<n;i++){const p=sp[i],q=sp[Math.min(n-1,i+1)],r=sp[Math.max(0,i-1)],tx=q[0]-r[0],ty=q[1]-r[1],l=Math.hypot(tx,ty)||1,nx=-ty/l*o.s,ny=tx/l*o.s,ww=wid(i/(n-1)),x=p[0]-nx*k*ww,y=p[1]-ny*k*ww;i>from?c.lineTo(x,y):c.moveTo(x,y);}c.lineWidth=w;c.strokeStyle=st;c.stroke();};
  off(.5,TW*.3,'rgba(150,55,15,.14)',7);off(.52,TW*.12,'rgba(150,55,15,.12)',7);off(-.3,TW*.1,'rgba(255,255,255,.2)',8);
  if(sk.metal){off(-.12,TW*.06,'rgba(255,255,255,.55)',7);off(.2,TW*.05,'rgba(255,255,255,.3)',7);}
  if(o.hurt>0){c.fillStyle=`rgba(255,255,255,${clamp(o.hurt,0,1)*.55})`;c.fillRect(-W,-H,W*3,H*3);}
  // knuckle creases on the back when it bends
  if(o.a2>.45||o.a1>.8){const jn=sp[14],ang=Math.atan2(sp[15][1]-sp[13][1],sp[15][0]-sp[13][0]);c.strokeStyle=mix(ln,col,.3);c.lineWidth=ol*.8;
    for(let k=-1;k<=1;k++){c.save();c.translate(jn[0]+Math.cos(ang)*k*TW*.1,jn[1]+Math.sin(ang)*k*TW*.1);c.rotate(ang+PI/2);c.beginPath();c.moveTo(-TW*.48,-TW*.05*o.s);c.quadraticCurveTo(-TW*.36,0,-TW*.3,TW*.05*o.s);c.stroke();c.restore();}}
  const tip=sp[n-1],pr=sp[n-4],ang=Math.atan2(tip[1]-pr[1],tip[0]-pr[0])+PI/2;
  c.save();c.translate(tip[0],tip[1]);c.rotate(ang);c.scale(o.s,1);drawFace(c,L,TW*wide,lk,o.expr||'idle',t,o.blink,col);c.restore();
  c.restore();
  // crisp outline on the thumb's top part again (the face must not cover it)
  c.strokeStyle=ln;c.lineWidth=ol;c.save();c.beginPath();c.rect(-W,-H,W*3,o.py-L*.12+H);c.clip();tubePath(c,sp,wid);c.stroke();c.restore();
  c.save();c.translate(tip[0],tip[1]);c.rotate(ang);c.scale(o.s,1);c.translate(0,-cap);drawHat(c,L,TW*wide,lk.hat,t);c.restore();
  c.restore();return{tip,ang};}
// the other hand's index finger wrapped over the clasp, its tip curled back in (like their spiral)
function drawCurl(c,L,cx,py,sk,s){const ol=Math.max(2.5,L*.022),ln=lineOf(sk);
  const P=(x,y)=>[cx+s*x*L,py+y*L];
  const segs=[[P(-.62,1.25),P(-.6,.62),P(-.4,.42),P(-.05,.4)],[P(-.05,.4),P(.3,.38),P(.62,.44),P(.66,.6)],[P(.66,.6),P(.68,.74),P(.5,.8),P(.42,.7)]];
  const sp=[];segs.forEach((g,j)=>{for(let i=j?1:0;i<=14;i++)sp.push(bez3(g[0],g[1],g[2],g[3],i/14));});
  const n=sp.length,wid=u=>L*(u<.7?.36:lerp(.36,.22,(u-.7)/.3));
  c.save();c.lineJoin='round';c.lineCap='round';tubePath(c,sp,wid);c.strokeStyle=ln;c.lineWidth=ol*2;c.stroke();c.fillStyle=handFill(c,sk,py);c.fill();
  // shade inside the loop, rim light on top
  c.save();tubePath(c,sp,wid);c.clip();c.lineWidth=L*.12;c.strokeStyle='rgba(150,55,15,.13)';c.beginPath();sp.slice(8).forEach((p,i)=>{const q=[cx+s*L*.18,py+L*.46];const x=lerp(p[0],q[0],.28),y=lerp(p[1],q[1],.28);i?c.lineTo(x,y):c.moveTo(x,y);});c.stroke();
  c.lineWidth=L*.05;c.strokeStyle='rgba(255,255,255,.22)';c.beginPath();sp.slice(4,24).forEach((p,i)=>{i?c.lineTo(p[0],p[1]-L*.1):c.moveTo(p[0],p[1]-L*.1);});c.stroke();c.restore();
  // the inner edge of the curl: a spiral line, and the knuckle folds
  c.strokeStyle=ln;c.lineWidth=ol;const e=P(.5,.62);c.beginPath();for(let i=0;i<=36;i++){const a=-PI*.15+i/36*PI*1.75,r=L*(.13-.09*i/36);const x=e[0]+s*Math.cos(a)*r,y=e[1]+Math.sin(a)*r*.85;i?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();
  c.strokeStyle=mix(ln,sk,.3);c.lineWidth=ol*.85;[[-.3,.42,-.22,.6],[.1,.42,.18,.58]].forEach(([x0,y0,x1,y1])=>{const a=P(x0,y0),b=P(x1,y1);c.beginPath();c.moveTo(a[0],a[1]);c.quadraticCurveTo((a[0]+b[0])/2+s*L*.05,(a[1]+b[1])/2,b[0],b[1]);c.stroke();});
  c.restore();}
// back-compat: a single thumb with a little hand under it
function drawThumb(c,L,th,t){return drawHandGroup(c,{L,s:th.s,hx:th.x,px:th.x,py:th.y,cx:th.x+th.s*L*1.4,look:th.look,a1:th.a1,a2:th.a2,sq:th.sq,expr:th.expr,blink:th.blink,hurt:th.hurt,noHand:true},t);}

// ---------- faces: profile, fierce, cut by the thumb's edge ----------
function drawFace(c,L,tw,lk,ex,t,blink,sk){const ol=Math.max(2,L*.02),eyes=lk.eyes,face=lk.face,K=INK;c.lineCap='round';c.lineJoin='round';
  const ey=tw*.06,mY=tw*.56,ex1=-tw*.12,ex2=tw*.2;    // back eye, front eye (the front one is cut by the edge)
  if(face==='face_lucha'){c.fillStyle='#e8253f';c.fillRect(-tw,-tw*.75,tw*2,tw*1.02);c.fillStyle='#ffd23f';c.beginPath();c.moveTo(-tw*.1,-tw*.7);c.lineTo(tw*.05,-tw*.1);c.lineTo(-tw*.2,tw*.25);c.lineTo(-tw*.35,-tw*.1);c.closePath();c.fill();
    c.strokeStyle='#fff';c.lineWidth=ol;c.beginPath();c.moveTo(-tw,tw*.27);c.lineTo(tw,tw*.27);c.stroke();}
  if(face==='face_ninja'){c.fillStyle='#24243a';c.fillRect(-tw,ey-tw*.2,tw*2,tw*.36);c.strokeStyle='#24243a';c.lineWidth=tw*.12;c.beginPath();c.moveTo(-tw*.45,ey);c.quadraticCurveTo(-tw*.75,ey+tw*.05,-tw*.85,ey+tw*.3+Math.sin(t*.008)*tw*.06);c.stroke();}
  // ---- eyes
  const pupil=(x,y,rx,ry,pw)=>{c.fillStyle='#fff';c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();c.lineWidth=ol*.8;c.strokeStyle=K;c.stroke();
    c.fillStyle=K;c.beginPath();c.ellipse(x+rx*.42,y+ry*.05,pw,ry*.62,0,0,TAU);c.fill();};
  const shut=['hurt','pinned'].includes(ex),dz=ex==='dizzy';
  if(shut){c.strokeStyle=K;c.lineWidth=ol*1.3;[ex1,ex2].forEach((x,i)=>{const r=tw*(i?.11:.1);c.beginPath();c.moveTo(x-r,ey-r*.8);c.lineTo(x+r*.7,ey);c.lineTo(x-r,ey+r*.8);c.stroke();});}
  else if(dz){c.strokeStyle=K;c.lineWidth=ol;[ex1,ex2].forEach((x,i)=>{c.beginPath();for(let k=0;k<16;k++){const a=k*.6+t*.012*(i?1:-1),r=tw*.12*k/16;k?c.lineTo(x+Math.cos(a)*r,ey+Math.sin(a)*r):c.moveTo(x,ey);}c.stroke();});}
  else if(eyes==='eyes_cyclops'){const r=tw*.2;c.fillStyle='#fff';c.strokeStyle=K;c.lineWidth=ol;c.beginPath();c.arc(tw*.22,ey,r,0,TAU);c.fill();c.stroke();c.fillStyle='#e8253f';c.beginPath();c.arc(tw*.3,ey,r*.5,0,TAU);c.fill();c.fillStyle=K;c.beginPath();c.arc(tw*.33,ey,r*.24,0,TAU);c.fill();}
  else if(blink){c.strokeStyle=K;c.lineWidth=ol*1.2;[ex1,ex2].forEach(x=>{c.beginPath();c.moveTo(x-tw*.11,ey+tw*.02);c.lineTo(x+tw*.11,ey+tw*.02);c.stroke();});}
  else if(eyes==='eyes_dots'){c.fillStyle=K;[ex1,ex2].forEach(x=>{c.beginPath();c.arc(x+tw*.04,ey,tw*.045,0,TAU);c.fill();});}
  else{const big=eyes==='eyes_cute'?1.3:1,wide=ex==='scared'?1.25:1;
    [[ex1,.14,.105],[ex2,.15,.11]].forEach(([x,rx,ry])=>pupil(x,ey,tw*rx*big,tw*ry*big*wide*(ex==='win'?.7:1),tw*(ex==='scared'?.028:.045)*big));
    if(eyes==='eyes_sleepy'||ex==='win'||ex==='smug'){c.fillStyle=sk;[[ex1,.12],[ex2,.13]].forEach(([x,r])=>{c.beginPath();c.rect(x-tw*r-2,ey-tw*.2,tw*r*2+4,tw*.18);c.fill();c.strokeStyle=K;c.lineWidth=ol;c.beginPath();c.moveTo(x-tw*r,ey-tw*.02);c.lineTo(x+tw*r,ey-tw*.02);c.stroke();});}}
  // ---- brows: one thick wedge over both eyes, angled down toward the front
  if(!['face_ninja','face_lucha'].includes(face)&&!dz){const tilt={idle:.09,angry:.14,smug:.06,win:.02,scared:-.12,hurt:-.04,pinned:.1}[ex]||.09;
    c.fillStyle=K;[[ex1,.15,.8],[ex2,.19,1]].forEach(([x,r,k])=>{const y=ey-tw*.13;c.beginPath();c.moveTo(x-tw*r,y-tw*.05*k-tilt*tw*.35);c.quadraticCurveTo(x,y-tw*.12*k,x+tw*r,y-tw*.03+tilt*tw*.45);c.lineTo(x+tw*r*.9,y+tw*.04+tilt*tw*.45);c.quadraticCurveTo(x,y-tw*.03,x-tw*r,y+tw*.01-tilt*tw*.35);c.closePath();c.fill();});}
  // ---- nose bump on the edge
  if(face==='face_clown'){c.fillStyle='#ff2d3d';c.strokeStyle=K;c.lineWidth=ol*.8;c.beginPath();c.arc(tw*.5,ey+tw*.2,tw*.12,0,TAU);c.fill();c.stroke();}
  if(face==='face_beard'){c.fillStyle='#8a5326';c.beginPath();c.moveTo(-tw*.45,mY-tw*.2);c.quadraticCurveTo(tw*.15,mY+tw*.1,tw*.85,mY-tw*.22);c.lineTo(tw*.8,mY+tw*.35);c.quadraticCurveTo(tw*.3,mY+tw*.62,-tw*.2,mY+tw*.4);c.quadraticCurveTo(-tw*.45,mY+tw*.2,-tw*.45,mY-tw*.2);c.closePath();c.fill();c.strokeStyle='#4a2a10';c.lineWidth=ol*.8;c.stroke();
    c.strokeStyle='rgba(0,0,0,.22)';c.lineWidth=ol*.6;for(let i=0;i<5;i++){c.beginPath();c.moveTo(-tw*.2+i*tw*.2,mY+tw*.18);c.lineTo(-tw*.24+i*tw*.2,mY+tw*.38);c.stroke();}}
  // ---- mouth: gritted teeth that run off the front edge
  c.strokeStyle=K;c.lineWidth=ol;
  if(ex==='hurt'||ex==='scared'){const w=ex==='scared'?.14:.2,h=ex==='scared'?.1:.16;c.fillStyle='#4a0d1c';c.beginPath();c.ellipse(tw*.34,mY,tw*w,tw*h,-.15,0,TAU);c.fill();c.stroke();c.fillStyle='#fff';c.fillRect(tw*.2,mY-tw*h*.95,tw*w*1.5,tw*h*.35);
    c.fillStyle='#ff6b81';c.beginPath();c.ellipse(tw*.34,mY+tw*h*.5,tw*w*.6,tw*h*.35,0,0,TAU);c.fill();}
  else if(ex==='dizzy'){c.beginPath();c.moveTo(tw*.0,mY);c.quadraticCurveTo(tw*.3,mY+tw*.16,tw*.6,mY-tw*.02);c.stroke();c.fillStyle='#ff6b81';c.beginPath();c.ellipse(tw*.38,mY+tw*.12,tw*.07,tw*.1,.3,0,TAU);c.fill();c.stroke();}
  else{const grin=ex==='win'||ex==='smug',x0=-tw*.3,x1=tw*.42,top=mY-tw*(grin?.1:.13),bot=mY+tw*(grin?.15:.14);
    c.fillStyle='#fff';c.beginPath();c.moveTo(x0,top+tw*(grin?.1:.06));c.quadraticCurveTo(tw*.06,top-tw*.06,x1,top-(grin?tw*.08:tw*.02));c.lineTo(x1,bot);c.quadraticCurveTo(tw*.06,bot+tw*(grin?.1:.06),x0,bot-(grin?tw*.12:tw*.07));c.closePath();c.fill();c.stroke();
    c.lineWidth=ol*.7;c.beginPath();c.moveTo(x0+tw*.03,mY+tw*.0);c.quadraticCurveTo(tw*.06,mY+tw*.03,x1,mY);for(let i=1;i<5;i++){const x=x0+i*tw*.145,dy=Math.sin(i/5*PI)*tw*.04;c.moveTo(x,top+tw*.0-dy);c.lineTo(x+tw*.015,bot+dy*.6);}c.stroke();
    // the strain lines at the corner of the mouth
    if(!grin){c.lineWidth=ol*.8;c.beginPath();c.moveTo(x0-tw*.04,top-tw*.06);c.quadraticCurveTo(x0-tw*.12,mY,x0-tw*.04,bot+tw*.06);c.moveTo(x0-tw*.12,top-tw*.02);c.lineTo(x0-tw*.17,top-tw*.09);c.moveTo(x0-tw*.12,bot+tw*.02);c.lineTo(x0-tw*.17,bot+tw*.09);c.stroke();}}
  // ---- extras
  if(face==='face_fangs'){c.fillStyle='#fff';c.strokeStyle=K;c.lineWidth=ol*.6;[tw*.15,tw*.42].forEach(x=>{c.beginPath();c.moveTo(x-tw*.05,mY+tw*.1);c.lineTo(x,mY+tw*.28);c.lineTo(x+tw*.05,mY+tw*.1);c.closePath();c.fill();c.stroke();});}
  if(face==='face_stache'){c.fillStyle='#4a2a14';c.beginPath();c.moveTo(-tw*.15,mY-tw*.08);c.bezierCurveTo(tw*.1,mY-tw*.3,tw*.5,mY-tw*.32,tw*.75,mY-tw*.2);c.lineTo(tw*.75,mY-tw*.08);c.bezierCurveTo(tw*.5,mY-tw*.14,tw*.1,mY-tw*.08,-tw*.15,mY-tw*.08);c.fill();
    c.beginPath();c.moveTo(-tw*.15,mY-tw*.08);c.quadraticCurveTo(-tw*.32,mY-tw*.05,-tw*.3,mY+tw*.12);c.quadraticCurveTo(-tw*.18,mY-tw*.02,-tw*.05,mY-tw*.04);c.fill();}
  if(face==='face_shades'){c.fillStyle='#16141f';c.beginPath();c.moveTo(-tw*.22,ey-tw*.13);c.lineTo(tw*.8,ey-tw*.15);c.lineTo(tw*.72,ey+tw*.1);c.quadraticCurveTo(tw*.45,ey+tw*.16,tw*.28,ey+tw*.06);c.quadraticCurveTo(tw*.08,ey+tw*.16,-tw*.12,ey+tw*.08);c.closePath();c.fill();
    c.fillStyle='rgba(255,255,255,.45)';c.beginPath();c.moveTo(tw*.0,ey-tw*.1);c.lineTo(tw*.1,ey-tw*.1);c.lineTo(-tw*.02,ey+tw*.06);c.closePath();c.fill();c.strokeStyle='#16141f';c.lineWidth=ol;c.beginPath();c.moveTo(-tw*.22,ey-tw*.12);c.lineTo(-tw*.6,ey-tw*.05);c.stroke();}
  if(face==='face_specs'){c.strokeStyle=K;c.lineWidth=ol;[ex1,ex2].forEach(x=>{c.beginPath();c.arc(x,ey,tw*.15,0,TAU);c.stroke();});c.beginPath();c.moveTo(ex1-tw*.15,ey);c.lineTo(-tw*.6,ey-tw*.04);c.stroke();}
  if(face==='face_patch'){c.fillStyle='#16141f';c.beginPath();c.ellipse(ex2,ey,tw*.16,tw*.14,0,0,TAU);c.fill();c.strokeStyle='#16141f';c.lineWidth=ol*.9;c.beginPath();c.moveTo(-tw*.6,ey-tw*.3);c.lineTo(tw*.8,ey+tw*.06);c.stroke();}
  if(face==='face_band'){c.save();c.translate(-tw*.18,mY-tw*.25);c.rotate(-.6);c.fillStyle='#f0c08a';c.strokeStyle=mix('#f0c08a','#6b2208',.5);c.lineWidth=ol*.6;rr(c,-tw*.18,-tw*.06,tw*.36,tw*.12,tw*.06);c.fill();c.stroke();c.fillStyle='#d9a066';c.fillRect(-tw*.05,-tw*.06,tw*.1,tw*.12);c.restore();}
  if(ex==='hurt'||ex==='pinned'){c.fillStyle='#8fd8ff';c.strokeStyle=K;c.lineWidth=ol*.5;c.beginPath();const sx=-tw*.32,sy=ey-tw*.12;c.moveTo(sx,sy-tw*.1);c.quadraticCurveTo(sx+tw*.08,sy+tw*.02,sx,sy+tw*.05);c.quadraticCurveTo(sx-tw*.08,sy+tw*.02,sx,sy-tw*.1);c.fill();c.stroke();}}

// ---------- hats (painted: base, shadow, highlight, darker outline) ----------
function drawHat(c,L,tw,hat,t){if(!hat||hat==='hat_none')return;const ol=Math.max(2,L*.02),it=ITEM[hat];c.lineJoin='round';c.lineCap='round';
  const fs=(f,o)=>{c.fillStyle=f;c.fill();c.strokeStyle=o||shade(typeof f==='string'?f:'#555555',-.55);c.lineWidth=ol;c.stroke();};
  const sheen=(x,y,w,h,r)=>{c.fillStyle='rgba(255,255,255,.3)';c.beginPath();c.ellipse(x,y,w,h,r||0,0,TAU);c.fill();};
  switch(hat){
  case 'hat_cap':c.beginPath();c.arc(0,tw*.5,tw*.56,PI*1.02,TAU*.99);c.closePath();fs(it.c);sheen(-tw*.15,tw*.15,tw*.18,tw*.08,-.4);
    c.beginPath();c.moveTo(tw*.2,tw*.42);c.quadraticCurveTo(tw*.75,tw*.3,tw*1.0,tw*.48);c.quadraticCurveTo(tw*.7,tw*.56,tw*.2,tw*.52);c.closePath();fs(shade(it.c,-.2));
    c.fillStyle=shade(it.c,-.25);c.beginPath();c.arc(0,-tw*.07,tw*.06,0,TAU);c.fill();break;
  case 'hat_beanie':c.beginPath();c.arc(0,tw*.5,tw*.58,PI,TAU);c.closePath();fs(it.c);c.strokeStyle=shade(it.c,-.2);c.lineWidth=ol*.7;for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(i*tw*.14,tw*.38);c.quadraticCurveTo(i*tw*.1,tw*.05,i*tw*.06,-tw*.05);c.stroke();}
    rr(c,-tw*.62,tw*.32,tw*1.24,tw*.24,tw*.08);fs(shade(it.c,-.15));c.beginPath();c.arc(0,-tw*.12,tw*.15,0,TAU);fs('#ffffff','#9aa');break;
  case 'hat_party':c.beginPath();c.moveTo(-tw*.38,tw*.34);c.lineTo(tw*.08,-tw*.85);c.lineTo(tw*.44,tw*.34);c.closePath();c.save();c.clip();c.fillStyle='#ff5ca8';c.fillRect(-tw,-tw,tw*2,tw*2);
    c.strokeStyle='#ffe15a';c.lineWidth=tw*.1;for(let i=-3;i<4;i++){c.beginPath();c.moveTo(-tw,tw*.2+i*tw*.28);c.lineTo(tw,-tw*.35+i*tw*.28);c.stroke();}c.restore();
    c.beginPath();c.moveTo(-tw*.38,tw*.34);c.lineTo(tw*.08,-tw*.85);c.lineTo(tw*.44,tw*.34);c.closePath();c.strokeStyle='#8a1f55';c.lineWidth=ol;c.stroke();c.beginPath();c.arc(tw*.08,-tw*.88,tw*.12,0,TAU);fs('#7de3ff');break;
  case 'hat_cowboy':c.beginPath();c.ellipse(0,tw*.3,tw*.95,tw*.17,-.05,0,TAU);fs('#a8622a');c.beginPath();c.moveTo(-tw*.45,tw*.3);c.quadraticCurveTo(-tw*.52,-tw*.5,-tw*.12,-tw*.42);c.quadraticCurveTo(0,-tw*.3,tw*.14,-tw*.42);c.quadraticCurveTo(tw*.52,-tw*.5,tw*.45,tw*.3);c.closePath();fs('#c27a35');
    c.fillStyle='#5a2f12';c.fillRect(-tw*.45,tw*.1,tw*.9,tw*.12);sheen(-tw*.2,-tw*.15,tw*.1,tw*.2,.2);break;
  case 'hat_chef':c.beginPath();c.arc(-tw*.28,-tw*.28,tw*.32,0,TAU);c.arc(tw*.28,-tw*.28,tw*.32,0,TAU);c.arc(0,-tw*.58,tw*.34,0,TAU);fs('#ffffff','#a9a9b8');rr(c,-tw*.46,-tw*.15,tw*.92,tw*.55,tw*.06);fs('#f4f4f8','#a9a9b8');break;
  case 'hat_pirate':c.beginPath();c.moveTo(-tw*.85,tw*.34);c.quadraticCurveTo(-tw*.55,-tw*.7,0,-tw*.5);c.quadraticCurveTo(tw*.55,-tw*.7,tw*.85,tw*.34);c.quadraticCurveTo(0,tw*.08,-tw*.85,tw*.34);fs('#22222e','#000');
    c.fillStyle='#fff';c.beginPath();c.arc(0,-tw*.1,tw*.11,0,TAU);c.fill();c.strokeStyle='#fff';c.lineWidth=ol*.8;c.beginPath();c.moveTo(-tw*.14,tw*.07);c.lineTo(tw*.14,tw*.16);c.moveTo(tw*.14,tw*.07);c.lineTo(-tw*.14,tw*.16);c.stroke();
    c.strokeStyle='#ffd23f';c.beginPath();c.moveTo(-tw*.75,tw*.27);c.quadraticCurveTo(0,0,tw*.75,tw*.27);c.stroke();break;
  case 'hat_viking':[-1,1].forEach(k=>{c.beginPath();c.moveTo(k*tw*.4,tw*.08);c.quadraticCurveTo(k*tw*1.0,-tw*.02,k*tw*.9,-tw*.75);c.quadraticCurveTo(k*tw*.72,-tw*.22,k*tw*.32,-tw*.15);c.closePath();fs('#fff3d6','#9b7b4a');});
    c.beginPath();c.arc(0,tw*.45,tw*.6,PI,TAU);c.closePath();fs('#9aa3b5');sheen(-tw*.2,tw*.05,tw*.16,tw*.08,-.5);rr(c,-tw*.62,tw*.3,tw*1.24,tw*.18,tw*.05);fs('#c99a3b');
    c.fillStyle='#7d6a3a';for(let i=-2;i<=2;i++){c.beginPath();c.arc(i*tw*.22,tw*.39,tw*.035,0,TAU);c.fill();}break;
  case 'hat_wizard':c.beginPath();c.moveTo(-tw*.75,tw*.34);c.lineTo(tw*.75,tw*.34);c.lineTo(tw*.25,tw*.1);c.quadraticCurveTo(tw*.12,-tw*.85,-tw*.5,-tw*1.1);c.quadraticCurveTo(-tw*.05,-tw*.5,-tw*.28,tw*.1);c.closePath();fs('#5a3cff');
    c.fillStyle='#ffe15a';[[-.1,-.2],[.1,.08],[-.28,-.6]].forEach(([x,y])=>{c.beginPath();for(let i=0;i<10;i++){const a=i*PI/5,r=i%2?tw*.04:tw*.1;c.lineTo(x*tw+Math.cos(a)*r,y*tw+Math.sin(a)*r);}c.fill();});break;
  case 'hat_prop':c.beginPath();c.arc(0,tw*.48,tw*.56,PI,TAU);c.closePath();c.save();c.clip();c.fillStyle='#ff4d4d';c.fillRect(-tw,-tw,tw*2,tw*2);c.fillStyle='#ffd23f';c.fillRect(-tw*.2,-tw,tw*.4,tw*2);c.fillStyle='#3d7cff';c.fillRect(tw*.2,-tw,tw*.4,tw*2);c.restore();
    c.beginPath();c.arc(0,tw*.48,tw*.56,PI,TAU);c.closePath();c.strokeStyle='#5a1a1a';c.lineWidth=ol;c.stroke();c.fillStyle=INK;c.fillRect(-tw*.03,-tw*.3,tw*.06,tw*.24);
    const sp=Math.cos(t*.04);c.beginPath();c.ellipse(0,-tw*.32,tw*.55*Math.abs(sp)+tw*.04,tw*.06,0,0,TAU);fs('#7de3ff');break;
  case 'hat_afro':c.fillStyle='#2a1a10';c.beginPath();for(let i=0;i<12;i++){const a=PI*.95+i/11*PI*1.1;const x=Math.cos(a)*tw*.62,y=tw*.18+Math.sin(a)*tw*.62;c.moveTo(x+tw*.3,y);c.arc(x,y,tw*.3,0,TAU);}c.fill();
    c.fillStyle='rgba(255,255,255,.1)';c.beginPath();c.arc(-tw*.3,-tw*.3,tw*.22,0,TAU);c.fill();c.fillStyle='#ff4d8d';c.fillRect(tw*.25,-tw*.7,tw*.08,tw*.45);break;
  case 'hat_mohawk':c.beginPath();c.moveTo(-tw*.34,tw*.2);for(let i=0;i<5;i++){const x=-tw*.34+i*tw*.16;c.lineTo(x+tw*.02,-tw*.5-Math.sin(i+1)*tw*.1);c.lineTo(x+tw*.16,tw*.06);}c.lineTo(tw*.4,tw*.22);c.closePath();fs('#ff3df2');break;
  case 'hat_phones':c.lineWidth=tw*.12;c.strokeStyle='#2a2a3a';c.beginPath();c.arc(0,tw*.6,tw*.66,PI*1.05,TAU*.975);c.stroke();c.lineWidth=tw*.05;c.strokeStyle='#ff4757';c.beginPath();c.arc(0,tw*.6,tw*.66,PI*1.05,TAU*.975);c.stroke();
    rr(c,-tw*.82,tw*.45,tw*.3,tw*.48,tw*.12);fs('#ff4757');break;
  case 'hat_halo':{const y=-tw*.4+Math.sin(t*.004)*tw*.06;c.lineWidth=tw*.11;c.strokeStyle='#fff6a0';c.shadowColor='#ffe15a';c.shadowBlur=14;c.beginPath();c.ellipse(0,y,tw*.45,tw*.12,0,0,TAU);c.stroke();c.shadowBlur=0;break;}
  case 'hat_top':rr(c,-tw*.3,-tw*.7,tw*.6,tw*.92,tw*.05);fs('#1f1f2c','#000');c.fillStyle='#e8253f';c.fillRect(-tw*.3,-tw*.05,tw*.6,tw*.13);sheen(-tw*.15,-tw*.35,tw*.05,tw*.22);c.beginPath();c.ellipse(0,tw*.24,tw*.64,tw*.11,0,0,TAU);fs('#1f1f2c','#000');break;
  case 'hat_crown':c.beginPath();c.moveTo(-tw*.5,tw*.32);c.lineTo(-tw*.56,-tw*.36);c.lineTo(-tw*.26,-tw*.06);c.lineTo(0,-tw*.56);c.lineTo(tw*.26,-tw*.06);c.lineTo(tw*.56,-tw*.36);c.lineTo(tw*.5,tw*.32);c.closePath();fs('#ffcf3a','#8a5a00');
    c.fillStyle='rgba(180,110,0,.35)';c.fillRect(-tw*.5,tw*.14,tw*1,tw*.18);[['#e8253f',0,-tw*.56],['#3d7cff',-tw*.56,-tw*.36],['#2ecc71',tw*.56,-tw*.36],['#e8253f',0,tw*.2]].forEach(([col,x,y])=>{c.beginPath();c.arc(x,y,tw*.075,0,TAU);fs(col);});
    sheen(-tw*.25,tw*.0,tw*.06,tw*.16,.2);break;}}

// ---------- comic effects & particles ----------
const FX=[];
function burst(x,y,col,n,sp){for(let i=0;i<(n||10);i++){const a=Math.random()*TAU,v=rnd(.2,1)*(sp||.5);FX.push({k:'p',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-.15,life:rnd(380,700),t:0,col:col||'#fff',r:rnd(3,7),star:Math.random()<.45});}}
function comic(x,y,txt,col,size){FX.push({k:'txt',x,y,txt,col:col||'#ffd23f',size:size||48,t:0,life:900,rot:rnd(-.14,.14)});}
function ring(x,y,col){FX.push({k:'ring',x,y,col:col||'#fff',t:0,life:380});}
function drawStar(c,x,y,r,rot){c.beginPath();for(let i=0;i<10;i++){const a=rot+i*PI/5-PI/2,r2=i%2?r*.45:r;c.lineTo(x+Math.cos(a)*r2,y+Math.sin(a)*r2);}c.closePath();}
function updFX(dt){for(let i=FX.length-1;i>=0;i--){const f=FX[i];f.t+=dt;if(f.k==='p'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=.0012*dt;}if(f.t>=f.life)FX.splice(i,1);}}
function drawFX(c){FX.forEach(f=>{const u=f.t/f.life;c.save();
  if(f.k==='p'){c.globalAlpha=1-u;c.fillStyle=f.col;c.strokeStyle=INK;c.lineWidth=2;if(f.star){drawStar(c,f.x,f.y,f.r*1.5,u*6);c.fill();c.stroke();}else{c.beginPath();c.arc(f.x,f.y,f.r*(1-u*.5),0,TAU);c.fill();}}
  else if(f.k==='ring'){c.globalAlpha=1-u;c.strokeStyle=f.col;c.lineWidth=6*(1-u)+1;c.beginPath();c.arc(f.x,f.y,10+u*90,0,TAU);c.stroke();}
  else if(f.k==='txt'){const s=u<.12?ease(u/.12)*1.2:u<.24?lerp(1.2,1,(u-.12)/.12):1;c.globalAlpha=u>.75?1-(u-.75)/.25:1;c.translate(f.x,f.y-u*24);c.rotate(f.rot);c.scale(s,s);c.transform(1,0,-.18,1,0,0);
    c.font=`900 ${f.size}px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=f.size*.3;c.strokeStyle=INK;c.strokeText(f.txt,0,f.size*.08);c.lineWidth=f.size*.12;c.strokeStyle='#fff';c.strokeText(f.txt,0,0);c.fillStyle=f.col;c.fillText(f.txt,0,0);}
  c.restore();});}
function bigText(c,txt,x,y,size,col,a){c.save();c.globalAlpha=a==null?1:a;c.font=`900 ${size}px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  c.translate(x,y);c.transform(1,0,-.15,1,0,0);c.lineWidth=size*.28;c.strokeStyle=INK;c.strokeText(txt,0,size*.07);c.lineWidth=size*.1;c.strokeStyle='#fff';c.strokeText(txt,0,0);c.fillStyle=col||'#fff';c.fillText(txt,0,0);c.restore();}

// a bust of a thumb (menus, locker, rival cards): the hand mound + thumb, facing right by default
function drawPortrait(canvas,look,expr,opts){const c=canvas.getContext('2d'),d=Math.min(2,devicePixelRatio||1),w=canvas.clientWidth||canvas.width,h=canvas.clientHeight||canvas.height;
  canvas.width=w*d;canvas.height=h*d;c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);opts=opts||{};
  const L=h*(opts.zoom||1)*.55,s=opts.s||1,x=w/2-s*L*.08,y=h-L*.3+L*(opts.low||0);const sW=W,sH=H;W=w;H=h;
  try{c.save();if(opts.bob)c.translate(0,Math.sin(performance.now()*.004)*2);
    drawHandGroup(c,{L,s,hx:x,px:x,py:y,cx:x+s*L*1.6,look:Object.assign({},look),a1:opts.a1!=null?opts.a1:-.1,a2:opts.a2!=null?opts.a2:.32,sq:1,expr:expr||'idle',blink:opts.blink},performance.now());c.restore();}
  finally{W=sW;H=sH;}}
