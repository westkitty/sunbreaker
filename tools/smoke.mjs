// Boot smoke: loads the build offline, reports errors, title state, and a short run in each district.
import { launch } from "./cdp.mjs";
import { resolve } from "node:path";
const file = resolve(process.argv[2] || "index.html");
const page = await launch({ width: 1280, height: 800 });
await page.goto("file://" + file);
await new Promise(r => setTimeout(r, 600));
const out = await page.eval(String.raw`(()=>{const r={mode,title:document.title,hasTest:typeof window.sunbreakerTest};
 try{r.text=window.render_game_to_text?String(window.render_game_to_text()).slice(0,200):null}catch(e){r.textErr=String(e)}
 const ds=[];for(let i=0;i<21;i++){try{start(i);for(let k=0;k<120;k++){keys.add("right");step();playfield();}ds.push(i+":"+mode+":"+Math.round(p.x)+":"+(level.end||level.gate||0))}catch(e){ds.push(i+":ERR "+(e.stack||e).toString().split("\n").slice(0,3).join(" | "))}}
 r.districts=ds;return r;})()`);
console.log(JSON.stringify({ ...out, errors: page.errors.slice(0, 10), console: page.console.filter(c => c.type === "error" || c.type === "warning").slice(0, 10) }, null, 1));
await page.close();
