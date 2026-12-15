
/* ===== World systems (P01/P06/P07): movers, blink and crumble surfaces, zones, timed hazards,
   springs, mastery routes, sector splits and transforming boss arenas. All state advances from
   the authoritative stage tick, so behaviour is deterministic and independent of frame rate. */
const world={sector:0,splits:[],routesTaken:0,routeNames:new Set(),zone:null,arenaKind:null,net:0};
const NORMAL_ZONE=Object.freeze({g:1,cap:9}), WATER_ZONE=Object.freeze({g:.42,cap:2.4}), LOWG_ZONE=Object.freeze({g:.55,cap:9});
function worldReset(keep){if(!keep){world.splits=[];world.routesTaken=0;world.routeNames=new Set();}world.sector=0;world.zone=null;world.arenaKind=null;world.net=0;
 if(keep&&checkpoint>=1)world.sector=level.sectors.filter(x=>x<p.x).length;}
function hazPhase(h){return ((tick-(h.t0||0)+h.off)%h.period+h.period)%h.period}
function hazState(h){const ph=hazPhase(h),s=h.period-h.on;return ph>=s?2:ph>=s-h.warn?1:0}
function hazRect(h){
 switch(h.kind){
  case "vent":return {x:h.x,y:h.y-40,w:h.w,h:40};
  case "crusher":return {x:h.x,y:h.y-112,w:h.w,h:112};
  case "pulse":return {x:h.x,y:h.y-18,w:h.w,h:18};
  case "zap":return {x:h.x,y:h.y-5,w:h.w,h:5};
  case "arc":return {x:h.x,y:h.y-70,w:h.w,h:70};
  default:return null;
 }
}
function zoneAt(x,y){
 for(const z of level.zones){if(x<z.x||x>z.x+z.w)continue;if(z.phys==="water"){if(y>=z.top&&y<=z.bottom+4)return z;}else return z;}
 return null;
}
function zoneGravity(){const z=world.zone;return !z?NORMAL_ZONE:z.phys==="water"?WATER_ZONE:z.phys==="lowg"?LOWG_ZONE:NORMAL_ZONE}
function zoneSpeed(){return world.zone&&world.zone.phys==="water"?.72:1}
function inWater(){return !!(world.zone&&world.zone.phys==="water")}
function solids(){
 const out=[];for(const f of level.ford)if(!f.collapse)out.push(f);
 for(const f of level.platforms)if(!f.collapse)out.push(f);
 for(const c of constructs)if(c.kind==="step"||c.kind==="ice"||c.kind==="paint")out.push(c);
 return out;
}
/* Runs before player physics: moves platforms, applies carry, updates blink/crumble. */
function worldTick(){
 const T=2*Math.PI;
 for(const pl of level.platforms){
  if(pl.mv){const a=Math.sin(T*tick/pl.mv.period),nx=pl.mv.x0+pl.mv.ax*a,ny=pl.mv.y0+pl.mv.ay*a;pl.mv.dx=nx-pl.x;pl.mv.dy=ny-pl.y;pl.x=nx;pl.y=ny;
   if(p.on&&p.walkOn===pl){p.x+=pl.mv.dx;p.y+=pl.mv.dy;}}
  if(pl.bl){const on=Math.round(pl.bl.on*(pl.bl.calm?1.25:1));const ph=(tick+pl.bl.off)%pl.bl.period;pl.collapse=ph>=Math.min(pl.bl.period-12,on);pl.blinkWarn=!pl.collapse&&ph>=on-24;}
 }
 for(const f of [...level.ford,...level.platforms]){
  if(!f.crumble)continue;
  if(f.collapse&&!f.bl){if(tick>=f.reformAt&&!(p.x+p.w>f.x&&p.x<f.x+f.w&&p.y+p.h>f.y-2&&p.y<f.y+8)){f.collapse=false;f.ct=0;}continue;}
  if(p.on&&p.walkOn===f){f.ct=(f.ct||0)+1;if(f.ct>=(f.main?78:46)){f.collapse=true;f.reformAt=tick+200;particle(p.x+6,f.y,"#ffc472",10,2);tone(120,.12,"sawtooth",.03,undefined,60);}}
  else if(f.ct>0)f.ct=Math.max(0,f.ct-1);
 }
 world.zone=zoneAt(p.x+6,p.y+12);
 if(world.zone&&world.zone.phys==="wind"&&!p.rail)p.vx+=world.zone.force*.08;
 if(level.arena)arenaTick();
}
/* Runs after movement: springs, hazards, mastery routes, sector splits. */
function worldAfterMove(){
 for(const s of level.springs){if(s.t>0)s.t--;if(p.vy>=0&&p.x+p.w>s.x&&p.x<s.x+s.w&&p.y+p.h>=s.y-1&&p.y+p.h<=s.y+7){p.vy=-7.6;p.on=false;p.y=s.y-p.h-1;s.t=10;tone(330,.1,"triangle",.035,undefined,660);actionBeat("dash",p.x+6,p.y+18,d.light);}}
 for(const h of level.hazards){
  const st=hazState(h),ph=hazPhase(h);
  if(h.kind==="drop"){if(ph===h.period-h.on-h.warn)events.push({type:"debris",x:h.x,y:28,t:h.warn,w:12,life:65});continue;}
  if(h.kind==="hail"){if(ph===h.period-h.on)for(let i=0;i<2;i++)orb(h.x+i*22,12,0,1.1,{kind:"ice",grav:.045,ttl:160});continue;}
  if(st!==2)continue;const r=hazRect(h);if(!r)continue;
  if(h.kind==="zap"&&!p.on)continue;
  if(hit(p,r))damage(1,r.x+r.w/2);if(mode!=="play")return;
 }
 for(const m of level.mastery){if(m.taken)continue;if(dist(p.x+6,p.y+10,m.rx,m.ry)<20){m.taken=true;world.routesTaken++;world.routeNames.add(m.name);
  if(m.reward==="heart")p.hp=Math.min(maxHP(),p.hp+2);else p.en=100;pulseAt("reward",m.rx,m.ry,artD(d)[5]);particle(m.rx,m.ry,d.light,18);label("MASTERY ROUTE · "+m.name.toUpperCase(),m.rx,m.ry-16,d.light,80);tone(784,.18,"triangle",.04,undefined,1175);}}
 if(p.on&&p.walkOn&&p.walkOn.route)world.routeNames.add(p.walkOn.route);
 while(world.sector<level.sectors.length&&p.x>=level.sectors[world.sector]){if(world.sector>0||level.sectors[0]>40)world.splits.push(stageTime);world.sector++;}
 if(level.arena&&world.net&&p.y>floor+14){p.y=floor+14;p.vy=-7.2;p.inv=Math.max(p.inv,20);label("SAFETY NET",p.x,p.y-30,"#bff8ff",40);}
}
/* ---- Transforming arenas (P06): a few tested primitives composed per boss ---- */
const ARENA_LABEL={platforms:"DOCK PLATFORMS DEPLOY",collapse:"FLOOR SECTIONS WILL DROP",flood:"FLOOD RISING",gravity:"GRAVITY FAILING",lanes:"BUS LANES LIVE",crusher:"PRESSES ARMED",conveyor:"DRIVE BELT ENGAGED",wind:"STORM GUSTS",blink:"SCREENS FLICKER",debris:"RIGGING LOOSE",ice:"HAIL FRONT",rails:"RAILS CHARGED",eclipse:"ECLIPSE ARRAY",dawn:"DAWN ENGINE ONLINE"};
function arenaStart(kind){
 if(!kind)return;const g0=level.gate, A=level.arena||(level.arena={kinds:[],t0:tick,parts:[]});
 if(A.kinds.includes(kind))return;A.kinds.push(kind);world.arenaKind=kind;
 const add=(h)=>{h.t0=tick;h.arena=true;level.hazards.push(h);A.parts.push(h);return h};
 const plat=(x,y,w,o={})=>{const pl={x,y,w,h:8,one:true,arena:true,...o};if(pl.mv){pl.mv.x0=x;pl.mv.y0=y;pl.mv.dx=0;pl.mv.dy=0;}level.platforms.push(pl);return pl};
 label(ARENA_LABEL[kind]||"ARENA SHIFT",g0+130,58,"#ffe7a8",90);tone(160,.3,"sawtooth",.03,undefined,320);
 switch(kind){
  case "platforms":plat(g0+40,floor-46,40,{mv:{ax:30,ay:0,period:220}});plat(g0+170,floor-60,40,{mv:{ax:0,ay:18,period:180}});break;
  case "collapse":world.net=1;A.collapse={period:300};break;
  case "flood":{const z={kind:"water",phys:"water",x:g0-10,w:300,top:floor,bottom:floor,force:0,arena:true};level.zones.push(z);A.flood=z;plat(g0+50,floor-50,44);plat(g0+180,floor-50,44);break;}
  case "gravity":{const z={kind:"lowg",phys:"none",x:g0-10,w:300,top:0,bottom:floor,force:0,arena:true};level.zones.push(z);A.grav=z;break;}
  case "lanes":add({kind:"zap",x:g0+20,y:floor,w:105,period:240,on:60,off:0,warn:50});add({kind:"zap",x:g0+140,y:floor,w:105,period:240,on:60,off:120,warn:50});plat(g0+120,floor-44,30);break;
  case "crusher":[30,95,160,225].forEach((dx,i)=>add({kind:"crusher",x:g0+dx,y:floor,w:28,period:200,on:22,off:i*50,warn:45}));break;
  case "conveyor":A.belt={period:360};break;
  case "wind":{const z={kind:"wind",phys:"wind",x:g0-10,w:300,top:0,bottom:floor,force:0,arena:true};level.zones.push(z);A.wind=z;break;}
  case "blink":[[40,48,0],[120,62,50],[200,48,100]].forEach(([dx,dy,o])=>plat(g0+dx,floor-dy,36,{bl:{period:150,on:100,off:o}}));break;
  case "debris":A.debris={period:110};break;
  case "ice":for(const f of level.ford)if(f.arena)f.ice=true;A.hail={period:150};break;
  case "rails":plat(g0+30,floor-50,50);plat(g0+190,floor-50,50);level.props.push({x:g0+130,y:floor-110,wx:g0+90,w:80,top:floor,arena:true});add({kind:"zap",x:g0+85,y:floor,w:90,period:200,on:60,off:0,warn:50});break;
  case "eclipse":plat(g0+60,floor-52,40,{mv:{ax:40,ay:0,period:260}});A.collapse={period:340};world.net=1;break;
  case "dawn":A.debris={period:90};A.belt={period:300};break;
 }
}
function arenaTick(){
 const A=level.arena,t=tick-A.t0;
 if(A.collapse){const per=A.collapse.period,ph=t%per,which=Math.floor(t/per)%2;const br=level.ford.filter(f=>f.arena&&f.breakable);
  br.forEach((f,i)=>{const mine=i===which;f.warn=mine&&ph>=per-160&&ph<per-100;f.collapse=mine&&ph>=per-100;});}
 if(A.flood){const z=A.flood,cyc=t%780;const lvl=cyc<120?cyc/120:cyc<420?1:cyc<540?1-(cyc-420)/120:0;z.top=floor-34*lvl;A.floodWarn=cyc>=720;}
 if(A.grav){const ph=t%420;A.grav.phys=ph>=200&&ph<400?"lowg":"none";A.gravWarn=ph>=140&&ph<200;}
 if(A.belt){const ph=t%A.belt.period,dir=Math.floor(t/A.belt.period)%2?-1:1;for(const f of level.ford)if(f.arena)f.carry=ph<A.belt.period-60?.7*dir:0;A.beltWarn=ph>=A.belt.period-60;}
 if(A.wind){const ph=t%300,dir=Math.floor(t/300)%2?-1:1;A.wind.force=ph>=180?(ph>=230?1.1*dir:0):0;A.windWarn=ph>=180&&ph<230;A.windDir=dir;}
 if(A.debris){const per=A.debris.period;if(t%per===0){const lanes=[30,80,130,180,230].map(dx=>level.gate+dx);const safe=Math.floor(t/per)%5;lanes.forEach((x,i)=>{if(i!==safe&&i%2===(Math.floor(t/per)%2))events.push({type:"debris",x,y:28,t:42,w:12,life:65});});}}
 if(A.hail&&t%A.hail.period===A.hail.period-1){const x=clamp(p.x-20,level.gate+10,level.end-40);orb(x,10,0,1,{kind:"ice",grav:.045,ttl:160});orb(x+44,10,0,1,{kind:"ice",grav:.045,ttl:160});}
}
/* ---- Rendering of world systems (presentation only) ---- */
const stripe=(x,y,w,h,c)=>{g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle=c;for(let i=-h;i<w;i+=6)g.fillRect(x+i,y,3,h);g.restore();};
function drawWorldBack(){
 for(const m of level.landmarks){const x=m.x-cam;if(x<-90||x>W+60)continue;const A=artD(d);
  g.save();g.globalAlpha=.55;rect(x,m.y-118,22,118,mix(A[2],A[3],.4));rect(x+4,m.y-130,14,12,mix(A[3],A[4],.3));rect(x+8,m.y-140,6,10,A[4]);
  for(let i=0;i<5;i++)rect(x+5,m.y-110+i*20,12,2,save.clears[d.id]?A[5]:mix(A[3],A[4],.5));g.restore();
  if(Math.abs(m.x-p.x)<150){g.font="bold 6px monospace";g.textAlign="left";g.fillStyle="#ffeccc";g.fillText(m.name.toUpperCase(),x+26,m.y-122);}}
 for(const z of level.zones){const x=z.x-cam;if(x+z.w<0||x>W)continue;
  if(z.phys==="water"&&z.bottom-z.top>1){g.save();g.globalAlpha=isLite()?.35:.45;rect(x,z.top,z.w,z.bottom-z.top,z.kind==="ink"?"#7a2f7a":"#2d6fa3");g.globalAlpha=.9;
   for(let i=0;i<z.w;i+=8)rect(x+i,z.top+((reduced||S().lowStim)?0:Math.sin((frame+i)*.08)),5,1,z.kind==="ink"?"#ff9be9":"#bff1ff");g.restore();}
  else if(z.phys==="lowg"){g.save();g.globalAlpha=.5;for(let i=0;i<z.w;i+=22){const yy=40+((i*37+(S().lowStim?0:frame*.3))%130);rect(x+i,yy,1,1,"#c8f6ff");}rect(x,floor-1,z.w,1,"#7fd8ff");g.restore();}
  else if(z.phys==="wind"&&z.force){g.save();g.globalAlpha=.4;for(let i=0;i<12;i++){const yy=40+i*12,xx=(i*53+frame*3*sign(z.force))%z.w;rect(x+(xx+z.w)%z.w,yy,14,1,"#e4f7ff");}g.restore();}}
}
function drawWorld(){
 for(const pl of level.platforms){const x=pl.x-cam;if(x+pl.w<0||x>W)continue;
  if(pl.bl&&pl.collapse){g.save();g.globalAlpha=.5;for(let i=0;i<pl.w;i+=4)rect(x+i,pl.y,2,1,"#cfe9ff");g.restore();}
  else if(pl.blinkWarn&&frame%8<4)rect(x,pl.y-1,pl.w,1,"#ffffff");
  if(pl.mv&&!pl.collapse){rect(x+pl.w/2-1,pl.y+8,2,3,"#8a90b0");}
  if(pl.restored&&!pl.collapse){rect(x,pl.y+7,pl.w,1,artD(d)[5]);}
  if(pl.route&&!pl.collapse){rect(x+1,pl.y-1,3,1,"#fff3aa");}}
 for(const f of [...level.ford,...level.platforms]){if(!f.crumble||f.collapse||!(f.ct>20))continue;const x=f.x-cam;for(let i=4;i<f.w;i+=11)rect(x+i,f.y+1,4,1,"#ffb07a");}
 for(const f of level.ford){if(!f.ice||f.collapse)continue;const x=f.x-cam;if(x+f.w<0||x>W)continue;rect(x,f.y,f.w,1,"#e8fbff");for(let i=3;i<f.w;i+=9)rect(x+i,f.y+1,3,1,"#a8dcf5");}
 for(const f of level.ford){if(!f.warn)continue;const x=f.x-cam;if(frame%10<6)stripe(x,f.y,f.w,4,"#ff8b78");}
 for(const s of level.springs){const x=s.x-cam;if(x<-20||x>W+20)continue;rect(x,s.y-(s.t?4:0),s.w,3,"#ffd56b");rect(x+3,s.y+1,s.w-6,3,"#9a6a3a");g.font="bold 5px monospace";g.textAlign="center";g.fillStyle="#2a1d10";g.fillText("^",x+s.w/2,s.y+2);}
 for(const h of level.hazards){const r=hazRect(h);if(!r)continue;const x=r.x-cam;if(x+r.w<-4||x>W+4)continue;const st=hazState(h);
  if(h.kind==="vent"){rect(x,h.y-3,h.w,3,"#3b2830");if(st===1){if(frame%8<5)stripe(x,h.y-8,h.w,5,"#ffb36b");}else if(st===2){g.save();g.globalAlpha=.85;rect(x+2,r.y,h.w-4,r.h,"#ff7a4a");rect(x+5,r.y+4,h.w-10,r.h-4,"#ffe08a");g.restore();}}
  else if(h.kind==="crusher"){const ph=hazPhase(h),s0=h.period-h.on,ext=st===2?1:st===1?.15*(ph-(s0-h.warn))/h.warn:0;const y0=r.y,len=8+ext*(r.h-14);rect(x,y0,h.w,len,"#45465c");rect(x+2,y0+len-5,h.w-4,5,"#9aa0bb");if(st===1){if(frame%8<5)stripe(x,h.y-4,h.w,4,"#ff8b78");}}
  else if(h.kind==="pulse"){if(st===1){if(frame%8<5)stripe(x,h.y-4,h.w,3,"#ffd0a0");}else if(st===2){g.save();g.globalAlpha=.75;rect(x,r.y,h.w,r.h,"#ff9be0");rect(x+3,r.y+3,h.w-6,2,"#fff");g.restore();}else rect(x,h.y-2,h.w,1,"#8b6b8f");}
  else if(h.kind==="zap"){rect(x,h.y-1,h.w,1,"#5d5a3a");if(st===1){if(frame%6<3)stripe(x,h.y-4,h.w,3,"#fff07a");}else if(st===2){for(let i=0;i<h.w;i+=5)rect(x+i,h.y-5+((i+frame)%3),3,4,"#fff79a");}}
  else if(h.kind==="arc"){rect(x-3,h.y-74,14,4,"#4a4d68");rect(x-3,h.y-3,14,3,"#4a4d68");if(st===1){if(frame%6<3)rect(x+3,r.y,2,r.h,"#fff5a0");}else if(st===2){g.save();g.globalAlpha=.9;for(let yy=r.y;yy<r.y+r.h;yy+=4)rect(x+((yy+frame)%5)-1,yy,4,3,"#e6fbff");g.restore();}}
  if(st===1){g.font="bold 7px monospace";g.textAlign="center";g.fillStyle="#fff1d0";g.fillText("!",x+r.w/2,r.y-3);}
 }
 const A=level.arena;if(A){g.font="bold 6px monospace";g.textAlign="center";g.fillStyle="#ffe7a8";
  const warn=A.floodWarn?"FLOOD RISING":A.gravWarn?"GRAVITY DROPPING":A.beltWarn?"BELT REVERSING":A.windWarn?(A.windDir>0?"GUST →":"← GUST"):"";if(warn&&frame%20<14)g.fillText(warn,W/2,48);}
 for(const m of level.mastery){const x=m.x-cam;if(!m.taken&&x>-20&&x<W+20){g.save();g.globalAlpha=.85;poly(g,"#fff3aa",[x,m.y-8,x+3,m.y-5,x,m.y-2,x-3,m.y-5]);g.restore();}
  const rx=m.rx-cam;if(!m.taken&&rx>-20&&rx<W+20){const yy=m.ry+((reduced||S().lowStim)?0:Math.sin(frame*.1)*1.5);poly(g,"#172036",[rx-6,yy,rx,yy-7,rx+6,yy,rx,yy+7]);poly(g,m.reward==="heart"?"#f77386":"#ffe68a",[rx-4,yy,rx,yy-5,rx+4,yy,rx,yy+5]);}}
}
