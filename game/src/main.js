import {W,H} from './config.js';
import {createWorld,step,startMatch,kick} from './world.js';
import {attachInput} from './input.js';
import {render} from './render.js';
import {stageShot} from './shots.js';
const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d',{alpha:false});
let url=new URL(location.href),seed=Number(url.searchParams.get('seed')||1);if(!Number.isFinite(seed))seed=1;
let world=createWorld(seed);let input;
let audio=null;
function audioContext(){try{if(!audio){const AC=window.AudioContext||window.webkitAudioContext;if(AC)audio=new AC();}if(audio?.state==='suspended')audio.resume().catch(()=>{});return audio;}catch{return null;}}
function tone(freq,duration,type='sine',gain=.06,slide=0){const a=audioContext();if(!a)return;try{const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(freq,a.currentTime);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(40,freq+slide),a.currentTime+duration);g.gain.setValueAtTime(gain,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+duration);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+duration);}catch{}}
function noise(duration=.6,gain=.08){const a=audioContext();if(!a)return;try{const len=Math.floor(a.sampleRate*duration),buffer=a.createBuffer(1,len,a.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<len;i++)data[i]=(Math.random()*2-1)*(1-i/len);const src=a.createBufferSource(),g=a.createGain();src.buffer=buffer;g.gain.value=gain;src.connect(g);g.connect(a.destination);src.start();}catch{}}
function sound(event){if(event==='kick'){tone(110,.08,'triangle',.1,-55);noise(.045,.035);}if(event==='whistle'){tone(1600,.24,'sine',.065,280);}if(event==='goal'){noise(.9,.15);tone(590,.22,'triangle',.045,180);}}
function paint(){render(ctx,world,world.aim);}
const shot=url.searchParams.get('shot');
if(['start','play','end'].includes(shot)){
 world=stageShot(shot,seed);paint();requestAnimationFrame(()=>{paint();requestAnimationFrame(()=>{paint();window.__shotReady=true;});});
}else{
 input=attachInput(canvas,world,sound);let prev=performance.now(),acc=0;const tick=1000/60;
 function frame(now){const delta=Math.min(100,now-prev);prev=now;acc+=delta;input.update();while(acc>=tick){const old=world.phase;step(world,1/60);if(old!=='playing'&&world.phase==='playing')sound('whistle');if(old!=='goal'&&world.phase==='goal')sound('goal');if(old!=='fulltime'&&world.phase==='fulltime')sound('whistle');acc-=tick;}paint();requestAnimationFrame(frame);}paint();requestAnimationFrame(frame);
}
window.harbourLights={get world(){return world;},start(){startMatch(world);},pass(target){return kick(world,target);}};
