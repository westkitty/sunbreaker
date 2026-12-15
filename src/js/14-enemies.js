
/* ===== Enemy ecology (P09): the four Corona behaviours plus six tactical families.
   Shield bearers, pursuers, interceptors, repair drones, ambushers and sappers each have a
   telegraph, a silhouette accent and a baseline counter (Pulse/charge/jump). Budgets: at most
   36 hostile shots from regular enemies, 6 sapper hazards, 4 heals per repair drone. */
const FOE_SHOT_CAP=36, SAPPER_CAP=6;
function hostileShots(){let n=0;for(const s of shots)if(!s.friendly)n++;return n}
function initFoes(){
 const bo=RUN.kind==="blackout";
 for(const f of foes){const F=FAMILIES[f.family]||FAMILIES.W;f.family=f.family||"W";f.type=F.base;f.hp=F.hp+(bo?1:0);f.maxHp=f.hp;f.home=f.x;f.state="idle";f.tell=0;f.cd=60+f.id*17%90;f.speed=bo?1.15:1;
  if(f.family==="S"){f.shieldUp=true;f.face=-1;}
  if(f.family==="A"){f.hidden=true;f.y=f.ground-3;f.h=3;}
  if(f.family==="R"){f.heals=4;f.y=f.ground-34;}
  if(f.family==="I"){f.y=f.ground-46;f.y0=f.y;}
  if(f.family==="X"){f.planted=0;}
  if(f.max-f.min<f.w+8){f.min=f.x-30;f.max=f.x+f.w+30;}}
}
function foeShoot(f,vx,vy,o){if(hostileShots()>=FOE_SHOT_CAP)return;orb(f.x+6,f.y+7,vx,vy,o)}
function legacyMove(f){
 f.x+=(f.type===0?f.dir*.65:f.type===1?f.dir*.32:f.type===2?f.dir*.51:f.dir*.39)*f.speed;
 if(f.x<f.min||f.x+f.w>f.max){f.dir*=-1;f.x=clamp(f.x,f.min,f.max-f.w);}
 if(f.type===2)f.y=f.ground-26+Math.sin(f.t*.061)*10;
 if(f.type===1)f.y=f.ground-17-Math.max(0,Math.sin(f.t*.048))*12;
}
function legacyFire(f){if(f.t%(f.type===3?107:131)===0&&dist(p.x,p.y,f.x,f.y)<200)foeShoot(f,sign(p.x-f.x)*(f.type===3?2.1:1.45),clamp((p.y-f.y)*.018,-1.25,1.25),{ttl:120,kind:f.type===3?"rail":"foe"});}
function updateFoes(){
 for(const f of foes){if(f.hp<=0||Math.abs(f.x-p.x)>285)continue;
  f.flash=Math.max(0,f.flash-1);f.t++;if(f.kick)f.kick*=.8;if(f.tell>0)f.tell--;if(f.cd>0)f.cd--;
  const dx=p.x-f.x, near=Math.abs(dx)<160&&Math.abs(p.y-f.y)<90;
  switch(f.family){
   case "W":case "H":case "F":case "T":legacyMove(f);legacyFire(f);break;
   case "S":{f.face=sign(dx);if(f.state==="bash"){f.x+=f.face*2.4;if(--f.st<=0)f.state="idle";}
    else{f.x+=f.dir*.3*f.speed;if(near&&f.cd<=0&&Math.abs(dx)<110){f.tell=30;f.cd=170;f.state="wind";}
     if(f.state==="wind"&&f.tell===0){f.state="bash";f.st=14;}}
    if(f.x<f.min||f.x+f.w>f.max){f.dir*=-1;f.x=clamp(f.x,f.min,f.max-f.w);}
    if(f.t%150===75&&near)foeShoot(f,f.face*1.6,0,{ttl:110,kind:"foe"});break;}
   case "P":{if(f.state==="idle"){legacyMove(f);if(near&&Math.abs(dx)<140){f.state="spot";f.tell=24;}}
    else if(f.state==="spot"){if(f.tell===0)f.state="chase";}
    else{f.x+=clamp(dx,-1.45,1.45)*f.speed;f.x=clamp(f.x,f.min-60,f.max+60);f.y=f.ground-17-Math.max(0,Math.sin(f.t*.2))*5;if(!near&&Math.abs(dx)>220)f.state="idle";}
    const run=level.ford.find(q=>q.main&&f.x+f.w/2>=q.x&&f.x+f.w/2<q.x+q.w);if(!run||Math.abs(run.y-f.ground)>2){f.x-=clamp(dx,-1.45,1.45)*f.speed;}break;}
   case "I":{if(f.state==="swoop"){f.x+=f.vx;f.y+=f.vy;if(--f.st<=0)f.state="return";}
    else if(f.state==="return"){f.x+=(f.home-f.x)*.04;f.y+=(f.y0-f.y)*.06;if(Math.abs(f.y-f.y0)<2)f.state="idle";}
    else{const tx=clamp(p.x+p.vx*24,f.home-150,f.home+150);f.x+=clamp(tx-f.x,-1.1,1.1)*f.speed;f.y=f.y0+Math.sin(f.t*.07)*6;
     if(near&&f.cd<=0){f.state="tell";f.tell=30;f.cd=150;f.aim={x:p.x,y:p.y+6};}
     if(f.state==="tell"&&f.tell===0){const a=f.aim;const L=Math.hypot(a.x-f.x,a.y-f.y)||1;f.vx=(a.x-f.x)/L*3.2;f.vy=(a.y-f.y)/L*3.2;f.st=Math.min(40,Math.ceil(L/3.2)+6);f.state="swoop";}}
    f.y=Math.min(f.y,f.ground-12);break;}
   case "R":{f.x+=f.dir*.4;if(f.x<f.min||f.x+f.w>f.max){f.dir*=-1;f.x=clamp(f.x,f.min,f.max-f.w);}f.y=f.ground-34+Math.sin(f.t*.05)*4;
    if(f.heals>0&&f.cd<=0){const ally=foes.find(o=>o!==f&&o.hp>0&&o.hp<o.maxHp&&dist(o.x,o.y,f.x,f.y)<90);if(ally){if(f.state!=="mend"){f.state="mend";f.tell=30;f.target=ally;}}}
    if(f.state==="mend"&&f.tell===0){if(f.target&&f.target.hp>0){f.target.hp=Math.min(f.target.maxHp,f.target.hp+1);particle(f.target.x+7,f.target.y+5,"#9dffb0",6);label("REPAIR",f.target.x+7,f.target.y-8,"#9dffb0",30);f.heals--;}f.state="idle";f.cd=180;}
    break;}
   case "A":{if(f.hidden){if(Math.abs(dx)<74&&f.state!=="pop"){f.state="pop";f.tell=26;}if(f.state==="pop"&&f.tell===0){f.hidden=false;f.h=17;f.y=f.ground-17;f.state="walk";for(let i=-1;i<=1;i++)foeShoot(f,sign(dx)*1.7,i*.55-.4,{ttl:100,kind:"foe"});}}
    else{legacyMove(f);if(f.t%160===0&&near)foeShoot(f,sign(dx)*1.6,0,{ttl:110,kind:"foe"});}break;}
   case "X":{legacyMove(f);if(near&&f.cd<=0&&f.planted<2){f.state="plant";f.tell=30;f.cd=210;}
    if(f.state==="plant"&&f.tell===0){f.state="idle";const px=clamp(p.x+p.vx*20,f.min-40,f.max+40);const run=level.ford.find(q=>q.main&&px>=q.x&&px<q.x+q.w);
     if(run&&level.hazards.filter(h=>h.sapper).length<SAPPER_CAP){level.hazards.push({kind:"vent",x:px-9,y:run.y,w:18,period:400,on:50,off:400-50-40,warn:40,t0:tick,sapper:f,life:tick+100});f.planted++;}}
    break;}
  }
  if(f.family!=="A"||!f.hidden){if(hit(p,f)){if(p.drill||p.slam){hurtFoe(f,5,{id:p.drill?4:9});p.drill=p.slam=0;p.vy=-5.6}else damage(1,f.x)}}
 }
 for(let i=level.hazards.length-1;i>=0;i--){const h=level.hazards[i];if(h.sapper&&tick>=h.life){level.hazards.splice(i,1);if(h.sapper.planted>0)h.sapper.planted--;}}
}
/* Returns true when the hit is fully absorbed. Called by hurtFoe for ordinary enemies. */
function foeGuard(f,n,s){
 if(f.family==="A"&&f.hidden)return true;
 if(f.family==="S"&&f.shieldUp){
  const fromAbove=s.id===4||s.id===9;const frontal=typeof s.vx==="number"?sign(s.vx)!==f.face:true;
  if(fromAbove||!frontal)return false;
  if(s.kind==="charge"||n>=4){f.shieldUp=false;f.kick=4;label("SHIELD BREAK",f.x+7,f.y-10,"#d8f0ff",40);particle(f.x+7,f.y+8,"#d8f0ff",12,3);feedback("break",f.x+7,f.y+8,s);tone(520,.12,"square",.03,undefined,180);return true;}
  actionBeat("guard",f.x+7,f.y+8,"#b4bddb");tone(186,.045,"triangle",.022,undefined,144);return true;
 }
 return false;
}
function drawFoes(){
 for(const f of foes){if(f.hp<=0)continue;const x=f.x-cam;if(x<-24||x>W+24)continue;
  if(f.family==="A"&&f.hidden){rect(x+5,f.ground-3,5,3,"#2a2638");if(f.state==="pop"&&frame%6<4){rect(x,f.ground-2,15,2,"#ffd18a");g.font="bold 7px monospace";g.textAlign="center";g.fillStyle="#fff1d0";g.fillText("!",x+7,f.ground-8);}continue;}
  const kx=f.kick?Math.round(f.kick*sign(f.x-p.x)):0;if(kx){g.save();g.translate(kx,0);}
  scoutSprite(f,d);
  const y=f.y, tellOn=f.tell>0&&frame%6<4;
  switch(f.family){
   case "S":if(f.shieldUp){const sx=f.face>0?x+f.w+1:x-4;rect(sx,y+1,3,15,"#cfe0ff");rect(sx+(f.face>0?0:2),y+3,1,11,"#6f86b5");}if(tellOn)rect(x,y-4,f.w,2,"#ffd0a0");break;
   case "P":rect(x+3,y+3,9,2,f.state==="chase"?"#ff6a6a":"#ffb0a0");if(f.state==="spot"&&tellOn){g.font="bold 7px monospace";g.textAlign="center";g.fillStyle="#fff1d0";g.fillText("!",x+7,y-4);}break;
   case "I":rect(x-4,y+4,5,1,"#bfe8ff");rect(x+f.w-1,y+4,5,1,"#bfe8ff");if(f.state==="tell"&&f.aim){g.save();g.globalAlpha=tellOn?.8:.3;g.strokeStyle="#ffd6a0";g.setLineDash([2,3]);g.beginPath();g.moveTo(x+7,y+8);g.lineTo(f.aim.x-cam,f.aim.y);g.stroke();g.restore();}break;
   case "R":rect(x+6,y-3,3,7,"#9dffb0");rect(x+4,y-1,7,3,"#9dffb0");if(f.state==="mend"&&f.target){g.save();g.globalAlpha=tellOn?.9:.4;g.strokeStyle="#9dffb0";g.beginPath();g.moveTo(x+7,y+6);g.lineTo(f.target.x-cam+7,f.target.y+6);g.stroke();g.restore();}break;
   case "X":rect(x+1,y-2,5,6,"#ffb36b");if(f.state==="plant"&&tellOn)rect(x-2,y+15,19,2,"#ffb36b");break;
  }
  if(f.maxHp>3&&f.hp<f.maxHp){rect(x,y-6,f.w,1,"#3a2f45");rect(x,y-6,f.w*f.hp/f.maxHp,1,"#ff9f8a");}
  if(kx)g.restore();
 }
}
