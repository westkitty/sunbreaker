import { launch } from "./cdp.mjs";
import { resolve } from "node:path";
const page = await launch({ width: 1280, height: 800 });
await page.goto("file://" + resolve("index.html"));
await new Promise(r => setTimeout(r, 400));
const expr = process.argv[2];
try { console.log(JSON.stringify(await page.eval(expr), null, 1)); } catch (e) { console.log("EVAL ERR", e.message); }
console.log("errors", JSON.stringify(page.errors.slice(0, 8)));
await page.close();
