// main.js — race loop: player drift physics, AI field, toll gate, laps, finish.
import{TRACK,ROAD_HALF,COINS,ITEM_BOXES,ALLEY,nearestIndex,alleyDistance,trackPoint}from'./track.js';
import{makeRacers,aiSteer}from'./karts.js';
import{rollItem,fireCracker,dropBomb,hitRacer}from'./items.js';
import{drawWorld}from'./render.js';import{drawHud}from'./hud.js';
import{startAudio,engine,beep,fanfare,toggleMute}from'./audio.js';
const cv=document.getElementById('game'),c=cv.getContext('2d');
const keys={};let state;
function freshState(){for(const coin of COINS)coin.taken=false;
 for(const b of ITEM_BOXES){b.active=true;b.timer=0;}
 return{mode:'menu',paused:false,time:0,count:3.2,racers:makeRacers(),projectiles:[],particles:[],
  standings:[],place:8,tollPaid:false,tollLap:0,banner:0,bannerText:'',cam:{x:430,y:1250},events:[]};}
state=freshState();rank();
function rank(){state.standings=[...state.racers].sort((a,b)=>(b.finished-a.finished)||(a.finishTime&&b.finishTime?a.finishTime-b.finishTime:b.total-a.total));
 state.place=state.standings.findIndex(r=>r.id===0)+1;}
function banner(t){state.banner=2.6;state.bannerText=t;}
function burst(x,y,color,n=14){for(let i=0;i<n;i++)state.particles.push({x,y,vx:(Math.random()-.5)*260,
 vy:(Math.random()-.5)*260,life:.7+Math.random()*.5,size:3+Math.random()*5,color});}
function startRace(){state=freshState();state.mode='count';rank();startAudio();beep(440,.15,'triangle',.07);}
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;
 if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(e.key.toLowerCase()))e.preventDefault();
 if(e.key==='Enter'&&(state.mode==='menu'||state.mode==='finish'))startRace();
 if(e.key.toLowerCase()==='p'&&state.mode==='race')state.paused=!state.paused;
 if(e.key.toLowerCase()==='m')banner(toggleMute()?'MUTED':'SOUND ON');
 if(e.key.toLowerCase()==='r'&&state.mode==='race')resetPlayer();
 if(e.key===' '&&state.mode==='race')useItem(state.racers[0]);});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
cv.addEventListener('pointerdown',()=>{if(state.mode==='menu'||state.mode==='finish')startRace();});
for(const b of document.querySelectorAll('#touch button')){
 const map={left:'arrowleft',right:'arrowright',up:'arrowup',down:'arrowdown',drift:'shift',item:' '};
 b.addEventListener('pointerdown',e=>{e.preventDefault();keys[map[b.dataset.k]]=true;
  if(b.dataset.k==='item')useItem(state.racers[0]);if(state.mode==='menu')startRace();});
 b.addEventListener('pointerup',()=>keys[map[b.dataset.k]]=false);}
function resetPlayer(){const p=state.racers[0],t=trackPoint(p.progress,0);
 p.x=t.x;p.y=t.y;p.angle=t.angle;p.speed=0;banner('BACK ON TRACK');}
function useItem(r){if(!r.item||r.spin>0)return;const it=r.item;r.item=null;
 if(it==='chili'){r.boost=3;if(r.id===0){banner('🌶 CHILI BOOST!');beep(880,.2,'sawtooth',.05);}burst(r.x,r.y,'#ff8c42',18);}
 if(it==='shield'){r.shield=12;if(r.id===0)banner('🏮 LANTERN SHIELD UP');}
 if(it==='bomb'){dropBomb(state.projectiles,r);if(r.id===0)banner('🥟 DUMPLING BOMB DROPPED');}
 if(it==='cracker'){fireCracker(state.projectiles,r);if(r.id===0)banner('🧨 FIRECRACKER AWAY!');}}
function updateProgress(r){const near=nearestIndex(r.x,r.y,r.idx,110);const prev=r.idx;r.idx=near.index;
 let d=(near.index-prev)/TRACK.length;if(d>.5)d-=1;if(d<-.5)d+=1;
 // alley progress: map chord t onto the cut progress span so the shortcut really gains
 const al=alleyDistance(r.x,r.y);
 if(al.dist<ALLEY.half&&state.tollPaid||al.dist<ALLEY.half&&r.id!==0){
   const alleyProg=.455+al.t*.15;let ad=alleyProg-r.progress;if(ad>.5)ad-=1;if(ad<-.5)ad+=1;
   if(Math.abs(ad)<.08&&ad>d)d=ad;}
 r.total+=d;r.progress=((r.progress+d)%1+1)%1;
 const newLap=Math.floor(Math.max(0,r.total))+1;
 if(newLap>r.lap&&r.lap<=3){r.lap=newLap;
  if(r.id===0){state.tollPaid=false;banner(r.lap>3?'FINISH!':'LAP '+r.lap+'/3 — toll resets, collect 8 again!');beep(1046,.25,'triangle',.08);}}
 if(r.total>=3&&!r.finished){r.finished=true;r.finishTime=state.time;
  if(r.id===0){state.mode='finish';rank();fanfare();burst(r.x,r.y,'#ffd166',50);}}
 r.offroad=near.dist>ROAD_HALF&&al.dist>=ALLEY.half;
 return near;}
function playerDrive(dt){const p=state.racers[0];
 const up=keys['arrowup']||keys['w'],down=keys['arrowdown']||keys['s'];
 const left=keys['arrowleft']||keys['a'],right=keys['arrowright']||keys['d'];
 const drifting=(keys['shift'])&&Math.abs(p.speed)>150&&(left||right);
 p.drift=drifting?(left?-1:1):0;
 if(drifting){p.driftCharge=Math.min(1.6,p.driftCharge+dt);burst(p.x,p.y,'#e0f2fe',1);}
 else if(p.driftCharge>.45){p.boost=Math.max(p.boost,p.driftCharge*1.1);banner('DRIFT BOOST!');beep(990,.18,'sawtooth',.05);p.driftCharge=0;}
 else p.driftCharge=0;
 const steer=(left?-1:0)+(right?1:0);
 const grip=drifting?3.1:2.25;
 if(p.spin>0){p.angle+=dt*9;p.speed*=Math.max(0,1-2.6*dt);}
 else p.angle+=steer*grip*dt*Math.min(1,Math.abs(p.speed)/170)*(p.speed<0?-1:1);
 const top=(p.offroad?185:372)*(p.boost>0?1.45:1);
 if(up)p.speed+=300*dt;else if(down)p.speed-=260*dt;else p.speed*=Math.max(0,1-.55*dt);
 p.speed=Math.max(-130,Math.min(top,p.speed));
 if(p.offroad&&p.speed>185)p.speed=Math.max(185,p.speed-420*dt);
 p.x+=Math.cos(p.angle)*p.speed*dt;p.y+=Math.sin(p.angle)*p.speed*dt;
 p.wheel+=p.speed*dt*.06;
 p.x=Math.max(40,Math.min(2560,p.x));p.y=Math.max(40,Math.min(1710,p.y));}
function tollCheck(){const p=state.racers[0],al=alleyDistance(p.x,p.y);
 if(al.dist<ALLEY.half+16&&al.t<.16&&!state.tollPaid){
  if(p.coins>=ALLEY.toll){p.coins-=ALLEY.toll;state.tollPaid=true;state.tollLap=p.lap;
   banner('TOLL PAID 8 🪙 — ALLEY CUT OPEN, −6s!');beep(1318,.3,'triangle',.09);burst(p.x,p.y,'#ffd166',26);}
  else{p.speed*=.35;banner(`TOLL GATE: need 8 🪙, you have ${p.coins} — hairpin or collect!`);beep(196,.25,'square',.06);}}}
function pickups(dt){const p=state.racers[0];
 for(const coin of COINS)if(!coin.taken&&Math.hypot(coin.x-p.x,coin.y-p.y)<42){
  coin.taken=true;p.coins++;beep(1568,.08,'sine',.04);burst(coin.x,coin.y,'#ffd166',6);
  if(p.coins===8)banner('8 COINS! Toll alley is affordable — take the cut!');}
 for(const b of ITEM_BOXES){if(!b.active){b.timer-=dt;if(b.timer<=0)b.active=true;continue;}
  for(const r of state.racers)if(!r.item&&Math.hypot(b.x-r.x,b.y-r.y)<44){
   b.active=false;b.timer=6;r.item=rollItem(state.standings.findIndex(s=>s.id===r.id)+1);
   if(r.id===0){banner('ITEM: '+r.item.toUpperCase()+' — SPACE to use');beep(1175,.15,'triangle',.07);}
   burst(b.x,b.y,'#ffd166',12);break;}}}
function projectiles(dt){for(const pr of state.projectiles){pr.life-=dt;
  if(pr.kind==='cracker'){pr.x+=Math.cos(pr.angle)*pr.speed*dt;pr.y+=Math.sin(pr.angle)*pr.speed*dt;
   burst(pr.x,pr.y,'#ffd166',1);}
  for(const r of state.racers){if(r.id===pr.owner||r.finished)continue;
   const rad=pr.kind==='bomb'?40:38;
   if(Math.hypot(r.x-pr.x,r.y-pr.y)<rad){const ev=[];hitRacer(r,pr.kind,ev);
    if(ev.length)banner(ev[0]);burst(r.x,r.y,'#ef476f',22);pr.life=0;beep(220,.3,'square',.07);break;}}}
 state.projectiles=state.projectiles.filter(p=>p.life>0);}
let aiItemTimer=4;
function update(dt,time){state.banner=Math.max(0,state.banner-dt);
 for(const pt of state.particles){pt.x+=pt.vx*dt;pt.y+=pt.vy*dt;pt.life-=dt;}
 state.particles=state.particles.filter(p=>p.life>0);
 if(state.mode==='count'){state.count-=dt;
  if(Math.ceil(state.count)!==Math.ceil(state.count+dt))beep(state.count>0?440:880,.18,'triangle',.08);
  if(state.count<=-.6)state.mode='race';}
 if(state.mode!=='race'||state.paused)return;
 state.time+=dt;const leader=Math.max(...state.racers.map(r=>r.total));
 playerDrive(dt);tollCheck();
 for(const r of state.racers.slice(1))if(!r.finished)aiSteer(r,dt,time,leader);
 aiItemTimer-=dt;if(aiItemTimer<=0){aiItemTimer=3+Math.random()*3;
  const cands=state.racers.slice(1).filter(r=>r.item);if(cands.length)useItem(cands[Math.floor(Math.random()*cands.length)]);}
 for(const r of state.racers){r.boost=Math.max(0,r.boost-dt);r.spin=Math.max(0,r.spin-dt);
  r.shield=Math.max(0,r.shield-dt);updateProgress(r);}
 pickups(dt);projectiles(dt);rank();engine(state.racers[0].speed,true);}
// staged screenshot scenes: real game state at 30-50% race progress (?shot=1..4)
function stage(n){state=freshState();state.mode='race';state.time=74+n*19;
 const setups=[{prog:.432,coins:9,place:3,item:'chili',lap:2,toll:false,boost:1.6,banner:'8 COINS! Pay the toll — cut 6s off MADAME VEX!'},
  {prog:.52,coins:1,place:2,item:'cracker',lap:2,toll:true,boost:0,banner:'TOLL PAID 8 🪙 — ALLEY CUT OPEN, −6s!'},
  {prog:.16,coins:6,place:4,item:'shield',lap:1,toll:false,boost:0,banner:'ITEM: LANTERN SHIELD — SPACE to use'},
  {prog:.985,coins:3,place:1,item:'chili',lap:3,toll:false,boost:2,banner:'FINAL LAP — finish line ahead, VEX on your tail!'}];
 const s=setups[n-1];
 const order=[...Array(8).keys()].sort((a,b)=>((a===0?s.place:a<s.place?a:a+1)-(b===0?s.place:b<s.place?b:b+1)));
 state.racers.forEach((r,i)=>{const rankPos=order.indexOf(i)+1;const off=(s.place-rankPos)*.016;
  const prog=s.prog+off,lat=[0,-46,44,-30,52,-54,30,-18][i],p=trackPoint(prog,lat);
  r.x=p.x;r.y=p.y;r.angle=p.angle;r.progress=((prog%1)+1)%1;r.total=(s.lap-1)+r.progress;
  r.lap=s.lap;r.idx=p.index;r.speed=330;r.coins=i===0?s.coins:4;
  r.item=i===0?s.item:(i===1?'bomb':null);r.boost=i===0?s.boost:0;
  if(i===1)r.shield=0;});
 state.tollPaid=s.toll;state.banner=9;state.bannerText=s.banner;rank();
 const p=state.racers[0];state.cam.x=p.x+Math.cos(p.angle)*90;state.cam.y=p.y+Math.sin(p.angle)*60;}
const shot=new URLSearchParams(location.search).get('shot');
if(shot)stage(Math.max(1,Math.min(4,+shot||1)));
let last=performance.now();
function frame(now){const dt=Math.min(.033,(now-last)/1000);last=now;const time=now/1000;
 if(!shot)update(dt,time);else{state.banner=9;
  for(const r of state.racers)r.wheel+=dt*8;}
 const p=state.racers[0];
 if(!shot){state.cam.x+=(p.x+Math.cos(p.angle)*80-state.cam.x)*Math.min(1,dt*4);
  state.cam.y+=(p.y+Math.sin(p.angle)*50-state.cam.y)*Math.min(1,dt*4);}
 drawWorld(c,state.cam,time,state);drawHud(c,state);
 requestAnimationFrame(frame);}
requestAnimationFrame(frame);
window.__kart={get state(){return state;},startRace,stage};
