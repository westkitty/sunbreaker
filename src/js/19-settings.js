
/* ===== Settings (P18/P12/P14): audio levels, comfort, assist, touch layout, controller and
   keyboard remapping. One dialog; every control is a labelled native input. */
function openSettings(){const s=$("settings");if(mode==="play")togglePause();s.hidden=false;settingsRender();s.querySelector("input,button")?.focus();}
function closeSettings(){$("settings").hidden=true;remapWait=null;($("pause").hidden?$("settingsBtn"):$("pause"))?.focus?.();if(mode==="map")$("settingsBtn").focus();}
function row(parent,labelText,input){const l=document.createElement("label");l.className="set-row";const sp=document.createElement("span");sp.textContent=labelText;l.append(sp,input);parent.append(l);return input}
function range(min,max,step,val,on){const i=document.createElement("input");i.type="range";i.min=min;i.max=max;i.step=step;i.value=val;i.oninput=()=>on(Number(i.value));i.onchange=()=>{on(Number(i.value));persist();};return i}
function check(val,on){const i=document.createElement("input");i.type="checkbox";i.checked=val;i.onchange=()=>{on(i.checked);persist();};return i}
function settingsRender(){
 const s=S(),box=$("settings");box.replaceChildren();
 const h=document.createElement("h2");h.textContent="SETTINGS";box.append(h);
 const sec=(t)=>{const f=document.createElement("fieldset");const lg=document.createElement("legend");lg.textContent=t;f.append(lg);box.append(f);return f};
 let f=sec("Audio");
 row(f,"Sound",check(save.audio,v=>{save.audio=v;prefs();soundStart();applyAudio();}));
 row(f,"Master volume",range(0,1,.05,s.master,v=>{s.master=v;applyAudio();}));row(f,"Music volume",range(0,1,.05,s.music,v=>{s.music=v;applyAudio();}));row(f,"Effects volume",range(0,1,.05,s.sfx,v=>{s.sfx=v;applyAudio();}));
 f=sec("Comfort and assistance");
 row(f,"Low-stimulation mode (no shake or flashes, calmer motion; warnings stay)",check(s.lowStim,v=>{s.lowStim=v;applyComfort();}));
 const fx=document.createElement("select");[["0","Minimal effects"],["1","Standard effects"],["2","Full effects"]].forEach(([v,t])=>{const o=document.createElement("option");o.value=v;o.textContent=t;fx.append(o)});fx.value=String(s.effects);fx.onchange=()=>{s.effects=Number(fx.value);persist();};row(f,"Combat effect intensity",fx);
 row(f,"Assist (more health, one damage per hit, longer boss recovery)",check(save.assist,v=>{save.assist=v;prefs();if(p){p.hp=Math.min(p.hp,maxHP());p.inv=Math.max(p.inv,45)}}));
 row(f,"Skip ending animation",check(s.skipCutscenes,v=>{s.skipCutscenes=v;}));
 const rm=document.createElement("p");rm.className="set-note";rm.textContent=reduced?"Your system asks for reduced motion: camera lean and decorative motion stay off.":"Reduced motion follows your system setting.";f.append(rm);
 f=sec("Touch controls");
 row(f,"Button size",range(.75,1.5,.05,s.touchSize,v=>{s.touchSize=v;applyTouch();}));row(f,"Button opacity",range(.35,1,.05,s.touchOpacity,v=>{s.touchOpacity=v;applyTouch();}));
 row(f,"Raise buttons",range(0,120,4,s.touchRaise,v=>{s.touchRaise=v;applyTouch();}));row(f,"Left-handed layout (actions on the left)",check(s.touchLeft,v=>{s.touchLeft=v;applyTouch();}));
 row(f,"Vibration (touch and controller)",check(s.haptics,v=>{s.haptics=v;}));
 f=sec("Controller");
 const st=document.createElement("p");st.className="set-note";st.textContent=getPad()?"Connected: "+(pad.mock?"test controller":(getPad().id||"controller")).slice(0,60):"No controller detected. Press any button on a connected controller.";f.append(st);
 row(f,"Stick dead zone",range(.05,.6,.01,s.deadzone,v=>{s.deadzone=v;}));
 const pm=padMap();for(const a of ["jump","fire","dash","power","wheel","cycle","pause"]){const b=document.createElement("button");b.textContent=a+" · button "+pm[a];b.onclick=()=>startRemap(a,"pad",b);f.append(b);}
 f=sec("Keyboard (added keys keep the defaults)");
 for(const a of ["left","right","down","jump","fire","dash","power","cycle"]){const keysFor=Object.entries(actionKeys).filter(([,v])=>v===a).map(([k])=>k.replace(/^Key|^Arrow/,"")).join(" / ");const b=document.createElement("button");b.textContent=a+" · "+keysFor;b.onclick=()=>startRemap(a,"key",b);f.append(b);}
 const reset=document.createElement("button");reset.textContent="Reset controls to defaults";reset.onclick=()=>{s.keyMap=null;s.padMap=null;applyKeyMap();persist();settingsRender();announce("Controls reset");};box.append(reset);
 const close=document.createElement("button");close.textContent="Close settings";close.className="wheel-close";close.onclick=closeSettings;box.append(close);
 const note=document.createElement("p");note.className="set-note";note.textContent=storageOK?"Settings save in this browser and travel with progress backups.":"Browser storage is unavailable: settings last until you close the page.";box.append(note);
}
function applyTouch(){const t=$("touch"),s=S();if(!t)return;t.style.setProperty("--tsize",s.touchSize);t.style.setProperty("--topac",s.touchOpacity);t.style.setProperty("--traise",s.touchRaise+"px");t.classList.toggle("lefty",s.touchLeft);}
function applyComfort(){document.documentElement.classList.toggle("lowstim",S().lowStim);}
function lowStim(){return S().lowStim||reduced}
