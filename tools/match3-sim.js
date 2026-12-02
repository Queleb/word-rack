// Balancing helper for Purrfect Match: a greedy bot plays levels many times.
// node tools/match3-sim.js [levelNumber|all] [games]
const M=require("../match3-engine.js");
const LV=require("../match3-levels.js");
const clone=o=>JSON.parse(JSON.stringify(o));
const W={color:25,fur:30,box:30,sock:600};
const layers=S=>S.cells.reduce((a,c)=>a+c.fur*35+c.box*35,0);
function evalMove(S,a,b,rng){
  const T=clone(S), before=T.goals.map(g=>g.got), sc=T.score, sockRow=sockDepth(T), lay=layers(T);
  const res=M.play(T,a,b,rng); if (!res.ok) return -1e9;
  let v=(T.score-sc)/40+(lay-layers(T));
  T.goals.forEach((g,k)=>{ const need=Math.max(0,g.n-before[k]); const d=Math.min(need,g.got-before[k]); if (g.t!=="score") v+=d*(W[g.t]||0); });
  if (T.goals.some(g=>g.t==="sock")) v+=(sockDepth(T)-sockRow)*60;
  if (res.end==="win") v+=1e6;
  return v;
}
function sockDepth(S){ let d=0; S.g.forEach((g,i)=>{ if (g&&g.s==="sock") d+=Math.floor(i/S.C); }); return d+S.goals.filter(g=>g.t==="sock").reduce((a,g)=>a+g.got*S.R,0); }
function playGame(def,seed){
  const rng=M.mulberry32(seed), erng=M.mulberry32(seed*7+1);
  const S=M.newGame(def,rng);
  let guard=0;
  while (!S.over && guard++<500){
    const moves=M.findMoves(S); if (!moves.length) break;
    let best=null,bv=-1e18;
    for (const [a,b] of moves){ for (const [x,y] of [[a,b],[b,a]]){ const v=evalMove(S,x,y,erng)+erng()*0.5; if (v>bv){bv=v;best=[x,y];} } }
    const r=M.play(S,best[0],best[1],rng);
    if (r.end==="win"){ S.leftAtWin=S.moves; M.finale(S,rng); }
  }
  return {won:S.won,score:S.score,turns:S.turns,left:S.leftAtWin||0};
}
function run(def,games){
  const res=[]; for (let k=0;k<games;k++) res.push(playGame(def,1000+k*13));
  const wins=res.filter(r=>r.won), sc=wins.map(r=>r.score).sort((a,b)=>a-b);
  const q=p=>sc.length?sc[Math.min(sc.length-1,Math.floor(p*sc.length))]:0;
  return {win:wins.length/games, q30:q(.3), q50:q(.5), q85:q(.85), avgLeft:wins.length?wins.reduce((a,r)=>a+r.left,0)/wins.length:0, all:res};
}
module.exports={playGame,run};
if (require.main===module){
  const which=process.argv[2]||"all", games=+(process.argv[3]||40);
  const list=which==="all"?LV.LEVELS.map((_,k)=>k):[+which-1];
  for (const k of list){ const t=Date.now(), r=run(LV.LEVELS[k],games), d=LV.LEVELS[k];
    console.log(`L${k+1} moves ${d.moves} win ${(r.win*100).toFixed(0)}% q30 ${r.q30} q50 ${r.q50} q85 ${r.q85} stars ${d.stars} left ${r.avgLeft.toFixed(1)} (${Date.now()-t}ms)`); }
}
