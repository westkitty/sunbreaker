
/* ===== Multi-phase bosses (P02) with transforming arenas (P06).
   Each boss keeps its Corona signature kit (bossFire) and weakness, then gains authored phases
   that change attack selection, positioning, vulnerability and the arena. Phase shifts are a
   fixed 60-tick state: hostile shots are cleared, the arena change is announced, and the boss
   always becomes hittable again, so no shift can lock or trap the player. */
const ATTACK_TELL={rain:["RIGGING DROP","Leave the marked lanes"],lane:["GROUND SURGE","Jump the low wave, then the high one"],ring:["RING BURST","Slip between the spokes"],
 sweep:["TWIN SWEEP","Small hop between the lines"],dive:["DIVE","Move off the landing mark"],summon:["CALL","Clear the helpers or keep pressure"],lob:["LOB","Keep moving; shells land where you stood"],
 beam:["COLUMN","Step out of the bright column"],flare:["SOLAR FLARE","High flare: stay low · Low flare: jump"],well:["GRAVITY WELL","Walk against the pull"],crown:["DARK CROWN","Find the gap in the crown"]};
const PH=(name,attacks,move,o={})=>({name,attacks,move,rec:o.rec||62,tell:o.tell||32,armor:!!o.armor,open:o.open||28,at:o.at??1,arena:o.arena||null});
const BOSSES=[
 [PH("Foreman's Shift",["sig","lob"],"stalk"),PH("Meltdown",["sig","rain","beam"],"edge",{at:.55,arena:"collapse",armor:true,open:40})],
 [PH("Sermon of Glass",["sig","sweep"],"anchor"),PH("Rose Window Shatter",["sig","ring",["sig",13]],"hover",{at:.55,arena:"blink"})],
 [PH("Idle Torque",["sig","lane"],"stalk"),PH("Redline",["dive","sig","summon:P"],"pace",{at:.55,arena:"conveyor"})],
 [PH("Mooring",["sig","lob"],"leap"),PH("Undertow",["sweep","ring","sig"],"hover",{at:.55,arena:"gravity"})],
 [PH("Rivet Line",["sig","dive"],"leap"),PH("Hammer Bed",["sig","lane"],"edge",{at:.55,arena:"crusher",armor:true,open:40})],
 [PH("First Coat",["sig","sweep"],"stalk"),PH("Saturation",["lob","ring","summon:A"],"hover",{at:.55,arena:"flood"})],
 [PH("Sorting Run",["sig","lane"],"pace"),PH("Return to Sender",[["sig",1],"beam","sig"],"edge",{at:.55,arena:"platforms"})],
 [PH("Overture",["sig","sweep"],"anchor"),PH("Crescendo",["ring","sig","lane"],"hover",{at:.55,arena:"blink",rec:56})],
 [PH("Kindling",["sig","lob"],"stalk"),PH("Wildfire",["rain","sig","dive"],"edge",{at:.55,arena:"lanes"})],
 [PH("Grave Orbit",["sig","dive"],"leap"),PH("Tidal Lock",["ring","lob","sig"],"hover",{at:.55,arena:"gravity"})],
 [PH("High Tide",["sig","lane"],"stalk"),PH("Breach",["sweep","sig","summon:I"],"edge",{at:.55,arena:"flood"})],
 [PH("Locked Shell",["sig","sweep"],"stalk",{armor:true,open:44}),PH("Molt",["lob","ring","dive"],"pace",{at:.5,arena:"platforms",open:36,rec:54})],
 [PH("Puppet Dance",["sig","lane"],"anchor"),PH("Strings Cut",["sig","beam","summon:F"],"hover",{at:.55,arena:"debris"})],
 [PH("Attract Loop",["sig","sweep"],"pace"),PH("Continue?",[["sig",1],"ring","beam"],"edge",{at:.55,arena:"blink"})],
 [PH("Sleet",["sig","lob"],"stalk"),PH("Whiteout",["rain","sweep","sig"],"hover",{at:.55,arena:"ice"})],
 [PH("Breaker Trip",["sig","lane"],"leap"),PH("Live Bus",["sig","beam","dive"],"pace",{at:.55,arena:"rails"})],
 [PH("Street Level",["sig","dive"],"leap"),PH("Under-City",["summon:A","lane","sig"],"edge",{at:.55,arena:"collapse"})],
 [PH("Static",["sig","sweep"],"stalk"),PH("Storm Front",["ring","beam","sig"],"hover",{at:.55,arena:"wind"})],
 [PH("Opening Act",["sig","lob"],"pace"),PH("Grand Finale",["ring","summon:H","sig"],"edge",{at:.55,arena:"conveyor"})],
 [PH("Handshake",["sig","sweep"],"anchor"),PH("Splice",[["sig",7],["sig",14],"beam"],"hover",{at:.6,arena:"lanes"}),PH("Dead Channel",["sig","ring","rain"],"edge",{at:.28,arena:"crusher",rec:58})]
];
function bossDef(id){
 if(id===20)return finalePhases();
 let ph=BOSSES[id];
 if(RUN.kind==="blackout"){ // Blackout: earlier shifts and an overdrive phase with a borrowed kit
  ph=ph.map((q,i)=>i?{...q,at:Math.min(.7,q.at+.1)}:q);
  ph=[...ph,PH("Blackout Overdrive",["sig",["sig",(id+7)%20],"ring"],"edge",{at:.2,rec:56,open:30})];
 }
 return ph;
}
function bossSetup(b){b.def=bossDef(d.id);b.pi=0;b.ai=0;b.open=0;b.minions=0;b.summoned=0;b.home=b.x;b.y0=floor-b.h;b.shiftMsg=0;b.well=0;
 if(RUN.kind==="blackout"){b.hp=b.max=Math.round(b.max*1.15);}}
function bossPhase(b=boss){return b.def[b.pi]}
function nextAttack(b){const ph=bossPhase(b);return ph.attacks[b.ai%ph.attacks.length]}
function cueFor(a){
 if(a==="sig"){armTellFor(d.mode);return}
 if(Array.isArray(a)){enc.cue=SIGNAL_TELLS[a[1]]||SIGNAL_TELLS[d.id];return}
 if(typeof a==="string"&&a.startsWith("borrow:")){const k=Number(a.slice(7));enc.cue=[D[k].power.toUpperCase(),"Borrowed: "+(SIGNAL_TELLS[k]?.[1]||"read the shape"),k];return}
 const t=ATTACK_TELL[a.split(":")[0]];enc.cue=t?[t[0],t[1],d.id]:SIGNAL_TELLS[d.id];
}
function armTellFor(m){const i=m===19?[3,7,4,15,1][(boss.n+1)%5]:m;enc.cue=SIGNAL_TELLS[i]||SIGNAL_TELLS[d.id];}
function armTell(){if(!boss||!boss.def){enc.cue=SIGNAL_TELLS[d.id];return}cueFor(nextAttack(boss));}
function bossBeam(x,w,warn=40,on=18,y0=20,h0=floor-20){const r={x:clamp(x,level.gate,level.end-w),y:y0,w,h:h0};level.hazards.push({kind:"beam",r,x:r.x,y:floor,w,period:warn+on+2,on,off:2,warn,t0:tick,life:tick+warn+on+1,boss:true});}
function doAttack(a,b){
 const x=b.x+18,y=b.y+22,dir=b.dir;
 if(a==="sig"){bossFire(d.mode,b,d);return}
 if(Array.isArray(a)){bossFire(a[1],b,d);return}
 if(typeof a==="string"&&a.startsWith("borrow:")){bossFire(Number(a.slice(7)),b,d);return}
 const [kind,arg]=a.split(":");
 switch(kind){
  case "rain":for(const dx of [-58,0,58])events.push({type:"debris",x:clamp(p.x+dx,level.gate,level.end-19),y:28,t:42,w:12,life:65});break;
  case "lane":orb(x,floor-12,dir*3,0,{kind:"wave",w:16});orb(x,floor-46,dir*2.2,0,{kind:"wave",w:14,h:8});break;
  case "ring":for(let i=0;i<8;i++){const t=i*Math.PI/4+.2;orb(x,y,Math.cos(t)*1.6,Math.sin(t)*1.6,{kind:"seeker",home:0,ttl:150});}break;
  case "sweep":orb(x,floor-10,dir*2.6,0,{kind:"note",w:10});orb(x,floor-52,dir*2.6,0,{kind:"note",w:10});break;
  case "dive":{const tx=clamp(p.x,level.gate+20,level.end-56);b.leap=40;b.vx=(tx-b.x)/40;events.push({type:"pulse",x:tx+18,y:floor-9,t:40,w:1,life:30});break;}
  case "summon":{const alive=foes.filter(f=>f.minion&&f.hp>0).length;if(alive>=2||b.summoned>=6)break;const fam=arg||"W",F=FAMILIES[fam];const sx=clamp(b.x+(dir>0?-40:60),level.gate+10,level.end-30);
   const f={x:sx,y:floor-23,ground:floor,min:level.gate+4,max:level.end-10,type:F.base,family:fam,id:foes.length,hp:F.hp,dir:-dir,w:15,h:17,flash:0,t:0,minion:true};foes.push(f);
   const keep=foes;foes=[f];initFoes();foes=keep;f.cd=60;b.summoned++;particle(sx+7,floor-10,d.light,10);break;}
  case "lob":for(let i=0;i<3;i++){const tx=p.x+(i-1)*28;orb(x,y,(tx-x)/56,-3.1,{kind:"shell",grav:.11,bounces:0,ttl:140});}break;
  case "beam":bossBeam(p.x-6,20);break;
  case "flare":{const high=b.n%2===0;bossBeam(level.gate,level.end-level.gate,44,20,high?floor-62:floor-15,high?26:15);break;}
  case "well":b.well=110;break;
  case "crown":{const gap=Math.floor((b.n*3)%12);for(let i=0;i<12;i++){if(i===gap||i===(gap+1)%12)continue;const t=i*Math.PI/6;orb(x,y,Math.cos(t)*1.35,Math.sin(t)*1.35,{kind:"ghost",ttl:170});}break;}
 }
}
function bossMove(b){
 const ph=bossPhase(b);if(b.run>0){b.x+=b.vx;b.run--;return}
 if(b.leap>0){let t=b.leap;b.leap--;let span=d.mode===9?50:d.mode===3?45:d.mode===16?39:d.mode===4?34:32;b.x+=b.vx;b.y=floor-b.h-Math.sin(clamp(t/span,0,1)*Math.PI)*(d.mode===9?88:55);return}
 const ground=floor-b.h;
 switch(b.phase==="shift"?"anchor":ph.move){
  case "hover":{const target=b.open>0?ground:ground-34+Math.sin(tick*.05)*6;b.y+=(target-b.y)*.08;if(b.phase==="wait")b.x+=clamp(p.x+(p.x<level.gate+130?70:-70)-b.x,-.6,.6);break;}
  case "edge":{b.y+=(ground-b.y)*.3;const far=p.x<level.gate+130?level.end-60:level.gate+24;if(b.phase==="wait")b.x+=clamp(far-b.x,-1.1,1.1);break;}
  case "pace":{b.y+=(ground-b.y)*.3;b.x+=b.dir*0+Math.sin(tick*.03)*.9;break;}
  case "anchor":{b.y+=(ground-b.y)*.3;b.x+=clamp(b.home-b.x,-.5,.5);break;}
  default:{b.y=ground;if(b.phase==="wait"&&b.n>0)b.x+=b.dir*(d.mode===17?.83:.38);}
 }
}
function updateBoss(){
 let b=boss;if(!b.active){if(p.x>level.gate+10){b.active=true;checkpoint=2;armTell();presentation.arenaStart=frame;afterEvent("anoint",b.x+20,b.y+32,b.dir);pulseAt("boss",b.x+20,b.y+22,artD(d)[5]);tone(109,.4,"triangle",.04,undefined,55);label(bossName(),level.gate+76,64,d.light,100);announce(d.boss+" battle · "+bossPhase(b).name);
   if(world.splits.length<=level.sectors.length)world.splits.push(stageTime);musicCue("boss");if(bossPhase(b).arena)arenaStart(bossPhase(b).arena);if(d.id===20)finaleBegin();}return;}
 b.dir=p.x<b.x?-1:1;if(b.flash)b.flash--;if(b.shield>0)b.shield--;if(b.open>0)b.open--;
 bossMove(b);b.x=clamp(b.x,level.gate+20,level.end-56);
 if(b.well>0){b.well--;if(!p.dash)p.vx+=sign(b.x+20-p.x)*.11;}
 for(let i=level.hazards.length-1;i>=0;i--){const h=level.hazards[i];if(h.boss&&tick>=h.life)level.hazards.splice(i,1);}
 if(b.hp<=0){if(d.id===20&&!finaleDone())return;win();return;}
 const ph=b.def;
 if(b.phase!=="shift"&&b.pi+1<ph.length&&b.hp<=b.max*ph[b.pi+1].at){
  b.phase="shift";b.timer=60;b.leap=0;b.run=0;b.open=0;shots=shots.filter(s=>s.friendly);level.hazards=level.hazards.filter(h=>!h.boss);
  const next=ph[b.pi+1];label("PHASE · "+next.name.toUpperCase(),level.gate+130,70,"#ffe7a8",90);announce(d.boss+": "+next.name);enc.cue=["PHASE SHIFT","Arena changing · "+(ARENA_LABEL[next.arena]||"hold position"),d.id];
  if(next.arena)arenaStart(next.arena);musicCue("phase");feedback("phase",b.x+20,b.y+20);
 }
 if(--b.timer<=0){
  if(b.phase==="shift"){b.pi++;b.ai=0;b.phase="warn";b.timer=40;armTell();if(d.id===20)finalePhase(b.pi);}
  else if(b.phase==="warn"){b.n++;const a=nextAttack(b);doAttack(a,b);b.ai++;b.phase="wait";const P=bossPhase(b);b.timer=(save.assist?P.rec+28:P.rec)-(b.hp<b.max/2?6:0)+(d.mode%4)*3;b.open=P.open;}
  else{b.phase="warn";armTell();const P=bossPhase(b);b.timer=(save.assist?P.tell+12:P.tell)+(d.mode%3)*3;}
 }
 if(hit(p,b)&&b.phase!=="shift"){if(p.drill||p.slam){hurtFoe(b,5,{id:p.drill?4:9});p.vy=-5.7;p.drill=p.slam=0}else damage(2,b.x)}
}
/* Called from hurtFoe for the boss; returns the adjusted damage (0 = absorbed). */
function bossDamage(n,s){
 const b=boss;if(b.phase==="shift"){if(b.shiftMsg!==tick>>4){b.shiftMsg=tick>>4;label("PHASE SHIFT",b.x+20,b.y-12,"#ffe7a8",20);}return 0;}
 const ph=bossPhase(b);if(ph.armor&&b.open<=0&&s.kind!=="charge"&&s.id!==d.weak)n*=.5;if(b.open>0)n*=1.25;return n;
}
