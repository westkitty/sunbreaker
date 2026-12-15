const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(Math.round(x*2)/2,Math.round(y*2)/2,w,h)};
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n)); const sign=(n)=>n<0?-1:1;
function rng(seed){return()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)}
function hit(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
function dist(x,y,u,v){return Math.hypot(x-u,y-v)}
const maxHP=()=>save.assist?10:6;
function geo(s){
 const ford=[], platforms=[], props=[], drops=[], routes=[], enemy=[];let x=0;
 const widths=[163,130,142,125,139,134,160,137,151,129]; const gaps=[35,45,39,47,40,50,34,44,37];
 for(let i=0;i<10;i++){
   let h=s.path[i], y=floor-12*h, w=widths[(i+(s.id%3))%10]+(i===0?25:0)+([0,13,-9,23,-12,7,18][(s.id*3+i*2)%7]);const m=(s.mode+i)%5;
   ford.push({x,y,w,h:90,main:true,tile:i,carry:s.mode===2?(i%2?0.85:-.45):0});
   if(i>0 && i<9){
     const topY=y-37-((i+s.id)%2)*11; const a=x+18+(m*3);
     platforms.push({x:a,y:topY,w:49+m*4,h:8,one:true,thin:s.mode===16});
     if(i%2===0)platforms.push({x:x+w-38,y:y-67,w:42,h:8,one:true,thin:true});
     if(i%3===0)drops.push({x:a+17,y:topY-13,kind:i===6?"heart":"energy"});
     if(i!==4&&i!==7)enemy.push({x:x+w-56,y:y-23,ground:y,min:x+14,max:x+w-17,type:(i+s.mode)%4});
     if(i>=5&&i%2===1)enemy.push({x:a+24,y:topY-20,ground:topY,min:a+4,max:a+50,type:2});
   }
   if(i<9){
     let gap=gaps[(i+s.id)%9];
     let hN=s.path[i+1], high=Math.min(y,floor-12*hN);
     props.push({x:x+w+gap/2,y:high-76,wx:x+w,w:gap,top:y});
     if(i===2||i===6) routes.push({x:x+w+gap/2-10,y:high-94,kind:s.weak});
     if(i===8) gap-=7;
     x+=w+gap;
   }else x+=w;
 }
 const gate=x+30;
 ford.push({x:x-5,y:floor,w:83,h:90,arena:true},{x:x+78,y:floor,w:44,h:90,arena:true,breakable:true},{x:x+122,y:floor,w:43,h:90,arena:true},{x:x+165,y:floor,w:44,h:90,arena:true,breakable:true},{x:x+209,y:floor,w:96,h:90,arena:true});
 return {ford,platforms,props,drops,routes,enemy,gate,end:gate+258,w:gate+270,mid:ford[5].x+14};
}
function start(id,keep=false){
 if(!D[id]||id===20&&total()<20)return;
 d=D[id];level=geo(d);mode="play";if(!keep){stageTime=deaths=kills=0;checkpoint=0}tick=0;ending=0;cam=0;flash=shake=0;clear();trailFx.length=0;fresnel.length=0; held=fireClock=dashLock=powerLock=0;
 shots=[];chips=level.drops.map(x=>({...x}));sparks=[];labels=[];constructs=[];echo=[];events=[];foes=level.enemy.map((e,i)=>({...e,id:i,hp:e.type===3?4:3,dir:i%2?-1:1,w:15,h:17,flash:0,t:20+i*13}));
 let x=checkpoint===2?level.gate+28:checkpoint===1?level.mid:20;
 let platform=level.ford.find(f=>x>=f.x&&x<f.x+f.w);
 p={x,y:(platform?.y??floor)-21,w:12,h:20,vx:0,vy:0,dir:1,hp:maxHP(),en:100,inv:45,on:false,coyote:0,buf:0,dash:0,energy:0,weight:0,drill:0,slam:0,phase:0,paint:0,shed:0,swing:null,rail:null,stamp:null,tag:null,grab:null,caught:null,mitt:0,after:0,swap:0,parry:0,quick:0,charge:0};
 boss={x:level.gate+184,y:floor-51,w:40,h:51,hp:id===20?80:34+Math.floor(id/4)*3,max:id===20?80:34+Math.floor(id/4)*3,active:false,phase:"warn",timer:80,n:0,flash:0,dir:-1,shield:0};
 if(!available().includes(save.power))save.power=-1;
 $("mission").textContent=d.name.toUpperCase();$("brief").textContent=" · "+comms[d.id];
 $("ops").hidden=true;resume();resetTake(keep);transitionStart(keep);powerUI();announce(d.name+" started");
 label(d.name,p.x+89,p.y-54,d.light,102);tone(223,.2,"triangle",.035,undefined,446);
}
function particle(x,y,c,n=9,spread=2){if(isLite())n=Math.max(2,n>>2);for(let i=0;i<n&&sparks.length<140;i++)sparks.push({x,y,vx:(Math.random()-.5)*spread*2,vy:(Math.random()-.72)*spread*2,t:12+Math.random()*20,c});}
function label(text,x,y,col="#fff3cf",life=45){if(labels.length<9)labels.push({text,x,y,c:col,t:life})}
function damage(n,x){if(p.inv||p.dash||p.drill)return;p.hp-=save.assist?1:n+(p.shed?1:0);enc.damages++;emitFx(d.id,p.x+6,p.y+8,p.dir,"hit");p.inv=65;p.vy=-3.2;p.vx=sign(p.x-x)*2.8;shake=5;flash=5;particle(p.x+6,p.y+9,"#fe727a");tone(190,.15,"sawtooth",.044,undefined,78);if(p.hp<=0)respawn();}
function respawn(){const out={x:p.x,y:p.y};deaths++;if(save.assist)checkpoint=Math.max(checkpoint,p.x>level.mid?1:0);let old=stageTime;start(d.id,true);stageTime=old;pulseAt("death",out.x,out.y,d.light);label("SIGNAL REACQUIRED",p.x+58,p.y-33,d.light,80)}
function solids(){return [...level.ford.filter(f=>!f.collapse),...level.platforms,...constructs.filter(c=>c.kind==="step"||c.kind==="ice"||c.kind==="paint")]}
function bullet(x,y,vx,vy,friendly=true,extra={}){if(shots.length>=125)return;shots.push({x,y,w:5,h:4,vx,vy,friendly,ttl:160,hp:1,damage:1,kind:"bolt",...extra});}
function orb(x,y,vx,vy,e={}){bullet(x,y,vx,vy,false,{w:7,h:7,...e})}
function scatter(x,y,dir,count,step,speed,kind){for(let i=0;i<count;i++)orb(x,y,dir*speed,(i-(count-1)/2)*step,{kind});}
function cast(forceId=save.power){
 if(powerLock>0&&!(p.quick&&forceId!==p.chainFrom))return;
 const id=forceId;if(id<0){fire(false);return}let follow=Boolean(p.quick&&id!==19&&p.chainFrom!==id);const cost=follow?0:18;if(p.en+1e-6<cost){label("POWER LOW",p.x,p.y-12);return}
 if(id===3&&!p.swing){let choices=level.props.filter(q=>Math.abs(q.x-p.x)<125&&q.y<p.y-7);if(!choices.length){label("GET CLOSER TO A HOOK",p.x+38,p.y-18);return}}
 if(id===15&&!p.rail&&!level.props.some(q=>Math.abs(q.x-p.x)<105)){label("GET CLOSER TO A RAIL",p.x+39,p.y-18);return}
 if(id===12&&!p.grab&&!events.some(e=>e.type==="debris"&&Math.abs(e.x-p.x)<130)&&![...foes,...(boss.active?[boss]:[])].some(e=>e.hp>0&&dist(e.x,e.y,p.x,p.y)<115)){label("NO TARGET IN RANGE",p.x+38,p.y-18);return}
 if(id===2&&p.energy<12){label("DASH TO STORE MOMENTUM",p.x+49,p.y-19);return}
 if(id===19&&p.swap&&available().length<3)return;
 emitFx(id,p.x+8,p.y+8,p.dir);enc.powers++;p.en-=cost;powerLock=follow?0:17; if(p.swap&&id!==19)p.swap=0;p.quick=0;p.chainFrom=null;let x=p.x+p.w/2,y=p.y+9,s=p.dir;
 particle(x,y,D[id].light,10);tone(378+id*14,.12,"triangle",.045,undefined,720+id*8);
 const put=(k,x,y,w,h,t,other={})=>{constructs.push({kind:k,x,y,w,h,t,...other});if(constructs.length>24)constructs.shift()};
 const weapon=(vx,vy,o={})=>bullet(x+s*7,y,vx,vy,true,{id,chained:follow,damage:3,...o});
 switch(id){
 case 0: put("step",x+s*20-14,clamp(p.y+32,47,196),29,7,230);break;
 case 1: weapon(s*4.3,-1.25,{damage:4,kind:"bank",bounces:4,ttl:195});break;
 case 2: weapon(s*7.5,0,{damage:3+p.energy/28,kind:"pierce",w:20,h:5});p.energy=0;break;
 case 3: if(p.swing){p.swing=null;p.vy=-3.4;break}let q=level.props.filter(q=>Math.abs(q.x-p.x)<125&&q.y<p.y-7).sort((a,b)=>dist(a.x,a.y,x,y)-dist(b.x,b.y,x,y))[0];p.swing={x:q.x,y:q.y,len:clamp(dist(q.x,q.y,x,y)*.86,28,83),t:95};break;
 case 4: p.drill=47;p.vy=5.7;break;
 case 5: put("paint",x+s*25-7,clamp(p.y-15,24,174),15,7,270);put("paint",x+s*34-7,clamp(p.y-38,19,153),15,7,270);weapon(s*3.6,-.8,{kind:"ink"});break;
 case 6: p.tag=[...foes,...(boss.active?[boss]:[])].filter(e=>e.hp>0&&dist(e.x,e.y,x,y)<230).sort((a,b)=>dist(a.x,a.y,x,y)-dist(b.x,b.y,x,y))[0]||null;if(p.tag){label("TAGGED",p.tag.x,p.tag.y-11,d.light)}else weapon(s*4,0); break;
 case 7: p.vx=-s*5.8;p.vy=-3.9;p.dash=7;weapon(s*4.2,0,{kind:"cone",w:39,h:27,damage:5,ttl:11});break;
 case 8: put("ember",p.x,p.y+p.h-4,13,8,57,{dir:s});break;
 case 9: if(p.weight){p.weight=0;p.slam=1;p.vy=8}else{p.weight=130;p.vy=Math.min(-3.3,p.vy)}break;
 case 10: p.dash=17;p.vx=s*5.1;weapon(s*4.8,.1,{kind:"wave",w:20,h:11,damage:4});break;
 case 11: p.shed=200;put("husk",p.x,p.y,13,20,100);p.inv=65;break;
 case 12: if(p.grab){weapon(s*5,-.5,{kind:"rock",damage:7,w:12,h:11});p.grab=null}else{let b=events.find(e=>e.type==="debris"&&Math.abs(e.x-p.x)<130);if(b){b.dead=true;p.grab="debris"}else{let m=foes.find(e=>e.hp>0&&dist(e.x,e.y,x,y)<115);if(m){m.x=p.x+s*19;m.hp-=1;p.grab="scrap"}else if(boss.active)p.grab="armor"}}break;
 case 13: p.after=220;label("CHARGE A SHOT",x,y-20,d.light);break;
 case 14: {let count=0;for(const b of shots.filter(e=>!e.friendly&&dist(x,y,e.x,e.y)<110).slice(0,6)){b.ttl=0;put("ice",b.x-8,b.y-1,16,7,180);count++}if(!count)put("ice",x+s*36-8,y+7,16,7,128);break}
 case 15: if(p.rail){railRelease();break}let r=level.props.reduce((a,b)=>Math.abs(b.x-x)<Math.abs(a.x-x)?b:a);p.rail={x:r.x,y:r.top-55,t:48};p.vy=0;break;
 case 16: if(p.phase){p.phase=0;p.vy=-6.1;weapon(s*4.8,-1.5,{kind:"wave",h:17,damage:4});}else{p.phase=56;p.vy=3.2;}break;
 case 17: p.parry=88;p.dash=14;p.vx=s*5.5;break;
 case 18: if(p.caught){weapon(s*5.8,0,{kind:"caught",damage:p.caught+4,w:12,h:12});p.caught=null;}else{p.mitt=52;label("CATCH READY",x,y-17,d.light)}break;
 case 19: p.swap=190;label("HIT · THEN CHAIN",x,y-19,d.light);break;
 }
}
function railRelease(){p.rail=null;p.vy=-5.35;p.vx=p.dir*3.75;bullet(p.x,p.y+4,p.dir*5,0,true,{id:15,damage:4,kind:"rail"})}
function fire(charge){
 if(fireClock>0&&!charge)return;
 fireClock=charge?21:11;let v=p.dir*(charge?5.5:4.9),x=p.x+(p.dir>0?p.w+2:-5),y=p.y+8;let shot={damage:charge?5:1,kind:charge?"charge":"bolt",w:charge?13:5,h:charge?8:4};
 bullet(x,y,v,0,true,shot);coronaIgnite(x,y,p.dir,charge);if(charge&&p.after){echo.push({x,y,v,yv:0,t:24,shot:{...shot,id:13,damage:4,kind:"echo"}});p.after=0;}
 tone(charge?242:404,charge?.14:.065,"square",.022,undefined,charge?650:233);particle(x,y,charge?"#d0ffef":"#fcdf99",charge?12:3);
}
function bossFire(m,b,s){if(b.active)emitFx(m,b.x+18,b.y+23,b.dir,"hit");
 let x=b.x+18,y=b.y+22,dy=clamp((p.y-y)*.018,-1.5,1.5),dir=b.dir;
 switch(m){
 case 0: events.push({type:"crack",x:clamp(p.x-16,level.gate,level.end-35),y:floor,w:36,t:30,life:80});scatter(x,y,dir,3,.46,2.5,"fire");break;
 case 1: for(let i=0;i<3;i++)orb(x,y,dir*(2.2+i*.28),-2+i*.45,{kind:"bank",bounces:3});b.shield=36;break;
 case 2: b.run=34;b.vx=dir*4.7;orb(x,floor-12,dir*4.1,0,{kind:"wave",w:15});break;
 case 3: b.leap=45;b.vx=dir*2.1;for(let i=0;i<4;i++)orb(x,y,dir*(1.6+i*.4),-2.7+i*.7,{kind:"hook",grav:.075});break;
 case 4: b.leap=34;b.vx=dir*2.2;events.push({type:"pulse",x:x,y:floor-9,t:36,w:1,life:30});break;
 case 5: for(let i=0;i<4;i++)orb(x,y,dir*(1.4+i*.40),-2.8+i*.55,{kind:"ink",grav:.083});break;
 case 6: orb(x,y,dir*2.6,dy,{kind:"seeker",home:85});orb(x,y+12,dir*3,.26,{kind:"tag"});break;
 case 7: orb(x,y,dir*3.9,dy*.5,{kind:"cone",w:22,h:15,damage:2});orb(x,y-20,dir*2.3,-.55,{kind:"note"});break;
 case 8: for(let i=0;i<3;i++)events.push({type:"ember",x:clamp(p.x+(i-1)*30,level.gate,level.end-16),y:floor-8,t:27+i*8,w:11,life:39});break;
 case 9: b.leap=50;b.vx=dir*2.2;events.push({type:"pulse",x:clamp(p.x,level.gate,level.end-28),y:floor-10,t:46,w:1,life:25});break;
 case 10: for(let i=0;i<2;i++)orb(x-8*dir,floor-15-i*18,dir*(3.05-i*.37),0,{kind:"wave",h:14,w:19});break;
 case 11: b.shield=43;b.vx=dir*2.8;b.run=25;orb(x,y,dir*2.1,-1.8,{kind:"shell",grav:.08,bounces:2});break;
 case 12: for(let i=0;i<3;i++)events.push({type:"debris",x:clamp(p.x+18*(i-1),level.gate,level.end-19),y:28,t:18+i*9,w:12,life:65});break;
 case 13: orb(x,y,dir*3.1,dy,{kind:"ghost"});events.push({type:"ghost",x,y,t:30,dir,vy:dy,life:2,w:8});break;
 case 14: for(let i=0;i<5;i++)orb(x,y,dir*(1.9+i*.09),-1.6+i*.63,{kind:"ice",grav:.031});break;
 case 15: b.leap=32;b.vx=dir*3.1;orb(x,y,dir*5,dy,{kind:"rail"});orb(x,floor-8,dir*2.9,0,{kind:"rail"});break;
 case 16: b.leap=39;b.vx=dir*3;events.push({type:"floor",x:clamp(p.x,level.gate,level.end-16),y:floor-8,t:26,life:36,w:14});break;
 case 17: b.run=35;b.vx=dir*4.7;scatter(x,y,dir,3,.58,3.1,"arc");break;
 case 18: orb(x,y,dir*2,dy,{kind:"ball",w:13,h:13,damage:2,grav:.05,bounces:3});b.shield=29;break;
 case 19: {let a=[3,7,4,15,1][b.n%5];bossFire(a,b,s);events.push({type:"ghost",x,y:y-7,dir,vy:dy+.2,w:5,t:17,life:2});break}
 case 20: bossFire([0,7,12,17,10,9,19][b.n%7],b,s);if(b.hp<b.max*.5)scatter(x,y,-dir,3,.55,2.8,"sun");break;
 }
 tone(93+m*6,.12,"sawtooth",.028,undefined,51+m*4);
}
function updateBoss(){
 let b=boss;if(!b.active){if(p.x>level.gate+10){b.active=true;checkpoint=2;armTell();presentation.arenaStart=frame;afterEvent("anoint",b.x+20,b.y+32,b.dir);pulseAt("boss",b.x+20,b.y+22,artD(d)[5]);tone(109,.4,"triangle",.04,undefined,55);label(bossName(),level.gate+76,64,d.light,100);announce(d.boss+" battle")}return;}
 b.dir=p.x<b.x?-1:1;if(b.flash)b.flash--;
 if(b.shield>0)b.shield--;
 if(b.run>0){b.x+=b.vx;b.run--;}
 else if(b.leap>0){let t=b.leap;b.leap--;let span=d.mode===9?50:d.mode===3?45:d.mode===16?39:d.mode===4?34:32;b.x+=b.vx;b.y=floor-b.h-Math.sin(clamp(t/span,0,1)*Math.PI)*(d.mode===9?88:55);}
 else{b.y=floor-b.h;if(b.phase==="wait"&&b.n>0)b.x+=b.dir*(d.mode===17?.83:.38);}
 b.x=clamp(b.x,level.gate+20,level.end-56);
 if(b.hp<=0){win();return;}
 if(--b.timer<=0){
   if(b.phase==="warn"){b.n++;bossFire(d.mode,b,d);b.phase="wait";b.timer=(save.assist?95:67)-(b.hp<b.max/2?11:0)+(d.mode%4)*3;}
   else{b.phase="warn";armTell();b.timer=(save.assist?42:29)+(d.mode%3)*3;}
 }
 if(hit(p,b)){if(p.drill||p.slam){hurtFoe(b,5,{id:p.drill?4:9});p.vy=-5.7;p.drill=p.slam=0}else damage(2,b.x)}
}
const bossName=()=>d.boss.toUpperCase();
function win(){
 if(mode!=="play")return;
 mode="win";ending=1;clear();afterEvent("anoint",boss.x+20,boss.y+26,1);emitFx(d.id,boss.x+20,boss.y+24,1,"clear");pulseAt("reward",boss.x+20,boss.y+20,artD(d)[5]);flash=17;shake=7;particle(boss.x+20,boss.y+24,d.light,44,5);
 if(enc.practice){announce("Rehearsal complete. No campaign progress changed.");return;}
 bankRun();
 const first=!save.clears[d.id], tm=Math.max(1,Math.round(stageTime/60));
 save.clears[d.id]=true;save.best[d.id]=Math.min(save.best[d.id]||Infinity,tm);if(d.id<20&&first)save.power=d.id;persist();powerUI();announce(d.id===20?"Campaign complete":d.power+" recovered");
 [262,330,392,523].forEach((n,i)=>tone(n,.25,"triangle",.045,a?a.currentTime+i*.085:undefined));
}
function oldWinPresentation(){const fin=d.id===20;const n=fin?0:D.slice(0,20).find(e=>!save.clears[e.id])?.id??20;
 overlay(fin?"DAWN RETURNS":"SIGNAL STOLEN",fin?"CAMPAIGN COMPLETE":d.power.toUpperCase(),
 fin?"The last dead channel is broadcasting alive. Twenty districts, one sunrise.":d.desc+"  ·  "+Math.max(1,Math.round(stageTime/60))+"s  ·  "+deaths+" retries",[[fin?"Stage select":"Next signal",fin?showMap:()=>start(n)],["Replay stage",()=>start(d.id)],["Intercept board",showMap]]);
}
function showWin(){clearResult();}
function triggerStage(){
 if(tick%105!==48||boss.active)return;
 let a=clamp(p.x+92,73,level.gate-80),f=level.ford.find(k=>a>=k.x&&a<k.x+k.w),y=f?.y??floor,id=d.mode;
 const seen=(t,x,w=12)=>events.push({type:t,x,y:y-7,t:26,w,life:80});
 switch(id){
 case 0:seen("crack",a,25);break;
 case 1:orb(a,y-45,-2.5,-1,{kind:"bank",bounces:2,ttl:115});break;
 case 2:orb(a,y-11,-2.7,0,{kind:"wave",w:14});break;
 case 3:orb(a,y-57,-1.7,-.3,{kind:"hook",ttl:125});break;
 case 4:seen("pulse",a,8);break;
 case 5:orb(a,y-64,-1.5,-.5,{kind:"ink",grav:.08});break;
 case 6:orb(a,y-52,-1.8,.10,{kind:"seeker",home:35});break;
 case 7:orb(a,y-13,-2.35,0,{kind:"note",w:10});break;
 case 8:seen("ember",a,14);break;
 case 9:seen("floor",a,12);break;
 case 10:orb(a+31,y-10,-2.4,0,{kind:"wave",w:27,h:11});break;
 case 11:orb(a,y-17,-1.3,-1.2,{kind:"shell",grav:.05,bounces:1});break;
 case 12:events.push({type:"debris",x:a,y:32,t:32,w:13,life:55});break;
 case 13:events.push({type:"ghost",x:a,y:y-11,t:28,dir:-1,w:7,life:2});break;
 case 14:orb(a,y-59,-1.4,0,{kind:"ice",grav:.035});break;
 case 15:orb(a,y-45,-3.0,0,{kind:"rail"});break;
 case 16:seen("floor",a,13);break;
 case 17:orb(a,y-22,-2.8,0,{kind:"arc"});break;
 case 18:orb(a,y-39,-2,-.5,{kind:"ball",w:12,h:12,grav:.045,bounces:2});break;
 case 19:case 20:events.push({type:"ghost",x:a,y:y-11,t:22,dir:-1,w:7,life:2});break;
 }
}
function updates(){
 tick++;stageTime++;if(flash>0)flash--;if(shake>0)shake--;score();
 for(const k of ["inv","buf","coyote","dash","weight","drill","phase","shed","mitt","after","swap","parry","quick"])if(p[k]>0)p[k]--;
 if(fireClock>0)fireClock--;if(dashLock>0)dashLock--;if(powerLock>0)powerLock--;
 if(edge.has("cycle"))cycle();
 if(edge.has("jump"))p.buf=8;
 if(edge.has("dash")&&!dashLock){p.dash=12;p.vx=p.dir*5.2;p.energy=Math.min(100,p.energy+38);dashLock=24;actionBeat("dash",p.x+6,p.y+16,d.light);particle(p.x,p.y+13,d.light,8);tone(185,.12,"triangle",.04,undefined,70)}
 if(edge.has("power"))cast();
 if(pointerShotQueued){pointerShotQueued=false;if(!keys.has("fire")&&held===0)fire(false);}
 if(keys.has("fire")){held++;if(held===1)fire(false);if(held===33){tone(567,.14,"sine",.047,undefined,890);particle(p.x,p.y+9,d.light,8);}}
 if(released.has("fire")){if(held>=31)fire(true);else if(held>10)fire(false);held=0;}
 const dir=(keys.has("right")?1:0)-(keys.has("left")?1:0);
 if(!p.dash){
   if(dir){p.dir=dir;p.vx+=dir*(p.on?.54:.35)}else p.vx*=p.on?.70:.93;
   p.vx=clamp(p.vx,-(p.shed?3.65:2.68),p.shed?3.65:2.68);
 }
 if(p.on&&p.walkOn?.carry)p.vx+=p.walkOn.carry*.30;
 if(p.rail){p.rail.t--;p.y+=(p.rail.y-p.y)*.28;p.vy=0;p.vx=p.dir*4.3;if(p.buf||p.rail.t<=0){p.buf=0;railRelease()}}
 if(p.swing){
   const q=p.swing;let dx=p.x+6-q.x,dy=p.y+8-q.y,dist0=Math.hypot(dx,dy)||1;
   if(dist0>q.len){const z=(dist0-q.len)/dist0;p.x-=dx*z*.8;p.y-=dy*z*.8;p.vx-=dx*z*.19;p.vy-=dy*z*.19}
   p.vx+=p.dir*.18;if(--q.t<=0||p.buf){p.buf=0;p.swing=null;p.vy=Math.min(p.vy,-4.3)}
 }
 if(p.buf&&(p.on||p.coyote)&&!p.rail){p.buf=0;p.coyote=0;p.on=false;p.vy=-5.4;tone(200,.11,"triangle",.035,undefined,430);particle(p.x+6,p.y+20,d.light,5,1.3)}
 if(released.has("jump")&&p.vy<-2.3&&!p.swing)p.vy*=.59;
 if(!p.rail&&!p.dash)p.vy=Math.min(9,p.vy+(p.weight?.117:d.mode===3?.237:d.mode===9?.26:.34));
 else if(p.dash&&!p.drill)p.vy=0;
 let ss=solids(),oldX=p.x,oldY=p.y,prevOn=p.on;p.on=false;p.landFX=Math.max(0,(p.landFX||0)-1);
 p.x+=p.vx;p.x=clamp(p.x,checkpoint===2&&boss.active?level.gate+4:0,level.end-p.w);
 for(const f of ss){if(f.one||f.kind)continue;if(hit(p,f)){if(oldX+p.w<=f.x+2)p.x=f.x-p.w;else if(oldX>=f.x+f.w-2)p.x=f.x+f.w;else continue;p.vx=0}}
 p.y+=p.vy;
 for(const f of ss){
 if((f.one||f.kind==="paint")&&p.phase)continue;
 if(p.x+p.w>f.x&&p.x<f.x+f.w&&p.vy>=0&&oldY+p.h<=f.y+2&&p.y+p.h>=f.y){
   p.y=f.y-p.h;if(p.drill||p.slam){p.vy=-5.6;p.drill=p.slam=0;particle(p.x+7,f.y,d.light,14);if(boss.active&&Math.abs(p.x-boss.x)<65)hurtFoe(boss,4,{id:4})}else if(f.kind==="ice"){p.vy=-4.7;f.t=0;}else{if(!prevOn&&p.vy>2.8){p.landFX=8;afterEvent("land",p.x+6,f.y-1,p.dir);particle(p.x+6,f.y,mix(d.mid,d.light,.44),6,1.55);}p.vy=0;p.on=true;p.walkOn=f;}break;
 }
 }
 if(prevOn&&!p.on&&p.vy>=0)p.coyote=7;
 if(p.y>H+51){respawn();return;}
 if(p.x>=level.mid&&checkpoint<1){checkpoint=1;pulseAt("beacon",level.mid,p.y+8,artD(d)[5]);afterEvent("gain",level.mid,p.y+8);label("CHECKPOINT",p.x+16,p.y-23,d.light,70);p.hp=Math.min(maxHP(),p.hp+2);p.en=100}
 p.en=Math.min(100,p.en+(save.assist?.34:boss.active?.16:.13));
 triggerStage();
 const r=level.routes.find(q=>q.kind===save.power&&dist(p.x+6,p.y,q.x,q.y)<17);
 if(r&&!r.taken){r.taken=true;pulseAt("reward",r.x,r.y,artD(d)[5]);p.en=100;p.hp=Math.min(maxHP(),p.hp+2);particle(r.x,r.y,d.light,22);label("ROUTE CACHE",r.x,r.y-14,d.light)}
 for(const c of chips){if(!c.dead&&dist(p.x+6,p.y+8,c.x,c.y)<15){c.dead=true;afterEvent("gain",c.x,c.y);pulseAt("chip",c.x,c.y,c.kind==="heart"?"#ff95a7":"#a6fff0");if(c.kind==="heart")p.hp=Math.min(maxHP(),p.hp+2);else p.en=Math.min(100,p.en+28);tone(688,.10,"sine",.04,undefined,984)}}
 for(const f of foes){if(f.hp<=0||Math.abs(f.x-p.x)>285)continue;
   f.flash=Math.max(0,f.flash-1);f.t++;
   f.x+=f.type===0?f.dir*.65:f.type===1?f.dir*.32:f.type===2?f.dir*.51:f.dir*.39;
   if(f.x<f.min||f.x+f.w>f.max){f.dir*=-1;f.x=clamp(f.x,f.min,f.max-f.w);}
   if(f.type===2)f.y=f.ground-26+Math.sin(f.t*.061)*10;
   if(f.type===1)f.y=f.ground-17-Math.max(0,Math.sin(f.t*.048))*12;
   if(f.t%(f.type===3?107:131)===0&&dist(p.x,p.y,f.x,f.y)<200)orb(f.x+6,f.y+7,sign(p.x-f.x)*(f.type===3?2.1:1.45),clamp((p.y-f.y)*.018,-1.25,1.25),{ttl:120,kind:f.type===3?"rail":"foe"});
   if(hit(p,f)){if(p.drill||p.slam){hurtFoe(f,5,{id:p.drill?4:9});p.drill=p.slam=0;p.vy=-5.6}else damage(1,f.x)}
 }
 updateBoss();if(mode!=="play")return;
 for(const j of echo)if(--j.t===0)bullet(j.x,j.y,j.v,j.yv,true,j.shot);echo=echo.filter(x=>x.t>0);
 for(const c of constructs){c.t--;if(c.kind==="ember"&&c.t===0){partBurst(c.x,c.y);for(const f of [...foes,...(boss.active?[boss]:[])])if(f.hp>0&&dist(c.x,c.y,f.x+10,f.y+12)<54)hurtFoe(f,6,{id:8});if(dist(c.x,c.y,p.x,p.y+12)<51)p.vy=-6.4;}}
 constructs=constructs.filter(x=>x.t>0);
 for(const e of events){if(e.dead)continue;if(e.t>0){e.t--;if(e.t===0&&e.type==="ghost")orb(e.x,e.y,(e.dir??-1)*3,e.vy??0,{kind:"ghost"});continue}
  e.life--;
  if(e.type==="debris"){e.y+=3.1;if(e.y>floor-11){e.life=0;partBurst(e.x,e.y)}else if(hit(p,{...e,h:14}))damage(1,e.x);}
  if(e.type==="crack"){if(e.life===79)particle(e.x+e.w/2,e.y,"#ffc472",15,4);if(e.life>67&&p.y+p.h>=e.y-1&&Math.abs(p.x+6-e.x-e.w/2)<e.w/2)damage(1,e.x);const f=level.ford.find(q=>q.x<=e.x+e.w*.5&&q.x+q.w>e.x+e.w*.5);if(f&&(f.breakable||(!f.arena&&f.tile%3===2)))f.collapse=e.life>57;}
  if(e.type==="ember"||e.type==="floor"){if(e.life%9===0)particle(e.x+5,e.y,d.light,4,2);if(e.life>=19&&dist(p.x+6,p.y+13,e.x+6,e.y)<24)damage(1,e.x);}
  if(e.type==="pulse"){e.w+=4.2;for(const s of [-1,1])if(dist(p.x+6,p.y+15,e.x+e.w*s,e.y)<12)damage(1,e.x);}
 }
 events=events.filter(x=>!x.dead&&x.life>0);
 for(const s of shots){if(s.ttl<=0)continue;const oldY=s.y,oldX=s.x;s.ttl--;s.x+=s.vx;s.y+=s.vy;s.vy+=s.grav??0;
   if(s.home>0){s.home--;let h=constructs.find(c=>c.kind==="husk")||p;s.vy=clamp(s.vy+sign(h.y+6-s.y)*.052,-2,2);}
   if(s.kind==="bank"&&s.bounces>0){if(s.y<26){s.vy=Math.abs(s.vy);s.bounces--;}if(s.x<(boss.active?level.gate:0)||s.x>level.end-3){s.vx*=-1;s.bounces--;} }
   if(s.bounces>0){for(const f of ss){if(s.x+s.w>f.x&&s.x<f.x+f.w&&oldY+s.h<=f.y&&s.y+s.h>=f.y){s.y=f.y-s.h-1;s.vy=-Math.max(1,Math.abs(s.vy)*.92);s.bounces--;particle(s.x,s.y,d.light,3);break}
   if(s.kind==="bank"&&!f.one&&s.y>f.y&&s.y<f.y+f.h&&((oldX+s.w<=f.x&&s.x+s.w>f.x)||(oldX>=f.x+f.w&&s.x<f.x+f.w))){s.vx*=-1;s.x=oldX;s.bounces--;break;}}}
   if(!s.friendly){
     let h=constructs.find(c=>c.kind==="husk"&&hit(s,c));if(h){s.ttl=0;h.t-=20;continue}
     let near=dist(p.x+6,p.y+10,s.x+2,s.y+2);
     if(p.mitt&&near<20){actionBeat("catch",p.x+6,p.y+8,"#baffe1");tone(626,.08,"triangle",.04,undefined,940);p.mitt=0;p.caught=s.damage||1;s.ttl=0;label("CAUGHT",p.x,p.y-15,d.light);continue}
     if(p.dash&&near<23&&(p.parry||d.mode===17)){s.ttl=0;p.en=Math.min(100,p.en+24);particle(p.x,p.y,d.light,10);if(p.parry)bullet(p.x,p.y+8,p.dir*5,0,true,{id:17,kind:"arc",damage:3});continue}
     if(s.kind==="wave"&&p.dash&&near<25){actionBeat("dodge",p.x+6,p.y+10,"#aaefff");s.ttl=0;continue}
     if(hit(s,keys.has("down")&&p.on?{x:p.x,y:p.y+7,w:p.w,h:p.h-7}:p)){s.ttl=0;damage(s.damage??1,s.x);if(mode!=="play")return;}
   }else{
     for(const f of [...foes,...(boss.active?[boss]:[])]){if(f.hp<=0||!hit(s,f)||(s.ignore===f))continue;
       hurtFoe(f,s.damage,s);
       if(p.tag&&p.tag!==f&&p.tag.hp>0&&s.kind!=="return"){const t=p.tag;p.tag=null;particle(t.x+8,t.y+8,"#ffe389",10);hurtFoe(t,4,{id:6});}
       if(s.kind==="pierce"){s.ignore=f;}else{s.ttl=0;break;}
     }
   }
 }
 shots=shots.filter(s=>s.ttl>0&&s.y>-38&&s.y<H+30&&s.x>-30&&s.x<level.end+45&&Math.abs(s.x-p.x)<580);
 if(boss.active&&boss.hp<=0){win();return}
 const desired=clamp(p.x-(boss.active?123:138)+(reduced?0:clamp(p.vx*8,-26,26)),0,level.end-W+34);
 cam+=(desired-cam)*(boss.active?.12:.155);
}
function partBurst(x,y){particle(x,y,d.light,21,3);shake=Math.max(shake,3)}
function hurtFoe(f,n,s){
 if(f===boss){
  if(f.shield>0&&s.id===undefined&&s.kind!=="charge"){actionBeat("guard",f.x+20,f.y+21,"#b4bddb");tone(186,.045,"triangle",.022,undefined,144);particle(f.x+20,f.y+18,"#a4a6bd",4);return;}
  if(s.id===d.weak){n*=1.65;actionBeat("weak",f.x+18,f.y+22,"#fff3aa");if(!enc.sig){label("WEAK HIT",f.x+18,f.y-12,"#fff3aa",29);enc.sig=20;}}
 }
 f.hp=Math.max(0,f.hp-n);f.flash=9;particle(f.x+f.w/2,f.y+f.h/2,n>3?d.light:"#ffb88b",n>3?12:5);shake=Math.max(shake,n>4?3:1);
 if(f.hp===0&&f!==boss){kills++;if(kills%4===0)chips.push({x:f.x+4,y:f.y+6,kind:kills%8===0?"heart":"energy"});tone(172,.08,"triangle",.028,undefined,76)}
 if(s.id!==19&&!s.chained&&(p.swap>0||(save.clears[19]&&Number.isInteger(s.id)))){if(!p.quick)label("CHAIN READY · Q THEN V",p.x+24,p.y-26,d.light);p.quick=95;p.chainFrom=s.id??-1;p.swap=0;powerLock=0;}
}
