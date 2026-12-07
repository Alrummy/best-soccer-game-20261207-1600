export const W = 1280, H = 720;
export const PITCH = { left: 74, right: 1206, top: 92, bottom: 654, goalTop: 309, goalBottom: 437, boxLeft: 74, boxRight: 224, boxTop: 246, boxBottom: 500, smallBoxLeft: 74, smallBoxRight: 132, smallBoxTop: 290, smallBoxBottom: 456 };
export const MATCH_SECONDS = 120;
export const PLAYER_SPEED = 2.25, KICK_POWER = 8.6, BALL_FRICTION = 0.986;
export const TEAMS = [
  { id: 0, name: 'Harbour Lights', short: 'HARBOUR', colour: '#2479d8', trim: '#a9e7ff', dark: '#155096', keeper: '#f5c84c', attack: 1, names: ['Pip','Moss','Ada','Kip','Rosa'] },
  { id: 1, name: 'Market Rovers', short: 'MARKET', colour: '#db4c4c', trim: '#ffd0a2', dark: '#8e2838', keeper: '#9de073', attack: -1, names: ['Fenn','Bram','Ivo','Nia','Tom'] }
];
export const C = { grassA:'#287847', grassB:'#2e824c', grassC:'#347f49', line:'#f4f1d9', lineSoft:'rgba(248,245,221,.82)', stand:'#172e39', stand2:'#203f4b', crowd:['#f1bd62','#b8dae0','#de6e56','#92bb82','#dfd8bd','#6d91ac'], ink:'#102633', gold:'#f3ca62', blue:'#2479d8', red:'#db4c4c' };
export const FONT = 'Trebuchet MS, Arial, sans-serif';
export const FORMATION = [ [0.085,0.50], [0.28,0.25], [0.34,0.75], [0.53,0.36], [0.53,0.64] ];
export const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
export const dist = (a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
