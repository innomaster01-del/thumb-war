// ===== online: quick match or a room code, phone to phone (WebRTC via PeerJS). The host runs the match; the guest sends touches and draws the host's state, mirrored so both players see themselves on the left. =====
'use strict';
(()=>{
const VER=1,SNAP_MS=50,PFX='thumbwar-v1-';
const ON={role:null,conn:null,peer:null,open:false,rtt:120,lastRx:0,opp:null,inGame:false,rematch:[false,false]};window.ON=ON;

// ---------- rating ----------
function OR(){if(!PROF.online)PROF.online={r:1000,w:0,l:0,hist:[]};return PROF.online;}
const RANKS=[[0,'Rookie','🥚'],[900,'Bronze','🥉'],[1080,'Silver','🥈'],[1220,'Gold','🥇'],[1380,'Platinum','💎'],[1550,'Champion','🏆'],[1750,'Legend','👑']];
const rankOf=r=>{let x=RANKS[0];RANKS.forEach(k=>{if(r>=k[0])x=k;});return x;};
const elo=(me,op,won)=>Math.round(32*((won?1:0)-1/(1+Math.pow(10,(op-me)/400))));

// ---------- transport ----------
const TEST=/[?&]nettest/.test(location.search);
function loadPeer(){return new Promise((res,rej)=>{if(window.Peer)return res();const s=document.createElement('script');s.src='peerjs.min.js';s.onload=()=>res();
  s.onerror=()=>{const c=document.createElement('script');c.src='https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';c.onload=()=>res();c.onerror=()=>rej(new Error('net'));document.head.appendChild(c);};document.head.appendChild(s);});}
// BroadcastChannel stand-in for PeerJS (two tabs in one browser) — used by the automated tests
function FakePeer(id){const me=id||('anon-'+Math.random().toString(36).slice(2,8)),bc=new BroadcastChannel('tw-net'),ev={},conns={};let claimed=true;const self={id:me};
  const emitE=(n,...a)=>(ev[n]||[]).forEach(f=>f(...a));self.on=(n,f)=>((ev[n]=ev[n]||[]).push(f),self);self.nonce=Math.random();
  bc.onmessage=({data:d})=>{if(d.claim&&d.claim===me&&d.from!==self.nonce)bc.postMessage({taken:me,to:d.from});if(d.taken===me&&d.to===self.nonce)claimed=false;if(d.to!==me)return;
    if(d.op==='connect'){const c=mk(d.from);conns[d.from]=c;emitE('connection',c);bc.postMessage({to:d.from,from:me,op:'accept'});setTimeout(()=>c._e('open'),10);}
    else if(d.op==='accept'&&conns[d.from])conns[d.from]._e('open');else if(d.op==='data'&&conns[d.from])conns[d.from]._e('data',d.data);else if(d.op==='close'&&conns[d.from])conns[d.from]._e('close');};
  function mk(pid){const cev={},c={peer:pid,open:false,on:(n,f)=>((cev[n]=cev[n]||[]).push(f),c),_e:(n,...a)=>{if(n==='open')c.open=true;if(n==='close')c.open=false;(cev[n]||[]).forEach(f=>f(...a));},
    send:x=>bc.postMessage({to:pid,from:me,op:'data',data:x}),close:()=>{bc.postMessage({to:pid,from:me,op:'close'});c._e('close');}};return c;}
  self.connect=pid=>{const c=mk(pid);conns[pid]=c;bc.postMessage({to:pid,from:me,op:'connect'});setTimeout(()=>{if(!c.open)c._e('error',new Error('timeout'));},2500);return c;};
  self.destroy=()=>bc.close();
  if(id){bc.postMessage({claim:me,from:self.nonce});setTimeout(()=>{if(claimed)emitE('open',me);else{const e=new Error('taken');e.type='unavailable-id';emitE('error',e);}},250);}else setTimeout(()=>emitE('open',me),20);return self;}
const mkPeer=id=>TEST?FakePeer(id):new window.Peer(id,{debug:0});
function teardown(){const c=ON.conn,p=ON.peer;ON.conn=null;ON.peer=null;ON.open=false;try{c&&c.close();}catch(e){}try{p&&p.destroy();}catch(e){}clearInterval(ON.hb);clearInterval(ON.snapT);clearTimeout(ON.slotTimer);}
function useConn(c){ON.conn=c;c.on('open',()=>{ON.open=true;ON.lastRx=performance.now();send({k:'hello',v:VER,name:PROF.name||'Player',r:OR().r,look:PROF.look});hb();});
  c.on('data',d=>{ON.lastRx=performance.now();try{onMsg(typeof d==='string'?JSON.parse(d):d);}catch(e){console.warn(e);}});c.on('close',()=>lost());c.on('error',()=>{});}
function send(o){if(ON.conn&&ON.open)try{ON.conn.send(JSON.stringify(o));}catch(e){}}
window.netSend=send;
function hb(){clearInterval(ON.hb);ON.hb=setInterval(()=>{send({k:'ping',t:performance.now()});if(ON.open&&performance.now()-ON.lastRx>6000)lost();},1000);}

// ---------- lobby ----------
const CH='ABCDEFGHJKMNPQRSTUVWXYZ',newCode=()=>Array.from({length:4},()=>CH[(Math.random()*CH.length)|0]).join('');
function status(t,busy){const s=$('onStatus');s.textContent=t||'';s.classList.toggle('busy',!!busy);}
function view(v){['onHome','onRoom','onJoin'].forEach(id=>$(id).classList.toggle('hide',id!==v));}
async function ready(){if(TEST)return true;try{await loadPeer();return true;}catch(e){status('No internet connection.');return false;}}
async function host(){if(!await ready())return;teardown();const code=newCode();ON.role='host';view('onRoom');$('onCode').textContent=code;status('Waiting for your friend…',true);
  const p=mkPeer(PFX+code);ON.peer=p;p.on('error',e=>{if(e.type==='unavailable-id')host();else status('Connection problem — try again.');});
  p.on('connection',c=>{if(ON.conn&&ON.open){c.on('open',()=>c.close());return;}useConn(c);});}
async function join(code){code=(code||'').toUpperCase().replace(/[^A-Z]/g,'');if(code.length!==4){status('Codes have 4 letters.');return;}if(!await ready())return;teardown();ON.role='guest';status('Connecting…',true);
  const p=mkPeer();ON.peer=p;p.on('open',()=>{const c=p.connect(PFX+code,{reliable:true,serialization:'json'});useConn(c);setTimeout(()=>{if(!ON.open&&ON.peer===p)status('No room with that code.');},8000);});
  p.on('error',e=>{if(e.type==='peer-unavailable')status('No room with that code.');else if(e.type!=='unavailable-id')status('Connection problem — try again.');});}
async function quick(){if(!await ready())return;teardown();view('onRoom');$('onCode').textContent='';status('Looking for an opponent…',true);slot(1);}
function slot(n){if(n>6){status('Everyone is busy — try again in a moment.');return;}const id=PFX+'q'+n,p=mkPeer(id);ON.peer=p;let done=false;
  p.on('open',()=>{if(done)return;done=true;ON.role='host';status('Looking for an opponent…',true);p.on('connection',c=>{if(ON.conn&&ON.open){c.on('open',()=>c.close());return;}useConn(c);});
    ON.slotTimer=setTimeout(()=>{if(!ON.open&&ON.peer===p)status('Nobody yet — keep waiting or invite a friend.',true);},30000);});
  p.on('error',e=>{if(done&&e.type!=='unavailable-id')return;if(e.type==='unavailable-id'){done=true;try{p.destroy();}catch(_){}
      const g=mkPeer();ON.peer=g;ON.role='guest';g.on('open',()=>{const c=g.connect(id,{reliable:true,serialization:'json'});useConn(c);setTimeout(()=>{if(!ON.open&&ON.peer===g){try{g.destroy();}catch(_){}slot(n+1);}},4000);});
      g.on('error',()=>{if(!ON.open&&ON.peer===g){try{g.destroy();}catch(_){}slot(n+1);}});}
    else if(!done){done=true;status('Connection problem — try again.');}});}
window.onlineShow=()=>{view('onHome');status('');const o=OR(),rk=rankOf(o.r);$('onRank').textContent=rk[1];$('onRankIc').textContent=rk[2];$('onR').textContent=o.r;$('onWL').textContent=`${o.w} wins · ${o.l} losses`;
  $('onHist').innerHTML=(o.hist||[]).length?o.hist.slice(0,10).map(h=>`<div class="hist"><span>${h.won?'🏆':'💀'} vs ${esc(h.opp)}</span><span>${h.d>0?'+':''}${h.d}</span></div>`).join(''):'<div class="small">No matches yet.</div>';};
$('onQuick').onclick=quick;$('onHost').onclick=host;$('onJoinBtn').onclick=()=>{view('onJoin');status('');setTimeout(()=>$('onCodeIn').focus(),50);};
$('onJoinGo').onclick=()=>join($('onCodeIn').value);$('onCodeIn').onkeydown=e=>{if(e.key==='Enter')join(e.target.value);};
$('onCancel').onclick=$('onJoinX').onclick=()=>{teardown();view('onHome');status('');};
$('onBack').onclick=()=>{teardown();back();};

// ---------- messages ----------
function onMsg(m){
  if(m.k==='ping'){send({k:'pong',t:m.t});return;}if(m.k==='pong'){ON.rtt=ON.rtt*.7+(performance.now()-m.t)*.3;return;}
  if(m.k==='hello'){if(m.v!==VER){status('Your opponent has a different version.');return;}ON.opp={name:String(m.name||'Player').replace(/[<>]/g,'').slice(0,14),r:+m.r||1000,look:sanitize(m.look)};
    clearTimeout(ON.slotTimer);status('Found '+ON.opp.name+'!');buzz([20,40,20]);sfx('win');if(ON.role==='host')setTimeout(()=>begin(),800);return;}
  if(m.k==='chat'){say(m.i,false);return;}
  if(m.k==='bye'){lost(true);return;}
  if(ON.role==='guest'){if(m.k==='start')guestBegin(m);else if(m.k==='s')snap(m.s);else if(m.k==='ev')fx(m.e);else if(m.k==='over')window.onlineOver(m.w===1,m.w);else if(m.k==='rm')rmState(m.rm);}
  else{if(m.k==='in'&&G.online){if(m.slam)slam(1);if(m.lean!=null)lean(1,+m.lean,!!m.hold);if(m.mash)mash(1);}else if(m.k==='rm'){ON.rematch[1]=!!m.on;rmState(ON.rematch);maybeRematch();}}}
function sanitize(l){const o={};['skin','hat','face','eyes','sleeve'].forEach(k=>{const id=l&&l[k];o[k]=ITEM[id]&&ITEM[id].cat===k?id:(k==='skin'?'skin_peach':k==='eyes'?'eyes_round':k==='sleeve'?'sleeve_red':k+'_none');});return o;}

// ---------- host: run the match and stream it ----------
function begin(){const ar=pick(Object.keys(ARENAS));ON.inGame=true;ON.rematch=[false,false];$('result').classList.add('hide');
  startMatch({mode:'online',online:true,arena:ar,looks:[PROF.look,ON.opp.look],names:[PROF.name||'You',ON.opp.name]});
  send({k:'start',arena:ar,looks:[PROF.look,ON.opp.look],names:G.names});netUI(true);
  clearInterval(ON.snapT);ON.snapT=setInterval(()=>{if(G.online&&G.phase!=='idle')send({k:'s',s:pack()});},SNAP_MS);}
window.netEmit=e=>{if(G.online&&ON.role==='host'&&ON.open)send({k:'ev',e});};
const r3=x=>Math.round(x*1000)/1000;
function pack(){return{ph:G.phase,e:Math.round(G.t-G.pt),r:G.round,w:G.wins,th:G.th.map(T=>[r3(T.a1),r3(T.a2),r3(T.sq),T.st,T.expr,Math.round(T.hp),T.blink?1:0,r3(T.hurt),r3(T.lunge||0),r3(T.sp||1),r3(T.sd||1)]),
  pin:G.pin?{by:G.pin.by,vic:G.pin.vic,e:Math.round(G.t-G.pin.t0),esc:G.pin.esc}:null};}

// ---------- guest: draw what the host sends ----------
let S=null;
function guestBegin(m){ON.inGame=true;ON.rematch=[false,false];$('result').classList.add('hide');S=null;
  startMatch({mode:'online',online:true,netGuest:true,arena:m.arena,looks:m.looks.map(sanitize),names:m.names});G.phase='intro';netUI(true);}
function snap(s){S=s;if(G.phase!==s.ph){G.phase=s.ph;}G.pt=G.t-s.e;G.round=s.r;G.wins=s.w;G.pin=s.pin?{by:s.pin.by,vic:s.pin.vic,t0:G.t-s.pin.e,esc:s.pin.esc}:null;
  G.th.forEach((T,i)=>{const d=s.th[i];if(d[5]<T.hp){T.heartPop=G.t;}T.hp=d[5];T.st=d[3];T.expr=d[4];T.blink=!!d[6];T.hurt=Math.max(T.hurt,d[7]);T._n=d;});}
window.guestStep=dt=>{if(!S)return;const k=1-Math.pow(.0005,dt/1000*1.8);
  G.th.forEach((T,i)=>{const d=T._n;if(!d)return;let a1=d[0];if(i===1&&T.st==='ready'&&G.phase==='fight')a1=lerp(d[0],T.tgt,.6);
    T.a1=lerp(T.a1,a1,k*1.4>1?1:Math.min(1,k*1.4));T.a2=lerp(T.a2,d[1],Math.min(1,k*1.4));T.sq=lerp(T.sq,d[2],Math.min(1,k*1.4));T.lunge=lerp(T.lunge||0,d[8]||0,Math.min(1,k*1.4));T.sp=lerp(T.sp||1,d[9]||1,Math.min(1,k*1.4));T.sd=lerp(T.sd||1,d[10]||1,Math.min(1,k*1.4));T.hurt=Math.max(0,T.hurt-dt/260);});};

// ---------- end, rematch, leaving ----------
function netUI(on){$('netBar').classList.toggle('hide',!on);if(!on)$('chat').classList.add('hide');}
window.onlineOver=(won,w)=>{if(ON.role==='host')send({k:'over',w});else{setTimeout(()=>{playVO(won?'youwin':'youlose');sfx(won?'win':'lose');},250);}ON.inGame=false;
  const o=OR(),d=elo(o.r,ON.opp?ON.opp.r:1000,won);o.r=Math.max(0,o.r+d);won?o.w++:o.l++;o.hist=[{won,opp:ON.opp?ON.opp.name:'?',d},...(o.hist||[])].slice(0,20);
  const coins=won?25:8;PROF.coins+=coins;won?PROF.stats.w++:PROF.stats.l++;save();
  setTimeout(()=>{const R=$('result');R.classList.remove('hide');$('resT').textContent=won?'YOU WIN!':'YOU LOSE';$('resT').style.color=won?'var(--y)':'#fff';
    drawPortrait($('resPic'),won?PROF.look:(ON.opp?ON.opp.look:PROF.look),'win',{zoom:.95});$('resStars').style.display='none';
    $('resSub').textContent=`Rating ${o.r} (${d>0?'+':''}${d}) · ${rankOf(o.r)[1]}`;$('resCoins').textContent=coins;$('resNext').classList.add('hide');
    $('resAgain').textContent=ON.open?'REMATCH':'OPPONENT LEFT';$('resAgain').disabled=!ON.open;
    $('resAgain').onclick=()=>{if(!ON.open)return;const me=ON.role==='host'?0:1;ON.rematch[me]=!ON.rematch[me];send({k:'rm',on:ON.rematch[me]});rmState(ON.rematch);maybeRematch();};
    $('resMenu').onclick=()=>{window.onlineQuit();};},1300);};
function rmState(rm){ON.rematch=rm.slice?rm.slice():rm;const me=ON.role==='host'?0:1;if(ON.role==='host')send({k:'rm',rm:ON.rematch});
  $('resAgain').textContent=ON.rematch[me]?(ON.rematch[1-me]?'GO!':'WAITING…'):ON.rematch[1-me]?'REMATCH? (THEY\'RE IN)':'REMATCH';}
function maybeRematch(){if(ON.role==='host'&&ON.rematch[0]&&ON.rematch[1])setTimeout(begin,500);}
window.onlineQuit=()=>{send({k:'bye'});teardown();ON.inGame=false;netUI(false);$('resAgain').onclick=()=>{$('result').classList.add('hide');if(LASTFIGHT&&LASTFIGHT.kind==='career')fightRival(LASTFIGHT.r);else $('qGo').onclick();};
  $('resMenu').onclick=()=>toMenu();$('resAgain').disabled=false;$('resAgain').textContent='REMATCH';toMenu();};
function lost(bye){if(!ON.conn&&!ON.peer)return;const was=ON.inGame;teardown();
  if(was&&G.online&&G.phase!=='over'){toast((ON.opp?ON.opp.name:'Opponent')+' left the match');G.phase='over';window.onlineOver(true,ON.role==='host'?0:1);}
  else if(!$('result').classList.contains('hide')){$('resAgain').textContent='OPPONENT LEFT';$('resAgain').disabled=true;}
  else if(!$('online').classList.contains('hide')){status(bye?'Your opponent left.':'Connection lost.');view('onHome');}}

// ---------- quick chat: fixed friendly phrases and emojis (nothing rude can be typed) ----------
const CHAT=['Good luck!','Nice one!','Ouch!','Too slow 😎','Wow!','So close!','Good game','Rematch?','👋','😂','😱','🔥'];let chatT=0;
$('chat').innerHTML=CHAT.map((x,i)=>`<button data-i="${i}" class="${i>7?'e':''}">${x}</button>`).join('');
$('chatBtn').onclick=()=>$('chat').classList.toggle('hide');
$('chat').onclick=e=>{const b=e.target.closest('button');if(!b)return;$('chat').classList.add('hide');if(performance.now()-chatT<1200)return;chatT=performance.now();const i=+b.dataset.i;send({k:'chat',i});say(i,true);};
function say(i,mine){const txt=CHAT[i];if(!txt)return;document.querySelectorAll('.say.'+(mine?'me':'them')).forEach(e=>e.remove());const el=document.createElement('div');el.className='say '+(mine?'me':'them');
  el.innerHTML=`<b>${esc(mine?(PROF.name||'You'):(ON.opp?ON.opp.name:''))}</b>${esc(txt)}`;document.body.appendChild(el);setTimeout(()=>el.remove(),2800);if(!mine){sfx('squeak');buzz(10);}}
})();
