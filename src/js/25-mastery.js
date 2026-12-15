
/* ===== District mastery (P16): transparent per-criterion ranks (speed, clean, precision,
   traversal), sector splits and personal-best deltas, all from authoritative ticks. Records are
   keyed by mode | ruleset | route signature | assist | run class, so assisted, retried and
   mixed runs never compete with clean ones, and Corona-era times stay as labelled legacy. */
const runStats={fired:0,hits:0,synergies:0};
function runStatsReset(){runStats.fired=0;runStats.hits=0;runStats.synergies=0;}
function parTicks(L){return Math.round(L.gate/2.1)+1500}
function rankRun(st){
 // st: {ticks, par, dmg, fired, hits, mastery (0/1), routeEntered (0/1), cache (0/1)}
 const sp=st.ticks<=st.par?"S":st.ticks<=st.par*1.25?"A":st.ticks<=st.par*1.6?"B":"C";
 const cl=st.dmg===0?"S":st.dmg<=2?"A":st.dmg<=5?"B":"C";
 const acc=st.fired>0?Math.min(1,st.hits/st.fired):0;
 const pr=st.fired<8?(st.hits>=st.fired*.5?"A":"B"):acc>=.6?"S":acc>=.45?"A":acc>=.3?"B":"C";
 const tr=st.mastery?"S":st.routeEntered?"A":st.cache?"B":"C";
 return {ranks:sp+cl+pr+tr,acc};
}
function classifyRun(o){return o.mixed?"mixed":o.retries>0?"retried":o.assist?"assisted":"clean"}
function masteryStore(){return RUN.kind==="blackout"?blackoutSave.mastery:save.mastery}
function masteryKeyFor(cls,sig=level.sig){return recordKey(RUN.kind==="blackout"?"blackout":"campaign",sig,save.assist)+"|"+(cls==="assisted"?"clean":cls)}
let lastResult=null;
function finishRun(){
 const splits=[...world.splits,stageTime].slice(0,8);
 const cls=classifyRun({mixed:enc.mixedAssist,retries:deaths,assist:save.assist});
 const r=rankRun({ticks:stageTime,par:parTicks(level),dmg:enc.damages,fired:runStats.fired,hits:runStats.hits,mastery:world.routesTaken>0?1:0,routeEntered:world.routeNames.size>0?1:0,cache:level.routes.some(q=>q.taken)?1:0});
 const store=masteryStore(),key=masteryKeyFor(cls),prev=store[key]||null;
 const rec={ticks:stageTime,dmg:enc.damages,retries:deaths,acc:+r.acc.toFixed(3),routes:world.routesTaken,splits,ranks:r.ranks,cls};
 let better=false;
 if(!prev||stageTime<prev.ticks){store[key]={...rec,bestDmg:Math.min(prev?.bestDmg??99,enc.damages),bestAcc:Math.max(prev?.bestAcc??0,rec.acc),bestRoutes:Math.max(prev?.bestRoutes??0,rec.routes)};better=true;}
 else{prev.bestDmg=Math.min(prev.bestDmg??99,enc.damages);prev.bestAcc=Math.max(prev.bestAcc??0,rec.acc);prev.bestRoutes=Math.max(prev.bestRoutes??0,rec.routes);}
 const deltas=prev?splits.map((t,i)=>prev.splits[i]!=null?t-prev.splits[i]:null):[];
 lastResult={rec,prev,better,deltas,cls,key};return lastResult;
}
function bestFor(id,kind="campaign"){
 // Best new-route record for a district across run classes of the current assist setting.
 const store=kind==="blackout"?blackoutSave.mastery:save.mastery;const sig=districtSig(id,kind);let best=null;
 for(const cls of ["clean","retried","mixed"]){const r=store[recordKey(kind,sig,save.assist)+"|"+cls];if(r&&(!best||r.ticks<best.ticks))best={...r};}
 return best;
}
const sigCache=new Map();
function districtSig(id,kind="campaign"){const clears=kind==="blackout"?blackoutSave.clears:save.clears;const k=id+"|"+kind+"|"+JSON.stringify(clears);if(!sigCache.has(k)){if(sigCache.size>200)sigCache.clear();sigCache.set(k,buildLevel(D[id],{clears,blackout:kind==="blackout"}).sig);}return sigCache.get(k)}
function rankBadges(ranks){const names=["Speed","Clean","Precision","Traversal"];return ranks.split("").map((c,i)=>names[i]+" "+c).join(" · ")}
function clearResult(){
 const fin=d.id===20;
 if(RUN.kind==="rehearsal"||RUN.kind==="lab"){overlay("REHEARSED","PRACTICE ONLY",d.boss+" defeated. Campaign progress and records unchanged.",[["Run it again",()=>stageEntry(d.id)],["Stage select",showMap]]);return;}
 if(RUN.kind==="rush")return;
 if(fin&&RUN.kind==="campaign"&&!finaleSequenceShown){finaleSequence();return;}
 const R0=lastResult;const clears=modeClears();
 const n=fin?0:D.slice(0,20).find(x=>!clears[x.id])?.id??20;
 const pace=enc.best?(enc.best.delta?" · New ghost by "+seconds(enc.best.delta):" · Pace ghost saved"):"";
 const stats=seconds(stageTime)+" · "+deaths+" "+(deaths===1?"retry":"retries")+" · "+enc.damages+" hits taken · "+enc.powers+" power uses"+pace;
 overlay(fin?"DAWN RETURNS":"SIGNAL STOLEN",fin?(RUN.kind==="blackout"?"BLACKOUT CLEARED":"CAMPAIGN COMPLETE"):d.power.toUpperCase(),stats,
 [[fin?"Stage select":"Next signal",fin?showMap:()=>stageEntry(n)],["Replay stage",()=>stageEntry(d.id)],["Intercept board",showMap]]);
 const card=$("card"),firstBtn=card.querySelector("button");
 const add=(cls,text)=>{const el=document.createElement("p");el.className=cls;el.textContent=text;card.insertBefore(el,firstBtn);return el};
 if(R0){add("result-ranks",rankBadges(R0.rec.ranks)+" · "+({clean:"Clean run",assisted:"Assisted run",retried:"Retried run",mixed:"Mixed assist run"})[R0.cls]+(R0.better?" · New record":""));
  if(R0.rec.splits.length>1)add("result-detail","Splits "+R0.rec.splits.map((t,i)=>seconds(t)+(R0.deltas[i]!=null?" ("+(R0.deltas[i]<=0?"−":"+")+seconds(Math.abs(R0.deltas[i]))+")":"")).join(" · "));
  if(world.routesTaken)add("result-detail","Mastery route: "+[...world.routeNames].join(", "));}
 if(!fin)add("result-detail",d.desc);
 if(RUN.kind==="campaign"&&enc.firstClear&&!fin){const eff=restorationOf(d.id);for(const e of eff)add("result-restore","Restored · "+e.text);}
 if(save.best[d.id]&&RUN.kind==="campaign")add("result-legacy","Corona-route legacy best: "+save.best[d.id]+"s (older layout, kept for reference)");
}
