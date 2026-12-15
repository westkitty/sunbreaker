// Matched performance probe. Usage: node tools/perf.mjs [path/to/index.html] [label]
// Measures startup-to-title, and the CPU cost of one fixed simulation step + one render
// (ms per frame: median/p95/p99) in fixed scenarios, using the game's own step()/playfield().
import { launch } from "./cdp.mjs";
import { resolve } from "node:path";
import { writeFileSync, mkdirSync } from "node:fs";

const file = resolve(process.argv[2] || "index.html");
const label = process.argv[3] || "current";
const page = await launch({ width: 1280, height: 800 });
const t0 = Date.now();
await page.goto("file://" + file);
const startup = await page.eval("performance.getEntriesByType('navigation')[0].loadEventEnd");
const wall = Date.now() - t0;
const probe = String.raw`(async()=>{
 window.loop=function(){requestAnimationFrame(window.loop)};
 const q=a=>{a=[...a].sort((x,y)=>x-y);const at=f=>a[Math.min(a.length-1,Math.floor(f*a.length))];return {median:+at(.5).toFixed(3),p95:+at(.95).toFixed(3),p99:+at(.99).toFixed(3),max:+a[a.length-1].toFixed(3),n:a.length}};
 const run=(n,each)=>{const t=[];for(let i=0;i<n;i++){each&&each(i);const s=performance.now();step();playfield();t.push(performance.now()-s);}return q(t)};
 const out={};
 save.assist=true; // keep the scripted runner alive so scenarios stay comparable
 start(0);keys.add("right");keys.add("fire");
 out.traversal=run(1200,i=>{if(i%40===0)edge.add("jump"),keys.add("jump");if(i%40===20)keys.delete("jump");if(p.hp<3)p.hp=maxHP();});
 keys.clear();
 start(7);p.x=level.gate+30;checkpoint=2;
 out.boss=run(1200,i=>{p.hp=maxHP();p.inv=2;keys.add("fire");});
 const t=[];for(let i=0;i<60;i++){const s=performance.now();start(i%20);step();playfield();t.push(performance.now()-s);} out.restart=q(t);
 out.heap=performance.memory?Math.round(performance.memory.usedJSHeapSize/1024):null;
 return out;})()`;
const result = await page.eval(probe);
const report = { label, file, chrome: "headless", viewport: "1280x800", quality: "auto", startupLoadEventMs: Math.round(startup), wallToLoadMs: wall, ...result, errors: page.errors };
await page.close();
mkdirSync("evidence/perf", { recursive: true });
writeFileSync("evidence/perf/" + label + ".json", JSON.stringify(report, null, 1));
console.log(JSON.stringify(report));
