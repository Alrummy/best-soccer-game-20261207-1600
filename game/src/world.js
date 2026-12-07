import { W, H, PITCH, TEAMS, FORMATION, PLAYER_SPEED, KICK_POWER, BALL_FRICTION, MATCH_SECONDS, clamp, dist } from './config.js';
import { mulberry32 } from './random.js';

export function createWorld(seed=1) {
  const rng=mulberry32(seed);
  const w = { seed, rng, teams: TEAMS, players: [], ball:{x:W/2,y:H/2,vx:0,vy:0,r:8,lastTouch:-1}, score:[0,0], time:MATCH_SECONDS, phase:'title', resumePhase:'playing', controlled:null, input:{x:0,y:0}, aim:{x:W/2+220,y:H/2}, restart:null, phaseTimer:0, flash:0, goalBy:-1, confetti:[], paused:false, tick:0 };
  resetPlayers(w); return w;
}
export function resetPlayers(w, kickoffTeam=0) {
  w.players=[];
  for(let t=0;t<2;t++) for(let i=0;i<5;i++) {
    const f=FORMATION[i]; const x=t===0 ? PITCH.left+f[0]*(PITCH.right-PITCH.left) : PITCH.right-f[0]*(PITCH.right-PITCH.left);
    const y=PITCH.top+f[1]*(PITCH.bottom-PITCH.top);
    w.players.push({team:t,index:i,name:TEAMS[t].names[i],x:i===0?(t===0?PITCH.left+25:PITCH.right-25):x,y:i===0?H/2:y,vx:0,vy:0,r:i===0?15:14,dir:t===0?1:-1,number:[1,4,7,9,11][i],keeper:i===0,kickCD:0,stun:0});
  }
  w.ball.x=W/2;w.ball.y=H/2;w.ball.vx=0;w.ball.vy=0;w.ball.lastTouch=kickoffTeam;
  w.controlled=nearestPlayer(w,0,w.ball);
}
export function nearestPlayer(w,team,point) { let best=null,bd=Infinity; for(const p of w.players) if(p.team===team&&!p.keeper){const d=dist(p,point);if(d<bd){bd=d;best=p;}} return best; }
export function startMatch(w) { w.score=[0,0];w.time=MATCH_SECONDS;w.phase='kickoff';w.phaseTimer=42;w.paused=false;w.restart=null;resetPlayers(w,0); }
export function kick(w, target, power=KICK_POWER) {
  const p=w.controlled; if(!p || w.phase!=='playing' || p.kickCD>0 || dist(p,w.ball)>39) return false;
  let dx=target.x-w.ball.x,dy=target.y-w.ball.y, len=Math.hypot(dx,dy)||1;dx/=len;dy/=len;
  const kickPower=power*(target.pass?0.78:1);
  w.ball.vx=dx*kickPower+p.vx*.32;w.ball.vy=dy*kickPower+p.vy*.32;w.ball.lastTouch=p.team;p.kickCD=28;
  return true;
}
function restart(w,kind,team,x,y) { w.restart={kind,team,x,y};w.ball.x=x;w.ball.y=y;w.ball.vx=0;w.ball.vy=0;w.phase='kickoff';w.phaseTimer=48;w.controlled=nearestPlayer(w,0,w.ball); }
function moveTo(p,tx,ty,speed) { let dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy)||1, max=Math.min(speed,d*.12+0.3);p.vx+=(dx/d*max-p.vx)*.14;p.vy+=(dy/d*max-p.vy)*.14; }
function think(w,p) {
  if(p.keeper) { const ownX=p.team===0?PITCH.left+28:PITCH.right-28;const desiredY=clamp(w.ball.y,H/2-65,H/2+65);moveTo(p,ownX,desiredY,1.65); if(Math.abs(w.ball.x-ownX)<58&&Math.abs(w.ball.y-p.y)<50){p.vx+=(p.team===0?1:-1)*0.32;} return; }
  const f=FORMATION[p.index], direction=TEAMS[p.team].attack;
  const chase=nearestPlayer(w,p.team,w.ball);
  const possession=w.ball.lastTouch===p.team;
  let tx,ty;
  if(p===chase && (p.team===1 || w.controlled!==p)) {tx=w.ball.x-direction*13;ty=w.ball.y;}
  else if(p===w.controlled) {tx=p.x;ty=p.y;}
  else {
    const baseX=p.team===0?PITCH.left+f[0]*(PITCH.right-PITCH.left):PITCH.right-f[0]*(PITCH.right-PITCH.left);
    const shift=clamp((w.ball.x-W/2)*.19,-95,95);
    tx=baseX+shift+ (possession?direction*24:0);ty=PITCH.top+f[1]*(PITCH.bottom-PITCH.top)+(w.ball.y-H/2)*.13;
    if(p.team===1 && dist(p,w.ball)<255) {tx=w.ball.x-direction*25;ty=w.ball.y;}
  }
  tx=clamp(tx,PITCH.left+14,PITCH.right-14);ty=clamp(ty,PITCH.top+14,PITCH.bottom-14);
  moveTo(p,tx,ty,p===chase?PLAYER_SPEED*1.02:1.15);
  if(p.team===1 && dist(p,w.ball)<28 && p.kickCD<=0) {
    const goal={x:PITCH.left-25,y:H/2+(w.rng()-.5)*105};
    if(w.ball.x<PITCH.left+390 && w.rng()<.035) {let dx=goal.x-w.ball.x,dy=goal.y-w.ball.y,d=Math.hypot(dx,dy)||1;w.ball.vx=dx/d*7.2;w.ball.vy=dy/d*7.2;w.ball.lastTouch=1;p.kickCD=55;}
    else { let dx=w.ball.x-p.x,dy=w.ball.y-p.y,d=Math.hypot(dx,dy)||1;w.ball.vx=dx/d*4.2;w.ball.vy=dy/d*4.2;w.ball.lastTouch=1;p.kickCD=24; }
  }
}
function clampPlayer(p) {p.x=clamp(p.x,PITCH.left+10,PITCH.right-10);p.y=clamp(p.y,PITCH.top+10,PITCH.bottom-10);}
function resolvePlayers(w) { for(let i=0;i<w.players.length;i++)for(let j=i+1;j<w.players.length;j++){const a=w.players[i],b=w.players[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01,min=a.r+b.r-1;if(d<min){const push=(min-d)/2,nx=dx/d,ny=dy/d;a.x-=nx*push;a.y-=ny*push;b.x+=nx*push;b.y+=ny*push;}} }
function updateBall(w) {
  const b=w.ball; b.x+=b.vx;b.y+=b.vy;b.vx*=BALL_FRICTION;b.vy*=BALL_FRICTION;
  if(Math.abs(b.vx)<.045)b.vx=0;if(Math.abs(b.vy)<.045)b.vy=0;
  if(b.y<PITCH.top && (b.x<PITCH.left||b.x>PITCH.right)){b.x=clamp(b.x,PITCH.left+1,PITCH.right-1);b.y=PITCH.top+3;b.vx=0;b.vy=0;restart(w,'throw',b.lastTouch===0?1:0,b.x,b.y);return;}
  if(b.y>PITCH.bottom && (b.x<PITCH.left||b.x>PITCH.right)){b.x=clamp(b.x,PITCH.left+1,PITCH.right-1);b.y=PITCH.bottom-3;b.vx=0;b.vy=0;restart(w,'throw',b.lastTouch===0?1:0,b.x,b.y);return;}
  if(b.y<PITCH.top && b.x>=PITCH.left && b.x<=PITCH.right){restart(w,'throw',b.lastTouch===0?1:0,clamp(b.x,PITCH.left,PITCH.right),PITCH.top+4);return;}
  if(b.y>PITCH.bottom && b.x>=PITCH.left && b.x<=PITCH.right){restart(w,'throw',b.lastTouch===0?1:0,clamp(b.x,PITCH.left,PITCH.right),PITCH.bottom-4);return;}
  if(b.x<PITCH.left || b.x>PITCH.right) {
    const overLeft=b.x < PITCH.left-b.r, overRight=b.x > PITCH.right+b.r;
    const scoringTeam=overLeft?1:0;
    if((overLeft||overRight) && b.y>PITCH.goalTop+b.r && b.y<PITCH.goalBottom-b.r){w.score[scoringTeam]++;w.goalBy=scoringTeam;w.flash=1;w.phase='goal';w.phaseTimer=150;w.goalText=`GOAL!`;for(let i=0;i<65;i++)w.confetti.push({x:W/2+(w.rng()-.5)*380,y:190+w.rng()*220,vx:(w.rng()-.5)*5,vy:-w.rng()*5-1,h:w.rng()*360,life:100+w.rng()*80});
    } else { const defending=b.x<PITCH.left?0:1;restart(w,'goal kick',defending,defending===0?PITCH.left+106:PITCH.right-106,H/2); }
    return;
  }
  for(const p of w.players){const dx=b.x-p.x,dy=b.y-p.y,d=Math.hypot(dx,dy)||.01,reach=p.r+b.r+2;if(d<reach){const nx=dx/d,ny=dy/d,over=reach-d;b.x+=nx*over;b.y+=ny*over;let impact=(p.vx*nx+p.vy*ny);if(impact>.25){b.vx+=nx*impact*.48;b.vy+=ny*impact*.48;}if(Math.hypot(b.vx,b.vy)<1.05&&p.team===0&&p===w.controlled){b.x=p.x+nx*(p.r+b.r+3);b.y=p.y+ny*(p.r+b.r+3);b.vx=p.vx*.75;b.vy=p.vy*.75;}if(Math.hypot(b.vx,b.vy)>.5)b.lastTouch=p.team;}}
  if(b.y<PITCH.top+5||b.y>PITCH.bottom-5){b.vy*=-.6;b.y=clamp(b.y,PITCH.top+5,PITCH.bottom-5);}
  b.x=clamp(b.x,PITCH.left-34,PITCH.right+34);
}
export function step(w, dt=1/60) {
  w.tick++;
  if(w.phase==='title'||w.phase==='fulltime'||w.phase==='paused')return;
  if(w.phase==='kickoff') {if(--w.phaseTimer<=0){w.phase='playing';if(w.restart){const r=w.restart;w.ball.x=r.x;w.ball.y=r.y;w.ball.lastTouch=r.team;w.ball.vx=r.team===0?2.2:-2.2;w.restart=null;}}return;}
  if(w.phase==='goal'){if(--w.phaseTimer<=0){if(w.time<=0){w.phase='fulltime';}else{resetPlayers(w,w.goalBy===0?1:0);w.phase='kickoff';w.phaseTimer=48;}}return;}
  if(w.phase!=='playing')return;
  w.time=Math.max(0,w.time-dt);if(w.time===0){w.phase='fulltime';return;}
  const human=nearestPlayer(w,0,w.ball);if(human)w.controlled=human;
  for(const p of w.players){if(p.kickCD>0)p.kickCD--;if(p.stun>0)p.stun--;if(p.team===0&&p===w.controlled){p.vx+=(w.input.x*PLAYER_SPEED-p.vx)*.24;p.vy+=(w.input.y*PLAYER_SPEED-p.vy)*.24;p.dir=p.vx<-.15?-1:p.vx>.15?1:p.dir;}else think(w,p);p.x+=p.vx;p.y+=p.vy;clampPlayer(p);}
  resolvePlayers(w);updateBall(w);
  for(const c of w.confetti){c.x+=c.vx;c.y+=c.vy;c.vy+=.12;c.life--; }w.confetti=w.confetti.filter(c=>c.life>0);
}
