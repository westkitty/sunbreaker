
/* ===== Authored power synergies (P04). Each has a trigger, a cost (the normal power cost plus
   the construct or state it consumes), a shared 45-tick synergy cooldown, and feedback. None
   refunds energy or creates constructs, so no synergy can loop or grant endless flight. */
const SYNERGIES=[
 {id:"resonant",name:"Resonant Step",a:0,b:7,recipe:"Place Hardlight, stand on or beside it, then Bass Kick: the step shatters into a launch and three shards."},
 {id:"shatter",name:"Shatter Dive",a:14,b:4,recipe:"Flash Freeze to make ice, then Rebound Drill onto the ice: it explodes into four shards and you bounce higher."},
 {id:"ricochet",name:"Ricochet Echo",a:13,b:1,recipe:"Prime Aftershot (activate it), then cast Bank Shot: an echo bank shot repeats from the origin with an extra bounce."},
 {id:"pendulum",name:"Pendulum Slam",a:3,b:9,recipe:"Swing on Anchor Shot, then activate Weight Dial: you release into a heavy slam that sends shock waves both ways on landing."},
 {id:"railgun",name:"Railgun",a:15,b:2,recipe:"Ride a rail with Rail Bite, then cast Momentum Battery: the rail fully charges a long piercing bolt."},
 {id:"firecatch",name:"Firecatch",a:18,b:8,recipe:"Plant Ember Stamp, catch a hostile shot with Catch Mitt near the ember, then throw it: the shot ignites and bursts on impact."},
 {id:"inksurge",name:"Ink Surge",a:5,b:16,recipe:"Paint an Ink Burst grip, Phase Drop beneath it, then burst upward through the paint: a higher launch and an ink spray."},
 {id:"freezetag",name:"Freeze Tag",a:6,b:14,recipe:"Tag a target with Return Address, then cast Flash Freeze: the tagged target is frozen in place (bosses briefly)."},
 {id:"huskbomb",name:"Husk Bomb",a:11,b:12,recipe:"Shed a Decoy Husk, then Snag Line it and throw: the husk detonates where it lands."}
];
const SYN_CD=45;let synCool=0,synBossFreeze=-999;
function synergyFire(id,x,y){
 const S0=SYNERGIES.find(q=>q.id===id);synCool=SYN_CD;label("SYNERGY · "+S0.name.toUpperCase(),x,y-24,"#fff3aa",70);feedback("synergy",x,y,{id:S0.b});
 tone(523,.1,"triangle",.04,undefined,1046);tone(784,.16,"triangle",.035,a?a.currentTime+.06:undefined,1568);
 if(RUN.kind==="campaign"||RUN.kind==="blackout"){save.seen.syn=save.seen.syn||{};if(!save.seen.syn[id]){save.seen.syn[id]=true;persist();}}
 runStats.synergies++;if(labState.active)labSynergy(id);
}
function synergyPre(id){if(id===2&&p.rail&&synCool<=0)p.energy=100;}
/* Called inside cast() after cost is paid; returns true when the synergy replaces the normal effect. */
function synergyCast(id,x,y,s,put,weapon){
 if(synCool>0)return false;
 if(id===7){const st=constructs.find(c=>c.kind==="step"&&Math.abs(c.x+c.w/2-x)<34&&Math.abs(c.y-(p.y+p.h))<30);
  if(st){st.t=0;p.vy=-7.2;p.on=false;for(let i=-1;i<=1;i++)weapon(s*4.4,i*.9-.4,{kind:"cone",w:9,h:7,damage:3,ttl:60});particle(st.x+st.w/2,st.y,"#d8fff6",18,3);synergyFire("resonant",x,y);return false;}}
 if(id===1&&p.after>0){p.after=0;echo.push({x:x+s*7,y,v:s*4.3,yv:-1.25,t:24,shot:{id:1,kind:"bank",bounces:5,ttl:195,damage:4,chained:true}});synergyFire("ricochet",x,y);return false;}
 if(id===9&&p.swing){p.swing=null;p.weight=0;p.slam=1;p.pendulum=1;p.vx=p.dir*6;p.vy=Math.max(p.vy,2);synergyFire("pendulum",x,y);return true;}
 if(id===2&&p.rail){weapon(s*8.2,0,{damage:7,kind:"pierce",w:30,h:6,railgun:true});p.energy=0;synergyFire("railgun",x,y);return true;}
 if(id===18&&p.caught&&constructs.some(c=>c.kind==="ember"&&dist(c.x,c.y,x,y)<64)){weapon(s*5.8,0,{kind:"caught",damage:p.caught+8,w:13,h:13,explode:true});p.caught=null;synergyFire("firecatch",x,y);return true;}
 if(id===16&&p.phase&&constructs.some(c=>c.kind==="paint"&&Math.abs(c.x+c.w/2-x)<30&&c.y<p.y+4&&c.y>p.y-70)){p.phase=0;p.vy=-7.6;for(let i=0;i<3;i++)weapon(s*(2+i),-2.4+i*.6,{kind:"ink",damage:3});synergyFire("inksurge",x,y);return true;}
 if(id===14&&p.tag&&p.tag.hp>0){const t=p.tag;if(t===boss){if(tick-synBossFreeze>300){synBossFreeze=tick;boss.timer+=40;boss.open=Math.max(boss.open,40);boss.leap=boss.run=0;}}else{t.stun=120;}put("ice",t.x-2,t.y-4,t.w+4,4,90);p.tag=null;synergyFire("freezetag",x,y);return false;}
 if(id===12&&!p.grab){const h=constructs.find(c=>c.kind==="husk"&&dist(c.x,c.y,p.x,p.y)<100);if(h){h.t=0;p.grab="husk";label("HUSK SNAGGED",x,y-18,d.light);return true;}}
 if(id===12&&p.grab==="husk"){weapon(s*5,-.5,{kind:"rock",damage:7,w:12,h:11,explode:true});p.grab=null;synergyFire("huskbomb",x,y);return true;}
 return false;
}
/* Called when a drill or slam lands on a surface. */
function synergyLand(f){
 if(p.pendulum){p.pendulum=0;for(const v of [-1,1])bullet(p.x+6,f.y-8,v*3.4,0,true,{id:9,kind:"wave",w:16,h:8,damage:4,ttl:60});}
 if(p.drill&&f.kind==="ice"&&synCool<=0){f.t=0;for(const [vx,vy] of [[-3,-2],[3,-2],[-2,-3.4],[2,-3.4]])bullet(f.x+f.w/2,f.y-4,vx,vy,true,{id:14,kind:"ice",w:6,h:6,damage:4,ttl:70});p.vy=-7;synergyFire("shatter",p.x+6,p.y);return true;}
 return false;
}
function synergyHit(f,s){
 if(!s||!s.explode)return;s.explode=false;particle(s.x,s.y,"#ffb36b",18,3);shake=Math.max(shake,3);
 for(const o of [...foes,...(boss.active?[boss]:[])])if(o!==f&&o.hp>0&&dist(o.x+o.w/2,o.y+o.h/2,s.x,s.y)<44)hurtFoe(o,4,{id:s.id,splash:true});
}
