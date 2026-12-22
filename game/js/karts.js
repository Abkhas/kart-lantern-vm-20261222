// karts.js — the eight racers, their colours, names and AI racing lines.
import{trackPoint}from'./track.js';
export const RACER_DEFS=[
 {name:'YOU · PIP',short:'PIP',body:'#ffcf3f',suit:'#1464d2',helmet:'#ff5964',skill:1},
 {name:'MADAME VEX',short:'VEX',body:'#8b2fc9',suit:'#2b1055',helmet:'#ffd166',skill:1.035},
 {name:'BASIL',short:'BAS',body:'#22b573',suit:'#075e3a',helmet:'#eaffea',skill:.995},
 {name:'MOMO',short:'MOM',body:'#ff7ab6',suit:'#8e245d',helmet:'#fff0f6',skill:.985},
 {name:'CAPTAIN SODA',short:'SOD',body:'#19b5d6',suit:'#075985',helmet:'#e0fbff',skill:.975},
 {name:'JUNIPER',short:'JUN',body:'#f97316',suit:'#7c2d12',helmet:'#ffedd5',skill:.965},
 {name:'NOODLE NED',short:'NED',body:'#e8e3d5',suit:'#b91c1c',helmet:'#fef3c7',skill:.955},
 {name:'PRINCE PLUM',short:'PLU',body:'#4f46e5',suit:'#312e81',helmet:'#c7d2fe',skill:.945}];
export function makeRacers(){return RACER_DEFS.map((d,i)=>{
 const row=Math.floor(i/2),col=i%2,prog=0.012-row*0.016,lat=col?42:-42,p=trackPoint(prog,lat);
 return{...d,id:i,x:p.x,y:p.y,angle:p.angle,speed:0,vx:0,vy:0,progress:prog,total:prog-0.012,
  lap:1,finished:false,finishTime:0,item:null,boost:0,spin:0,shield:0,drift:0,driftCharge:0,
  coins:i===0?5:0,lane:lat,phase:i*1.37,idx:p.index,offroad:false,wheel:0};});}
export function aiSteer(r,dt,time,leaderTotal){
 const targetLane=Math.sin(time*.45+r.phase)*46;
 r.lane+=(targetLane-r.lane)*Math.min(1,dt*.7);
 const ahead=trackPoint(r.progress+.018,r.lane);
 const want=Math.atan2(ahead.y-r.y,ahead.x-r.x);
 let diff=((want-r.angle+Math.PI*3)%(Math.PI*2))-Math.PI;
 r.angle+=Math.max(-2.5*dt,Math.min(2.5*dt,diff*4*dt));
 const rubber=1+Math.max(-.045,Math.min(.07,(leaderTotal-r.total)*.10));
 const curveSlow=1-Math.min(.28,Math.abs(diff)*.34);
 const top=342*r.skill*rubber*curveSlow*(r.boost>0?1.42:1);
 r.speed+=(top-r.speed)*Math.min(1,dt*(r.speed<top?.75:2.2));
 if(r.spin>0)r.speed*=Math.max(0,1-3*dt);
 r.x+=Math.cos(r.angle)*r.speed*dt;r.y+=Math.sin(r.angle)*r.speed*dt;
 r.wheel+=r.speed*dt*.06;
}
