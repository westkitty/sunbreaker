function prefs(){for(const [id,v] of [["sound",save.audio],["assist",save.assist]]){$(id).setAttribute("aria-pressed",v);$(id).textContent=(id==="sound"?"Sound ":"Assist ")+(v?"on":"off")}}
$("sound").onclick=()=>{save.audio=!save.audio;persist();prefs();soundStart()};
$("assist").onclick=()=>{save.assist=!save.assist;persist();prefs();if(p){p.hp=Math.min(p.hp,maxHP());p.inv=Math.max(p.inv,45)}};
$("select").onclick=()=>showPowers();$("pause").onclick=()=>togglePause();$("map").onclick=()=>showMap();prefs();
function overlay(text,t,desc,buttons){$("cover").hidden=false;$("pause").hidden=true;$("quickpower").hidden=true;$("runbar").hidden=true;$("card").style.display="";$("card").replaceChildren();const h=document.createElement("h1"),k=document.createElement("h2"),p1=document.createElement("p");h.textContent=text;k.textContent=t;p1.textContent=desc;$("card").append(h,k,p1);buttons.forEach(([v,fn])=>{const b=document.createElement("button");b.textContent=v;b.style.margin="3px";b.onclick=fn;$("card").append(b)});$("touch").hidden=true}
function launch(){soundStart();showMap()}
function showMap(){clear();mode="map";enc.backupOpen=false;$("ops").hidden=false;modeButtons();drawMap();overlay("INTERCEPT","CHOOSE A SIGNAL",enc.mapPractice?"Rehearse a boss without changing your progress.":"Any district. Any order. Take the boss powers with you.",[[enc.mapPractice?"Rehearse "+d.boss:"Deploy to "+d.name,()=>stageEntry(d.id===20&&total()<20?0:d.id)],["Browse all stages",()=>$("ops").scrollIntoView({behavior:reduced?"instant":"smooth",block:"start"})]]);}
let cardWatcher=null;
function drawMap(){cardWatcher?.disconnect();$("grid").replaceChildren();
 const thumbnail=b=>{let s=D[Number(b.dataset.district)];if(!s)return;const c=document.createElement("canvas");c.className="thumb";c.width=128;c.height=66;c.setAttribute("aria-hidden","true");let cx=c.getContext("2d");cx.imageSmoothingEnabled=false;cx.drawImage(bgLayer(s),240,89,390,202,0,0,128,66);b.prepend(c);};
 cardWatcher=typeof IntersectionObserver==="function"?new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){thumbnail(e.target);cardWatcher.unobserve(e.target);}},{rootMargin:"100px"}):null;$("progress").textContent=total()+" / 20";
D.forEach(s=>{const b=document.createElement("button");b.style.setProperty("--ink",artD(s)[5]);const a=document.createElement("span"),e=document.createElement("em");a.textContent=(s.id+1+"").padStart(2,"0")+" · "+(save.clears[s.id]?"CLEAR":s.id===20&&total()<20?"LOCKED":"STANDBY");b.append(a,document.createTextNode(s.name));e.textContent=ARENA[s.id][0]+" · "+s.power+(save.best[s.id]?" · "+save.best[s.id]+"s":"")+(enc.laps.has(runKey(s))?" · Ghost":"");b.append(e);b.disabled=s.id===20&&total()<20;b.dataset.district=s.id;b.onclick=()=>stageEntry(s.id);$("grid").append(b);if(cardWatcher)cardWatcher.observe(b);else thumbnail(b)});}
function namePower(){return save.power<0?"Pulse":D[save.power]?.power||"Pulse";}
function cycle(){let v=available();save.power=v[(v.indexOf(save.power)+1)%v.length];persist();powerUI();announce("Equipped "+namePower());if(mode==="play")label(namePower(),p.x,p.y-20,"#b9fff4",50)}
function powerUI(){$("select").textContent="Power · "+namePower();$("select").title=save.power<0?"Pulse works everywhere. Defeat bosses to steal powers.":D[save.power].desc;}
function announce(s){$("announce").textContent=s}
let closeLoadout=null;
function showPowers(){
 const previous=mode;if(previous==="loadout"||previous==="win")return;
 mode="loadout";$("pause").hidden=true;$("quickpower").hidden=true;clear();$("touch").hidden=true;$("cover").hidden=false;
 const shell=document.createElement("section");shell.className="loadout"; const heading=document.createElement("h2");heading.textContent="SIGNAL LOADOUT";const detail=document.createElement("p");detail.textContent="Equip any signal you’ve taken. Q cycles while you play.";
 const panel=document.createElement("div");panel.className="grid"; const back=document.createElement("button");back.textContent="Back";back.style.marginTop="8px";
 function close(){closeLoadout=null;if(previous==="play")resume();else if(previous==="pause"){mode="play";togglePause();}else if(previous==="title"){mode="title";showTitle();}else showMap();}
 closeLoadout=close;back.onclick=close;for(const i of available()){let b=document.createElement("button");b.style.setProperty("--ink",i<0?"#ffd083":D[i].light);b.textContent=i<0?"Pulse blaster":D[i].power;let sub=document.createElement("em");sub.textContent=i<0?"Hold Fire to charge.":D[i].desc;b.append(sub);b.setAttribute("aria-pressed",i===save.power);b.onclick=()=>{save.power=i;persist();powerUI();announce("Equipped "+namePower());close();};panel.append(b);}
 shell.append(heading,detail,panel,back);$("card").replaceChildren(shell);$("card").style.display="contents";back.focus();
}
function togglePause(){if(enc.backupOpen){enc.backupOpen=false;showMap();return}if(mode==="loadout"){closeLoadout?.();return}if(mode==="play"){clear();mode="pause";overlay("PAUSED","TAKE A BREATH",d.name,[["Resume",resume],["Restart stage",()=>start(d.id)],["Stage select",showMap]]);}else if(mode==="pause")resume()}
function resume(){mode="play";$("pause").hidden=false;$("quickpower").hidden=available().length<2;$("runbar").hidden=false;$("cover").hidden=true;$("touch").hidden=false;soundStart()}
