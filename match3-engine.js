// Purrfect Match rules (no DOM). Used by match3.html and by tools/match3-sim.js (level balancing).
// Board cells: hole, fur (0-2 layers under a gem), box (0-2 hits, no gem). Gems: {id, c: colour 0-5 or -1, s: special}.
// Specials: "h"/"v" = laser pointer (clears a row / column), "b" = catnip (clears a diamond around it),
// "cat" = Glorg (swap with a gem to clear that colour), "sock" = lost sock to bring to the bottom (can't be matched).
(function(root){
"use strict";
const PTS={gem:20, fur:100, box:100, sock:1000, special:{h:120,v:120,b:200,cat:400}};
const isBlast=g=>g&&(g.s==="h"||g.s==="v"||g.s==="b");
const plain=g=>g&&g.c>=0&&!g.s;

function mulberry32(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }

// ---------- Setup ----------
// def: {map:[strings], colors, moves, goals:[{t:"score",n}|{t:"color",c,n}|{t:"fur"}|{t:"box"}|{t:"sock",n}], socks:{max}}
// map chars: "." cell, " " hole, "f"/"F" fur 1/2 layers, "b"/"B" box 1/2 hits
// Endless: {endless:true}
const ENDLESS_MAP=["........","........","........","........","........","........","........","........"];
function newGame(def, rng){
  const map=def.endless?ENDLESS_MAP:def.map, R=map.length, C=map[0].length, cells=[];
  for (let r=0;r<R;r++) for (let c=0;c<C;c++){ const ch=map[r][c]||" ";
    cells.push({h:ch===" "||ch==="x", fur:ch==="f"?1:ch==="F"?2:0, box:ch==="b"?1:ch==="B"?2:0}); }
  const S={R,C,cells,g:Array(R*C).fill(null),nid:1,colors:def.endless?6:(def.colors||5),
    endless:!!def.endless, moves:def.endless?null:def.moves, startMoves:def.endless?null:def.moves, score:0, turns:0,
    goals:[], sockLeft:0, sockMax:0, elv:1, eNext:ENDLESS_STEP, over:false, won:false, shuffles:0};
  if (!def.endless){
    S.goals=def.goals.map(g=>{ const o={t:g.t,c:g.c,n:g.n,got:0};
      if (g.t==="fur") o.n=cells.filter(x=>x.fur>0).length;
      if (g.t==="box") o.n=cells.filter(x=>x.box>0).length;
      return o; });
    const sg=S.goals.find(g=>g.t==="sock"); if (sg){ S.sockLeft=sg.n; S.sockMax=(def.socks&&def.socks.max)||2; }
  }
  fillFresh(S,rng);
  // starting socks sit in the top row (never in an edge column: too hard to clear underneath)
  for (let k=0;k<Math.min(S.sockMax,S.sockLeft);k++){
    const tops=[]; for (let c=1;c<C-1;c++){ const col=colCells(S,c); if (col.length>2 && !S.g[col[0]].s) tops.push(col[0]); }
    if (!tops.length) break; const i=tops[Math.floor(rng()*tops.length)];
    S.g[i]={id:S.nid++,c:-1,s:"sock"}; S.sockLeft--; }
  if (!findMoves(S).length) reshuffle(S,rng);
  return S;
}
const ENDLESS_STEP=3000;
const fillable=(S,i)=>!S.cells[i].h&&!S.cells[i].box;
function colCells(S,c){ const out=[]; for (let r=0;r<S.R;r++){ const i=r*S.C+c; if (fillable(S,i)) out.push(i); } return out; }
const colorAt=(S,i)=>{ const g=S.g[i]; return g&&g.c>=0&&fillable(S,i)?g.c:-1; };

// Fill every empty cell with colours that don't make a match, and make sure a move exists
function fillFresh(S,rng){
  for (let tries=0;tries<200;tries++){
    for (let i=0;i<S.g.length;i++) if (fillable(S,i)&&(!S.g[i]||plain(S.g[i]))) S.g[i]=null;
    for (let i=0;i<S.g.length;i++) if (fillable(S,i)&&!S.g[i]) S.g[i]={id:S.nid++,c:safeColor(S,i,rng),s:""};
    if (!findGroups(S).length && findMoves(S).length) return;
  }
}
function safeColor(S,i,rng){
  const r=Math.floor(i/S.C), c=i%S.C, bad=new Set();
  if (c>=2 && colorAt(S,i-1)>=0 && colorAt(S,i-1)===colorAt(S,i-2)) bad.add(colorAt(S,i-1));
  if (r>=2 && colorAt(S,i-S.C)>=0 && colorAt(S,i-S.C)===colorAt(S,i-2*S.C)) bad.add(colorAt(S,i-S.C));
  if (c+2<S.C && colorAt(S,i+1)>=0 && colorAt(S,i+1)===colorAt(S,i+2)) bad.add(colorAt(S,i+1));
  if (r+2<S.R && colorAt(S,i+S.C)>=0 && colorAt(S,i+S.C)===colorAt(S,i+2*S.C)) bad.add(colorAt(S,i+S.C));
  const ok=[]; for (let k=0;k<S.colors;k++) if (!bad.has(k)) ok.push(k);
  return ok.length?ok[Math.floor(rng()*ok.length)]:Math.floor(rng()*S.colors);
}

// ---------- Matches ----------
// Groups of 3+ in a line (touching lines of one colour join up, which is how L and T shapes are found).
function findGroups(S, prefer){
  const {R,C}=S, runs=[];
  for (let r=0;r<R;r++){ let c=0; while (c<C){ const col=colorAt(S,r*C+c); let e=c+1;
    if (col>=0) while (e<C && colorAt(S,r*C+e)===col) e++;
    if (col>=0 && e-c>=3){ const cells=[]; for (let k=c;k<e;k++) cells.push(r*C+k); runs.push({d:"h",cells,c:col}); }
    c=e; } }
  for (let c=0;c<C;c++){ let r=0; while (r<R){ const col=colorAt(S,r*C+c); let e=r+1;
    if (col>=0) while (e<R && colorAt(S,e*C+c)===col) e++;
    if (col>=0 && e-r>=3){ const cells=[]; for (let k=r;k<e;k++) cells.push(k*C+c); runs.push({d:"v",cells,c:col}); }
    r=e; } }
  if (!runs.length) return [];
  const par=runs.map((_,k)=>k), find=k=>par[k]===k?k:(par[k]=find(par[k]));
  const owner={}; runs.forEach((run,k)=>run.cells.forEach(i=>{ if (owner[i]!=null) par[find(k)]=find(owner[i]); else owner[i]=k; }));
  const by={}; runs.forEach((run,k)=>{ (by[find(k)]=by[find(k)]||[]).push(run); });
  return Object.values(by).map(rs=>{
    const cells=[...new Set(rs.flatMap(x=>x.cells))], longest=rs.reduce((a,b)=>b.cells.length>a.cells.length?b:a);
    const hasH=rs.some(x=>x.d==="h"), hasV=rs.some(x=>x.d==="v");
    let s="";
    if (longest.cells.length>=5) s="cat";
    else if (hasH&&hasV) s="b";
    else if (longest.cells.length===4) s=longest.d==="h"?"v":"h";
    let pos=-1;
    if (s){
      if (prefer) for (const p of prefer) if (cells.includes(p)){ pos=p; break; }
      if (pos<0 && s==="b"){ const hc=new Set(rs.filter(x=>x.d==="h").flatMap(x=>x.cells)); pos=rs.filter(x=>x.d==="v").flatMap(x=>x.cells).find(i=>hc.has(i)); }
      if (pos==null||pos<0) pos=longest.cells[Math.floor((longest.cells.length-1)/2)];
    }
    return {cells,c:longest.c,s,pos};
  });
}
// Does a run of 3 pass through cell i?
function lineAt(S,i){
  const col=colorAt(S,i); if (col<0) return false; const {C,R}=S, r=Math.floor(i/C), c=i%C;
  let a=c,b=c; while (a>0&&colorAt(S,r*C+a-1)===col) a--; while (b<C-1&&colorAt(S,r*C+b+1)===col) b++; if (b-a>=2) return true;
  a=r; b=r; while (a>0&&colorAt(S,(a-1)*C+c)===col) a--; while (b<R-1&&colorAt(S,(b+1)*C+c)===col) b++; return b-a>=2;
}
function swapOk(S,a,b){
  const A=S.g[a], B=S.g[b]; if (!A||!B||!fillable(S,a)||!fillable(S,b)) return false;
  if (A.s==="cat"||B.s==="cat") return A.s!=="sock"&&B.s!=="sock";
  if (isBlast(A)&&isBlast(B)) return true;
  S.g[a]=B; S.g[b]=A; const ok=lineAt(S,a)||lineAt(S,b); S.g[a]=A; S.g[b]=B; return ok;
}
function findMoves(S){
  const out=[]; for (let i=0;i<S.g.length;i++){ const r=Math.floor(i/S.C), c=i%S.C;
    if (c+1<S.C && swapOk(S,i,i+1)) out.push([i,i+1]);
    if (r+1<S.R && swapOk(S,i,i+S.C)) out.push([i,i+S.C]); }
  return out;
}

// ---------- Clearing ----------
function blastCells(S,g,i){
  const {R,C}=S, r=Math.floor(i/C), c=i%C, out=[];
  if (g.s==="h") for (let k=0;k<C;k++) out.push(r*C+k);
  else if (g.s==="v") for (let k=0;k<R;k++) out.push(k*C+c);
  else if (g.s==="b") for (let y=-2;y<=2;y++) for (let x=-2;x<=2;x++){ if (Math.abs(x)+Math.abs(y)>2) continue; const rr=r+y, cc=c+x; if (rr>=0&&rr<R&&cc>=0&&cc<C) out.push(rr*C+cc); }
  return out;
}
function commonColor(S){ const n=Array(6).fill(0); S.g.forEach((g,i)=>{ if (g&&g.c>=0&&fillable(S,i)) n[g.c]++; }); let best=0; for (let k=1;k<6;k++) if (n[k]>n[best]) best=k; return n[best]?best:-1; }
function goal(S,t,c){ return S.goals.find(g=>g.t===t&&(c==null||g.c===c)); }
const mult=S=>S.endless?S.elv:1;

// ctx: {set:[cells], match:[cells next to which boxes get hit], created:[{i,c,s}], noTrig:Set(ids), collect:Set(cells), effects:[]}
function applyClear(S,ctx,ph,combo){
  const queue=[...ctx.set], seen=new Set(), boxHit=new Set(), noTrig=ctx.noTrig||new Set(), collect=ctx.collect||new Set();
  const hitBox=i=>{ if (boxHit.has(i)) return; boxHit.add(i); const cell=S.cells[i]; cell.box--; S.score+=PTS.box*mult(S);
    ph.boxHits.push({i,left:cell.box}); if (!cell.box){ const gl=goal(S,"box"); if (gl) gl.got++; } };
  while (queue.length){
    const i=queue.shift(); if (seen.has(i)) continue; seen.add(i);
    const cell=S.cells[i]; if (cell.h) continue;
    if (cell.box>0){ hitBox(i); continue; }
    const gem=S.g[i]; if (!gem) continue;
    if (gem.s==="sock"){ if (!collect.has(i)) continue;
      S.g[i]=null; ph.clears.push({id:gem.id,i,sock:true}); S.score+=PTS.sock; const gl=goal(S,"sock"); if (gl) gl.got++; continue; }
    S.g[i]=null; ph.clears.push({id:gem.id,i});
    S.score+=PTS.gem*combo*mult(S);
    if (gem.c>=0){ const gl=goal(S,"color",gem.c); if (gl) gl.got++; }
    if (cell.fur>0){ cell.fur--; S.score+=PTS.fur; ph.furHits.push({i,left:cell.fur}); if (!cell.fur){ const gl=goal(S,"fur"); if (gl) gl.got++; } }
    if (gem.s && !noTrig.has(gem.id)){
      let cells;
      if (gem.s==="cat"){ const col=commonColor(S); cells=[]; S.g.forEach((g,j)=>{ if (g&&g.c===col&&fillable(S,j)) cells.push(j); }); ph.effects.push({t:"cat",i,cells}); }
      else { cells=blastCells(S,gem,i); ph.effects.push({t:gem.s,i}); }
      queue.push(...cells);
    }
  }
  // boxes next to a normal match take a hit
  for (const i of ctx.match||[]){ const r=Math.floor(i/S.C), c=i%S.C;
    for (const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]]){ const rr=r+dr, cc=c+dc; if (rr<0||rr>=S.R||cc<0||cc>=S.C) continue; const j=rr*S.C+cc; if (S.cells[j].box>0) hitBox(j); } }
}

// Gems fall straight down (passing behind boxes and through holes); new ones drop in from the top.
function gravity(S,ph,rng){
  for (let c=0;c<S.C;c++){
    const col=colCells(S,c), gems=col.map(i=>S.g[i]).filter(Boolean);
    let k=col.length-1;
    for (let j=gems.length-1;j>=0;j--){ const to=col[k--], gem=gems[j], from=S.g.indexOf(gem); if (from!==to) ph.moves.push({id:gem.id,from,to}); }
    // apply
    const placed=[]; k=col.length-1; for (let j=gems.length-1;j>=0;j--) placed[k--]=gems[j];
    const nNew=k+1;
    for (let j=0;j<col.length;j++) S.g[col[j]]=placed[j]||null;
    for (let j=0;j<nNew;j++){
      let gem;
      if (S.sockLeft>0 && countSocks(S)<S.sockMax && j===0 && c>0 && c<S.C-1){ gem={id:S.nid++,c:-1,s:"sock"}; S.sockLeft--; }
      else gem={id:S.nid++,c:Math.floor(rng()*S.colors),s:""};
      S.g[col[j]]=gem; ph.spawns.push({gem:{...gem},i:col[j],drop:nNew}); }
  }
}
const countSocks=S=>S.g.filter(g=>g&&g.s==="sock").length;
function socksAtBottom(S){ const out=[]; for (let c=0;c<S.C;c++){ const col=colCells(S,c); if (!col.length) continue; const i=col[col.length-1]; if (S.g[i]&&S.g[i].s==="sock") out.push(i); } return out; }
function ctxFromGroups(groups){
  const set=new Set(), created=[];
  groups.forEach(g=>{ g.cells.forEach(i=>set.add(i)); if (g.s) created.push({i:g.pos,c:g.s==="cat"?-1:g.c,s:g.s}); });
  return {set:[...set], match:[...set], created};
}
function newPhase(){ return {clears:[],effects:[],transforms:[],created:[],furHits:[],boxHits:[],moves:[],spawns:[]}; }

// Run a clear and everything that cascades from it. Returns the phases for the screen to animate.
function cascade(S,ctx,rng,phases,startCombo){
  let combo=startCombo||1;
  while (ctx && phases.length<80){
    const ph=newPhase(); ph.transforms=ctx.transforms||[]; ph.combo=combo;
    applyClear(S,ctx,ph,combo);
    for (const cr of ctx.created||[]){ if (S.g[cr.i]) continue; const gem={id:S.nid++,c:cr.c,s:cr.s}; S.g[cr.i]=gem; ph.created.push({i:cr.i,gem:{...gem}}); S.score+=PTS.special[cr.s]*mult(S); }
    gravity(S,ph,rng);
    levelUp(S,ph);
    ph.score=S.score; ph.goals=S.goals.map(g=>g.got);
    phases.push(ph); combo++;
    const groups=findGroups(S), socks=socksAtBottom(S);
    if (!groups.length&&!socks.length) break;
    ctx=ctxFromGroups(groups); if (socks.length){ ctx.set.push(...socks); ctx.collect=new Set(socks); }
  }
}
function levelUp(S,ph){ if (!S.endless) return; while (S.score>=S.eNext){ S.elv++; S.eNext+=ENDLESS_STEP*S.elv; ph.levelUp=S.elv; } }

// ---------- A move ----------
// Returns {ok:false} for a swap that does nothing, else {ok:true, phases, end:"win"|"lose"|"stuck"|null}
function play(S,a,b,rng){
  if (S.over) return {ok:false};
  const {C}=S, adj=(Math.abs(a-b)===1&&Math.floor(a/C)===Math.floor(b/C))||Math.abs(a-b)===C;
  if (!adj||!swapOk(S,a,b)) return {ok:false};
  const A=S.g[a], B=S.g[b];
  S.g[a]=B; S.g[b]=A; // A is now at b, B at a
  let ctx;
  if (A.s==="cat"||B.s==="cat"){
    const catAt=A.s==="cat"?b:a, otherAt=A.s==="cat"?a:b, cat=S.g[catAt], O=S.g[otherAt];
    if (O.s==="cat"){ const all=[]; S.g.forEach((g,i)=>{ if (g&&fillable(S,i)) all.push(i); });
      ctx={set:[...all], noTrig:new Set([cat.id,O.id]), match:[]}; ctx.catFx={t:"board",i:b};
      S.cells.forEach((cl,i)=>{ if (cl.box) ctx.set.push(i); }); }
    else {
      const targets=[]; S.g.forEach((g,i)=>{ if (g&&g.c===O.c&&fillable(S,i)) targets.push(i); });
      const tr=[];
      if (isBlast(O)) targets.forEach(i=>{ const g=S.g[i]; if (!g.s){ g.s=O.s==="b"?"b":(rng()<.5?"h":"v"); tr.push({i,id:g.id,s:g.s}); } });
      ctx={set:[catAt,...targets], noTrig:new Set([cat.id]), transforms:tr, match:[]};
      ctx.catFx={t:"cat",i:catAt,cells:targets};
    }
  } else if (isBlast(A)&&isBlast(B)){
    const {R}=S, r=Math.floor(b/C), c=b%C, cells=new Set([a,b]), lz=g=>g.s==="h"||g.s==="v";
    const row=rr=>{ if (rr>=0&&rr<R) for (let k=0;k<C;k++) cells.add(rr*C+k); }, colm=cc=>{ if (cc>=0&&cc<C) for (let k=0;k<R;k++) cells.add(k*C+cc); };
    let fx;
    if (lz(A)&&lz(B)){ row(r); colm(c); fx="cross"; }
    else if (lz(A)||lz(B)){ for (let d=-1;d<=1;d++){ row(r+d); colm(c+d); } fx="bigcross"; }
    else { for (let y=-2;y<=2;y++) for (let x=-2;x<=2;x++){ const rr=r+y, cc=c+x; if (rr>=0&&rr<R&&cc>=0&&cc<C) cells.add(rr*C+cc); } fx="bigbomb"; }
    ctx={set:[...cells], noTrig:new Set([A.id,B.id]), match:[]}; ctx.catFx={t:fx,i:b};
  } else {
    const groups=findGroups(S,[b,a]); ctx=ctxFromGroups(groups);
  }
  if (!S.endless) S.moves--;
  S.turns++;
  const phases=[], prevGoals=S.goals.map(g=>g.got);
  const first=0;
  cascade(S,ctx,rng,phases,1);
  if (ctx.catFx && phases[first]) phases[first].effects.unshift(ctx.catFx);
  phases[first].swap=[a,b]; phases[first].prevGoals=prevGoals;
  return {ok:true, phases, end:afterMove(S,rng,phases)};
}
function goalsMet(S){ return S.goals.every(g=>g.got>=g.n); }
const onlyScore=S=>S.goals.every(g=>g.t==="score");
function afterMove(S,rng,phases){
  S.goals.forEach(g=>{ if (g.t==="score") g.got=Math.min(S.score,g.n); });
  if (phases.length){ const last=phases[phases.length-1]; last.goals=S.goals.map(g=>g.got); }
  if (!S.endless){
    if (goalsMet(S) && (!onlyScore(S) || S.moves<=0)){ S.over=true; S.won=true; return "win"; }
    if (S.moves<=0){ S.over=true; return "lose"; }
  }
  if (!findMoves(S).length){
    if (S.endless){ S.over=true; return "stuck"; }
    reshuffle(S,rng); S.shuffles++; phases.push(Object.assign(newPhase(),{shuffle:S.g.map(g=>g&&{...g}),score:S.score,goals:S.goals.map(g=>g.got)}));
  }
  return null;
}
// Rearrange the plain gems so there's no match and at least one move
function reshuffle(S,rng){
  const idx=[]; S.g.forEach((g,i)=>{ if (plain(g)&&fillable(S,i)) idx.push(i); });
  const gems=idx.map(i=>S.g[i]);
  for (let t=0;t<300;t++){
    for (let k=gems.length-1;k>0;k--){ const j=Math.floor(rng()*(k+1)); [gems[k],gems[j]]=[gems[j],gems[k]]; }
    idx.forEach((i,k)=>S.g[i]=gems[k]);
    if (!findGroups(S).length && findMoves(S).length) return;
  }
  idx.forEach(i=>{ S.g[i]=null; }); fillFresh(S,rng);
}

// ---------- Level finale: leftover moves become laser pointers that all go off ("Zoomies!") ----------
function finale(S,rng){
  const phases=[]; if (S.endless) return phases;
  let n=Math.min(S.moves,15);
  const tr=[];
  const pool=[]; S.g.forEach((g,i)=>{ if (plain(g)&&fillable(S,i)) pool.push(i); });
  for (let k=0;k<n&&pool.length;k++){ const j=Math.floor(rng()*pool.length), i=pool.splice(j,1)[0], g=S.g[i]; g.s=rng()<.5?"h":"v"; tr.push({i,id:g.id,s:g.s}); }
  S.score+=S.moves*200; S.moves=0;
  for (let round=0;round<6;round++){
    const set=[]; S.g.forEach((g,i)=>{ if (g&&g.s&&g.s!=="sock") set.push(i); });
    if (!set.length) break;
    cascade(S,{set,match:[],transforms:round?[]:tr},rng,phases,1);
  }
  S.goals.forEach(g=>{ if (g.t==="score") g.got=Math.min(S.score,g.n); });
  return phases;
}
function stars(S,def){ if (!S.won) return 0; const t=def.stars; return S.score>=t[2]?3:S.score>=t[1]?2:1; }

const api={newGame,play,finale,findMoves,findGroups,stars,mulberry32,swapOk,goalsMet,PTS};
if (typeof module!=="undefined"&&module.exports) module.exports=api; else root.Match3=api;
})(typeof window!=="undefined"?window:globalThis);
