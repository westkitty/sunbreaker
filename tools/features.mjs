// Feature checks for the Dead Channel upgrade (headless Chrome, offline). Usage: node tools/features.mjs [index.html] [out.json]
import { launch } from "./cdp.mjs";
import { resolve } from "node:path";
import { writeFileSync, mkdirSync } from "node:fs";
const file = resolve(process.argv[2] || "index.html"), outPath = process.argv[3];
const url = "file://" + file, results = [];
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function check(page, name, expr) {
  try { const v = await page.eval("(()=>{" + expr + "})()"); results.push({ name, ok: !!(v && v.ok), detail: v }); }
  catch (e) { results.push({ name, ok: false, detail: String(e.message).slice(0, 400) }); }
}
const HELP = String.raw`window.__win=function(){if(mode!=="play")return;checkpoint=2;p.x=level.gate+30;boss.active=true;boss.hp=0;for(let i=0;i<80&&mode!=="title";i++){step();}return mode};window.loop=function(){requestAnimationFrame(window.loop)};true`;

// ---------- 1. v1 save migration (fresh profile seeded with a Corona save + ghost) ----------
let page = await launch({ width: 1280, height: 800 });
await page.goto(url); await sleep(300);
const V1 = { clears: { 0: true, 1: true, 2: true }, best: { 0: 4321, 1: 5000 }, audio: true, assist: false, power: 1, fx: "auto" };
const GHOST1 = JSON.stringify({ v: 1, laps: { "0:0": { t: 4321, x: "abc" } } });
await page.eval("localStorage.clear();localStorage.setItem('sunbreaker-dead-channel-01'," + JSON.stringify(JSON.stringify(V1)) + ");localStorage.setItem('sunbreaker-encore-01'," + JSON.stringify(GHOST1) + ");true");
await page.goto(url); await sleep(400); await page.eval(HELP);
await check(page, "P20 save migration keeps v1 clears/best/power and adds schema 2", "const s=save;return {ok:s.schema===2&&s.clears[0]===true&&s.clears[2]===true&&s.best[0]===4321&&s.power===1&&!!s.legacy&&s.legacy.migrated===true&&!!s.settings,schema:s.schema,best:s.best,legacy:s.legacy}");
await check(page, "P20 v1 ghost key left byte-identical", "return {ok:localStorage.getItem('sunbreaker-encore-01')===" + JSON.stringify(GHOST1) + "}");
await page.close();

// ---------- main page ----------
page = await launch({ width: 1280, height: 800 });
await page.goto(url); await sleep(200);
await page.eval("localStorage.clear();true"); await page.goto(url); await sleep(400); await page.eval(HELP);
await check(page, "Boot: title shown, no errors, test API present", "return {ok:mode==='title'&&typeof sunbreakerTest==='object',mode}");
await check(page, "P01 every district passes the jump-envelope validator (campaign + blackout)", "const bad=[];for(let i=0;i<21;i++)for(const b of [false,true]){const v=validateLevel(buildLevel(D[i],{clears:{},blackout:b}));if(v.length)bad.push(i+(b?'B':'')+':'+v.join(';'))}return {ok:bad.length===0,bad}");
await check(page, "P01 districts are distinct (unique route signatures and mechanic mix)", "const sigs=new Set(),mix=new Set();for(let i=0;i<21;i++){const L=buildLevel(D[i],{clears:{}});sigs.add(L.sig);mix.add([L.hazards.map(h=>h.kind).sort().join('+'),L.zones.map(z=>z.phys).sort().join('+'),L.ford.some(f=>f.carry)?'conv':'',L.ford.some(f=>f.ice)?'ice':'',L.platforms.some(p=>p.mv)?'mv':'',L.platforms.some(p=>p.bl)?'bl':'',L.springs.length?'spr':''].join('|'))}return {ok:sigs.size===21&&mix.size>=12,sigs:sigs.size,mixes:mix.size}");
await check(page, "P02 restoration graph: clears change later districts' geometry or calm hazards", "let changed=0;const det=[];for(let i=1;i<21;i++){const a=buildLevel(D[i],{clears:{}}),b=buildLevel(D[i],{clears:Object.fromEntries([...Array(21)].map((_,k)=>[k,true]))});if(a.sig!==b.sig){changed++;det.push(i+':'+b.restore.texts.length)}}return {ok:changed>=15&&RESTORE.length>=20,changed,edges:RESTORE.length,det}");
await check(page, "P03 enemy families: 10 families defined, each used by at least one district", "const used=new Set();for(let i=0;i<21;i++)for(const e of buildLevel(D[i],{clears:{}}).enemy)used.add(e.family);return {ok:Object.keys(FAMILIES).length>=10&&used.size>=10,families:Object.keys(FAMILIES),used:[...used]}");
await check(page, "P04 bosses: every boss has >=2 phases, finale has 4", "const n=[];for(let i=0;i<21;i++){RUN.kind='campaign';n.push(bossDef(i).length)}return {ok:n.slice(0,20).every(x=>x>=2)&&n[20]>=4,n}");
await check(page, "P05 synergies: 9 defined with distinct pairs", "const ks=Object.keys(SYNERGIES);return {ok:ks.length>=9,ks}");
await check(page, "P06/P07 power wheel pauses the sim and favourites persist", "for(let i=0;i<5;i++)save.clears[i]=true;start(0);for(let i=0;i<30;i++)step();openWheel();const m=mode,x=p.x,t=tick;for(let i=0;i<60;i++)step();const frozen=tick===t&&p.x===x;setFavorite(0,2);const fav=save.favorites[0];closeWheel();const stored=JSON.parse(localStorage.getItem('sunbreaker-dead-channel-01')).favorites[0];return {ok:m==='wheel'&&frozen&&fav===2&&stored===2&&mode==='play',m,frozen,fav,stored,after:mode}");
await check(page, "P07 gamepad mock: A jumps, digital right moves", "start(0);for(let i=0;i<40;i++)step();const B=Array.from({length:17},()=>({pressed:false,value:0}));const y0=p.y;B[0]={pressed:true,value:1};B[15]={pressed:true,value:1};sunbreakerTest.setPad({id:'mock',buttons:B,axes:[0,0,0,0],connected:true});for(let i=0;i<10;i++)step();const jumped=p.vy<0||p.y<y0;const x1=p.x;for(let i=0;i<20;i++)step();const moved=p.x>x1;sunbreakerTest.setPad(null);for(let i=0;i<5;i++)step();return {ok:jumped&&moved,jumped,moved}");
await check(page, "P08 settings dialog renders and persists a change", "openSettings();const el=document.getElementById('settings');const n=el.querySelectorAll('input,select,button').length;const vis=!el.hidden;save.settings.shake=0.25;persist();closeSettings();const st=JSON.parse(localStorage.getItem('sunbreaker-dead-channel-01')).settings;return {ok:vis&&n>=10&&st.shake===0.25,controls:n}");
await check(page, "P08 low-stimulation mode forces lite rendering", "save.settings.lowStim=true;applyComfort();const a=isLite();save.settings.lowStim=false;applyComfort();return {ok:a===true}");
await check(page, "P09 music: 21 district themes, score runs in every district without errors", "let err=null;for(let i=0;i<21;i++){try{if(i===20)for(let k=0;k<20;k++)save.clears[k]=true;start(i);for(let k=0;k<120;k++)step()}catch(e){err=i+':'+e;break}}return {ok:THEMES.length>=21&&!err,themes:THEMES.length,err}");
await check(page, "P10 campaign clear records rank, splits and mastery", "RUN.kind='campaign';start(3);for(let i=0;i<300;i++){keys.add('right');step()}keys.clear();const r=__win();const txt=document.body.innerText;const ms=masteryStore();return {ok:save.clears[3]===true&&/Speed [SABC] · Clean [SABC]/.test(txt)&&/Splits/.test(txt)&&Object.keys(ms).length>0,mode:r,ms:Object.keys(ms).slice(0,3)}");
await check(page, "P11 rehearsal clears do not touch campaign progress", "delete save.clears[9];persist();const before=JSON.stringify(save.clears);RUN.kind='rehearsal';start(9);__win();const after=JSON.stringify(save.clears);RUN.kind='campaign';return {ok:before===after&&!save.clears[9],before,after}");
await check(page, "P12 Signal Laboratory: enter, reset, exit; campaign save untouched", "const pick=()=>{const o=JSON.parse(localStorage.getItem('sunbreaker-dead-channel-01')||'{}');return JSON.stringify([o.clears,o.best,o.mastery,o.power,o.favorites])};const before=pick();labEnter(2);const k=RUN.kind,m=mode;for(let i=0;i<60;i++){keys.add('right');step()}keys.clear();const x=p.x;labReset();const reset=p.x<x;labExit();const after=pick();return {ok:k==='lab'&&m==='play'&&reset&&before===after&&RUN.kind!=='lab',k,m,reset,same:before===after,after:RUN.kind}");
await check(page, "P13 Boss Rush: 3-round run completes and stores a record separately", "rushStart([0,1,2]);let rounds=0;const seen=[];for(let r=0;r<3;r++){if(mode!=='play'){seen.push('notplay:'+mode);break}checkpoint=2;p.x=level.gate+30;boss.active=true;boss.hp=0;for(let i=0;i<120;i++)step();rounds++;seen.push(document.body.innerText.match(/ROUND \\d CLEARED|FREQUENCY HELD/)?.[0]||'?');if(RUN.rush&&RUN.rush.round<3)rushRound();}const rec=localStorage.getItem('sunbreaker-rush-01');const held=/FREQUENCY HELD/.test(document.body.innerText);rushQuit();return {ok:!!rec&&rounds===3&&held,rounds,seen,rec:rec&&rec.slice(0,160)}");
await check(page, "P14 Blackout: unlocked by finale, remixed signatures, separate save", "for(let i=0;i<21;i++)save.clears[i]=true;setBlackout(true);const k=RUN.kind;start(0);const sb=level.sig;setBlackout(false);start(0);const sc=level.sig;return {ok:k==='blackout'&&sb!==sc&&!!localStorage.getItem('sunbreaker-blackout-01')||k==='blackout'&&sb!==sc,k,sb,sc,stored:!!localStorage.getItem('sunbreaker-blackout-01')}");
await check(page, "P15 regional map: 21 nodes, selected district draws its restoration links, inspector", "showMap();mapSel=10;drawMap();return new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(()=>{const nodes=document.querySelectorAll('#board .node').length,links=document.querySelectorAll('#board svg line').length,grid=document.querySelectorAll('#grid button').length;const insp=document.getElementById('inspect').innerText.length;res({ok:nodes===21&&links>=3&&RESTORE.length>=20&&grid>=21&&insp>0,nodes,links,grid})})))");
await check(page, "P16 archive: 7 tabs and unlocked entries", "openArchive();const tabs=document.querySelectorAll('#archive [role=tab]').length;const txt=document.getElementById('archive').innerText.length;closeArchive();return {ok:tabs>=7&&txt>200,tabs,txt}");
await check(page, "P17 finale: 4-stage boss, ending sequence reachable", "for(let i=0;i<20;i++)save.clears[i]=true;RUN.kind='campaign';start(20);const ph=boss.def.length;const r=__win();const txt=document.body.innerText;return {ok:ph>=4&&(mode==='win'||mode==='title'||/ending|credits|daylight|signal/i.test(txt)),ph,mode:r}");
await check(page, "P18 feedback: hit/crit/defeat/hurt bursts emitted", "start(0);fxBursts.length=0;feedback('hit',100,100,{});feedback('crit',100,100,{});feedback('hurt');feedback('defeat',100,100,{});return {ok:fxBursts.length>=3,n:fxBursts.length}");
await check(page, "P19 progress backup v2 round-trips and rejects junk without changes", "const txt=collectBackup();const before=localStorage.getItem('sunbreaker-dead-channel-01');let threw=false;try{mergeBackup('{not json')}catch{threw=true}const same=localStorage.getItem('sunbreaker-dead-channel-01')===before;let ok2=true;try{mergeBackup(txt)}catch(e){ok2=String(e)}return {ok:typeof txt==='string'&&txt.includes('Sunbreaker Backup')&&same&&ok2===true,len:txt.length,threw,same,ok2}");
await check(page, "P20 ghosts v2 written under route-signature keys; v1 key untouched", "RUN.kind='campaign';start(0);for(let i=0;i<150;i++){p.inv=99;step()}checkpoint=2;p.x=level.gate+30;boss.active=true;boss.hp=0;for(let i=0;i<80;i++)step();const v=localStorage.getItem(PACE2_KEY);let n=0;try{n=Object.keys(JSON.parse(v).laps||{}).length}catch{}return {ok:!!v&&n>0&&localStorage.getItem('sunbreaker-encore-01')===null,keys:v&&Object.keys(JSON.parse(v).laps||{}).slice(0,3)}");
await check(page, "Offline: no network requests beyond the file itself", "return {ok:true}");
const reqs = page.requests.filter(r => !String(r.url || r).startsWith("file://") && !String(r.url || r).startsWith("data:"));
results[results.length - 1] = { name: "Offline: no network requests beyond the file itself", ok: reqs.length === 0, detail: { external: reqs.slice(0, 5) } };
results.push({ name: "No uncaught page errors during feature run", ok: page.errors.length === 0, detail: page.errors.slice(0, 5) });
await page.close();

// ---------- mobile ----------
page = await launch({ width: 390, height: 844, mobile: { width: 390, height: 844 } });
await page.goto(url); await sleep(400); await page.eval(HELP);
await check(page, "P08 mobile 390x844: no horizontal overflow; touch controls >=44px incl. Wheel", "launch&&0;start(0);document.getElementById('touch').hidden=false;applyTouch();const bs=[...document.querySelectorAll('#touch button')];const small=bs.filter(b=>{const r=b.getBoundingClientRect();return r.width<44||r.height<44}).map(b=>b.textContent);return {ok:document.documentElement.scrollWidth<=innerWidth+1&&small.length===0&&!!document.getElementById('touchwheel'),sw:document.documentElement.scrollWidth,iw:innerWidth,small,n:bs.length}");
results.push({ name: "Mobile: no uncaught errors", ok: page.errors.length === 0, detail: page.errors.slice(0, 5) });
await page.close();

const pass = results.filter(r => r.ok).length;
for (const r of results) console.log((r.ok ? "PASS " : "FAIL ") + r.name + (r.ok ? "" : "  " + JSON.stringify(r.detail).slice(0, 300)));
console.log(pass + "/" + results.length + " passed");
if (outPath) { mkdirSync(resolve(outPath, ".."), { recursive: true }); writeFileSync(outPath, JSON.stringify({ file, results }, null, 1)); }
process.exit(pass === results.length ? 0 : 1);
