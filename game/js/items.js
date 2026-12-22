// items.js — comeback items that read before they hit: chili, shield, bomb, cracker.
export const ITEMS={
 chili:{label:'CHILI BOOST',icon:'🌶',color:'#ff4d2e',desc:'3s flame boost'},
 shield:{label:'LANTERN SHIELD',icon:'🏮',color:'#ffb703',desc:'blocks one hit'},
 bomb:{label:'DUMPLING BOMB',icon:'🥟',color:'#f5e6c8',desc:'drop: spins a rival once'},
 cracker:{label:'FIRECRACKER',icon:'🧨',color:'#ef476f',desc:'fires ahead, spins once'}};
export function rollItem(place){const pool=place<=2?['shield','bomb','chili']:place<=5?['chili','cracker','shield','bomb']:['chili','chili','cracker'];
 return pool[Math.floor(Math.random()*pool.length)];}
export function makeProjectiles(){return[];}
export function fireCracker(list,r){list.push({x:r.x+Math.cos(r.angle)*46,y:r.y+Math.sin(r.angle)*46,
 angle:r.angle,speed:560,owner:r.id,life:2.2,kind:'cracker'});}
export function dropBomb(list,r){list.push({x:r.x-Math.cos(r.angle)*48,y:r.y-Math.sin(r.angle)*48,
 angle:0,speed:0,owner:r.id,life:14,kind:'bomb'});}
export function hitRacer(r,source,events){if(r.shield>0){r.shield=0;events.push(r.short+' shield popped!');return false;}
 if(r.spin>0)return false;r.spin=1.15;r.speed*=.22;events.push(r.short+' spun by '+source+' — once, then rolling!');return true;}
