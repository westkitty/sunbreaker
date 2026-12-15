
/* ===== Unified input layer (P12/P05/P18): standard-mapped gamepads, remapping, favourites,
   context-sensitive prompts and controller menu navigation. Keyboard, mouse and touch handlers
   from Corona are untouched; every source feeds the same action set. */
const DEFAULT_PAD=Object.freeze({jump:0,dash:1,fire:2,power:3,wheel:4,cycle:5,pause:9});
const DEFAULT_KEYS=Object.freeze({...actionKeys});
const pad={index:null,held:new Set(),prev:new Set(),navCd:0,connected:false,mock:null,id:""};
let lastDevice="keyboard";
function padMap(){return {...DEFAULT_PAD,...(S().padMap||{})}}
function applyKeyMap(){for(const k of Object.keys(actionKeys))delete actionKeys[k];Object.assign(actionKeys,DEFAULT_KEYS);const m=S().keyMap;if(m)for(const [a,code] of Object.entries(m))if(["left","right","down","jump","fire","dash","power","cycle"].includes(a))actionKeys[code]=a;}
addEventListener("gamepadconnected",e=>{if(pad.index===null)pad.index=e.gamepad.index;pad.connected=true;pad.id=e.gamepad.id;lastDevice="gamepad";announce("Controller connected");updatePrompts();});
addEventListener("gamepaddisconnected",e=>{if(e.gamepad.index!==pad.index)return;padDisconnect();});
function padDisconnect(){padRelease();pad.index=null;pad.connected=false;announce("Controller disconnected. Game paused.");if(mode==="play")togglePause();updatePrompts();}
function getPad(){
 if(pad.mock)return pad.mock.connected===false?null:pad.mock;
 if(typeof navigator.getGamepads!=="function")return null;
 const list=navigator.getGamepads()||[];const gp=pad.index!==null?list[pad.index]:[...list].find(Boolean);
 if(gp&&pad.index===null){pad.index=gp.index;pad.connected=true;}
 return gp&&gp.connected!==false?gp:null;
}
function padRelease(){for(const a of pad.held){if(a==="fire")fireRelease("g:pad");else up(a);}pad.held.clear();}
function padRumble(ms,strong=.5){if(!S().haptics)return;const gp=getPad();try{gp?.vibrationActuator?.playEffect?.("dual-rumble",{duration:ms,strongMagnitude:strong,weakMagnitude:strong*.6});}catch{}}
function pollPad(){
 const gp=getPad();if(!gp){if(pad.held.size)padRelease();if(pad.mock&&pad.mock.connected===false&&pad.connected)padDisconnect();return;}
 const map=padMap(),dz=S().deadzone;
 const btn=i=>{const b=gp.buttons[i];return !!(b&&(b.pressed||b.value>.5))};
 const ax=Math.abs(gp.axes[0]||0)>dz?gp.axes[0]:0, ay=Math.abs(gp.axes[1]||0)>dz?gp.axes[1]:0;
 const now=new Set();for(let i=0;i<gp.buttons.length;i++)if(btn(i))now.add(i);
 const pressed=i=>now.has(i)&&!pad.prev.has(i);
 if(now.size||ax||ay)lastDevice="gamepad";
 if(mode==="play"){
  const want=new Set();
  if(btn(14)||ax<-dz)want.add("left");if(btn(15)||ax>dz)want.add("right");if(btn(13)||ay>Math.max(dz,.55))want.add("down");
  for(const a of ["jump","fire","dash","power","cycle"])if(btn(map[a]))want.add(a);
  for(const a of want)if(!pad.held.has(a)){if(a==="fire")firePress("g:pad");else down(a);}
  for(const a of [...pad.held])if(!want.has(a)){if(a==="fire")fireRelease("g:pad");else up(a);}
  pad.held=want;
  if(pressed(map.pause)){padRelease();togglePause();}
  else if(pressed(map.wheel)){padRelease();openWheel();}
  else if(pressed(12))equipFavorite(0);else if(pressed(8))equipFavorite(1);
 }else{
  if(pad.held.size)padRelease();
  if(pad.navCd>0)pad.navCd--;
  let dir=null;if(btn(12)||ay<-.5)dir="up";else if(btn(13)||ay>.5)dir="down";else if(btn(14)||ax<-.5)dir="left";else if(btn(15)||ax>.5)dir="right";
  if(dir&&pad.navCd===0){menuMove(dir);pad.navCd=pad.prev.size||Math.abs(ax)>.5||Math.abs(ay)>.5?9:0;if(!pad.navCd)pad.navCd=12;}
  if(!dir)pad.navCd=0;
  if(pressed(map.jump)){const el=document.activeElement;if(el&&el!==document.body&&typeof el.click==="function"&&!el.disabled){if(el.type==="range")el.focus();else el.click();}else menuMove("down");}
  else if(pressed(map.dash))uiBack();
  else if(pressed(map.pause)){if(mode==="pause")resume();else uiBack();}
  else if(pressed(map.wheel)&&mode==="wheel")closeWheel();
  if(document.activeElement?.type==="range"&&(dir==="left"||dir==="right")&&pad.navCd===12){const r=document.activeElement;r.stepUp?.(dir==="right"?1:-1);if(dir==="left")r.stepDown?.(0);r.dispatchEvent(new Event("input",{bubbles:true}));r.dispatchEvent(new Event("change",{bubbles:true}));}
 }
 pad.prev=now;
}
/* Spatial focus movement over the visible interactive elements of the top-most layer. */
function menuRoot(){for(const id of ["settings","archive","wheel","rushpanel"]){const el=$(id);if(el&&!el.hidden)return el;}const c=$("cover");if(c&&!c.hidden)return c.querySelector(".loadout")||c;return $("ops")&&!$("ops").hidden?$("ops"):document.body;}
function focusables(root){return [...root.querySelectorAll("button,input,select,[tabindex='0']")].filter(e=>!e.disabled&&!e.hidden&&e.offsetParent!==null);}
function menuMove(dir){
 let root=menuRoot();let list=focusables(root);if(!list.length&&root!==$("ops")&&$("ops")&&!$("ops").hidden){root=$("ops");list=focusables(root);}if(!list.length)return;
 const cur=document.activeElement;if(!list.includes(cur)){list[0].focus();return;}
 const a=cur.getBoundingClientRect(),ax=a.left+a.width/2,ay=a.top+a.height/2;let best=null,bs=1e9;
 for(const e of list){if(e===cur)continue;const b=e.getBoundingClientRect(),bx=b.left+b.width/2,by=b.top+b.height/2,dx=bx-ax,dy=by-ay;
  const ok=dir==="up"?dy<-4:dir==="down"?dy>4:dir==="left"?dx<-4:dx>4;if(!ok)continue;
  const main=dir==="up"||dir==="down"?Math.abs(dy):Math.abs(dx),side=dir==="up"||dir==="down"?Math.abs(dx):Math.abs(dy);const sc=main+side*2.2;if(sc<bs){bs=sc;best=e;}}
 if(!best){const i=list.indexOf(cur);best=list[(i+(dir==="up"||dir==="left"?-1:1)+list.length)%list.length];}
 best.focus();best.scrollIntoView?.({block:"nearest"});
}
/* Consistent cancel/back semantics for Esc, gamepad B and on-screen Back buttons. */
function uiBack(){
 if(!$("settings").hidden){closeSettings();return}
 if(!$("archive").hidden){closeArchive();return}
 if(mode==="wheel"){closeWheel();return}
 if(!$("rushpanel").hidden){closeRushPanel();return}
 if(enc.backupOpen){enc.backupOpen=false;showMap();return}
 if(mode==="loadout"){closeLoadout?.();return}
 if(mode==="pause"){resume();return}
 if(mode==="map"){showTitle();mode="title";return}
}
function equipPower(i,why){
 if(!powersFor().includes(i)){label("LOCKED",p?p.x:0,p?p.y-14:0,"#ff9f8a",30);announce((i>=0?D[i].power:"Power")+" is locked");return false;}
 save.power=i;if(RUN.kind==="blackout")blackoutSave.power=i;persist();powerUI();announce("Equipped "+namePower()+(why?" · "+why:""));if(mode==="play"&&p)label(namePower(),p.x,p.y-20,"#b9fff4",50);return true;
}
function equipFavorite(slot){const f=save.favorites[slot];if(f===null||f===undefined){announce("Favourite "+(slot+1)+" is empty. Set it in the power selector.");return;}equipPower(f,"favourite "+(slot+1));}
function cycle(){let v=powersFor();save.power=v[(v.indexOf(save.power)+1)%v.length];if(RUN.kind==="blackout")blackoutSave.power=save.power;persist();powerUI();announce("Equipped "+namePower());if(mode==="play")label(namePower(),p.x,p.y-20,"#b9fff4",50)}
addEventListener("keydown",e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;lastDevice="keyboard";
 const editable=e.target instanceof HTMLElement&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)&&e.target.type!=="range";
 if(editable)return;
 if(remapWait){e.preventDefault();finishKeyRemap(e.code);return}
 if(mode==="play"&&/^Digit[1-4]$/.test(e.code)){e.preventDefault();equipFavorite(Number(e.code.slice(5))-1);return}
 if((e.code==="KeyE"||e.code==="Tab")&&(mode==="play"||mode==="wheel")){e.preventDefault();if(mode==="wheel")closeWheel();else openWheel();return}
 if(e.code==="Escape"&&!document.fullscreenElement&&(!$("settings").hidden||!$("archive").hidden||!$("rushpanel").hidden)){e.preventDefault();e.stopImmediatePropagation();uiBack();return}
 if(e.code==="KeyR"&&mode==="play"&&labState.active){e.preventDefault();labReset();return}
},true);
addEventListener("pointerdown",e=>{lastDevice=e.pointerType==="touch"?"touch":"keyboard";},true);
function updatePrompts(){
 const h=$("help");if(!h)return;const dev=lastDevice;
 if(dev==="gamepad")h.textContent="Controller: stick/D-pad move · A jump · X fire (hold to charge) · B dash · Y power · LB power selector · RB cycle · D-pad up favourite 1 · Start pause";
 else if(dev==="touch")h.textContent="Touch: hold Fire to charge · Wheel opens the power selector · adjust button size, side and opacity in Settings";
 else h.innerHTML="<kbd>←</kbd><kbd>→</kbd> move · <kbd>Z</kbd> jump · <kbd>X</kbd> / left click fire (hold to charge, release) · <kbd>C</kbd> dash · <kbd>V</kbd> power · <kbd>Q</kbd> cycle · <kbd>E</kbd> power selector · <kbd>1</kbd>–<kbd>4</kbd> favourites · <kbd>F</kbd> fullscreen · <kbd>Esc</kbd> pause";
}
let remapWait=null;
function startRemap(action,kind,btn){remapWait={action,kind,btn};btn.textContent=kind==="key"?"Press a key…":"Press a button…";announce("Waiting for "+(kind==="key"?"a key":"a controller button")+" for "+action);if(kind==="pad")padRemapPoll();}
function finishKeyRemap(code){const w=remapWait;remapWait=null;if(!w)return;if(code==="Escape"){settingsRender();return}const s=S();s.keyMap={...(s.keyMap||{}),[w.action]:code};applyKeyMap();persist();announce(w.action+" also mapped to "+code);settingsRender();}
function padRemapPoll(){const w=remapWait;if(!w||w.kind!=="pad")return;const gp=getPad();if(gp){for(let i=0;i<gp.buttons.length;i++){const b=gp.buttons[i];if(b&&(b.pressed||b.value>.5)&&!pad.prev.has(i)){remapWait=null;const s=S();s.padMap={...(s.padMap||{}),[w.action]:i};persist();announce(w.action+" mapped to button "+i);pad.prev=new Set([i]);settingsRender();return;}}}
 setTimeout(padRemapPoll,40);}
