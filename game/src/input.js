import { W,H,PITCH,TEAMS,dist,clamp } from './config.js';
import { startMatch,kick } from './world.js';
export function attachInput(canvas,w,emit=()=>{}) {
 const keys=new Set();let rect=canvas.getBoundingClientRect();
 function point(e){rect=canvas.getBoundingClientRect();return{x:(e.clientX-rect.left)*W/rect.width,y:(e.clientY-rect.top)*H/rect.height};}
 function goalTarget(team){return{x:team===0?PITCH.right+45:PITCH.left-45,y:H/2};}
 function command(target){w.aim={x:target.x,y:target.y};const carrier=w.controlled;if(!carrier)return;let mate=null,md=Infinity;for(const p of w.players)if(p.team===0&&p!==carrier){const d=Math.hypot(p.x-target.x,p.y-target.y);if(d<md){md=d;mate=p;}}
  const useMate=mate&&md<95&&Math.hypot(carrier.x-target.x,carrier.y-target.y)>100;
  if(useMate){kick(w,{x:mate.x,y:mate.y,pass:true},8.2);emit('kick');}else{kick(w,target,9.1);emit('kick');}
 }
 canvas.addEventListener('mousemove',e=>{const p=point(e);w.aim=p;});
 canvas.addEventListener('click',e=>{const p=point(e);if(w.phase==='title'||w.phase==='fulltime'){startMatch(w);emit('whistle');return;}if(w.phase==='paused'){w.phase=w.resumePhase||'playing';w.paused=false;return;}if(w.phase==='playing'){const nearGoal=p.x>PITCH.right-125;const target=nearGoal?goalTarget(0):p;command(target);}});
 window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();if(k==='enter'){if(w.phase==='title'||w.phase==='fulltime'){startMatch(w);emit('whistle');}return;}if(k==='escape'||k==='p'){if(w.phase==='playing'||w.phase==='kickoff'){w.resumePhase=w.phase;w.phase='paused';w.paused=true;}else if(w.phase==='paused'){w.phase=w.resumePhase;w.paused=false;}return;}if(k===' '){if(w.phase==='playing'){const nearest=nearestToCursor(w,w.aim);const target=nearest&&dist(nearest,w.aim)<100?{x:nearest.x,y:nearest.y,pass:true}:goalTarget(0);kick(w,target,9.1);emit('kick');}return;}keys.add(k);});
 window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
 function nearestToCursor(world,aim){let best=null,d=Infinity;for(const p of world.players)if(p.team===0&&p!==world.controlled){const n=dist(p,aim);if(n<d){d=n;best=p;}}return best;}
 return {update(){let x=0,y=0;if(keys.has('w')||keys.has('arrowup'))y--;if(keys.has('s')||keys.has('arrowdown'))y++;if(keys.has('a')||keys.has('arrowleft'))x--;if(keys.has('d')||keys.has('arrowright'))x++;const n=Math.hypot(x,y)||1;w.input.x=x/n;w.input.y=y/n;},destroy(){}};
}
