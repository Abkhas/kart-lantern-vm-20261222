// audio.js — tiny WebAudio engine hum, pickups, boost and finish fanfare. No files.
let ctx=null,osc=null,gain=null,muted=false;
export function startAudio(){if(ctx)return;try{ctx=new(window.AudioContext||window.webkitAudioContext)();
 osc=ctx.createOscillator();gain=ctx.createGain();osc.type='sawtooth';osc.frequency.value=70;gain.gain.value=0;
 const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=520;osc.connect(f).connect(gain).connect(ctx.destination);osc.start();}catch(e){}}
export function engine(speed,racing){if(!ctx||!osc)return;osc.frequency.value=62+Math.abs(speed)*.42;
 gain.gain.value=muted||!racing?0:.018+Math.min(.03,Math.abs(speed)/9000);}
export function beep(freq=660,dur=.12,type='sine',vol=.06){if(!ctx||muted)return;const o=ctx.createOscillator(),g=ctx.createGain();
 o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(vol,ctx.currentTime);
 g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+dur);o.connect(g).connect(ctx.destination);o.start();o.stop(ctx.currentTime+dur);}
export function fanfare(){[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.28,'triangle',.08),i*150));}
export function toggleMute(){muted=!muted;return muted;}
