// hud.js — decision banner, priced toll options, lap/position, minimap, footer scale.
import{TRACK}from'./track.js';import{ITEMS}from'./items.js';import{rr}from'./render.js';
function panel(c,x,y,w,h,fill='rgba(7,24,38,.88)'){c.fillStyle=fill;rr(c,x,y,w,h,14);c.fill();
 c.strokeStyle='rgba(255,209,102,.75)';c.lineWidth=2;c.stroke();}
function text(c,s,x,y,size=16,color='#fff',align='left',weight=900){c.fillStyle=color;c.font=`${weight} ${size}px Verdana`;
 c.textAlign=align;c.fillText(s,x,y);}
export function fmt(t){const m=Math.floor(t/60),s=t-m*60;return m+':'+s.toFixed(1).padStart(4,'0');}
export function drawHud(c,s){
 const p=s.racers[0];
 // decision banner: the toll choice, priced, with the loss named
 panel(c,196,10,632,62,'rgba(62,16,42,.92)');
 text(c,'PAY 8 COINS FOR THE ALLEY CUT — OR LOSE 6s',512,36,21,'#ffd166','center');
 text(c,'TO MADAME VEX ON THE LONG HAIRPIN',512,59,16,'#fff','center');
 // priced option chips
 panel(c,196,78,300,34,s.tollPaid?'rgba(18,92,58,.92)':'rgba(7,24,38,.88)');
 text(c,s.tollPaid?'✓ ALLEY OPEN · −6s':'A  TOLL ALLEY · 8 🪙 · −6s',346,100,15,'#a7f3d0','center');
 panel(c,528,78,300,34);
 text(c,'B  HAIRPIN · FREE · +6s',678,100,15,'#fecdd3','center');
 // position / lap / time
 panel(c,14,10,168,104);
 text(c,ordinal(s.place),28,58,42,'#ffd166');text(c,'of 8',104,58,16,'#cbd5e1');
 text(c,`LAP ${Math.min(3,p.lap)}/3`,28,84,19);text(c,fmt(s.time),28,106,15,'#a5f3fc');
 // coins / item / speed
 panel(c,842,10,168,104);
 text(c,`🪙 ${p.coins} / 8 TOLL`,926,38,17,p.coins>=8?'#a7f3d0':'#ffd166','center');
 if(p.item){const it=ITEMS[p.item];text(c,it.icon+' '+it.label,926,66,14,it.color,'center');
  text(c,'SPACE: '+it.desc,926,86,11,'#e2e8f0','center');}
 else text(c,'ITEM: drive thru ?',926,68,14,'#cbd5e1','center');
 text(c,Math.round(Math.abs(p.speed)*.36)+' km/h',926,106,15,'#a5f3fc','center');
 drawMinimap(c,s);drawStandings(c,s);
 // footer: true scale + controls + rule
 panel(c,14,592,996,38,'rgba(7,24,38,.9)');
 text(c,'LANTERN ALLEY GP · 8 karts · 3 laps · 24 item boxes · 72 coins · 36 stalls · 1 toll shortcut',512,610,14,'#ffd166','center');
 text(c,'Drive WASD/←↑↓→ · SHIFT drift for boost · SPACE item · collect 8 coins, pay the toll, cross first',512,626,12,'#e2e8f0','center');
 if(s.banner>0){panel(c,262,470,500,46,'rgba(124,45,18,.94)');text(c,s.bannerText,512,500,18,'#fff7ed','center');}
 if(s.mode==='count'){text(c,s.count>0?String(Math.ceil(s.count)):'GO!',512,330,96,'#ffd166','center');
  text(c,'LANTERN ALLEY GP',512,190,44,'#fff','center');
  text(c,'8 karts on the grid · beat MADAME VEX over 3 laps',512,224,19,'#ffe9b8','center');}
 if(s.mode==='menu'){panel(c,212,150,600,300,'rgba(7,24,38,.94)');
  text(c,'🏮 LANTERN ALLEY GP 🏮',512,215,40,'#ffd166','center');
  text(c,'Night-market kart racing: drift the stalls,',512,258,19,'#fff','center');
  text(c,'grab items, collect 8 coins and pay the toll',512,286,19,'#fff','center');
  text(c,'to cut the hairpin — or lose 6s to MADAME VEX.',512,314,19,'#fff','center');
  text(c,'CLICK OR PRESS ENTER TO RACE',512,372,23,'#a7f3d0','center');
  text(c,'WASD drive · SHIFT drift · SPACE item · P pause · M mute',512,408,14,'#cbd5e1','center');}
 if(s.mode==='finish'){panel(c,232,140,560,330,'rgba(7,24,38,.95)');
  text(c,s.place===1?'🏆 YOU CROSS FIRST!':'FINISH — '+ordinal(s.place),512,215,38,'#ffd166','center');
  text(c,'Time '+fmt(s.time)+' · coins left '+p.coins,512,258,19,'#fff','center');
  s.standings.slice(0,5).forEach((r,i)=>text(c,`${i+1}. ${r.name}`,512,302+i*30,18,i?'#e2e8f0':'#ffd166','center'));
  text(c,'ENTER: race again',512,452,17,'#a7f3d0','center');}
 if(s.paused)text(c,'PAUSED — P to resume',512,330,34,'#fff','center');
}
function ordinal(n){return n+(['','st','nd','rd'][n]||'th');}
function drawMinimap(c,s){panel(c,14,452,168,128,'rgba(7,24,38,.82)');
 c.beginPath();TRACK.forEach((p,i)=>{const x=28+p.x/2600*140,y=464+p.y/1750*102;i?c.lineTo(x,y):c.moveTo(x,y);});
 c.closePath();c.lineWidth=7;c.strokeStyle='#475569';c.stroke();c.lineWidth=3;c.strokeStyle='#e2e8f0';c.stroke();
 for(const r of s.racers){c.beginPath();c.arc(28+r.x/2600*140,464+r.y/1750*102,r.id?4:6,0,7);
  c.fillStyle=r.body;c.fill();c.strokeStyle='#fff';c.lineWidth=1.5;c.stroke();}
 text(c,'TRACK',98,474,11,'#ffd166','center');}
function drawStandings(c,s){panel(c,842,452,168,128,'rgba(7,24,38,.82)');
 text(c,'STANDINGS',926,474,12,'#ffd166','center');
 s.standings.forEach((r,i)=>{text(c,`${i+1} ${r.short}`,856,496+i*11,11,r.id===0?'#ffd166':'#e2e8f0');
  text(c,'L'+Math.min(3,r.lap),996,496+i*11,11,'#94a3b8','right');});}
