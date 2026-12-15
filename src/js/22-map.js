
/* ===== The living Intercept Board (P10): a regional signal map derived from save data, with an
   inspector, restoration links, records and every mode one step away. The original list/grid
   stays as the accessible alternative. */
const REGIONS=[["Foundry Ring",[0,1,2,3,4]],["Pigment Reach",[5,6,7,8,9]],["Tide and Shell",[10,11,12,13,14]],["Live Wire Quarter",[15,16,17,18,19]]];
let mapSel=0;
function mapKind(){return RUN.kind==="blackout"?"blackout":enc.mapPractice?"rehearsal":"campaign"}
function districtState(id,clears=modeClears()){if(id===20&&!finaleUnlocked(clears))return "locked";return clears[id]?"clear":"standby"}
function showMap(){
 clear();stopTheme();if(labState.active)labExit(true);if(RUN.kind!=="blackout")RUN.kind=enc.mapPractice?"rehearsal":"campaign";restorePower();
 mode="map";enc.backupOpen=false;$("ops").hidden=false;$("rushpanel").hidden=true;modeButtons();drawMap();mapOverlay();
}
function mapOverlay(){
 const s=D[mapSel],st=districtState(s.id),k=mapKind();
 const desc=k==="rehearsal"?"Rehearse "+s.boss+" from the boss gate. Nothing in your campaign changes.":k==="blackout"?"Blackout: all twenty powers, remixed enemies and an overdrive boss phase. Original progress is untouched.":"Any district. Any order. Take the boss powers with you.";
 const go=st==="locked"?[["Locked · clear all 20 districts",()=>{}]]:[[k==="rehearsal"?"Rehearse "+s.boss:"Deploy to "+s.name,()=>stageEntry(s.id)]];
 overlay(k==="blackout"?"BLACKOUT":"INTERCEPT",(st==="clear"?"RESTORED · ":"")+s.name.toUpperCase(),desc,[...go,["Inspect on the board",()=>{$("inspect").scrollIntoView({behavior:reduced?"instant":"smooth",block:"start"});$("inspect").querySelector("button")?.focus();}]]);
 if(st==="locked")$("card").querySelector("button").disabled=true;
}
function modeButtons(){
 const k=mapKind();const tab=$("runmode");if(!tab)return;
 tab.setAttribute("aria-pressed",String(k==="rehearsal"));tab.textContent=k==="rehearsal"?"Mode: Boss Rehearsal":"Mode: Campaign";
 const bo=$("blackoutmode");bo.disabled=!blackoutUnlocked();bo.setAttribute("aria-pressed",String(k==="blackout"));bo.textContent=blackoutUnlocked()?(k==="blackout"?"Blackout: On":"New Game Plus: Blackout"):"Blackout · finish the Final Relay";
 const gh=$("ghostmode");gh.setAttribute("aria-pressed",String(enc.ghosts));gh.textContent="Pace Ghosts: "+(enc.ghosts?"On":"Off");
 $("modehint").textContent=k==="rehearsal"?"Start at any available boss gate. Rehearsals don’t award powers, clear stages, or change times.":k==="blackout"?"Blackout keeps its own clears, records and ghosts. Your original campaign stays exactly as it is.":"Clear districts in any order. Each clear restores something elsewhere on the board.";
}
function drawMap(){
 const clears=modeClears(),k=mapKind();cardWatcher?.disconnect();$("progress").textContent=Object.keys(clears).filter(i=>i<20&&clears[i]).length+" / 20"+(k==="blackout"?" · Blackout":"");
 const board=$("board");board.replaceChildren();
 const svg=document.createElementNS("http"+"://www.w3.org/2000/svg","svg");svg.setAttribute("class","links");svg.setAttribute("aria-hidden","true");board.append(svg);
 const nodes=new Map();
 REGIONS.forEach(([name,ids])=>{const col=document.createElement("div");col.className="region";const h=document.createElement("h3");const cleared=ids.filter(i=>clears[i]).length;h.textContent=name+" · "+cleared+"/5";col.append(h);
  for(const id of ids)col.append(node(id));board.append(col);});
 const fin=node(20);fin.classList.add("finale");board.append(fin);
 function node(id){const s=D[id],st=districtState(id,clears),b=document.createElement("button");b.className="node "+st;b.style.setProperty("--ink",artD(s)[5]);b.dataset.district=id;
  const num=document.createElement("span");num.textContent=String(id+1).padStart(2,"0")+" · "+(st==="clear"?"RESTORED":st==="locked"?"LOCKED":"DARK");const nm=document.createElement("b");nm.textContent=s.name;const em=document.createElement("em");em.textContent=s.boss+(clears[id]&&id<20?" · "+s.power:"");
  b.append(num,nm,em);b.setAttribute("aria-pressed",String(id===mapSel));b.setAttribute("aria-label",s.name+", "+(st==="clear"?"restored":st==="locked"?"locked":"not yet cleared")+", boss "+s.boss);
  if(st==="clear"&&!save.seen["lit"+(k==="blackout"?"B":"")+id]&&k!=="rehearsal"){b.classList.add("lighting");save.seen["lit"+(k==="blackout"?"B":"")+id]=true;persist();if(k==="campaign")musicCue("restore");}
  b.onclick=()=>{mapSel=id;drawMap();mapOverlay();$("board").querySelector('[data-district="'+id+'"]')?.focus();};nodes.set(id,b);return b;}
 requestAnimationFrame(()=>{const box=board.getBoundingClientRect();svg.setAttribute("viewBox","0 0 "+Math.round(box.width)+" "+Math.round(box.height));svg.replaceChildren();
  for(const e of RESTORE){if(e.from!==mapSel&&!e.to.includes(mapSel))continue;const a0=nodes.get(e.from);if(!a0)continue;for(const t of e.to){if(t===e.from)continue;const b0=nodes.get(t);if(!b0)continue;const A=a0.getBoundingClientRect(),B=b0.getBoundingClientRect();
   const ln=document.createElementNS("http"+"://www.w3.org/2000/svg","line");ln.setAttribute("x1",A.left-box.left+A.width/2);ln.setAttribute("y1",A.top-box.top+A.height/2);ln.setAttribute("x2",B.left-box.left+B.width/2);ln.setAttribute("y2",B.top-box.top+B.height/2);ln.setAttribute("class",clears[e.from]?"live":"dormant");svg.append(ln);}}});
 drawInspector();
 // Accessible list alternative (Corona grid, extended).
 $("grid").replaceChildren();
 const thumbnail=b=>{let s=D[Number(b.dataset.district)];if(!s)return;const c=document.createElement("canvas");c.className="thumb";c.width=128;c.height=66;c.setAttribute("aria-hidden","true");let cx=c.getContext("2d");cx.imageSmoothingEnabled=false;cx.drawImage(bgLayer(s),240,89,390,202,0,0,128,66);b.prepend(c);};
 cardWatcher=typeof IntersectionObserver==="function"?new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){thumbnail(e.target);cardWatcher.unobserve(e.target);}},{rootMargin:"100px"}):null;
 D.forEach(s=>{const b=document.createElement("button");b.style.setProperty("--ink",artD(s)[5]);const sp=document.createElement("span"),em=document.createElement("em");const st=districtState(s.id,clears);sp.textContent=(s.id+1+"").padStart(2,"0")+" · "+(st==="clear"?"CLEAR":st==="locked"?"LOCKED":"STANDBY");b.append(sp,document.createTextNode(s.name));
  const best=bestFor(s.id,k==="blackout"?"blackout":"campaign");em.textContent=ARENA[s.id][0]+" · "+s.power+(best?" · "+seconds(best.ticks)+" "+best.ranks:"")+(save.best[s.id]&&k!=="blackout"?" · legacy "+save.best[s.id]+"s":"")+(ghostReady(s.id)?" · Ghost":"");b.append(em);b.disabled=st==="locked";b.dataset.district=s.id;b.onclick=()=>{mapSel=s.id;stageEntry(s.id)};$("grid").append(b);if(cardWatcher)cardWatcher.observe(b);else thumbnail(b)});
}
function ghostReady(id){const kind=mapKind()==="blackout"?"blackout":"campaign";return enc.laps.has((kind==="blackout"?"B|":"")+districtSig(id,kind)+"|"+id+":"+(save.assist?1:0))}
function drawInspector(){
 const s=D[mapSel],clears=modeClears(),k=mapKind(),box=$("inspect");box.replaceChildren();
 const h=document.createElement("h3");h.textContent=String(s.id+1).padStart(2,"0")+" · "+s.name;box.append(h);
 const line=(t,cls)=>{const p0=document.createElement("p");if(cls)p0.className=cls;p0.textContent=t;box.append(p0);return p0};
 line("Boss: "+s.boss+" · "+(s.id<20?(clears[s.id]?"Power recovered: ":"Power to take: ")+s.power:"Finale")+" · "+districtState(s.id,clears).toUpperCase());
 if(s.id<20)line(DISTRICTS[s.id].sig,"inspect-sig");
 const gives=restorationOf(s.id);if(gives.length){line("Clearing here restores:","inspect-head");for(const e of gives)line((clears[s.id]?"✓ ":"○ ")+e.text,clears[s.id]?"restore-on":"restore-off");}
 const here=restorationFor(s.id,k==="blackout"?blackoutSave.clears:save.clears).texts;line(here.length?"Active in this district now:":"No restorations active here yet.","inspect-head");for(const t of here)line("✓ "+t,"restore-on");
 const routes=s.id<=20?DISTRICTS[s.id].items.filter(i=>i[0]==="mr").map(i=>i[1]+" ("+i[2].map(x=>D[x].power).join(", ")+")"):[];if(routes.length)line("Mastery route: "+routes.join("; "));
 const best=bestFor(s.id,k==="blackout"?"blackout":"campaign");line(best?"Best: "+seconds(best.ticks)+" · "+rankBadges(best.ranks)+" · "+best.cls:"No record on this route yet.");
 if(save.best[s.id]&&k!=="blackout")line("Corona-route legacy best: "+save.best[s.id]+"s (older layout)","result-legacy");
 line(ghostReady(s.id)?"Pace ghost ready for this route.":"A clean clear records a pace ghost for this route.");
 const row=document.createElement("div");row.className="controls";const btn=(t,fn,dis)=>{const b=document.createElement("button");b.textContent=t;b.onclick=fn;b.disabled=!!dis;row.append(b)};
 const st=districtState(s.id,clears);
 btn(k==="rehearsal"?"Rehearse boss":"Deploy",()=>stageEntry(s.id),st==="locked");
 if(k!=="rehearsal")btn("Rehearse boss",()=>{enc.mapPractice=true;RUN.kind="rehearsal";stageEntry(s.id)},s.id===20&&!finaleUnlocked());
 if(s.id<20)btn("Train "+s.power,()=>labEnter(s.id),!(clears[s.id]||k==="blackout"));
 btn("Archive entry",()=>openArchive("districts",s.id));
 box.append(row);
}
function stageEntry(id){
 const k=mapKind();if(RUN.kind!=="rush"&&RUN.kind!=="lab")RUN.kind=k;
 enc.practice=RUN.kind==="rehearsal"||RUN.kind==="rush";start(id);
 if(shell===document.fullscreenElement||expanded)shell.scrollTop=0;else scrollTo({top:0,behavior:"auto"});
}
function restorePower(){if(RUN.stashPower!==undefined){save.power=RUN.stashPower;delete RUN.stashPower;powerUI();}}
function setBlackout(on){
 if(on&&!blackoutUnlocked())return;
 if(on){RUN.kind="blackout";enc.mapPractice=false;RUN.stashPower=RUN.stashPower??save.power;save.power=blackoutSave.power;}
 else{RUN.kind="campaign";restorePower();}
 powerUI();modeButtons();drawMap();mapOverlay();announce(on?"Blackout selected. Original campaign untouched.":"Original campaign selected.");
}
