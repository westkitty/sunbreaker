
/* ===== Dead Channel runtime: ruleset, run modes, save schema v2, migration (P20/P03/P16) =====
   Campaign progress keeps the original storage key. Old fields are never deleted: Corona best
   times stay in save.best as labelled legacy records and v1 ghosts stay in their original key. */
const RULESET="dc2", SAVE_SCHEMA=2, ROUTE_EPOCH="dc2-r1";
const RUN={kind:"campaign",rush:null,blackout:false,lab:false};
const MODE_LABEL={campaign:"Campaign",rehearsal:"Boss Rehearsal",lab:"Signal Laboratory",rush:"Boss Rush · Dead Frequency",blackout:"Blackout"};
const DEFAULT_SETTINGS=Object.freeze({master:.8,music:.6,sfx:.8,lowStim:false,haptics:true,touchSize:1,touchOpacity:.92,touchLeft:false,touchRaise:0,deadzone:.24,padMap:null,keyMap:null,effects:1,skipCutscenes:false,practiceTips:true});
const BLACKOUT_KEY="sunbreaker-blackout-01", RUSH_KEY="sunbreaker-rush-01";
let storageOK=true;
function readJSON(key){try{const v=localStorage.getItem(key);return v?JSON.parse(v):null}catch{storageOK=false;return null}}
function writeJSON(key,obj){try{localStorage.setItem(key,JSON.stringify(obj));return true}catch{storageOK=false;return false}}
const num=(v,lo,hi,dflt)=>typeof v==="number"&&Number.isFinite(v)?clamp(v,lo,hi):dflt;
function cleanSettings(s){
 const o={...DEFAULT_SETTINGS};if(!s||typeof s!=="object"||Array.isArray(s))return o;
 for(const k of ["master","music","sfx"])o[k]=num(s[k],0,1,o[k]);
 o.touchSize=num(s.touchSize,.75,1.5,o.touchSize);o.touchOpacity=num(s.touchOpacity,.35,1,o.touchOpacity);o.touchRaise=num(s.touchRaise,0,120,o.touchRaise);
 o.deadzone=num(s.deadzone,.05,.6,o.deadzone);o.effects=num(s.effects,0,2,o.effects);
 for(const k of ["lowStim","haptics","touchLeft","skipCutscenes","practiceTips"])if(typeof s[k]==="boolean")o[k]=s[k];
 o.padMap=cleanMap(s.padMap,v=>Number.isInteger(v)&&v>=0&&v<20);o.keyMap=cleanMap(s.keyMap,v=>typeof v==="string"&&/^[A-Za-z0-9]{2,20}$/.test(v));
 return o;
}
const ACTIONS=["left","right","down","jump","fire","dash","power","cycle","wheel","pause"];
function cleanMap(m,ok){if(!m||typeof m!=="object"||Array.isArray(m))return null;const o={};for(const a of ACTIONS)if(ok(m[a]))o[a]=m[a];return Object.keys(o).length?o:null;}
function cleanFavorites(f){const o=[null,null,null,null];if(Array.isArray(f))for(let i=0;i<4;i++)if(Number.isInteger(f[i])&&f[i]>=-1&&f[i]<20)o[i]=f[i];return o;}
function cleanMastery(m){
 const o={};if(!m||typeof m!=="object"||Array.isArray(m))return o;
 for(const [k,v] of Object.entries(m)){
  if(typeof k!=="string"||k.length>80||!v||typeof v!=="object")continue;
  if(!intRange(v.ticks,1,10000000))continue;
  const r={ticks:v.ticks,dmg:intRange(v.dmg,0,9999)?v.dmg:0,retries:intRange(v.retries,0,9999)?v.retries:0,acc:num(v.acc,0,1,0),routes:intRange(v.routes,0,99)?v.routes:0,
   splits:Array.isArray(v.splits)?v.splits.filter(x=>intRange(x,0,10000000)).slice(0,8):[],ranks:typeof v.ranks==="string"&&/^[SABC]{4}$/.test(v.ranks)?v.ranks:"CCCC",cls:["clean","assisted","retried","mixed"].includes(v.cls)?v.cls:"clean"};
  for(const c of ["bestDmg","bestAcc","bestRoutes"])if(typeof v[c]==="number")r[c]=v[c];
  o[k]=r;
 }
 return o;
}
function migrateSave(s){
 // v1 (Corona) saves: {clears,best,audio,assist,power,fx}. Keep every field; add v2 fields.
 const fromV1=!s.schema;
 s.schema=SAVE_SCHEMA;s.settings=cleanSettings(s.settings);s.favorites=cleanFavorites(s.favorites);s.mastery=cleanMastery(s.mastery);
 if(fromV1||!s.legacy||typeof s.legacy!=="object")s.legacy={route:"corona-1",note:"Corona-route times. Not comparable with Dead Channel routes.",migrated:true};
 if(!s.seen||typeof s.seen!=="object"||Array.isArray(s.seen))s.seen={};
 if(!intRange(s.endings,0,99999))s.endings=0;
 return s;
}
migrateSave(save);
function S(){return save.settings}
/* --- Blackout and Boss Rush keep their own records; they can never write campaign data. --- */
function cleanBlackout(o){const b={schema:1,clears:{},mastery:{},power:-1};if(!o||typeof o!=="object")return b;
 if(o.clears&&typeof o.clears==="object")for(let i=0;i<=20;i++)if(o.clears[i]===true)b.clears[i]=true;
 if(b.clears[20]&&Object.keys(b.clears).length<21)delete b.clears[20];
 b.mastery=cleanMastery(o.mastery);if(Number.isInteger(o.power)&&o.power>=-1&&o.power<20)b.power=o.power;return b;}
function cleanRush(o){const r={schema:1,records:{}};if(!o||typeof o!=="object"||!o.records||typeof o.records!=="object")return r;
 for(const [k,v] of Object.entries(o.records))if(typeof k==="string"&&k.length<200&&v&&intRange(v.ticks,1,100000000)&&intRange(v.rounds,1,21))r.records[k]={ticks:v.ticks,rounds:v.rounds,hp:intRange(v.hp,0,10)?v.hp:0};return r;}
let blackoutSave=cleanBlackout(readJSON(BLACKOUT_KEY)), rushSave=cleanRush(readJSON(RUSH_KEY));
function persistBlackout(){writeJSON(BLACKOUT_KEY,blackoutSave)}
function persistRush(){writeJSON(RUSH_KEY,rushSave)}
/* --- Progress views. "Campaign" means the original campaign; Blackout has a parallel view. --- */
function campaignClears(){return save.clears}
function modeClears(){return RUN.kind==="blackout"?blackoutSave.clears:save.clears}
function finaleUnlocked(clears=save.clears){for(let i=0;i<20;i++)if(!clears[i])return false;return true}
function blackoutUnlocked(){return save.clears[20]===true}
/* Powers usable in the current run. Laboratory previews are labelled and never persisted. */
function powersFor(kind=RUN.kind){
 if(kind==="blackout")return [-1,...Array.from({length:20},(_,i)=>i)];
 if(kind==="lab"&&labState.preview)return [-1,...Array.from({length:20},(_,i)=>i)];
 return available();
}
function recordKey(kind,sig,assist){return kind+"|"+RULESET+"|"+sig+"|a"+(assist?1:0)}
function fnv(str){let h=2166136261>>>0;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h.toString(36)}
const labState={preview:false,active:false,demo:null};
