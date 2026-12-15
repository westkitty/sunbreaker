// Records the core movement contract (run, jump arc, short hop, coyote, buffer, dash) on the
// flat opening floor of district 1. Usage: node tools/physics-trace.mjs index.html out.json
import { launch } from "./cdp.mjs";
import { resolve } from "node:path";
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
const file = resolve(process.argv[2] || "index.html");
const page = await launch();
await page.goto("file://" + file);
const trace = await page.eval(String.raw`(()=>{
 window.loop=function(){requestAnimationFrame(window.loop)};
 const rec=[];const snap=()=>[+p.x.toFixed(3),+p.y.toFixed(3),+p.vx.toFixed(3),+p.vy.toFixed(3),p.on?1:0];
 const press=k=>{if(!keys.has(k))edge.add(k);keys.add(k)}, rel=k=>{if(keys.delete(k))released.add(k)};
 save.assist=false;save.power=-1;start(0);for(const f of foes)f.hp=0;
 const out={};
 for(let i=0;i<10;i++)step();
 let r=[];press("right");for(let i=0;i<24;i++){step();r.push(snap())}rel("right");for(let i=0;i<12;i++){step();r.push(snap())}out.run=r;
 r=[];press("jump");for(let i=0;i<60;i++){step();r.push(snap());if(i>2&&p.on)break}rel("jump");step();out.fullJump=r;
 for(let i=0;i<10;i++)step();
 r=[];press("jump");step();r.push(snap());step();r.push(snap());rel("jump");for(let i=0;i<60;i++){step();r.push(snap());if(p.on)break}out.shortHop=r;
 for(let i=0;i<10;i++)step();
 r=[];press("dash");for(let i=0;i<20;i++){step();r.push(snap())}rel("dash");out.dash=r;
 for(let i=0;i<30;i++)step();
 r=[];press("jump");step();rel("jump");for(let i=0;i<50;i++){step();if(p.vy>0&&p.y>floor-60){press("jump");step();r.push(snap());rel("jump");}if(p.on)break;}for(let i=0;i<6;i++){step();r.push(snap())}out.buffer=r;
 return out;})()`);
const prev = process.argv[3]; await page.close();
mkdirSync("evidence/baseline", { recursive: true });
const out = prev || "evidence/baseline/physics-trace.json";
writeFileSync(out, JSON.stringify(trace));
console.log("wrote", out, Object.fromEntries(Object.entries(trace).map(([k, v]) => [k, v.length])));
