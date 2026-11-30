// ===== screens: menu, career, quick fight, locker, settings, pause, results =====
'use strict';
const STACK=[];
function go(id){STACK.push(id);show(id);onShow(id);}
function back(){STACK.pop();const id=STACK[STACK.length-1]||'menu';show(id);onShow(id);}
document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>{sfx('click');back();});
function onShow(id){refreshCoins();if(id==='menu')menuShow();if(id==='career')careerShow();if(id==='locker')lockerShow();if(id==='settings')setShow();if(id==='quick')quickShow();
  $('netBar').classList.add('hide');$('chat').classList.add('hide');}
function refreshCoins(){$('mCoins').textContent=PROF.coins;document.querySelectorAll('.cn').forEach(e=>e.textContent=PROF.coins);}
document.addEventListener('pointerdown',e=>{initAudio();if(e.target.closest('.btn,.back,.tab,.it,.rv,.seg button,.tog'))sfx('click');},true);

// ---------- menu: your thumb vs. a rival, squaring up behind the buttons ----------
let menuRiv=0,menuSwap=0,menuPoke=0;
function menuShow(){STACK.length=0;STACK.push('menu');const s=PROF.stats;$('mRec').textContent=s.w+s.l?`${s.w} wins · ${s.l} losses`:'';
  if(!PROF.name){setTimeout(()=>{if(!PROF.name){go('settings');toast('Pick a name first!');}},400);}}
window.drawMenuScene=(c,now)=>{const lay={L:Math.min(H*.56,W*.28),cx:W/2,py:H*.76,px:[W*.2,W*.8]};
  if(now>menuSwap){menuSwap=now+4200;menuRiv=(menuRiv+1)%RIVALS.length;}
  const r=RIVALS[menuRiv],mk=(look,ph,ex)=>({a1:.05+Math.sin(now*.0021+ph)*.07,a2:.24+Math.sin(now*.003+ph)*.04,sq:1+Math.sin(now*.004+ph)*.015,look:skinned(look),expr:ex,blink:(now+ph*900)%3600<110,st:'ready'});
  drawArena(c,r.arena,now);drawHands(c,mk(PROF.look,0,now<menuPoke?'hurt':'angry'),mk(r.look,2,'angry'),now,lay);};
cv.addEventListener('pointerdown',e=>{if(!$('menu').classList.contains('hide')&&e.clientX<W*.35){menuPoke=performance.now()+600;sfx('bonk');buzz(15);}});
$('bCareer').onclick=()=>go('career');$('bQuick').onclick=()=>go('quick');$('bLocker').onclick=()=>go('locker');$('bSet').onclick=()=>go('settings');
$('bOnline').onclick=()=>{go('online');window.onlineShow&&window.onlineShow();};

// ---------- career ----------
const starsOf=id=>PROF.career.stars[id]||0;
function careerShow(){const L=$('rvList');L.innerHTML='';const un=PROF.career.unlocked||1;
  RIVALS.forEach((r,i)=>{const lock=i>=un,b=document.createElement('button');b.className='rv'+(lock?' lock':'')+(r.boss?' boss':'');
    const st=starsOf(r.id);b.innerHTML=`<canvas></canvas><div><div class="nm">${i+1}. ${esc(r.name)}${r.boss?'<span class="tag">BOSS</span>':''}</div><div class="bio">${lock?'🔒 Beat the rival before to unlock':esc(r.bio)}</div></div><div class="st">${'⭐'.repeat(st)}${'<span style="opacity:.25">⭐</span>'.repeat(3-st)}</div>`;
    L.appendChild(b);const cvs=b.querySelector('canvas');cvs.style.background=`linear-gradient(${ARENAS[r.arena].sky[0]},${ARENAS[r.arena].sky[1]})`;requestAnimationFrame(()=>drawPortrait(cvs,r.look,lock?'scared':'angry',{s:-1,zoom:1.5,low:.42}));
    b.onclick=()=>{if(lock){toast('Locked — beat '+RIVALS[i-1].name+' first');return;}fightRival(r);};});
  const first=L.children[Math.max(0,un-1)];first&&setTimeout(()=>first.scrollIntoView({block:'center'}),50);}
function fightRival(r){LASTFIGHT={kind:'career',r};startMatch({mode:'career',rival:r,arena:r.arena,ai:r.ai,looks:[PROF.look,r.look],names:[PROF.name||'You',r.name]});}

// ---------- quick fight ----------
let QR=null,QD='normal';
function quickShow(){if(!QR)QR=pick(RIVALS);drawQ();}
function drawQ(){$('qName').textContent=QR.name;drawPortrait($('qPic'),QR.look,'angry',{s:-1,zoom:1});}
$('qShuffle').onclick=()=>{let r;do r=pick(RIVALS);while(r===QR);QR=r;drawQ();sfx('boing');};
$('qDiff').onclick=e=>{const b=e.target.closest('button');if(!b)return;QD=b.dataset.d;[...$('qDiff').children].forEach(x=>x.classList.toggle('on',x===b));};
$('qGo').onclick=()=>{LASTFIGHT={kind:'quick',r:QR,d:QD};startMatch({mode:'cpu',rival:Object.assign({},QR,{sig:QD==='hard'?QR.sig:null}),arena:QR.arena,ai:QUICK_AI[QD],looks:[PROF.look,QR.look],names:[PROF.name||'You',QR.name]});};
let LASTFIGHT=null;

// ---------- locker ----------
let LKCAT='hat';
function lockerShow(){const T=$('lkTabs');T.innerHTML=CATS.map(([k,n])=>`<button class="tab${k===LKCAT?' on':''}" data-k="${k}">${n}</button>`).join('');
  T.onclick=e=>{const b=e.target.closest('.tab');if(!b)return;LKCAT=b.dataset.k;lockerShow();};lkPrev();lkGrid();}
function lkPrev(ex){drawPortrait($('lkPrev'),PROF.look,ex||'angry',{zoom:.85});}
function lkGrid(){const g=$('lkGrid').firstElementChild;g.innerHTML='';
  ITEMS.filter(i=>i.cat===LKCAT).forEach(it=>{const own=owns(it.id),on=PROF.look[it.cat]===it.id,d=document.createElement('button');d.className='it'+(on?' on':'')+(!own&&it.boss?' no':'');
    d.innerHTML=`<canvas></canvas><div>${esc(it.name)}</div><div class="pr">${on?'✔ Wearing':own?'Wear':it.boss?`<span class="bs">Beat ${esc(RIVAL[it.boss].name)}</span>`:`<i class="coin"></i>${it.p}`}</div>`;g.appendChild(d);
    const lk=Object.assign({},PROF.look,{[it.cat]:it.id});requestAnimationFrame(()=>drawPortrait(d.querySelector('canvas'),lk,'angry',{zoom:it.cat==='hat'?1.15:1.45,low:it.cat==='hat'?.2:.42}));
    d.onclick=()=>{if(own){PROF.look[it.cat]=it.id;save();sfx('squeak');lkPrev('win');lkGrid();return;}
      if(it.boss){toast('Beat '+RIVAL[it.boss].name+' in Career to unlock');return;}
      if(PROF.coins<it.p){toast('Not enough coins — win some fights!');sfx('lose');return;}
      if(d.dataset.sure!=='1'){d.dataset.sure='1';d.querySelector('.pr').innerHTML='Tap again to buy';setTimeout(()=>{if(d.isConnected){d.dataset.sure='';lkGrid();}},2200);return;}
      PROF.coins-=it.p;PROF.owned.push(it.id);PROF.look[it.cat]=it.id;save();sfx('coin');buzz(20);refreshCoins();lkPrev('win');lkGrid();toast('Unlocked '+it.name+'!');};});}

// ---------- settings ----------
function setShow(){$('setName').value=PROF.name||'';[['tSfx','sfx'],['tVoice','voice'],['tVib','vib']].forEach(([id,k])=>{const b=$(id);b.classList.toggle('on',PROF[k]!==false);b.onclick=()=>{PROF[k]=PROF[k]===false;save();setShow();if(k==='vib'&&PROF.vib)buzz(30);};});}
$('setName').oninput=e=>{PROF.name=e.target.value.replace(/[<>]/g,'').trim().slice(0,14);save();};

// ---------- pause ----------
$('pauseBtn').onclick=()=>{if(G.online){$('pResume').textContent='RESUME';}else G.paused=true;$('pause').classList.remove('hide');};
$('pResume').onclick=()=>{G.paused=false;$('pause').classList.add('hide');};
$('pQuit').onclick=()=>{$('pause').classList.add('hide');if(G.online&&window.onlineQuit){window.onlineQuit();return;}quitMatch();toMenu();};
function toMenu(){quitMatch();$('result').classList.add('hide');show('menu');onShow('menu');}

// ---------- results ----------
window.onMatchOver=(won,w)=>{if(G.online)return window.onlineOver&&window.onlineOver(won,w);
  const me=G.th[0],lostHearts=G.stats.taken,r2=G.wins[1]===0;let stars=0,coins=won?20+me.hp*5:6,sub='';
  if(won){PROF.stats.w++;stars=1+(r2?1:0)+(lostHearts<=2?1:0);}else PROF.stats.l++;
  if(G.mode==='career'&&won){const id=G.rival.id,old=starsOf(id);if(stars>old){coins+=(stars-old)*30;PROF.career.stars[id]=stars;}
    const idx=RIVALS.indexOf(RIVAL[id]);if(idx+1>=(PROF.career.unlocked||1)&&idx+1<RIVALS.length){PROF.career.unlocked=idx+2;sub='New rival unlocked: '+RIVALS[idx+1].name+'!';}
    const prize=ITEMS.filter(i=>i.boss===id);if(prize.length&&!old)sub=`Boss prize: ${prize.map(p=>p.name).join(' + ')}! Check the locker.`;}
  if(!won)sub=pick(['So close! Try leaning away when they wind up.','Tip: a thumb that just missed is wide open — slam it to PIN!','Pinned? Tap tap tap!']);
  PROF.coins+=coins;save();
  setTimeout(()=>{const R=$('result');R.classList.remove('hide');$('resT').textContent=won?'YOU WIN!':'YOU LOSE';$('resT').style.color=won?'var(--y)':'#fff';
    drawPortrait($('resPic'),won?PROF.look:G.th[1].look,'win',{zoom:.95});
    $('resStars').style.display=G.mode==='career'&&won?'':'none';[...$('resStars').children].forEach((s,i)=>{s.classList.remove('on');if(i<stars)setTimeout(()=>{s.classList.add('on');sfx('coin');},400+i*300);});
    $('resSub').textContent=sub;let n=0;const ct=setInterval(()=>{n=Math.min(coins,n+Math.ceil(coins/20));$('resCoins').textContent=n;if(n>=coins)clearInterval(ct);},30);
    const nx=G.mode==='career'&&won&&RIVALS.indexOf(G.rival)+1<RIVALS.length;$('resNext').classList.toggle('hide',!nx);},1300);};
$('resAgain').onclick=()=>{$('result').classList.add('hide');if(LASTFIGHT.kind==='career')fightRival(LASTFIGHT.r);else $('qGo').onclick();};
$('resNext').onclick=()=>{$('result').classList.add('hide');const i=RIVALS.indexOf(RIVAL[G.rival.id]);fightRival(RIVALS[i+1]);};
$('resMenu').onclick=()=>toMenu();

show('menu');onShow('menu');
