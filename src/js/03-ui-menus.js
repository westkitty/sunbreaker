function prefs(){for(const [id,v] of [["sound",save.audio],["assist",save.assist]]){$(id).setAttribute("aria-pressed",v);$(id).textContent=(id==="sound"?"Sound ":"Assist ")+(v?"on":"off")}}
$("sound").onclick=()=>{save.audio=!save.audio;persist();prefs();soundStart();applyAudio()};
$("assist").onclick=()=>{save.assist=!save.assist;persist();prefs();if(p){p.hp=Math.min(p.hp,maxHP());p.inv=Math.max(p.inv,45)}};
$("select").onclick=()=>showPowers();$("pause").onclick=()=>togglePause();$("map").onclick=()=>showMap();prefs();
function overlay(text,t,desc,buttons){$("cover").hidden=false;$("pause").hidden=true;$("quickpower").hidden=true;$("runbar").hidden=true;$("card").style.display="";$("card").replaceChildren();const h=document.createElement("h1"),k=document.createElement("h2"),p1=document.createElement("p");h.textContent=text;k.textContent=t;p1.textContent=desc;$("card").append(h,k,p1);buttons.forEach(([v,fn])=>{const b=document.createElement("button");b.textContent=v;b.style.margin="3px";b.onclick=fn;$("card").append(b)});$("touch").hidden=true}
function launch(){soundStart();showMap()}
let cardWatcher=null;
function namePower(){return save.power<0?"Pulse":D[save.power]?.power||"Pulse";}
function powerUI(){$("select").textContent="Power · "+namePower();$("select").title=save.power<0?"Pulse works everywhere. Defeat bosses to steal powers.":D[save.power].desc;}
function announce(s){$("announce").textContent=s}
let closeLoadout=null;
function showPowers(){
 const previous=mode;if(previous==="loadout"||previous==="win")return;
 mode="loadout";$("pause").hidden=true;$("quickpower").hidden=true;clear();$("touch").hidden=true;$("cover").hidden=false;
 const shell=document.createElement("section");shell.className="loadout"; const heading=document.createElement("h2");heading.textContent="SIGNAL LOADOUT";const detail=document.createElement("p");detail.textContent="Equip any signal you’ve taken. Q cycles while you play.";
 const panel=document.createElement("div");panel.className="grid"; const back=document.createElement("button");back.textContent="Back";back.style.marginTop="8px";
 function close(){closeLoadout=null;if(previous==="play")resume();else if(previous==="pause"){mode="play";togglePause();}else if(previous==="title"){mode="title";showTitle();}else showMap();}
 closeLoadout=close;back.onclick=close;for(const i of powersFor()){let b=document.createElement("button");b.style.setProperty("--ink",i<0?"#ffd083":D[i].light);b.textContent=i<0?"Pulse blaster":D[i].power;let sub=document.createElement("em");sub.textContent=i<0?"Hold Fire to charge.":D[i].desc;b.append(sub);b.setAttribute("aria-pressed",i===save.power);b.onclick=()=>{equipPower(i);close();};panel.append(b);}
 shell.append(heading,detail,panel,back);$("card").replaceChildren(shell);$("card").style.display="contents";back.focus();
}
function togglePause(){if(enc.backupOpen){enc.backupOpen=false;showMap();return}if(mode==="loadout"){closeLoadout?.();return}if(mode==="play"){clear();mode="pause";overlay("PAUSED","TAKE A BREATH",d.name+(RUN.kind!=="campaign"?" · "+MODE_LABEL[RUN.kind]:""),pauseButtons());}else if(mode==="pause")resume()}
function resume(){mode="play";$("pause").hidden=false;$("quickpower").hidden=powersFor().length<2;$("labpanel").hidden=!labState.active;$("runbar").hidden=false;$("cover").hidden=true;$("touch").hidden=false;soundStart()}
