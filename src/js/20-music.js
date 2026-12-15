
/* ===== District soundtracks (P14): 20 synthesized themes plus a finale theme. Each theme has
   its own tempo, mode, bass line, motif, drum pattern, timbre and swing. Separate master/music/
   effects buses, a 40-voice cap and short look-ahead keep scheduling bounded. */
const MODES={minor:[0,2,3,5,7,8,10],dorian:[0,2,3,5,7,9,10],phryg:[0,1,3,5,7,8,10],lydian:[0,2,4,6,7,9,11],mixo:[0,2,4,5,7,9,10],harm:[0,2,3,5,7,8,11],penta:[0,3,5,7,10],whole:[0,2,4,6,8,10],blues:[0,3,5,6,7,10],major:[0,2,4,5,7,9,11]};
// [name, bpm, root semitone (A1=0), mode, bass16, lead16, drums16, leadWave, bassWave, swing]
const THEMES=[
 ["Furnace Shift",132,3,"phryg","0-0-0-3-0-0-4-3-","4-5-4-2-0---4-6-","k-h-s-h-k-k-s-hh","square","sawtooth",0],
 ["Glass Sermon",104,7,"lydian","0---4---5---3---","4-6-7-6-4-2-1-2-","k---h-s-k---h-s-","triangle","sine",.06],
 ["Redline",148,1,"minor","0000330055443322","7-7-6-4-7-7-9-6-","kxsxkxsxkxsxkxsx","sawtooth","square",0],
 ["Undertow Drift",96,5,"dorian","0-------3-------","4--5--6--5--4---","k-------s-------","sine","triangle",.1],
 ["Rivet Line",126,0,"harm","0-0-0-0-5-5-4-4-","2-2-3-4-2-2-1-0-","k-skk-s-k-skk-sh","square","square",0],
 ["Wet Pigment",112,8,"mixo","0--3--4--3--0-1-","5-4-2-4-5-6-5---","k--h--s--h--k-s-","triangle","sawtooth",.14],
 ["Sorting Run",138,10,"major","0-4-2-4-0-4-2-4-","4-4-5-6-5-4-2-1-","khshkhshkhshkhsh","square","triangle",0],
 ["Choir of Steel",120,2,"minor","0---0---3---4---","0-2-4-0-2-4-5-4-","k---s---k---s---","sawtooth","sine",0],
 ["Kindling",116,6,"penta","0-1-2-1-0-1-3-2-","3-4-3-1-3-4-4-3-","k-hhs-h-k-hhs-hh","triangle","square",.08],
 ["Grave Orbit",92,4,"phryg","0-------1-------","4---3---1---0---","k---------s-----","sine","sine",.12],
 ["Tidebreak",128,9,"dorian","0-0-3-3-4-4-3-3-","6-5-4-5-6-7-6-4-","k-hsk-hsk-hsk-hs","sawtooth","triangle",.04],
 ["Locked Shell",108,11,"harm","0--0--0--5--4---","2--3--2--1--0---","k--s--k--s--k-s-","square","sawtooth",0],
 ["Puppet Dance",122,3,"whole","0-2-4-2-0-2-4-5-","4-3-2-1-2-3-4---","k-h-s-h-k-hhs-h-","triangle","square",.1],
 ["Attract Loop",140,8,"major","0-0-4-4-5-5-4---","4-4-6-6-7-7-6---","kxs-kxs-kxs-kxsx","square","square",0],
 ["Whiteout",100,1,"minor","0---0---5---4---","6-5-4-5-6---4---","k---h---s---h---","sine","triangle",.06],
 ["Live Bus",144,5,"blues","0-0-2-3-0-0-2-3-","5-3-2-1-5-3-2-0-","kshskshskshskshs","sawtooth","sawtooth",0],
 ["Under-City",110,0,"dorian","0-3-0-4-0-3-0-2-","2---1---2---4---","k-h-k-s-k-h-k-s-","triangle","square",.12],
 ["Static Front",136,7,"phryg","0-1-0-1-0-1-3-1-","6-5-6-4-6-5-1-0-","kxhskxhskxhskxhs","sawtooth","square",.02],
 ["Big Top",130,10,"mixo","0-4-0-4-3-4-0-4-","4-5-6-4-5-6-7-6-","k-s-k-s-kks-k-s-","square","triangle",.16],
 ["Splice",124,2,"harm","0-0-1-0-4-4-3-1-","6-4-6-4-5-3-2-1-","k-hsk-hsk-hsk-hs","sawtooth","sine",0],
 ["Dawn Transmission",118,5,"major","0---4---5---3---","4-5-6-7-6-4-5-2-","k-h-s-h-k-h-s-hk","triangle","sawtooth",.04]
];
let bus=null,voices=0;const VOICE_CAP=40;const jukebox={on:false,id:0};let bossLayer=0,riser=0;
function audioBuses(){if(!a)return null;if(!bus){try{const m=a.createGain(),mu=a.createGain(),sf=a.createGain(),comp=a.createDynamicsCompressor();mu.connect(m);sf.connect(m);m.connect(comp).connect(a.destination);bus={master:m,music:mu,sfx:sf};applyAudio();}catch{return null}}return bus}
function applyAudio(){if(!bus)return;const s=S();bus.master.gain.value=save.audio?s.master:0;bus.music.gain.value=s.music;bus.sfx.gain.value=s.sfx;}
function sfxOut(){return audioBuses()?.sfx||a.destination}
function mtone(hz,len,kind,vol,when){if(!a||voices>=VOICE_CAP)return;const o=a.createOscillator(),m=a.createGain();o.type=kind;o.frequency.setValueAtTime(hz,when);m.gain.setValueAtTime(.0001,when);m.gain.exponentialRampToValueAtTime(vol,when+.01);m.gain.exponentialRampToValueAtTime(.0001,when+len);o.connect(m).connect(audioBuses()?.music||a.destination);o.start(when);o.stop(when+len+.02);voices++;o.onended=()=>{voices--};}
function drum(ch,t){if(ch==="k"||ch==="x")mtone(110,.09,"sine",.06,t);if(ch==="s"){mtone(220,.06,"triangle",.025,t);mtone(1800,.03,"square",.006,t);}if(ch==="h"||ch==="x")mtone(5200,.02,"square",.004,t);}
function themeId(){return jukebox.on?jukebox.id:d.id===20||RUN.kind!=="blackout"?d.id:d.id}
function score(){
 if(!a||!save.audio||a.state!=="running")return;if(!(mode==="play"||jukebox.on))return;
 if(nextNote<a.currentTime-.08)nextNote=a.currentTime+.04;
 const th=THEMES[themeId()]||THEMES[0],[,bpm,root,md,bassP,leadP,drP,lw,bw,sw]=th,sc=MODES[md],boss_=!jukebox.on&&boss&&boss.active;
 const tempo=bpm*(boss_?1.08:1)*(RUN.kind==="blackout"&&!jukebox.on?1.04:1), sixteenth=60/tempo/4, base=55*2**(root/12);
 const deg=(c,oct)=>{const n=parseInt(c,36);if(Number.isNaN(n))return null;return base*2**oct*2**((sc[n%sc.length]+12*Math.floor(n/sc.length))/12)};
 while(nextNote<a.currentTime+.12){
  const i=beat++%16,t=nextNote;
  const bn=deg(bassP[i],0);if(bn)mtone(bn,sixteenth*1.8,bw,.03,t);
  const ln=deg(leadP[i],2);if(ln&&!(boss_&&bossPhaseSilence(i)))mtone(ln,sixteenth*1.4,lw,.012,t);
  drum(drP[i],t);
  if(boss_&&i%2===0){const arp=deg(String((i/2)%sc.length),3);if(arp)mtone(arp,sixteenth*.8,"triangle",.006,t);}
  if(!jukebox.on&&p&&p.hp>0&&p.hp<=2&&i%8===0)mtone(70,.12,"sine",.05,t);
  if(riser>0){mtone(base*4*2**((8-riser)/6),sixteenth,"sawtooth",.008,t);riser--;}
  nextNote+=sixteenth*(i%2?1-sw:1+sw);
 }
}
function bossPhaseSilence(i){return boss.phase==="shift"&&i%4!==0}
function musicCue(kind){
 if(!a||!save.audio||a.state!=="running")return;const t=a.currentTime+.02,th=THEMES[themeId()]||THEMES[0],base=55*2**(th[2]/12);
 if(kind==="phase")riser=8;
 if(kind==="victory")[0,4,7,12,16].forEach((s,i)=>mtone(base*4*2**(s/12),.28,"triangle",.03,t+i*.09));
 if(kind==="power")[0,7,12,19].forEach((s,i)=>mtone(base*4*2**(s/12),.22,"square",.016,t+.5+i*.07));
 if(kind==="restore")[0,4,7,11].forEach(s=>mtone(base*2*2**(s/12),1.1,"sine",.02,t));
}
function playTheme(id){jukebox.on=true;jukebox.id=id;soundStart();if(a)nextNote=a.currentTime+.05;beat=0;}
function stopTheme(){jukebox.on=false;}
document.addEventListener("visibilitychange",()=>{if(!a)return;try{if(document.hidden)a.suspend();else if(save.audio)a.resume();}catch{}});
