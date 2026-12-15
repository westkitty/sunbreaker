
/* ===== Signal Laboratory (P08). A dedicated training floor: regenerating targets, a projectile
   emitter, breakable blocks, hooks and rails, thin floors, springs and safe landings. Nothing in
   the lab writes progress: no clears, powers, records, ghosts or synergy discoveries. ===== */
FAMILIES.D={base:0,hp:3,name:"Training target"};FAMILIES.E={base:3,hp:99,name:"Emitter"};FAMILIES.B={base:3,hp:5,name:"Breakable block"};
function buildLabLevel(){
 const L={ford:[],platforms:[],props:[],drops:[],routes:[],enemy:[],hazards:[],zones:[],springs:[],landmarks:[],sectors:[],mastery:[],gaps:[],restore:{tags:new Set(),calm:new Set(),texts:[]},arena:null,blackout:false,sig:"lab",lab:true};
 const run=(x,w,h=0)=>L.ford.push({x,y:floor-12*h,w,h:90,main:true,tile:L.ford.length,carry:0});
 run(0,330);run(380,200);run(630,260);run(940,90,2);run(1080,320);run(1450,330);
 L.landmarks.push({x:30,y:floor,name:"Target range"},{x:400,y:floor,name:"Hook and rail gap"},{x:660,y:floor,name:"Emitter bay"},{x:1100,y:floor,name:"Phase floors"},{x:1470,y:floor,name:"Landing field"});
 for(const x of [150,210,270])L.enemy.push({x,y:floor-23,ground:floor,min:x-2,max:x+17,type:0,family:"D"});
 L.props.push({x:355,y:floor-76,wx:330,w:50,top:floor},{x:605,y:floor-80,wx:580,w:50,top:floor},{x:915,y:floor-90,wx:890,w:50,top:floor});
 L.enemy.push({x:820,y:floor-23,ground:floor,min:818,max:836,type:3,family:"E"},{x:700,y:floor-23,ground:floor,min:698,max:716,type:3,family:"B"});
 L.platforms.push({x:1120,y:floor-40,w:120,h:8,one:true,thin:true},{x:1260,y:floor-70,w:90,h:8,one:true,thin:true},{x:1290,y:floor-40,w:40,h:8,one:true});
 L.enemy.push({x:1180,y:floor-63,ground:floor-40,min:1178,max:1196,type:0,family:"D"});
 L.springs.push({x:1500,y:floor-4,w:16,h:4,t:0});L.platforms.push({x:1560,y:floor-80,w:70,h:8,one:true},{x:1660,y:floor-110,w:60,h:8,one:true});
 L.gate=99999;L.end=1780;L.w=1790;L.mid=20;return L;
}
const labGoals={hits:{},syn:{}};
function labEnter(powerId){
 if(RUN.kind!=="lab"){RUN.labFrom=RUN.kind==="blackout"?"blackout":"campaign";RUN.stashPower=RUN.stashPower??save.power;}
 RUN.kind="lab";labState.active=true;enc.practice=false;$("ops").hidden=true;
 if(Number.isInteger(powerId)&&powersFor().includes(powerId))save.power=powerId;
 start(Number.isInteger(powerId)?powerId:0);labPanel();
}
function labExit(silent){labState.active=false;labState.preview=false;$("labpanel").hidden=true;RUN.kind=RUN.labFrom==="blackout"?"blackout":"campaign";if(RUN.kind==="blackout")save.power=blackoutSave.power;else restorePower();if(!silent)showMap();}
function labReset(){start(d.id);label("LAB RESET",p.x+40,p.y-20,"#bff8ff",40);}
function labTick(){
 for(const f of foes){if(f.family==="D"||f.family==="B"){if(f.hp<=0){f.respawn=(f.respawn||0)+1;if(f.respawn>=90){f.hp=f.maxHp;f.respawn=0;f.shieldUp=false;particle(f.x+7,f.y+8,"#bff8ff",6);}}}
  if(f.family==="E"&&f.hp>0){f.hp=99;if(f.t%90===0&&Math.abs(p.x-f.x)<260)orb(f.x,f.y+6,sign(p.x-f.x)*1.3,0,{ttl:200,kind:"foe"});}}
}
function labHit(s){if(!labState.active||!s||!Number.isInteger(s.id))return;labGoals.hits[s.id]=(labGoals.hits[s.id]||0)+1;if(labGoals.hits[s.id]===5)label("PRACTICE GOAL · 5 HITS WITH "+(D[s.id]?D[s.id].power:"Pulse").toUpperCase(),p.x+30,p.y-26,"#bff8ff",70);labPanelStatus();}
function labSynergy(id){labGoals.syn[id]=true;labPanelStatus();}
function labPanel(){
 const box=$("labpanel");box.hidden=false;box.replaceChildren();
 const h=document.createElement("h2");h.textContent="SIGNAL LABORATORY";const note=document.createElement("p");note.textContent="Practice only: nothing here changes your campaign, records or ghosts. R resets. Controls match the campaign.";
 const row=document.createElement("div");row.className="controls";
 const sel=document.createElement("select");sel.setAttribute("aria-label","Power to practise");for(const i of powersFor()){const o=document.createElement("option");o.value=i;o.textContent=(i<0?"Pulse blaster":D[i].power)+(available().includes(i)?"":" (lab preview)");sel.append(o);}sel.value=String(save.power);sel.onchange=()=>{save.power=Number(sel.value);powerUI();labPanelStatus();canvas.focus({preventScroll:true});};
 const prev=document.createElement("label");prev.className="set-row";const pc=document.createElement("input");pc.type="checkbox";pc.checked=labState.preview;pc.onchange=()=>{labState.preview=pc.checked;if(!powersFor().includes(save.power))save.power=-1;powerUI();labPanel();};prev.append(pc,document.createTextNode(" Preview locked powers (lab only, never saved)"));
 const syn=document.createElement("select");syn.setAttribute("aria-label","Synergy demonstration");const o0=document.createElement("option");o0.value="";o0.textContent="Synergy demonstrations…";syn.append(o0);
 for(const s of SYNERGIES){const o=document.createElement("option");o.value=s.id;const ok=powersFor().includes(s.a)&&powersFor().includes(s.b);o.textContent=s.name+" · "+D[s.a].power+" + "+D[s.b].power+(ok?"":" (needs both powers or preview)");o.disabled=!ok;syn.append(o);}
 syn.onchange=()=>{const s=SYNERGIES.find(q=>q.id===syn.value);if(!s)return;labState.demo=s;save.power=s.a;powerUI();labPanelStatus();canvas.focus({preventScroll:true});};
 const sw=document.createElement("button");sw.textContent="Swap demo power";sw.onclick=()=>{const s=labState.demo;if(!s)return;save.power=save.power===s.a?s.b:s.a;powerUI();labPanelStatus();canvas.focus({preventScroll:true});};
 const rs=document.createElement("button");rs.textContent="Reset (R)";rs.onclick=()=>{labReset();canvas.focus({preventScroll:true});};
 const lv=document.createElement("button");lv.textContent="Leave laboratory";lv.onclick=()=>labExit(false);
 row.append(sel,syn,sw,rs,lv);const st=document.createElement("p");st.id="labstatus";box.append(h,note,prev,row,st);labPanelStatus();
}
function labPanelStatus(){const st=$("labstatus");if(!st)return;const pw=save.power,s=labState.demo;const done=Object.keys(labGoals.syn).length;
 st.textContent=(pw>=0?D[pw].power+": "+D[pw].desc+" · practice hits "+(labGoals.hits[pw]||0)+"/5":"Pulse: tap to fire, hold and release to charge.")+(s?" · Recipe — "+s.recipe+(labGoals.syn[s.id]?" ✓ done":""):"")+" · Synergies triggered this visit: "+done+"/"+SYNERGIES.length;}
/* ===== Boss Rush: Dead Frequency (P15). Health and energy carry between rounds with a bounded
   recovery (+2 HP, +40 energy). Records are kept per ruleset, sequence and assist setting, in
   their own storage key. Rush can never write campaign progress. ===== */
function openRushPanel(){
 const box=$("rushpanel");box.hidden=false;box.replaceChildren();RUN.rushDraft=RUN.rushDraft||[];
 const h=document.createElement("h2");h.textContent="BOSS RUSH · DEAD FREQUENCY";
 const p1=document.createElement("p");p1.textContent="Health and energy carry over. After each round: +2 health, +40 energy, then pick a power. Uses only powers you have recovered. Nothing here changes your campaign.";
 const full=document.createElement("button");full.textContent="Full endurance · all 20 bosses";full.onclick=()=>rushStart(Array.from({length:20},(_,i)=>i));
 const pick=document.createElement("div");pick.className="rush-grid";
 for(let i=0;i<21;i++){if(i===20&&!finaleUnlocked())continue;const b=document.createElement("button");const n=RUN.rushDraft.indexOf(i);b.textContent=(n>=0?"#"+(n+1)+" ":"")+D[i].boss;b.setAttribute("aria-pressed",String(n>=0));b.onclick=()=>{const k=RUN.rushDraft.indexOf(i);if(k>=0)RUN.rushDraft.splice(k,1);else if(RUN.rushDraft.length<21)RUN.rushDraft.push(i);openRushPanel();box.querySelectorAll(".rush-grid button")[i]?.focus();};pick.append(b);}
 const go=document.createElement("button");go.textContent="Start custom sequence ("+RUN.rushDraft.length+")";go.disabled=!RUN.rushDraft.length;go.onclick=()=>rushStart([...RUN.rushDraft]);
 const clr=document.createElement("button");clr.textContent="Clear sequence";clr.onclick=()=>{RUN.rushDraft=[];openRushPanel();};
 const recs=document.createElement("p");const all=Object.entries(rushSave.records).sort((a,b)=>b[1].rounds-a[1].rounds||a[1].ticks-b[1].ticks).slice(0,5);recs.textContent=all.length?"Records: "+all.map(([k,v])=>(v.rounds===20?"Full 20":v.rounds+" bosses")+" "+seconds(v.ticks)+(k.endsWith("a1")?" (assist)":"")).join(" · "):"No Boss Rush records yet.";
 const close=document.createElement("button");close.textContent="Close";close.className="wheel-close";close.onclick=closeRushPanel;
 box.append(h,p1,full,pick,go,clr,recs,close);full.focus();
}
function closeRushPanel(){$("rushpanel").hidden=true;$("rushmode")?.focus();}
function rushKey(seq){return RULESET+"|"+seq.join("-")+"|a"+(save.assist?1:0)}
function rushStart(seq){$("rushpanel").hidden=true;RUN.stashPower=RUN.stashPower??save.power;RUN.kind="rush";RUN.rush={seq,round:0,hp:maxHP(),en:100,ticks:0,splits:[],clean:true,key:rushKey(seq)};if(!available().includes(save.power))save.power=-1;rushRound();}
function rushRound(){const r=RUN.rush;stageEntry(r.seq[r.round]);p.hp=Math.min(maxHP(),r.hp);p.en=r.en;r.startHp=p.hp;r.startEn=p.en;}
function rushRoundWon(){const r=RUN.rush;r.ticks+=stageTime;r.splits.push(stageTime);r.hp=Math.min(maxHP(),p.hp+2);r.en=Math.min(100,p.en+40);r.round++;announce("Round "+r.round+" cleared");}
function rushScreen(){
 const r=RUN.rush;if(!r)return;
 if(r.round>=r.seq.length){
  let rec="";if(r.clean){const old=rushSave.records[r.key];if(!old||r.ticks<old.ticks){rushSave.records[r.key]={ticks:r.ticks,rounds:r.seq.length,hp:clamp(r.hp,0,10)};persistRush();rec=" · New Boss Rush record";}}
  else rec=" · Round restarts used: not eligible for records";
  overlay("FREQUENCY HELD",r.seq.length===20?"FULL ENDURANCE CLEARED":r.seq.length+" BOSSES CLEARED",seconds(r.ticks)+" total · "+r.splits.map(seconds).join(" / ")+rec,[["Run it again",()=>rushStart(r.seq)],["Boss Rush menu",()=>{rushQuit();openRushPanel();}],["Intercept board",rushQuit]]);return;}
 overlay("ROUND "+r.round+" CLEARED","NEXT · "+D[r.seq[r.round]].boss.toUpperCase(),"Health "+r.hp+"/"+maxHP()+" · energy "+Math.round(r.en)+" · total "+seconds(r.ticks)+". Choose a power, then continue.",[["Continue",rushRound],["Quit Boss Rush",rushQuit]]);
 const card=$("card"),row=document.createElement("div");row.className="controls rush-powers";for(const i of powersFor()){const b=document.createElement("button");b.textContent=i<0?"Pulse":D[i].power;b.setAttribute("aria-pressed",String(i===save.power));b.onclick=()=>{save.power=i;powerUI();row.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));};row.append(b);}card.append(row);card.querySelector("button")?.focus();
}
function rushFail(){const r=RUN.rush;mode="win";ending=0;clear();overlay("SIGNAL LOST","ROUND "+(r.round+1)+" · "+d.boss.toUpperCase(),"Boss Rush ends when your health runs out. Records only count unbroken runs.",[["Retry sequence",()=>rushStart(r.seq)],["Retry this round (practice)",()=>{r.clean=false;r.hp=r.startHp;r.en=r.startEn;rushRound();}],["Quit Boss Rush",rushQuit]]);}
function rushQuit(){RUN.rush=null;RUN.kind="campaign";enc.practice=false;restorePower();showMap();}
function pauseButtons(){
 const base=[["Resume",resume]];
 if(RUN.kind==="lab")return [...base,["Reset lab",labReset],["Settings",openSettings],["Leave laboratory",()=>labExit(false)]];
 if(RUN.kind==="rush")return [...base,["Restart round",()=>{RUN.rush.clean=false;RUN.rush.hp=RUN.rush.startHp;RUN.rush.en=RUN.rush.startEn;rushRound();}],["Settings",openSettings],["Quit Boss Rush",rushQuit]];
 return [...base,["Restart stage",()=>start(d.id)],["Settings",openSettings],["Stage select",showMap]];
}
