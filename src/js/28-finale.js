
/* ===== The Final Relay (P11): an authored relay approach (DISTRICTS[20]) and a four-stage
   Black Sun encounter. Stage 1 borrows recovered bosses' kits with named tells; stage 2 is a
   storm of borrowed patterns over a flooding arena; stages 3-4 are The Black Sun's own flare,
   crown and gravity well. Every recovered power resonates once for bonus damage, but Pulse alone
   is enough. Victory plays a skippable restoration sequence, then summary, credits and routes. */
const FINALE_BORROW=[0,7,12,17,10,9,19,1,3,14,15,4];
const FINALE_LINES=["It wears every stolen signal.","The storm is all twenty districts at once.","Now it speaks with its own light.","Hold the dawn."];
function finalePhases(){
 const clears=modeClears();let own=FINALE_BORROW.filter(k=>clears[k]);if(own.length<4)own=FINALE_BORROW;const b=own.map(k=>"borrow:"+k);
 const f=[PH("Eclipse · Borrowed Light",b.slice(0,6),"anchor",{arena:"eclipse",rec:66}),
  PH("Corona Storm",[...b.slice(6,10).concat(b.slice(0,Math.max(0,4-b.slice(6,10).length))),"ring"],"hover",{at:.74,arena:"flood",rec:62}),
  PH("The Black Sun",["flare","crown","well","dive"],"edge",{at:.48,arena:"gravity",rec:64,armor:true,open:42}),
  PH("Last Light",["flare","crown","beam","flare"],"hover",{at:.2,arena:"dawn",rec:60,open:46})];
 return RUN.kind==="blackout"?[...f,PH("Blackout Overdrive",["flare","crown","borrow:19"],"edge",{at:.1,rec:58})]:f;
}
let finaleSequenceShown=false;
function finaleBegin(){boss.resonance=new Set();label("THE BLACK SUN RISES",level.gate+130,58,"#ffd9a0",110);announce("The Black Sun. "+FINALE_LINES[0]);}
function finalePhase(i){const t=FINALE_LINES[i];if(t){label(t.toUpperCase(),level.gate+130,82,"#ffe7a8",100);announce(t);}}
function finaleDone(){return true}
function finaleResonance(s){
 if(d.id!==20||!boss.resonance||!s||!Number.isInteger(s.id)||s.id<0||s.id>19||boss.resonance.has(s.id))return 0;
 boss.resonance.add(s.id);label("RESONANCE · "+D[s.id].power.toUpperCase()+" ("+boss.resonance.size+")",boss.x+20,boss.y-18,D[s.id].light,60);return 2;
}
let endingTimers=[];
function finaleSequence(){
 finaleSequenceShown=true;endingTimers.forEach(clearTimeout);endingTimers=[];
 const card=$("card"),cover=$("cover");cover.hidden=false;$("pause").hidden=true;$("touch").hidden=true;$("runbar").hidden=true;card.replaceChildren();card.style.display="contents";
 const box=document.createElement("section");box.className="loadout ending";const h=document.createElement("h2");h.textContent="DAWN RETURNS";
 const p1=document.createElement("p");p1.textContent="The Dawn Engine turns. One by one, the districts come back on the air.";
 const list=document.createElement("ol");list.className="ending-list";
 D.slice(0,20).forEach(s=>{const li=document.createElement("li");li.textContent=s.name+" — "+ARENA[s.id][0];li.style.setProperty("--ink",artD(s)[5]);list.append(li);});
 const sum=document.createElement("p");sum.className="result-detail";const rec=lastResult?.rec;sum.textContent="Final Relay: "+seconds(stageTime)+" · "+deaths+" retries · "+enc.damages+" hits taken"+(rec?" · "+rankBadges(rec.ranks):"")+" · Resonances "+(boss.resonance?boss.resonance.size:0)+"/20";
 const credits=document.createElement("p");credits.className="ending-credits";credits.textContent="SUNBREAKER: DEAD CHANNEL — design, code, art and music generated procedurally in one offline file. Corona foundation, Dead Channel upgrade. Thank you for bringing the morning back.";
 const row=document.createElement("div");row.className="controls";
 const btn=(t,fn)=>{const b=document.createElement("button");b.textContent=t;b.onclick=()=>{endingTimers.forEach(clearTimeout);fn();};row.append(b);return b};
 const skip=btn("Skip to the end",()=>{list.querySelectorAll("li").forEach(li=>li.classList.add("lit"));skip.remove();});
 btn("Open the archive",()=>{showMap();openArchive("records");});
 btn(RUN.kind==="blackout"?"Original campaign":"Begin Blackout (New Game Plus)",()=>{showMap();setBlackout(RUN.kind!=="blackout");});
 btn("Replay the Final Relay",()=>stageEntry(20));btn("Intercept board",showMap);
 box.append(h,p1,list,sum,credits,row);card.append(box);row.querySelector("button")?.focus();
 const items=[...list.children];
 if(reduced||S().skipCutscenes||lowStim()){items.forEach(li=>li.classList.add("lit"));skip.remove();}
 else items.forEach((li,i)=>endingTimers.push(setTimeout(()=>{li.classList.add("lit");if(i%5===4)musicCue("restore");if(i===items.length-1)skip.remove();},400+i*260)));
}
