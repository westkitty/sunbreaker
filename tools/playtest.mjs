// Scripted pilot: plays every district (campaign, and optionally Blackout) through the real step() loop.
// The pilot holds right + fire, jumps when blocked or at a ledge, and has HP refilled (traversal/boss-logic test, not a difficulty test).
// Usage: node tools/playtest.mjs [index.html] [campaign|blackout] [out.json]
import { launch } from "./cdp.mjs";
import { resolve } from "node:path";
import { writeFileSync, mkdirSync } from "node:fs";
const file = resolve(process.argv[2] || "index.html"), kind = process.argv[3] || "campaign", outPath = process.argv[4];
const page = await launch({ width: 960, height: 600 });
await page.goto("file://" + file);
await new Promise(r => setTimeout(r, 400));
const probe = String.raw`((KIND)=>{
 window.loop=function(){requestAnimationFrame(window.loop)};
 save.assist=true;save.clears={};
 const res=[];
 for(let id=0;id<21;id++){
  if(id===20){for(let i=0;i<20;i++)save.clears[i]=true;}
  if(KIND==="blackout"){for(let i=0;i<21;i++)save.clears[i]=true;setBlackout(true);blackoutSave.clears={};for(let i=0;i<20;i++)blackoutSave.clears[i]=true;}
  else {RUN.kind="campaign";}
  keys.clear();start(id);
  if(mode!=="play"){res.push({id,err:"did not start",mode});continue;}
  const r={id,name:D[id].name||D[id][0],kind:RUN.kind,sig:level.sig,gate:level.gate,reachedGate:-1,bossSeen:false,phases:new Set(),nudges:0,ticks:0,result:null,errs:[]};
  let lastX=p.x,still=0,jumpHold=0,lastGround=p.x;const falls={};r.pits=0;
  for(let t=0;t<14000;t++){
   try{
    if(mode==="play"){
     keys.add("right");keys.delete("left");
     if(boss&&p.x>level.gate-10){r.bossSeen=true;if(boss.phase!=null)r.phases.add(boss.pi);if(r.reachedGate<0)r.reachedGate=t;
      if(t%90<45)keys.delete("right"),keys.add("left");else keys.delete("left");}
     const feet=p.y+p.h,SS=solids();
     const groundAhead=SS.some(o=>o.x<p.x+p.w+16&&o.x+o.w>p.x+p.w+4&&o.y>=feet-1&&o.y<=feet+24);
     const wallAhead=SS.some(o=>!o.one&&o.x>=p.x+p.w-2&&o.x<p.x+p.w+14&&o.y<feet-2&&o.y+o.h>p.y);
     if(Math.abs(p.x-lastX)<.2)still++;else still=0;lastX=p.x;
     if(p.on)lastGround=p.x;
     if(p.y>floor+30&&!r._f){r._f=1;r.pits++;const k=Math.round(lastGround/24);falls[k]=(falls[k]||0)+1;if(falls[k]>5){p.x=lastGround+60;p.y=60;p.vy=0;r.nudges++;falls[k]=0;}}
     if(p.on)r._f=0;
     let early=false;for(const k in falls){const fx=k*24,off=falls[k]*14;if(p.x>fx-off-6&&p.x<fx-off+6)early=true;}
     if(p.on&&jumpHold===0&&(!groundAhead||wallAhead||still>6||early)){edge.add("jump");keys.add("jump");jumpHold=22;}
     if(jumpHold>0){jumpHold--;if(jumpHold===0)keys.delete("jump");}
     const fc=t%36;if(fc===0){keys.add("fire");}else if(fc===33){keys.delete("fire");released.add("fire");}
     if(still>200){(r.nudgeAt=r.nudgeAt||[]).push([Math.round(p.x),Math.round(p.y),p.x>level.gate?"arena":"route",p.on?"on":"air","t"+t,boss.phase,boss.hp,boss.active,ending,p.vx.toFixed(2),p.vy.toFixed(2),checkpoint,JSON.stringify(Object.fromEntries(Object.entries(p).filter(([k,v])=>v&&typeof v!=="object"))),foes.filter(f=>f.hp>0&&Math.abs(f.x-p.x)<50).map(f=>f.family+":"+Math.round(f.x)+","+Math.round(f.y)+":"+(f.shield||"")).join("|"),SS.filter(o=>o.x<p.x+p.w+4&&o.x+o.w>p.x-4&&o.y<p.y+40&&o.y+o.h>p.y-10).map(o=>[o.x,o.y,o.w,o.h].join("/")).join("|")]);p.x+=28;p.y-=30;still=0;r.nudges++;}
     p.hp=maxHP();
    } else if(mode==="win"||mode==="clear"||mode==="ending"){r.result=mode;r.ticks=t;break;}
    step();
   }catch(e){r.errs.push(String(e.stack||e).split("\n").slice(0,3).join(" | "));if(r.errs.length>3)break;}
  }
  if(!r.result){r.result="timeout:"+mode;r.ticks=14000;r.bossHp=boss?boss.hp:null;r.px=Math.round(p.x);}
  r.phases=[...r.phases];res.push(r);
  if(mode!=="title"){try{mode="title"}catch{}}
 }
 return res;})`;
const results = await page.eval(probe + "(" + JSON.stringify(kind) + ")");
const report = { kind, file, results, pageErrors: page.errors.slice(0, 20) };
if (outPath) { mkdirSync(resolve(outPath, ".."), { recursive: true }); writeFileSync(outPath, JSON.stringify(report, null, 1)); }
for (const r of results) console.log(r.id, r.name, r.result, "gate@" + r.reachedGate, "phases", JSON.stringify(r.phases), "nudges", r.nudges, JSON.stringify(r.nudgeAt||[]), "pits", r.pits, r.errs?.length ? "ERR " + r.errs[0] : "", r.px ?? "", r.bossHp ?? "");
console.log("pageErrors", page.errors.length, page.errors.slice(0, 3).join("\n"));
await page.close();
process.exit(results.every(r => r.result === "win") && page.errors.length === 0 ? 0 : 1);
