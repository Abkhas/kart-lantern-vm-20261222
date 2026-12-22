// track.js — Lantern Alley circuit spline, toll shortcut, stalls and pickups layout.
export const WORLD={w:2600,h:1750};
const CTRL=[[420,1320],[420,760],[650,430],[1080,300],[1530,330],[1900,210],[2240,430],[2260,820],[1960,1060],[2050,1420],[1600,1540],[1120,1390],[760,1510]];
function catmull(p0,p1,p2,p3,t){const t2=t*t,t3=t2*t;return [0,1].map(i=>0.5*((2*p1[i])+(-p0[i]+p2[i])*t+(2*p0[i]-5*p1[i]+4*p2[i]-p3[i])*t2+(-p0[i]+3*p1[i]-3*p2[i]+p3[i])*t3));}
export const TRACK=[];const N=520;
for(let i=0;i<N;i++){const u=i/N*CTRL.length,s=Math.floor(u)%CTRL.length,t=u-Math.floor(u);
 const p=catmull(CTRL[(s+CTRL.length-1)%CTRL.length],CTRL[s],CTRL[(s+1)%CTRL.length],CTRL[(s+2)%CTRL.length],t);
 TRACK.push({x:p[0],y:p[1]});}
for(let i=0;i<N;i++){const a=TRACK[i],b=TRACK[(i+1)%N],c=TRACK[(i+N-1)%N];
 a.angle=Math.atan2(b.y-c.y,b.x-c.x);a.nx=-Math.sin(a.angle);a.ny=Math.cos(a.angle);}
export const ROAD_HALF=104;
export function trackPoint(progress,lateral=0){const f=((progress%1)+1)%1*N,i=Math.floor(f)%N,j=(i+1)%N,t=f-Math.floor(f),a=TRACK[i],b=TRACK[j];
 return{x:a.x+(b.x-a.x)*t+(a.nx+(b.nx-a.nx)*t)*lateral,y:a.y+(b.y-a.y)*t+(a.ny+(b.ny-a.ny)*t)*lateral,angle:a.angle,index:i};}
export function nearestIndex(x,y,hint=0,window=90){let best=hint,bd=1e18;
 for(let d=-window;d<=window;d++){const i=(hint+d+N*2)%N,p=TRACK[i],dd=(p.x-x)**2+(p.y-y)**2;if(dd<bd){bd=dd;best=i;}}
 return{index:best,dist:Math.sqrt(bd)};}
// Toll alley: a real drivable chord cutting the eastern hairpin (progress .46 -> .60).
export const ALLEY={a:trackPoint(.455,0),b:trackPoint(.605,0),half:58,toll:8,saveSeconds:6};
export function alleyDistance(x,y){const{a,b}=ALLEY,vx=b.x-a.x,vy=b.y-a.y;
 const t=Math.max(0,Math.min(1,((x-a.x)*vx+(y-a.y)*vy)/(vx*vx+vy*vy)));
 return{dist:Math.hypot(x-(a.x+vx*t),y-(a.y+vy*t)),t};}
export const STALLS=[];const stallNames=['NOODLE','TEA','DUMPLING','LANTERN','SPICE','CAKE','FRUIT','TOY','SILK','SOUP','MELON','BUN'];
for(let i=0;i<36;i++){const p=trackPoint(i/36,(i%2?1:-1)*(ROAD_HALF+72+(i%3)*24));
 STALLS.push({x:p.x,y:p.y,angle:p.angle,name:stallNames[i%12],hue:[8,38,160,285,200,330][i%6],side:i%2?1:-1});}
export const COINS=[];for(let i=0;i<72;i++){const p=trackPoint(i/72,Math.sin(i*1.7)*52);COINS.push({x:p.x,y:p.y,taken:false,spin:i});}
export const ITEM_BOXES=[];for(let i=0;i<24;i++){const p=trackPoint((i+.5)/24,[-48,0,48][i%3]);ITEM_BOXES.push({x:p.x,y:p.y,active:true,timer:0});}
export const LANTERNS=[];for(let i=0;i<90;i++){const p=trackPoint(i/90,(i%2?1:-1)*(ROAD_HALF+18));LANTERNS.push({x:p.x,y:p.y,hue:[0,35,160,285][i%4],phase:i*1.3});}
export const CROWD=[];for(let i=0;i<140;i++){const p=trackPoint((i*37%140)/140,(i%2?1:-1)*(ROAD_HALF+34+(i%5)*13));
 CROWD.push({x:p.x,y:p.y,hue:(i*47)%360,phase:i*.71});}
