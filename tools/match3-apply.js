// Writes tuned moves/stars into match3-levels.js: node tools/match3-apply.js results.jsonl
const fs=require("fs"), p=__dirname+"/../match3-levels.js";
let src=fs.readFileSync(p,"utf8");
const res=fs.readFileSync(process.argv[2],"utf8").trim().split("\n").map(l=>JSON.parse(l)).sort((a,b)=>a.k-b.k);
const by={}; res.forEach(r=>by[r.k]=r);
let n=-1;
src=src.replace(/\{name:"[^"]*", colors:\d, moves:\d+, goals:\[[^\]]*\](, socks:\{[^}]*\})?, stars:\[[^\]]*\]/g, m=>{ n++; const r=by[n]; if (!r) return m;
  m=m.replace(/moves:\d+/,"moves:"+r.moves).replace(/stars:\[[^\]]*\]/,"stars:["+r.stars.join(",")+"]");
  if (r.score!=null) m=m.replace(/\{t:"score",n:\d+\}/,`{t:"score",n:${r.score}}`);
  return m; });
fs.writeFileSync(p,src); console.log("levels matched:",n+1);
