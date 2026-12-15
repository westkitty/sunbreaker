const $=id=>document.getElementById(id), canvas=$("game"), g=canvas.getContext("2d",{alpha:false}); g.imageSmoothingEnabled=false;g.scale(2,2);
const W=384,H=216, floor=188; const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const saveKey="sunbreaker-dead-channel-01";
let save={clears:{},best:{},audio:false,assist:false,power:-1};
try{const s=JSON.parse(localStorage.getItem(saveKey));if(s&&typeof s==="object"){save={...save,...s,clears:{...s.clears},best:{...s.best}};}}catch{}
function persist(){try{const out=RUN.stashPower!==undefined?{...save,power:RUN.stashPower}:save;localStorage.setItem(saveKey,JSON.stringify(out))}catch{storageOK=false}}
const total=()=>D.slice(0,20).filter(d=>save.clears[d.id]).length;
const available=()=>[-1,...D.slice(0,20).filter(d=>save.clears[d.id]).map(d=>d.id)];
let mode="title", level, p, boss, d=D[0], running=true, stageTime=0, deaths=0, kills=0, tick=0, cam=0, frame=0, ending=0, flash=0, shake=0, checkpoint=0;
let keys=new Set(), edge=new Set(), released=new Set(), held=0, fireClock=0, dashLock=0, powerLock=0, shots=[], foes=[], chips=[], sparks=[], labels=[], constructs=[], echo=[], events=[], htmlState="";
let actionKeys={ArrowLeft:"left",KeyA:"left",ArrowRight:"right",KeyD:"right",ArrowDown:"down",KeyS:"down",ArrowUp:"jump",Space:"jump",KeyZ:"jump",KeyX:"fire",KeyJ:"fire",KeyC:"dash",ShiftLeft:"dash",KeyV:"power",KeyK:"power",KeyQ:"cycle"};
function down(k){if(!keys.has(k))edge.add(k);keys.add(k)}
function up(k){if(keys.delete(k))released.add(k)}
const fireSources=new Set();
let pointerShotQueued=false;
function clear(){keys.clear();edge.clear();released.clear();held=0;fireSources.clear();pointerShotQueued=false;ptr.clear();document.querySelectorAll(".on").forEach(x=>x.classList.remove("on"))}
function firePress(id,quick=false){
 if(fireSources.has(id))return;
 if(!fireSources.size){
  // Two taps between sim frames still mean one ordinary shot, never a duplicate.
  if(released.delete("fire"))held=0;
  if(quick)pointerShotQueued=true;
  down("fire");
 }
 fireSources.add(id);
}
function fireRelease(id,cancel=false){
 if(!fireSources.delete(id)||fireSources.size)return;
 if(cancel){keys.delete("fire");released.delete("fire");edge.delete("fire");held=0;pointerShotQueued=false;}
 else up("fire");
}
addEventListener("keydown",e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 const editable=e.target instanceof HTMLElement&&(e.target.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName));
 if(e.code==="KeyF"&&!editable){e.preventDefault();if(!e.repeat)toggleFullscreen();return}
 if(e.code==="Escape"){if(document.fullscreenElement)return;e.preventDefault();if(!e.repeat){if(expanded)exitExpanded();else togglePause();}return}
 const k=actionKeys[e.code];if(e.code==="Space"&&e.target instanceof HTMLButtonElement&&e.target.id==="fullscreen")return;
 if(k&&mode==="play"&&!editable){e.preventDefault();if(k==="fire")firePress("k:"+e.code);else down(k);}
});
addEventListener("keyup",e=>{const k=actionKeys[e.code];if(k==="fire")fireRelease("k:"+e.code);else if(k)up(k)});
addEventListener("blur",()=>{if(mode==="play")togglePause();else clear()});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&mode==="play")togglePause()});
const ptr=new Map();
document.querySelectorAll("[data-key]").forEach(b=>{const k=b.dataset.key;b.addEventListener("pointerdown",e=>{e.preventDefault();b.setPointerCapture(e.pointerId);ptr.set(e.pointerId,k);if(k==="fire")firePress("t:"+e.pointerId);else down(k);b.classList.add("on");soundStart()});for(const s of ["pointerup","pointercancel","lostpointercapture"])b.addEventListener(s,e=>{if(ptr.get(e.pointerId)!==k)return;ptr.delete(e.pointerId);if(k==="fire")fireRelease("t:"+e.pointerId,s!=="pointerup");if(![...ptr.values()].includes(k)){if(k!=="fire")up(k);b.classList.remove("on")}})});
canvas.addEventListener("pointerdown",e=>{
 if(mode!=="play"||e.pointerType!=="mouse"||e.button!==0||e.ctrlKey||e.altKey||e.metaKey)return;
 e.preventDefault();canvas.focus({preventScroll:true});
 try{canvas.setPointerCapture(e.pointerId)}catch{}
 firePress("m:"+e.pointerId,true);soundStart();
});
addEventListener("pointerup",e=>{if(e.pointerType==="mouse"&&e.button===0)fireRelease("m:"+e.pointerId)});
for(const type of ["pointercancel","lostpointercapture"])canvas.addEventListener(type,e=>fireRelease("m:"+e.pointerId,true));
const shell=$("shell"), fullscreenButton=$("fullscreen");
let expanded=false,changeViewBusy=false,priorScroll=0;
function fullscreenUI(){
 const real=document.fullscreenElement===shell, active=real||expanded;
 fullscreenButton.setAttribute("aria-pressed",String(active));
 fullscreenButton.textContent=active?(real?"Exit fullscreen":"Exit expanded"):"Fullscreen";
}
function exitExpanded(){expanded=false;shell.classList.remove("expanded");shell.scrollTop=0;window.scrollTo(0,priorScroll);fullscreenUI();}
async function toggleFullscreen(){
 if(changeViewBusy)return;
 if(expanded){exitExpanded();return;}
 changeViewBusy=true;
 try{
  if(document.fullscreenElement===shell){await document.exitFullscreen();return;}
  priorScroll=window.scrollY;
  if(typeof shell.requestFullscreen==="function"&&document.fullscreenEnabled){try{await shell.requestFullscreen();shell.scrollTop=0;return}catch{}}
  expanded=true;shell.classList.add("expanded");shell.scrollTop=0;
  $("viewstatus").textContent="Expanded view. Browser fullscreen is unavailable.";
 } finally{changeViewBusy=false;fullscreenUI();}
}
fullscreenButton.addEventListener("click",()=>toggleFullscreen().catch(()=>{$("viewstatus").textContent="Could not change display mode."}));
document.addEventListener("fullscreenchange",fullscreenUI);
