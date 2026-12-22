// render.js — night-market scene: cobbles, stalls, lanterns, crowd, road, big karts.
import{TRACK,ROAD_HALF,STALLS,COINS,ITEM_BOXES,LANTERNS,CROWD,ALLEY,trackPoint}from'./track.js';
export function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);}
function circle(c,x,y,r,fill){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=fill;c.fill();}
export function drawWorld(c,cam,time,state){
 const g=c.createRadialGradient(512,300,80,512,320,760);g.addColorStop(0,'#17465c');g.addColorStop(1,'#081c2c');
 c.fillStyle=g;c.fillRect(0,0,1024,640);
 c.save();c.translate(512-cam.x,330-cam.y);
 drawCobbles(c,cam);drawPlaza(c,cam,time);drawBuildings(c,cam,time);drawStalls(c,time);drawRoad(c,time,state);
 drawPickups(c,time);drawCrowd(c,time);
 for(const p of state.projectiles)drawProjectile(c,p,time);
 const sorted=[...state.racers].sort((a,b)=>a.y-b.y);
 for(const r of sorted)drawKart(c,r,time,r.id===0);
 drawParticles(c,state.particles);
 c.restore();
 const v=c.createRadialGradient(512,320,300,512,320,760);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.42)');
 c.fillStyle=v;c.fillRect(0,0,1024,640);
}
function drawCobbles(c,cam){c.fillStyle='rgba(255,255,255,.045)';
 const x0=Math.floor((cam.x-560)/64)*64,y0=Math.floor((cam.y-380)/64)*64;
 for(let x=x0;x<cam.x+580;x+=64)for(let y=y0;y<cam.y+400;y+=64){c.beginPath();c.ellipse(x+((y/64)%2)*22,y,25,13,0,0,7);c.fill();}}
function drawPlaza(c,cam,time){const x0=Math.floor((cam.x-580)/190)*190,y0=Math.floor((cam.y-400)/190)*190;
 for(let x=x0;x<cam.x+620;x+=190)for(let y=y0;y<cam.y+440;y+=190){const h=Math.abs(Math.sin(x*12.9+y*78.2)*43758)%1;
  if(h<.35)continue;c.fillStyle=`hsla(${[18,160,285,38][Math.floor(h*10)%4]} 55% 26% / .55)`;
  rr(c,x+18,y+22,150,118,14);c.fill();c.strokeStyle='rgba(255,209,102,.35)';c.lineWidth=2;c.stroke();
  for(let i=0;i<7;i++){c.fillStyle=i%2?'rgba(255,243,214,.9)':`hsl(${(h*360)%360} 80% 52%)`;
   c.beginPath();c.moveTo(x+24+i*20,y+30);c.lineTo(x+44+i*20,y+30);c.lineTo(x+40+i*20,y+56);c.lineTo(x+20+i*20,y+56);c.closePath();c.fill();}
  for(let i=0;i<10;i++)circle(c,x+40+(i%5)*28,y+74+Math.floor(i/5)*22,7,`hsl(${(h*360+i*55)%360} 88% 60%)`);
  for(let i=0;i<4;i++)circle(c,x+42+i*34,y+48+Math.sin(time*2+x+i)*2,6,`hsl(${(h*360+i*70)%360} 90% 70%)`);
  c.fillStyle='rgba(255,243,214,.8)';c.font='900 12px Verdana';c.textAlign='center';
  c.fillText(['MARKET','LANTERNS','STREET FOOD','FESTIVAL'][Math.floor(h*10)%4],x+93,y+112);}}
function drawBuildings(c,cam,time){for(let i=0;i<26;i++){const x=(i*211)%2700-60,y=i%2?-70:1660,h=110+(i%4)*28;
 c.fillStyle=i%2?'#102f42':'#0d283c';c.fillRect(x,y,150,h);
 c.fillStyle='#ffd166';for(let w=0;w<8;w++)if((i+w)%3)c.globalAlpha=.75, c.fillRect(x+14+(w%4)*34,y+18+Math.floor(w/4)*38,15,20);
 c.globalAlpha=1;}}
function drawStalls(c,time){for(const s of STALLS){c.save();c.translate(s.x,s.y);c.rotate(s.angle+(s.side>0?0:Math.PI));
 c.fillStyle='rgba(0,0,0,.35)';rr(c,-58,-24,124,62,10);c.fill();
 c.fillStyle='#5b3a24';rr(c,-54,-30,112,58,8);c.fill();
 for(let i=0;i<6;i++){c.fillStyle=i%2?'#fff3d6':`hsl(${s.hue} 82% 52%)`;
  c.beginPath();c.moveTo(-58+i*20,-34);c.lineTo(-38+i*20,-34);c.lineTo(-44+i*20,-8);c.lineTo(-64+i*20,-8);c.closePath();c.fill();}
 c.fillStyle='#ffe9b8';rr(c,-46,2,92,20,5);c.fill();
 for(let i=0;i<5;i++)circle(c,-34+i*17,12,6,`hsl(${(s.hue+i*55)%360} 85% 58%)`);
 c.fillStyle='#17324a';c.font='900 11px Verdana';c.textAlign='center';c.fillText(s.name,0,-40);
 circle(c,-48,-38+Math.sin(time*3+s.x)*2,7,'#ffb703');circle(c,48,-38+Math.cos(time*3+s.y)*2,7,'#ff5964');
 c.restore();}}
function roadPath(c,width,style){c.beginPath();TRACK.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();
 c.lineWidth=width;c.strokeStyle=style;c.lineJoin='round';c.stroke();}
function drawRoad(c,time,state){
 // toll alley under main road edges
 c.beginPath();c.moveTo(ALLEY.a.x,ALLEY.a.y);c.lineTo(ALLEY.b.x,ALLEY.b.y);
 c.lineWidth=ALLEY.half*2+18;c.strokeStyle='#7c2d3e';c.lineCap='round';c.stroke();
 c.lineWidth=ALLEY.half*2;c.strokeStyle=state.tollPaid?'#4a3550':'#38263f';c.stroke();
 c.setLineDash([18,16]);c.lineWidth=5;c.strokeStyle='#ffd166';c.stroke();c.setLineDash([]);
 roadPath(c,ROAD_HALF*2+26,'#d64550');roadPath(c,ROAD_HALF*2+12,'#f8f3e3');roadPath(c,ROAD_HALF*2,'#263746');
 roadPath(c,ROAD_HALF*2-18,'#2e4256');
 c.setLineDash([34,30]);roadPath(c,6,'rgba(255,241,190,.9)');c.setLineDash([]);
 // start/finish checkers across the road
 const p=trackPoint(.012,0);c.save();c.translate(p.x,p.y);c.rotate(p.angle);
 for(let i=0;i<10;i++)for(let j=0;j<3;j++){c.fillStyle=(i+j)%2?'#111':'#fff';c.fillRect(-18+j*13,-ROAD_HALF+i*(ROAD_HALF*2/10),13,ROAD_HALF*2/10);}
 c.restore();
 // toll gate arch at alley mouth
 const a=ALLEY.a;c.save();c.translate(a.x,a.y);c.rotate(Math.atan2(ALLEY.b.y-a.y,ALLEY.b.x-a.x));
 c.fillStyle='#ffd166';rr(c,-8,-ALLEY.half-26,16,34,5);c.fill();rr(c,-8,ALLEY.half-8,16,34,5);c.fill();
 c.fillStyle=state.tollPaid?'#22b573':'#e63946';rr(c,-52,-30,104,60,12);c.fill();
 c.fillStyle='#fff';c.font='900 17px Verdana';c.textAlign='center';
 c.fillText(state.tollPaid?'TOLL PAID ✓':'TOLL 8 🪙',0,-2);c.font='900 12px Verdana';c.fillText('ALLEY CUT −6s',0,17);
 c.restore();
 for(const l of LANTERNS){const bob=Math.sin(time*2.4+l.phase)*3;
  circle(c,l.x,l.y+bob,15,`hsla(${l.hue} 95% 62% / .20)`);circle(c,l.x,l.y+bob,7,`hsl(${l.hue} 95% 62%)`);
  c.fillStyle='#fff7d6';c.fillRect(l.x-2,l.y+bob-9,4,4);}}
function drawPickups(c,time){for(const coin of COINS){if(coin.taken)continue;const s=Math.abs(Math.cos(time*4+coin.spin));
 c.save();c.translate(coin.x,coin.y+Math.sin(time*3+coin.spin)*3);c.scale(.35+.65*s,1);
 circle(c,0,0,11,'#ffd166');circle(c,0,0,7,'#ffb703');c.fillStyle='#7c4a03';c.font='900 10px Verdana';c.textAlign='center';c.fillText('8',0,4);c.restore();}
 for(const b of ITEM_BOXES){if(!b.active)continue;const bob=Math.sin(time*3.4+b.x)*5;
  c.save();c.translate(b.x,b.y+bob);c.rotate(Math.sin(time*2+b.y)*.14);
  c.fillStyle='rgba(255,209,102,.28)';rr(c,-25,-25,50,50,13);c.fill();
  const g=c.createLinearGradient(-20,-20,20,20);g.addColorStop(0,'#fff3b0');g.addColorStop(1,'#f59e0b');
  c.fillStyle=g;rr(c,-20,-20,40,40,10);c.fill();c.strokeStyle='#fff';c.lineWidth=3;c.stroke();
  c.fillStyle='#7c2d12';c.font='900 27px Verdana';c.textAlign='center';c.fillText('?',0,10);c.restore();}}
function drawCrowd(c,time){for(const p of CROWD){const hop=Math.abs(Math.sin(time*5+p.phase))*5;
 circle(c,p.x,p.y+8,8,'rgba(0,0,0,.3)');circle(c,p.x,p.y-hop,7,`hsl(${p.hue} 75% 58%)`);
 circle(c,p.x,p.y-10-hop,5,'#f2c49b');}}
function drawProjectile(c,p,time){if(p.kind==='bomb'){circle(c,p.x,p.y+6,15,'rgba(0,0,0,.35)');
  c.fillStyle='#fff1d6';c.beginPath();c.ellipse(p.x,p.y,20,14,0,0,7);c.fill();
  c.strokeStyle='#d9a05b';c.lineWidth=3;c.beginPath();c.arc(p.x,p.y,12,.3,2.8);c.stroke();
  c.fillStyle='#b91c1c';c.font='900 11px Verdana';c.textAlign='center';c.fillText('BOMB',p.x,p.y+4);}
 else{c.save();c.translate(p.x,p.y);c.rotate(p.angle);c.fillStyle='#ef476f';rr(c,-18,-7,36,14,6);c.fill();
  circle(c,22,0,9,'#ffd166');circle(c,-24,0,7,'#ff8c42');c.restore();}}
export function drawKart(c,r,time,isPlayer){
 c.save();c.translate(r.x,r.y);
 c.fillStyle='rgba(0,0,0,.42)';c.beginPath();c.ellipse(4,20,46,18,0,0,7);c.fill();
 if(r.shield>0){c.strokeStyle='rgba(255,183,3,.9)';c.lineWidth=5;c.beginPath();c.arc(0,0,54+Math.sin(time*6)*3,0,7);c.stroke();}
 c.rotate(r.angle+(r.spin>0?Math.sin(time*22)*.9:0));
 if(r.boost>0){for(const s of[-13,13]){const fl=34+Math.sin(time*34+s)*13;
  c.fillStyle='#ff8c42';c.beginPath();c.moveTo(-38,s-7);c.lineTo(-38-fl,s);c.lineTo(-38,s+7);c.closePath();c.fill();
  c.fillStyle='#ffd166';c.beginPath();c.moveTo(-38,s-4);c.lineTo(-58,s);c.lineTo(-38,s+4);c.closePath();c.fill();}}
 if(Math.abs(r.drift)>.2){c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=5;
  c.beginPath();c.arc(-30,26*Math.sign(r.drift),24,.4,2.4);c.stroke();}
 // wheels
 for(const[x,y]of[[26,-27],[26,27],[-27,-28],[-27,28]]){c.save();c.translate(x,y);c.rotate(r.wheel);
  c.fillStyle='#10151c';rr(c,-13,-9,26,18,7);c.fill();c.fillStyle='#dbe7f3';rr(c,-3,-9,6,18,3);c.fill();c.restore();}
 // body: nose, tub, spoiler
 c.fillStyle=r.body;c.beginPath();c.moveTo(48,0);c.quadraticCurveTo(38,-24,8,-25);c.lineTo(-34,-22);
 c.quadraticCurveTo(-46,0,-34,22);c.lineTo(8,25);c.quadraticCurveTo(38,24,48,0);c.fill();
 c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=3;c.stroke();
 c.fillStyle='rgba(255,255,255,.9)';rr(c,20,-5,24,10,5);c.fill();c.fillStyle='#17202b';rr(c,-24,-17,30,34,9);c.fill();
 c.fillStyle=r.body;rr(c,-48,-30,13,60,5);c.fill();c.fillStyle='#17202b';rr(c,-50,-32,7,64,3);c.fill();
 // driver: suit, arms to wheel, helmet + visor, fluttering scarf
 c.strokeStyle=r.suit;c.lineWidth=11;c.lineCap='round';
 c.beginPath();c.moveTo(-4,-12);c.lineTo(17,-11);c.moveTo(-4,12);c.lineTo(17,11);c.stroke();
 c.fillStyle=r.suit;c.beginPath();c.ellipse(-8,0,19,16,0,0,7);c.fill();
 const scarf=Math.sin(time*11+r.phase)*7;c.strokeStyle='#ff5964';c.lineWidth=8;
 c.beginPath();c.moveTo(-20,0);c.quadraticCurveTo(-38,scarf,-54,scarf*1.5);c.stroke();
 circle(c,0,0,13,r.helmet);c.fillStyle='#13293d';rr(c,5,-8,10,16,6);c.fill();c.fillStyle=r.body;rr(c,-12,-4,10,8,3);c.fill();
 c.fillStyle='rgba(255,255,255,.8)';rr(c,10,-7,5,6,2);c.fill();
 c.restore();
 // name plate (not rotated, readable at sheet size)
 c.font='900 13px Verdana';c.textAlign='center';const w=c.measureText(r.name).width+18;
 c.fillStyle=isPlayer?'#ffd166':'rgba(8,24,38,.82)';rr(c,r.x-w/2,r.y-72,w,21,10);c.fill();
 c.fillStyle=isPlayer?'#422006':'#fff';c.fillText((isPlayer?'▼ ':'')+r.name,r.x,r.y-57);
}
function drawParticles(c,ps){for(const p of ps){c.globalAlpha=Math.max(0,p.life);circle(c,p.x,p.y,p.size,p.color);}c.globalAlpha=1;}
