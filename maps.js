// Purrperty rooms ("maps"): the illustrated room the board's table sits in.
// Each room is painted ONCE onto a canvas (top-down, in the same plane as the table), so the camera can tilt and
// zoom it together with the board for almost no cost. Units: 1 = the board's width, (0,0) = the middle of the board.
// The canvas covers x −1.2…1.2 and y −1.4…1.4. On a portrait phone you see roughly x ±0.55, y ±0.85 when zoomed out.
(function(root){
  "use strict";
  const rng=seed=>()=>{ seed=(seed+0x6D2B79F5)|0; let t=Math.imul(seed^(seed>>>15),1|seed); t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; };
  function rr(ctx,x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }

  // ---------- Space station ----------
  const SPACE_WINDOWS=[
    {x:-0.5,y:-1.36,w:1.0,h:0.7,r:0.12,earth:true},        // above the board
    {x:-0.5,y:0.66,w:1.0,h:0.7,r:0.12,moon:true},          // below the board
    {x:-1.3,y:-0.46,w:0.62,h:0.92,r:0.1,nebula:true},      // left (seen when the camera pans)
    {x:0.68,y:-0.46,w:0.62,h:0.92,r:0.1,ringed:true},      // right
  ];
  function stars(ctx,R,x,y,w,h,n){
    for (let i=0;i<n;i++){ const sx=x+R()*w, sy=y+R()*h, big=R()<0.06, a=0.35+R()*0.65, c=R();
      ctx.fillStyle= c<0.12?`rgba(255,214,170,${a})`: c<0.24?`rgba(170,205,255,${a})`:`rgba(255,255,255,${a})`;
      ctx.beginPath(); ctx.arc(sx,sy,big?0.0045+R()*0.003:0.0015+R()*0.002,0,Math.PI*2); ctx.fill();
      if (big){ ctx.fillStyle=`rgba(200,225,255,${a*0.18})`; ctx.beginPath(); ctx.arc(sx,sy,0.012,0,Math.PI*2); ctx.fill(); } }
  }
  function glowBlob(ctx,x,y,r,col){ const g=ctx.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,col); g.addColorStop(1,"rgba(0,0,0,0)"); ctx.fillStyle=g; ctx.fillRect(x-r,y-r,2*r,2*r); }
  function earth(ctx,R,cx,cy,r){
    glowBlob(ctx,cx,cy,r*1.25,"rgba(90,170,255,.35)");
    ctx.save(); ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.clip();
    const sea=ctx.createRadialGradient(cx-r*0.35,cy-r*0.35,r*0.1,cx,cy,r); sea.addColorStop(0,"#4aa3e8"); sea.addColorStop(0.7,"#1e5fa8"); sea.addColorStop(1,"#0d2f63");
    ctx.fillStyle=sea; ctx.fillRect(cx-r,cy-r,2*r,2*r);
    // land: a few soft blobs
    const land=[[-0.35,-0.2,0.32,"#4f8f4a"],[-0.15,0.25,0.22,"#6d9a4d"],[0.3,-0.05,0.26,"#7a8f4f"],[0.42,0.35,0.16,"#a08c5a"],[-0.5,0.45,0.14,"#5d8f50"]];
    for (const [dx,dy,s,c] of land){ ctx.fillStyle=c; ctx.beginPath();
      for (let k=0;k<9;k++){ const a=k/9*Math.PI*2, rad=r*s*(0.75+R()*0.5); const px=cx+dx*r+Math.cos(a)*rad, py=cy+dy*r+Math.sin(a)*rad*0.8; k?ctx.lineTo(px,py):ctx.moveTo(px,py); }
      ctx.closePath(); ctx.fill(); }
    // clouds
    ctx.strokeStyle="rgba(255,255,255,.55)"; ctx.lineCap="round";
    for (let k=0;k<9;k++){ ctx.lineWidth=r*(0.04+R()*0.05); const a=R()*Math.PI*2, rad=r*(0.2+R()*0.7);
      ctx.beginPath(); ctx.arc(cx+Math.cos(a)*r*0.2,cy+Math.sin(a)*r*0.2,rad,a,a+0.5+R()*0.9); ctx.stroke(); }
    // night side + atmosphere rim
    const sh=ctx.createLinearGradient(cx-r,cy-r,cx+r,cy+r); sh.addColorStop(0,"rgba(0,0,0,0)"); sh.addColorStop(0.55,"rgba(0,0,0,0)"); sh.addColorStop(1,"rgba(2,6,20,.85)");
    ctx.fillStyle=sh; ctx.fillRect(cx-r,cy-r,2*r,2*r); ctx.restore();
    ctx.strokeStyle="rgba(140,210,255,.7)"; ctx.lineWidth=r*0.035; ctx.beginPath(); ctx.arc(cx,cy,r*0.99,Math.PI*0.75,Math.PI*1.75); ctx.stroke();
  }
  function moon(ctx,R,cx,cy,r){
    glowBlob(ctx,cx,cy,r*1.4,"rgba(220,220,230,.15)");
    ctx.save(); ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.clip();
    const g=ctx.createRadialGradient(cx-r*0.3,cy-r*0.3,r*0.1,cx,cy,r); g.addColorStop(0,"#e6e4df"); g.addColorStop(1,"#8d8b86"); ctx.fillStyle=g; ctx.fillRect(cx-r,cy-r,2*r,2*r);
    for (let k=0;k<11;k++){ const a=R()*Math.PI*2, d=R()*r*0.8, cr=r*(0.07+R()*0.16); ctx.fillStyle=`rgba(90,88,84,${0.25+R()*0.3})`; ctx.beginPath(); ctx.arc(cx+Math.cos(a)*d,cy+Math.sin(a)*d,cr,0,Math.PI*2); ctx.fill(); }
    const sh=ctx.createLinearGradient(cx-r,cy,cx+r,cy); sh.addColorStop(0,"rgba(0,0,0,.7)"); sh.addColorStop(0.45,"rgba(0,0,0,0)"); ctx.fillStyle=sh; ctx.fillRect(cx-r,cy-r,2*r,2*r);
    ctx.restore();
  }
  function ringed(ctx,cx,cy,r){
    ctx.save(); ctx.translate(cx,cy); ctx.rotate(-0.4);
    ctx.strokeStyle="rgba(230,200,150,.55)"; ctx.lineWidth=r*0.18; ctx.beginPath(); ctx.ellipse(0,0,r*2.1,r*0.6,0,Math.PI,Math.PI*2); ctx.stroke();
    const g=ctx.createRadialGradient(-r*0.3,-r*0.3,r*0.1,0,0,r); g.addColorStop(0,"#f3c48a"); g.addColorStop(1,"#a5602e"); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,r,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle="rgba(120,60,20,.35)"; ctx.lineWidth=r*0.12; for (const yy of [-0.35,0.05,0.4]){ ctx.beginPath(); ctx.moveTo(-r*0.95,yy*r); ctx.lineTo(r*0.95,yy*r); ctx.stroke(); }
    ctx.strokeStyle="rgba(230,200,150,.75)"; ctx.lineWidth=r*0.18; ctx.beginPath(); ctx.ellipse(0,0,r*2.1,r*0.6,0,0,Math.PI); ctx.stroke();
    ctx.restore();
  }
  function drawSpace(ctx){
    const R=rng(4242);
    // deck: brushed dark metal, lighter near the table
    const fl=ctx.createRadialGradient(0,0,0.1,0,0,1.6); fl.addColorStop(0,"#3a4556"); fl.addColorStop(0.5,"#262e3b"); fl.addColorStop(1,"#141922");
    ctx.fillStyle=fl; ctx.fillRect(-1.2,-1.4,2.4,2.8);
    // floor plates + rivets
    ctx.lineWidth=0.004;
    for (let x=-1.2;x<=1.2;x+=0.16){ ctx.strokeStyle="rgba(0,0,0,.35)"; ctx.beginPath(); ctx.moveTo(x,-1.4); ctx.lineTo(x,1.4); ctx.stroke(); ctx.strokeStyle="rgba(255,255,255,.05)"; ctx.beginPath(); ctx.moveTo(x+0.005,-1.4); ctx.lineTo(x+0.005,1.4); ctx.stroke(); }
    for (let y=-1.4;y<=1.4;y+=0.16){ ctx.strokeStyle="rgba(0,0,0,.35)"; ctx.beginPath(); ctx.moveTo(-1.2,y); ctx.lineTo(1.2,y); ctx.stroke(); ctx.strokeStyle="rgba(255,255,255,.05)"; ctx.beginPath(); ctx.moveTo(-1.2,y+0.005); ctx.lineTo(1.2,y+0.005); ctx.stroke(); }
    ctx.fillStyle="rgba(255,255,255,.12)";
    for (let x=-1.2;x<=1.2;x+=0.16) for (let y=-1.4;y<=1.4;y+=0.16){ ctx.beginPath(); ctx.arc(x+0.02,y+0.02,0.004,0,Math.PI*2); ctx.fill(); }
    // windows onto space
    for (const W of SPACE_WINDOWS){
      ctx.save(); rr(ctx,W.x,W.y,W.w,W.h,W.r); ctx.clip();
      ctx.fillStyle="#03050c"; ctx.fillRect(W.x,W.y,W.w,W.h);
      glowBlob(ctx,W.x+W.w*0.3,W.y+W.h*0.6,W.w*0.6,W.nebula?"rgba(150,70,200,.28)":"rgba(60,90,180,.16)");
      glowBlob(ctx,W.x+W.w*0.75,W.y+W.h*0.3,W.w*0.45,W.nebula?"rgba(40,180,190,.22)":"rgba(120,60,160,.12)");
      stars(ctx,R,W.x,W.y,W.w,W.h,Math.round(W.w*W.h*700));
      if (W.earth) earth(ctx,R,0.16,-1.0,0.3);
      if (W.moon) moon(ctx,R,-0.24,0.98,0.1);
      if (W.ringed) ringed(ctx,0.98,0.2,0.07);
      ctx.restore();
      // frame: steel rim with a soft cyan light strip
      rr(ctx,W.x,W.y,W.w,W.h,W.r); ctx.lineWidth=0.028; ctx.strokeStyle="#5d6a7e"; ctx.stroke();
      ctx.save(); ctx.shadowColor="rgba(90,230,255,.9)"; ctx.shadowBlur=14; rr(ctx,W.x+0.018,W.y+0.018,W.w-0.036,W.h-0.036,W.r*0.85); ctx.lineWidth=0.005; ctx.strokeStyle="rgba(120,235,255,.75)"; ctx.stroke(); ctx.restore();
      ctx.fillStyle="#8b97a8"; for (const [px,py] of [[W.x+0.04,W.y+0.04],[W.x+W.w-0.04,W.y+0.04],[W.x+0.04,W.y+W.h-0.04],[W.x+W.w-0.04,W.y+W.h-0.04]]){ ctx.beginPath(); ctx.arc(px,py,0.008,0,Math.PI*2); ctx.fill(); }
    }
    // guide lights in the floor around the table
    ctx.save(); ctx.shadowColor="rgba(80,220,255,1)"; ctx.shadowBlur=10; ctx.fillStyle="rgba(150,240,255,.9)";
    for (let k=-6;k<=6;k++){ for (const y of [-0.615,0.615]){ ctx.beginPath(); rr(ctx,k*0.07-0.012,y-0.004,0.024,0.008,0.004); ctx.fill(); }
      for (const x of [-0.615,0.615]) if (Math.abs(k)<=5){ ctx.beginPath(); rr(ctx,x-0.004,k*0.07-0.012,0.008,0.024,0.004); ctx.fill(); } }
    ctx.restore();
    // little consoles at the corners of the deck (screens glow)
    for (const [cx,cy,col] of [[-0.62,-0.62,"#4cf0c0"],[0.62,-0.62,"#ffb347"],[-0.62,0.62,"#6fb6ff"],[0.62,0.62,"#4cf0c0"]]){
      ctx.save(); ctx.translate(cx,cy); ctx.rotate(Math.PI/4*(cx*cy>0?1:-1));
      rr(ctx,-0.07,-0.035,0.14,0.07,0.012); ctx.fillStyle="#1b212b"; ctx.fill(); ctx.lineWidth=0.006; ctx.strokeStyle="#59667a"; ctx.stroke();
      ctx.shadowColor=col; ctx.shadowBlur=12; rr(ctx,-0.055,-0.022,0.07,0.044,0.006); ctx.fillStyle=col; ctx.globalAlpha=0.85; ctx.fill(); ctx.globalAlpha=1; ctx.shadowBlur=0;
      ctx.fillStyle="rgba(0,0,0,.35)"; for (let k=0;k<3;k++) ctx.fillRect(-0.05,-0.014+k*0.012,0.05*(0.5+R()*0.5),0.004);
      for (let k=0;k<4;k++){ ctx.fillStyle=["#ff5a5a","#ffd84a","#5aff8a","#5ad1ff"][k]; ctx.beginPath(); ctx.arc(0.032+(k%2)*0.018,-0.012+Math.floor(k/2)*0.024,0.006,0,Math.PI*2); ctx.fill(); }
      ctx.restore();
    }
    // the table: a dark round-cornered slab with a glowing rim
    ctx.save(); ctx.shadowColor="rgba(0,0,0,.8)"; ctx.shadowBlur=30; rr(ctx,-0.565,-0.565,1.13,1.13,0.07);
    const tb=ctx.createLinearGradient(-0.56,-0.56,0.56,0.56); tb.addColorStop(0,"#2f3846"); tb.addColorStop(1,"#141922"); ctx.fillStyle=tb; ctx.fill(); ctx.restore();
    ctx.save(); ctx.shadowColor="rgba(90,230,255,1)"; ctx.shadowBlur=16; rr(ctx,-0.55,-0.55,1.1,1.1,0.06); ctx.lineWidth=0.008; ctx.strokeStyle="#9ff3ff"; ctx.stroke(); ctx.restore();
  }
  // twinkle spots: a few stars inside the windows that fade now and then (positions in room units)
  function spaceTwinkles(){ const R=rng(99), out=[];
    // kept well inside each window (inset by more than the corner radius), so none land on the frame or the deck
    for (const W of SPACE_WINDOWS){ const m=0.13; for (let k=0;k<4;k++){ out.push([W.x+m+R()*(W.w-2*m), W.y+m+R()*(W.h-2*m)]); } }
    return out.filter(([x,y])=>Math.hypot(x-0.16,y+1.0)>0.34 && Math.hypot(x+0.24,y-0.98)>0.12); }


  // ---------- Underwater: the board floats in open aqua water ----------
  // Looking down: bright sunlit water near the board fading to deep blue, a sandy floor with coral and kelp far below
  // (soft and blue-tinted for depth), light ripples (caustics), sun rays, fish, a sea turtle and some bubbles.
  function fish(ctx,x,y,s,ang,body,fin,stripe){
    ctx.save(); ctx.translate(x,y); ctx.rotate(ang); ctx.scale(s,s);
    ctx.fillStyle=fin; ctx.beginPath(); ctx.moveTo(-0.9,0); ctx.lineTo(-1.45,-0.45); ctx.lineTo(-1.35,0); ctx.lineTo(-1.45,0.45); ctx.closePath(); ctx.fill();
    ctx.fillStyle=body; ctx.beginPath(); ctx.ellipse(0,0,1,0.42,0,0,Math.PI*2); ctx.fill();
    if (stripe){ ctx.strokeStyle=stripe; ctx.lineWidth=0.16; for (const sx of [-0.35,0.2]){ ctx.beginPath(); ctx.moveTo(sx,-0.4); ctx.quadraticCurveTo(sx+0.08,0,sx,0.4); ctx.stroke(); } }
    ctx.fillStyle="rgba(0,0,0,.55)"; ctx.beginPath(); ctx.arc(0.62,-0.08,0.09,0,Math.PI*2); ctx.fill();
    ctx.restore();
  }
  function turtle(ctx,x,y,s,ang){
    ctx.save(); ctx.translate(x,y); ctx.rotate(ang); ctx.scale(s,s);
    ctx.fillStyle="#5c8f6a";
    for (const [fx,fy,r] of [[0.45,-0.55,0.6],[0.45,0.55,-0.6],[-0.55,-0.42,2.4],[-0.55,0.42,-2.4]]){ ctx.save(); ctx.translate(fx,fy); ctx.rotate(r); ctx.beginPath(); ctx.ellipse(0.25,0,0.42,0.14,0,0,Math.PI*2); ctx.fill(); ctx.restore(); }
    ctx.beginPath(); ctx.ellipse(0.98,0,0.2,0.15,0,0,Math.PI*2); ctx.fill();
    const g=ctx.createRadialGradient(-0.1,-0.15,0.05,0,0,0.75); g.addColorStop(0,"#9a8a4c"); g.addColorStop(1,"#5a5a2c"); ctx.fillStyle=g;
    ctx.beginPath(); ctx.ellipse(0,0,0.78,0.6,0,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle="rgba(40,40,15,.55)"; ctx.lineWidth=0.04;
    ctx.beginPath(); ctx.ellipse(0,0,0.38,0.27,0,0,Math.PI*2); ctx.stroke();
    for (let k=0;k<6;k++){ const a=k/6*Math.PI*2; ctx.beginPath(); ctx.moveTo(Math.cos(a)*0.38,Math.sin(a)*0.27); ctx.lineTo(Math.cos(a)*0.74,Math.sin(a)*0.56); ctx.stroke(); }
    ctx.restore();
  }
  function drawWater(ctx){
    const R=rng(777);
    // deep water, brightest where the sun comes through over the board
    const g=ctx.createRadialGradient(0.1,-0.25,0.05,0,0,1.75); g.addColorStop(0,"#9ff0e6"); g.addColorStop(0.25,"#4fd0d6"); g.addColorStop(0.55,"#1c98bd"); g.addColorStop(0.85,"#0d5f8e"); g.addColorStop(1,"#083f6b");
    ctx.fillStyle=g; ctx.fillRect(-1.2,-1.4,2.4,2.8);
    // the sea floor far below: soft sand patches, coral and kelp, all washed blue by depth
    for (let k=0;k<14;k++){ const x=-1.1+R()*2.2, y=(R()<0.5?-1:1)*(0.45+R()*0.9), r=0.18+R()*0.3; glowBlob(ctx,x,y,r,"rgba(233,214,160,.16)"); }
    const CORAL=["rgba(255,120,140,.33)","rgba(255,170,90,.3)","rgba(190,120,230,.3)","rgba(255,210,120,.28)"];
    for (let k=0;k<26;k++){ const x=-1.15+R()*2.3, y=(R()<0.5?-1:1)*(0.6+R()*0.75); if (Math.abs(x)<0.62&&Math.abs(y)<0.62) continue;
      const col=CORAL[k%4], n=4+Math.floor(R()*5), rr0=0.025+R()*0.03;
      for (let j=0;j<n;j++){ ctx.fillStyle=col; ctx.beginPath(); ctx.arc(x+(R()-0.5)*0.09,y+(R()-0.5)*0.09,rr0*(0.6+R()*0.6),0,Math.PI*2); ctx.fill(); } }
    ctx.lineCap="round";
    for (let k=0;k<16;k++){ const x=(R()<0.5?-1:1)*(0.6+R()*0.55), y=-1.3+R()*2.6, len=0.25+R()*0.3, ang=R()*Math.PI*2;
      ctx.strokeStyle=`rgba(${60+R()*40|0},${150+R()*40|0},${110+R()*30|0},.35)`; ctx.lineWidth=0.018+R()*0.014; ctx.beginPath(); ctx.moveTo(x,y);
      for (let t=1;t<=8;t++){ const d=len*t/8; ctx.lineTo(x+Math.cos(ang)*d+Math.sin(t*1.3)*0.025, y+Math.sin(ang)*d+Math.cos(t*1.3)*0.025); } ctx.stroke(); }
    // the board's shadow on the sea floor (it floats above)
    // (only the blurred shadow is drawn: the shape itself sits far off-canvas and its shadow is offset back into place)
    { const m=ctx.getTransform(), off=10; ctx.save(); ctx.shadowColor="rgba(0,45,75,.42)"; ctx.shadowBlur=Math.max(20,m.a*0.09);
      ctx.shadowOffsetX=off*m.a; ctx.shadowOffsetY=0; ctx.fillStyle="#000"; rr(ctx,-0.44-off,-0.38,1.0,1.0,0.08); ctx.fill(); ctx.restore(); }
    // sun rays: wide soft bands of light
    ctx.save(); ctx.rotate(-0.5);
    for (let k=0;k<7;k++){ const x=-1.2+k*0.38+R()*0.1, w=0.08+R()*0.14; const lg=ctx.createLinearGradient(x,0,x+w,0); lg.addColorStop(0,"rgba(255,255,255,0)"); lg.addColorStop(0.5,`rgba(220,255,250,${0.07+R()*0.06})`); lg.addColorStop(1,"rgba(255,255,255,0)"); ctx.fillStyle=lg; ctx.fillRect(x,-2,w,4); }
    ctx.restore();
    // caustics: a net of wavy light lines rippling across the water
    ctx.lineWidth=0.006; ctx.strokeStyle="rgba(235,255,252,.13)";
    for (let k=0;k<46;k++){ const y0=-1.4+k*0.062+R()*0.03, ph=R()*6, a=0.012+R()*0.02; ctx.beginPath();
      for (let x=-1.2;x<=1.2;x+=0.04){ const y=y0+Math.sin(x*9+ph)*a+Math.sin(x*23+ph*2)*a*0.5; x===-1.2?ctx.moveTo(x,y):ctx.lineTo(x,y); } ctx.stroke(); }
    for (let k=0;k<40;k++){ const x0=-1.2+k*0.062+R()*0.03, ph=R()*6, a=0.012+R()*0.02; ctx.beginPath();
      for (let y=-1.4;y<=1.4;y+=0.04){ const x=x0+Math.sin(y*8+ph)*a+Math.sin(y*21+ph*2)*a*0.5; y===-1.4?ctx.moveTo(x,y):ctx.lineTo(x,y); } ctx.stroke(); }
    // a school of small fish and a few bright ones
    for (let k=0;k<14;k++) fish(ctx,-0.38+(k%5)*0.07+R()*0.03,0.74+Math.floor(k/5)*0.06+R()*0.02,0.022,-0.25,"rgba(20,80,110,.55)","rgba(20,80,110,.45)");
    for (let k=0;k<10;k++) fish(ctx,0.68+(k%4)*0.06+R()*0.03,-0.3+Math.floor(k/4)*0.07,0.02,2.6,"rgba(20,80,110,.5)","rgba(20,80,110,.4)");
    fish(ctx,0.32,0.8,0.045,0.35,"#ff8a2a","#f06a10","#ffffff");          // clownfish
    fish(ctx,-0.36,-0.82,0.05,2.9,"#ffd43b","#f2b705");                   // yellow tang
    fish(ctx,0.42,-0.7,0.04,-2.6,"#3d7bff","#1b4fd1","#ffd43b");          // blue tang
    turtle(ctx,0.12,-0.86,0.11,-0.5);
    // bubbles drifting up
    for (let k=0;k<34;k++){ const x=-1.1+R()*2.2, y=-1.3+R()*2.6; if (Math.abs(x)<0.54&&Math.abs(y)<0.54) continue; const r=0.006+R()*0.014;
      ctx.strokeStyle="rgba(255,255,255,.55)"; ctx.lineWidth=0.0035; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.stroke();
      ctx.fillStyle="rgba(255,255,255,.35)"; ctx.beginPath(); ctx.arc(x-r*0.35,y-r*0.35,r*0.3,0,Math.PI*2); ctx.fill(); }
  }
  // glints of sunlight on the ripples (they fade in and out like the stars)
  function waterGlints(){ const R=rng(5150), out=[];
    while (out.length<18){ const x=-0.55+R()*1.1, y=-0.9+R()*1.8; if (Math.abs(y)<0.56) continue; out.push([x,y]); }
    return out; }

  root.PropMaps={
    list:[["classic","Classic","Just the board"],["space","Space station","A table on a space station deck"],["underwater","Underwater","Floating in an endless aqua sea"]],
    ready:{classic:true,space:true,underwater:true},
    space:{bg:"#06080f", boardScale:0.9, draw:drawSpace, twinkles:spaceTwinkles},
    underwater:{bg:"#083f6b", boardScale:0.9, draw:drawWater, twinkles:waterGlints},
    W:2.4, H:2.8,          // canvas size in board widths
  };
})(typeof window!=="undefined"?window:globalThis);
