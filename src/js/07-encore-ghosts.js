const SIGNAL_TELLS=[
 ["FRACTURE","Leave the marked deck",0],
 ["BANK FIRE","The shot will come back",1],
 ["CHARGE","Jump across the rush",2],
 ["ORBIT SWING","Watch the descent",3],
 ["PILE DRIVE","Jump the landing shock",4],
 ["INK ARC","Move after the shot rises",5],
 ["RETURN SHOT","Keep moving as it tracks",6],
 ["BASS WAVE","Clear the low blast",7],
 ["KILN EMBERS","Leave the marked floor",8],
 ["GRAVITY DROP","Move out from under him",9],
 ["DOUBLE SURGE","Find the gap between crests",10],
 ["SHELL UP","Charge through the guard",11],
 ["FALLING DEBRIS","Move past the warning stripe",12],
 ["DELAYED SHOT","The first firing lane repeats",13],
 ["ICE FAN","Watch the spread on descent",14],
 ["LIVE RAIL","Leave the horizontal lane",15],
 ["LOWER BREACH","Move off the marked panel",16],
 ["RUSH","Break its line with a jump",17],
 ["BOUNCE SHOT","Watch the second bounce",18],
 ["SIGNAL SWITCH","Hold a dash for the follow-up",19],
 ["BLACK SUN","Read the next borrowed attack",0]
];
const enc={practice:false,mapPractice:false,ghosts:true,laps:new Map(),samples:[],damages:0,powers:0,sig:null,best:null,traceTimer:0,trail:[],cue:null,backupOpen:false,pointers:new Set(),returnMap:false};
const PACE_KEY="sunbreaker-encore-01", LIMIT=1500, STRIDE=6;
const validId=i=>Number.isInteger(i)&&i>=0&&i<D.length;
const intRange=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi;
function decodeLap(record){
 if(!record||!intRange(record.ticks,1,LIMIT*STRIDE)||typeof record.data!=="string"||record.data.length>LIMIT*6||record.data.length%4!==0)return null;
 try{
  const text=atob(record.data);if(text.length%4||text.length<8||text.length>LIMIT*4)return null;
  if(Math.abs(text.length/4-Math.floor(record.ticks/STRIDE))>2)return null;
  let frames=[];
  for(let i=0;i<text.length;i+=4){const x=(text.charCodeAt(i)|text.charCodeAt(i+1)<<8)/4, y=text.charCodeAt(i+2)-30, f=text.charCodeAt(i+3);
   if(x>2300||y<-30||y>225||f>7)return null;frames.push({x,y,f});}
  return {frames,ticks:record.ticks,data:record.data};
 }catch{return null;}
}
function encodeLap(a,ticks){
 let text="";
 for(const [x,y,f] of a){
  let q=clamp(Math.round(x*4),0,9200);
  text+=String.fromCharCode(q&255,q>>8,clamp(Math.round(y)+30,0,255),f&7);
 }
 return {data:btoa(text),ticks};
}
function parseEnc(o){
 const next=new Map();if(!o||typeof o!=="object"||Array.isArray(o))return next;
 for(let i=0;i<D.length;i++)for(let j=0;j<2;j++){
  const k=i+":"+j,x=decodeLap(o[k]);if(x)next.set(k,x);
 }return next;
}
function loadEnc(){
 try{const o=JSON.parse(localStorage.getItem(PACE_KEY));if(o&&o.v===1){enc.ghosts=o.ghosts!==false;enc.laps=parseEnc(o.laps);}}catch{}
}
function exportLaps(){
 const all=[...enc.laps.entries()].sort((a,b)=>a[0].localeCompare(b[0]));return Object.fromEntries(all.map(([k,v])=>[k,{ticks:v.ticks,data:v.data}]));
}
function saveEnc(){
 try{const all=JSON.stringify({v:1,ghosts:enc.ghosts,laps:exportLaps()});if(all.length<370000)localStorage.setItem(PACE_KEY,all);}catch{}
}
function runKey(s){return s.id+":"+(save.assist?1:0);}
function seconds(n){return (n/60).toFixed(2)+"s";}
function resetTake(keep){
 if(!keep){enc.takeKey=runKey(d);enc.mixedAssist=false;enc.samples=[];enc.damages=0;enc.powers=0;enc.traceTimer=0;enc.best=null;}
 enc.trail.length=0;enc.cue=null;enc.sig=null;
 if(enc.practice&&!keep){
   checkpoint=2; p.x=level.gate+29;p.y=floor-p.h;p.vy=0;cam=clamp(p.x-117,0,level.end-W+34);
 }
 if(keep&&deaths>0)enc.samples.length=0;
 enc.traceTimer=enc.practice||deaths?0:enc.traceTimer;
 $("runflag").textContent=enc.practice?"Rehearsal · progress unchanged":"Campaign";
 $("runsnap").textContent=enc.practice?"Practice begins at the boss gate.":enc.laps.has(runKey(d))?"Personal ghost ready.":"A clean clear records a pace ghost.";
 if(mode==="play")$("runbar").hidden=false;
}
function markRun(){
 if(enc.takeKey!==runKey(d)){enc.mixedAssist=true;enc.samples.length=0;}
 if(enc.practice||enc.mixedAssist||deaths||enc.samples.length>=LIMIT||stageTime%STRIDE!==0)return;
 const f=(p.dir<0?1:0)|(p.dash?2:0)|(p.on?4:0);enc.samples.push([p.x,p.y,f]);
}
function bankRun(){
 if(enc.practice||enc.mixedAssist||enc.takeKey!==runKey(d))return;
 const k=enc.takeKey, before=enc.laps.get(k);
 if(!deaths&&stageTime<LIMIT*STRIDE&&enc.samples.length>=2&&(!before||stageTime<before.ticks)){
  const snap=encodeLap(enc.samples,stageTime);const dec=decodeLap(snap);
  if(dec){enc.laps.set(k,dec);saveEnc();enc.best=before?{delta:before.ticks-stageTime}:{};}
 }
}
function stageEntry(id){enc.practice=enc.mapPractice;start(id);if(shell===document.fullscreenElement||expanded)shell.scrollTop=0;else scrollTo({top:0,behavior:"auto"});}
function modeButtons(){
 const tab=$("runmode");if(!tab)return;
 tab.setAttribute("aria-pressed",String(enc.mapPractice));tab.textContent=enc.mapPractice?"Mode: Boss Rehearsal":"Mode: Campaign";
 const gh=$("ghostmode");gh.setAttribute("aria-pressed",String(enc.ghosts));gh.textContent="Pace Ghosts: "+(enc.ghosts?"On":"Off");
 $("modehint").textContent=enc.mapPractice?"Start at any available boss gate. Rehearsals don’t award powers, clear stages, or change times.":"Clear districts in any order. A no-retry clear saves your fastest route for the current Assist setting.";
}
function clearResult(){
 const fin=d.id===20;if(enc.practice){overlay("REHEARSED","PRACTICE ONLY",d.boss+" defeated. Campaign progress and records unchanged.",[["Run it again",()=>start(d.id)],["Stage select",showMap]]);return;}
 const n=fin?0:D.slice(0,20).find(x=>!save.clears[x.id])?.id??20;
 const pace=enc.best?(enc.best.delta?" · New ghost by "+seconds(enc.best.delta):" · Pace ghost saved"):"";
 const stats=seconds(stageTime)+" · "+deaths+" "+(deaths===1?"retry":"retries")+" · "+enc.damages+" hits taken · "+enc.powers+" power uses"+pace;
 overlay(fin?"DAWN RETURNS":"SIGNAL STOLEN",fin?"CAMPAIGN COMPLETE":d.power.toUpperCase(),stats,
 [[fin?"Stage select":"Next signal",fin?showMap:()=>{enc.practice=false;start(n)}],["Replay stage",()=>start(d.id)],["Intercept board",showMap]]);
 if(!fin){const pass=document.createElement("p");pass.className="result-detail";pass.textContent=d.desc;$("card").insertBefore(pass,$("card").querySelector("button"));}
}
function showBackup(){
 if(mode!=="map"||enc.backupOpen)return;
 enc.backupOpen=true;menuBackup();
}
function collectBackup(){
 const clears={},best={};
 for(let i=0;i<21;i++){if(save.clears[i])clears[i]=true;if(intRange(save.best[i],1,999999))best[i]=save.best[i];}
 return JSON.stringify({format:"Sunbreaker Backup",version:1,clears,best,power:save.power,laps:exportLaps()});
}
function mergeBackup(text){
 if(typeof text!=="string"||text.length>380000||text.length<20)return null;
 let o;try{o=JSON.parse(text)}catch{return null;}
 if(o?.format!=="Sunbreaker Backup"||o?.version!==1||!o.clears||!o.best||Array.isArray(o.clears)||Array.isArray(o.best))return null;
 const incoming=[];
 for(let i=0;i<=20;i++)if(o.clears[i]===true)incoming.push(i);
 if(incoming.includes(20)&&incoming.length<21)return null;
 const laps=parseEnc(o.laps);let count=0;
 for(const i of incoming){if(!save.clears[i])count++;save.clears[i]=true;
   if(intRange(o.best[i],1,999999))save.best[i]=Math.min(save.best[i]||Infinity,o.best[i]);}
 for(const [k,lap] of laps){if(!save.clears[Number(k.split(":")[0])])continue;const current=enc.laps.get(k);if(!current||lap.ticks<current.ticks)enc.laps.set(k,lap);}
 if(validId(o.power)&&o.power<20&&save.clears[o.power]&&save.power<0)save.power=o.power;
 persist();saveEnc();return count;
}
function menuBackup(){
 const cover=$("cover"),card=$("card");cover.hidden=false;card.replaceChildren();card.style.display="contents";
 const box=document.createElement("section");box.className="loadout backup";
 const h=document.createElement("h2");h.textContent="Progress backup";
 const intro=document.createElement("p");intro.textContent="Download a backup before moving the game to another file or browser. Import only adds clears and faster records.";
 const actions=document.createElement("div");actions.className="controls";
 const exportB=document.createElement("button"),importB=document.createElement("button"),back=document.createElement("button"), file=document.createElement("input"),echo=document.createElement("p");
 exportB.textContent="Download backup";importB.textContent="Import backup";back.textContent="Back";file.type="file";file.accept=".json,application/json";file.hidden=true;echo.setAttribute("role","status");
 exportB.onclick=()=>{let url=URL.createObjectURL(new Blob([collectBackup()],{type:"application/json"}));let link=document.createElement("a");link.href=url;link.download="sunbreaker-progress.json";document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),6000);echo.textContent="Backup prepared."};
 importB.onclick=()=>file.click();
 file.onchange=async()=>{const f=file.files?.[0];if(!f)return;let n=null;try{if(f.size<380000)n=mergeBackup(await f.text());}catch{}file.value="";if(n===null){echo.textContent="That isn’t a valid Sunbreaker backup. Nothing changed.";return;}echo.textContent=n+" new stage clears added. Faster records kept.";drawMap();powerUI();};
 back.onclick=()=>{enc.backupOpen=false;showMap();}; actions.append(exportB,importB,back,file);box.append(h,intro,actions,echo);card.append(box);back.focus();
}
function trailPose(){
 const q=enc.laps.get(runKey(d));if(!enc.ghosts||!q||deaths||enc.practice||enc.mixedAssist||enc.takeKey!==runKey(d)||stageTime<STRIDE||stageTime>q.ticks)return null;
 const h=stageTime/STRIDE-1, i=Math.floor(h), f=q.frames[i];if(!f)return null;
 const n=q.frames[i+1]||f, z=h-i;
 return {x:f.x+(n.x-f.x)*z,y:f.y+(n.y-f.y)*z,f:f.f};
}
function drawPace(){
 const f=trailPose();if(!f)return;const x=f.x-cam,y=f.y;
 if(x<-17||x>W+17||p.hp===0||dist(f.x,f.y,p.x,p.y)<20)return;
 g.save();g.globalAlpha=.66;const h="#a1f5ed", dim="#497d93", dir=f.f&1?-1:1;
 poly(g,dim,[x-1,y+7,x+3,y+3,x+8,y+3,x+11,y+6,x+10,y+12,x+13,y+15,x+8,y+18,x+3,y+18,x+1,y+14]);
 traced(g,h,[x+1,y+12,x+1,y+7,x+3,y+4,x+8,y+4,x+11,y+6,x+10,y+12],.7);
 pix(g,x+(dir<0?2:7),y+7,3,1,h);pix(g,x+2,y-2,8,.75,dim);
 if(f.f&2){pix(g,x-dir*8,y+10,10,1,dim);pix(g,x-dir*13,y+9,8,.6,h);}g.restore();
}
function armTell(){
 const i=d.mode===20?[0,7,12,17,10,9,19][(boss.n+1)%7]:d.mode===19?[3,7,4,15,1][(boss.n+1)%5]:d.mode;
 enc.cue=SIGNAL_TELLS[i]||SIGNAL_TELLS[d.id];
}
function renderTell(){
 if(!boss.active||boss.hp<=0||boss.phase!=="warn"||!enc.cue)return;
 const [word,hint,id]=enc.cue,A=art[id]||artD(d), base=235,x=230, y=32;
 g.save();pix(g,x,y,145,19,"#13172be6");pix(g,x,y,145,.7,A[4]);sigil(id,x+6,y+6,.7,A[5]);
 g.textAlign="left";g.font="700 7px system-ui";g.fillStyle="#fff1d8";g.fillText(word,base+10,y+8);
 g.font="500 5.5px system-ui";g.fillStyle="#ded7e8";g.fillText(hint,base+10,y+15.2);
 const h=clamp(boss.timer/50,0,1);pix(g,x+2,y+17.5,141,1,"#55516d");pix(g,x+2,y+17.5,141*(1-h),1,A[5]);g.restore();
}
function actionBeat(kind,x,y,col){
 if(isLite()&&kind==="step")return;
 if(enc.trail.length>=27)enc.trail.shift();
 enc.trail.push({kind,x,y,col,a:0,t:kind==="weak"?27:kind==="guard"?18:kind==="dash"?14:kind==="step"?8:20,dir:p?.dir||1});
}
function tickEncore(){
 for(let i=enc.trail.length-1;i>=0;i--)if(++enc.trail[i].a>=enc.trail[i].t)enc.trail.splice(i,1);
}
function drawEncore(){
 for(const e of enc.trail){
  let x=e.x-cam,y=e.y,a=e.a/e.t;if(x<-30||x>W+30)continue;
  let z=1-(1-a)**3;g.save();g.globalAlpha=(1-a)*.79;
  if(e.kind==="dash"||e.kind==="step"){
    let w=3+z*(e.kind==="dash"?13:6);
    traced(g,e.col,[x-e.dir*w,y+2,x-e.dir*w*.4,y,x,y-1],e.kind==="dash"?1.05:.65);
    if(!isLite())pix(g,x-e.dir*w*.52,y+2,w*.35,.5,e.col);
  }else if(e.kind==="guard"){
    let v=3+z*6;traced(g,e.col,[x-v,y-v,x-v-3,y,x-v,y+v],1.2);traced(g,e.col,[x+v,y-v,x+v+3,y,x+v,y+v],1.2);
  }else if(e.kind==="weak"){
    const v=3+z*8;poly(g,e.col,[x-v,y-.6,x-.8,y-.6,x,y-v,x+.8,y-.6,x+v,y,x+.8,y+.6,x,y+v,x-.8,y+.6]);
  }else{
    let v=4+z*12;ellipse(g,x,y,v,v*.45,e.col,.85);pix(g,x-v*.5,y-1,2,.8,e.col);
  }
  g.restore();
 }
}

