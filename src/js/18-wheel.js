
/* ===== Power selector (P05): four groups of five plus Pulse, favourites, direct shortcuts.
   Opening it pauses the simulation; closing restores play and focus with no power fired. */
const POWER_GROUPS=[["Traverse",[0,3,5,9,15]],["Strike",[1,2,6,13,10]],["Impact",[4,7,8,16,12]],["Guard",[11,14,17,18,19]]];
let wheelPrev=null,wheelGroup=0;
function openWheel(){
 if(mode!=="play"&&mode!=="pause")return;wheelPrev=mode;clear();padRelease();mode="wheel";
 const w=$("wheel");w.hidden=false;const g0=POWER_GROUPS.findIndex(([,ids])=>ids.includes(save.power));wheelGroup=g0<0?wheelGroup:g0;renderWheel(true);
}
function closeWheel(){
 const w=$("wheel");if(w.hidden&&mode!=="wheel")return;w.hidden=true;clear();
 if(wheelPrev==="pause"){mode="play";togglePause();}else{mode="play";resume();canvas.focus({preventScroll:true});}
 wheelPrev=null;
}
function renderWheel(focus){
 const w=$("wheel"),list=powersFor();w.replaceChildren();
 const h=document.createElement("h2");h.textContent="POWER SELECTOR";const hint=document.createElement("p");hint.className="wheel-hint";
 hint.textContent=(lastDevice==="gamepad"?"D-pad to move · A equip · B close":"Arrows/Tab · Enter equip · 1–4 set favourite · Esc close")+(labState.preview&&RUN.kind==="lab"?" · LAB PREVIEW: locked powers usable here only":"");
 const tabs=document.createElement("div");tabs.className="wheel-tabs";tabs.setAttribute("role","tablist");
 POWER_GROUPS.forEach(([name,ids],gi)=>{const t=document.createElement("button");t.setAttribute("role","tab");t.setAttribute("aria-selected",String(gi===wheelGroup));const owned=ids.filter(i=>list.includes(i)).length;t.textContent=name+" "+owned+"/5";t.onclick=()=>{wheelGroup=gi;renderWheel(false);w.querySelector(".wheel-items button:not([disabled])")?.focus();};tabs.append(t);});
 const pulse=document.createElement("button");pulse.className="wheel-pulse";pulse.textContent="Pulse blaster";pulse.setAttribute("aria-pressed",String(save.power<0));pulse.onclick=()=>{equipPower(-1);closeWheel();};
 const items=document.createElement("div");items.className="wheel-items";
 for(const i of POWER_GROUPS[wheelGroup][1]){const b=document.createElement("button"),ok=list.includes(i);b.style.setProperty("--ink",D[i].light);
  const fav=save.favorites.indexOf(i);const nm=document.createElement("b");nm.textContent=D[i].power+(fav>=0?"  ★"+(fav+1):"");const sub=document.createElement("em");sub.textContent=ok?D[i].desc:"Locked · defeat "+D[i].boss+" in "+D[i].name;
  b.append(nm,sub);b.disabled=!ok;b.setAttribute("aria-pressed",String(i===save.power));b.dataset.power=i;b.setAttribute("aria-label",D[i].power+(ok?"":" locked")+(fav>=0?", favourite "+(fav+1):"")+(i===save.power?", equipped":""));
  b.onclick=()=>{if(equipPower(i))closeWheel();};b.onkeydown=e=>{if(/^Digit[1-4]$/.test(e.code)){e.preventDefault();e.stopPropagation();setFavorite(Number(e.code.slice(5))-1,i);}};items.append(b);}
 const favRow=document.createElement("div");favRow.className="wheel-favs";
 for(let s=0;s<4;s++){const f=save.favorites[s];const b=document.createElement("button");b.textContent="★"+(s+1)+" "+(f===null?"empty":f<0?"Pulse":D[f].power);b.title="Equip favourite "+(s+1);b.disabled=f===null||!list.includes(f);b.onclick=()=>{equipFavorite(s);closeWheel();};favRow.append(b);}
 const set=document.createElement("button");set.textContent="Set ★ from equipped";set.onclick=()=>{const s=save.favorites.findIndex(x=>x===null);setFavorite(s<0?0:s,save.power);};
 const close=document.createElement("button");close.textContent="Close";close.className="wheel-close";close.onclick=closeWheel;
 w.append(h,hint,tabs,pulse,items,favRow,set,close);
 if(focus){(items.querySelector("[aria-pressed=true]")||items.querySelector("button:not([disabled])")||pulse).focus();}
}
function setFavorite(slot,i){if(!powersFor().includes(i)&&!(RUN.kind==="campaign"&&available().includes(i)))return;if(RUN.kind==="lab"&&labState.preview&&!available().includes(i)){announce("Lab preview powers can’t be saved as favourites.");return;}
 save.favorites=save.favorites.map(x=>x===i?null:x);save.favorites[slot]=i;persist();announce((i<0?"Pulse":D[i].power)+" set as favourite "+(slot+1));renderWheel(false);
 $("wheel").querySelector('[data-power="'+i+'"]')?.focus();}
$("wheel").addEventListener("keydown",e=>{
 if(e.code==="Escape"){e.preventDefault();e.stopPropagation();closeWheel();return}
 if(e.code==="ArrowLeft"||e.code==="ArrowRight"){e.preventDefault();wheelGroup=(wheelGroup+(e.code==="ArrowRight"?1:3))%4;renderWheel(false);$("wheel").querySelector(".wheel-items button:not([disabled])")?.focus()||$("wheel").querySelector(".wheel-tabs [aria-selected=true]")?.focus();return}
 if(e.code==="ArrowUp"||e.code==="ArrowDown"){e.preventDefault();menuMove(e.code==="ArrowUp"?"up":"down");}
});
