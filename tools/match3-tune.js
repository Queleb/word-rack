// Tunes one level: node tools/match3-tune.js <levelNumber> -> prints JSON {k,moves,stars,score?}
const LV=require("../match3-levels.js"), {run}=require("./match3-sim.js");
const k=+process.argv[2]-1, d=JSON.parse(JSON.stringify(LV.LEVELS[k])), G=+(process.argv[3]||80);
const world=Math.floor(k/10), t=(k%10)/9;
const TARGET=[[0.98,0.90],[0.90,0.80],[0.84,0.70],[0.78,0.60]][world];
const want=TARGET[0]+(TARGET[1]-TARGET[0])*t;
const r500=x=>Math.max(500,Math.round(x/500)*500);
const onlyScore=d.goals.every(g=>g.t==="score");
let out;
if (onlyScore){
  d.goals[0].n=1; const r=run(d,G), sc=r.all.map(x=>x.score).sort((a,b)=>a-b), q=p=>sc[Math.min(sc.length-1,Math.floor(p*sc.length))];
  const s1=Math.floor(q(1-want)/500)*500, s2=Math.max(r500(q(.65)),s1+1000), s3=Math.max(r500(q(.9)),s2+1000);
  out={k,moves:d.moves,stars:[s1,s2,s3],score:s1,want};
} else {
  let lo=8, hi=50, best=hi, res=null;
  while (lo<=hi){ const m=(lo+hi)>>1; d.moves=m; const r=run(d,G); if (r.win>=want){ best=m; res=r; hi=m-1; } else lo=m+1; }
  d.moves=best; if (!res) res=run(d,G);
  const sc=res.all.filter(x=>x.won).map(x=>x.score).sort((a,b)=>a-b), q=p=>sc[Math.min(sc.length-1,Math.floor(p*sc.length))];
  const s1=Math.floor(q(0.02)/500)*500||500, s2=Math.max(r500(q(.5)),s1+1000), s3=Math.max(r500(q(.85)),s2+1000);
  out={k,moves:best,stars:[s1,s2,s3],win:res.win,want};
}
console.log(JSON.stringify(out));
