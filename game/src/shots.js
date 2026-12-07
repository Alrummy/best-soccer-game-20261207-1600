import {W,H,PITCH,TEAMS,FORMATION} from './config.js';
import {createWorld,resetPlayers,step} from './world.js';
import {mulberry32} from './random.js';
export function stageShot(kind,seed=1){const w=createWorld(seed);const r=mulberry32(seed+44);resetPlayers(w);w.time=72;w.score=[0,0];
 if(kind==='start'){w.phase='title';w.time=120;w.ball.x=W/2;w.ball.y=H/2;return w;}
 if(kind==='play'){w.phase='playing';w.score=[1,0];w.time=72;w.ball.x=976;w.ball.y=374;w.ball.vx=1.4;w.ball.vy=.15;w.ball.lastTouch=0;
   for(const p of w.players){const f=FORMATION[p.index];const side=p.team===0?1:-1;p.x=p.team===0?PITCH.left+f[0]*(PITCH.right-PITCH.left):PITCH.right-f[0]*(PITCH.right-PITCH.left);p.y=PITCH.top+f[1]*(PITCH.bottom-PITCH.top);}
   const shooter=w.players[3];shooter.x=882;shooter.y=383;shooter.vx=1.2;shooter.dir=1;w.controlled=w.players[4];w.controlled.x=921;w.controlled.y=363;w.aim={x:PITCH.right-5,y:370};
   // Staged shot pose: fixed simulation ticks keep every capture repeatable.
   for(let i=0;i<8;i++)step(w,1/60);w.phase='playing';w.score=[1,0];w.time=72;w.ball.x=984;w.ball.y=375;w.ball.vx=1.6;w.ball.vy=.1;return w;}
 if(kind==='end'){w.phase='fulltime';w.score=[2,1];w.time=0;w.ball.x=732;w.ball.y=451;w.goalBy=0;for(let i=0;i<100;i++)w.confetti.push({x:250+r()*780,y:90+r()*480,vx:(r()-.5)*3,vy:r()*-3,h:r()*360,life:40+r()*100});return w;}
 return w;
}
