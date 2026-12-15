/* Aurora: art and runtime presentation only. No simulation ownership. */
const ARENA=[
 ["Solar Furnace","SPINDLE","rotor",5],["Prism Chancel","REFRACTOR","window",7],["Overclock Hall","DRIVE CORE","belt",4],
 ["Capstan Bay","DOCK CLAMP","docking",6],["Raptor’s Foundry","HAMMER BED","press",4],["Pigment Court","FLOW CONTROL","ink",5],
 ["Dead Letter Vault","SORTING WHEEL","mail",8],["The Pipe Crown","PIPE BANK","organ",7],["Glassfruit Kiln","SEED VATS","orchard",6],
 ["The Mourning Room","LUNAR ARRAY","moon",5],["Floodgate 99","SLUICE LOCK","flood",6],["Molt Chamber","VACANT SHELL","shell",8],
 ["The Crane Pit","LIFT CAGE","rig",5],["Attract Chamber","CABINET STACK","screen",5],["Sleet Observatory","ICE LENS","ice",6],
 ["Insulator Junction","POWER BUS","rail",7],["Under-City Crossing","LIFT STACK","city",5],["Jackal’s Spires","GROUND RING","storm",6],
 ["The Broken Midway","RIDE DRUM","wheel",8],["The Dead Frequency","SIGNAL ARRAY","relay",7],["Dawn Engine","HELIOS IRIS","dawn",9]
];
const mechanical=new Map();
const lanternCache=new Map();
const presentation={front:0,stage:null,arenaStart:0,cleared:0,footFall:-999,visStep:0,events:[],ui:"",energyReady:true,powerArmed:false};
function artStamp(id,side){
 const key=id+":"+side;if(mechanical.has(key))return mechanical.get(key);
 const s=D[id],A=artD(s),scene=ARENA[id], cv=document.createElement("canvas");
 cv.width=side?140:440;cv.height=side?120:278;
 const a=cv.getContext("2d");a.scale(2,2); a.imageSmoothingEnabled=false;
 const main=A[3], face=mix(A[3],A[4],.33), deep=mix(A[2],"#10112a",.54), neon=mix(A[4],A[5],.37), hi=A[5], x=side?35:110,y=side?27:67;
 const R=(u,v,w,h,c=main)=>pix(a,x+u,y+v,w,h,c);
 const P=(c,Q)=>poly(a,c,Q.map((v,i)=>v+(i%2?y:x)));
 const L=(c,Q,w=.8)=>traced(a,c,Q.map((z,i)=>z+(i%2?y:x)),w);
 const Z=(u,v,w,h)=>{R(u,v,w,h,deep);R(u+1,v+1,w-2,h-2,main);R(u+1,v+1,w-2,1,face);R(u+2,v+3,w-4,.5,neon);R(u+2,v+h-2,w-4,.5,deep);};
 const C=(u,v,w,h,j)=>ellipse(a,x+u,y+v,w,h,j,.7);
 const B=(u,v,n,c)=>disk(a,x+u,y+v,n,c);
 if(!side){
   // Structural depth: flared landing piers, industrial cable race, discrete blade edge highlights.
   P(deep,[-107,68,-105,16,-96,3,-84,-4,-84,-47,-75,-56,-66,-47,-65,68]);P(deep,[107,68,105,16,96,3,84,-4,84,-47,75,-56,66,-47,65,68]);
   for(const dir of [-1,1]){const u=dir*75-8;Z(u,-42,16,98);Z(u-3,26,22,24);
    for(let i=0;i<9;i++){R(u+3,-35+i*9,8,1,i%3?face:neon);R(u+3,-34+i*9,6,.5,deep)}
    L(face,[dir*58,-36,dir*67,-47,dir*83,-47,dir*88,-42,dir*88,32],1.2);
    L(main,[dir*48,-30,dir*62,-21,dir*75,-21],1.7);
    for(let i=0;i<5;i++)R(u-2,38+i*3,2,1,i%2?neon:face);
   }
   L(face,[-63,52,-37,49,38,49,63,52],1.5);L(main,[-62,54,-31,53,37,53,62,54],2);
 }
 const scale=side?.54:1;
 a.save();a.translate(x*(1-scale),y*(1-scale));a.scale(scale,scale);
 // The silhouettes distinguish rooms at a glance; trim cannot compete with the play plane.
 switch(scene[2]){
 case "rotor":case "dawn":{
   const rad=scene[2]==="dawn"?53:43; C(0,2,rad+8,rad+3,face);C(0,2,rad+4,rad+2,neon);C(0,2,rad-3,rad-5,face);
   B(0,2,rad-13,deep);C(0,2,rad-15,rad-16,scene[2]==="dawn"?neon:main);
   for(let i=0;i<scene[3];i++){const t=i*Math.PI*2/scene[3],v=Math.cos(t),w=Math.sin(t);
    L(face,[v*(rad-17),2+w*(rad-17),v*(rad+9),2+w*(rad+9)],2.4);
    B(v*(rad+1),2+w*(rad+1),1.6,hi);}
   if(scene[2]==="dawn"){C(0,2,rad-22,rad-22,neon);L(hi,[-11,2,-3,2,0,-6,3,2,11,2]);}
   break;}
 case "window":
   P(deep,[-37,51,-37,-16,-20,-38,0,-51,20,-37,37,-16,37,51]);P(face,[-33,49,-33,-14,0,-47,33,-14,33,49]);P(deep,[-31,47,-31,-12,0,-43,31,-12,31,47]);
   for(let i=-26;i<=26;i+=6){let j=Math.abs(i)*.7;R(i,-20+j,3,57-j,i%4===0?neon:face);R(i,17,3,1,hi);}
   C(0,-4,14,15,neon);L(main,[-32,29,0,43,32,29],1.5);break;
 case "belt":
   Z(-57,-24,114,15);Z(-56,12,112,14);
   for(let i=-48;i<=48;i+=16){C(i,0,12,12,face);C(i,0,8,8,neon);R(i-2,0,4,1,deep);}
   Z(-16,-40,31,8);Z(-18,28,36,12);break;
 case "docking":
   P(face,[-59,26,-45,1,-36,-8,-21,-30,-1,-30,-1,-21,-21,-20,-30,1,-40,27]);P(face,[59,26,45,1,36,-8,21,-30,1,-30,1,-21,21,-20,30,1,40,27]);
   Z(-12,-15,24,44);C(0,5,24,16,neon);R(-7,-1,14,4,main);L(hi,[-3,-5,-3,6,5,6],.7);break;
 case "press":
   Z(-32,-43,64,16);Z(-16,-27,32,36);Z(-27,9,54,10);Z(-46,30,92,13);
   for(let u=-37;u<37;u+=9){L(neon,[u,36,u+4,31],.7);}
   L(hi,[-14,-1,14,-1],1);R(-14,7,28,1,main);break;
 case "ink":
   for(let i of [-1,0,1]){const u=i*25;
    P(deep,[u-9,-33,u+8,-33,u+12,14,u+6,23,u-7,22,u-12,12]);
    P(face,[u-8,-29,u+7,-29,u+10,12,u+4,18,u-6,18,u-8,13]);R(u-1,-29,2,34,i%2?neon:hi);
    R(u-8,9,16,5,mix(face,neon,.4));}
   L(neon,[-38,29,-12,24,18,29,37,21],1.3);break;
 case "mail":
   Z(-54,-32,108,8);Z(-37,-23,74,64);
   for(let i=0;i<6;i++){const u=-28+(i%3)*20,v=-13+(i>2?27:0);Z(u,v,17,13);L(neon,[u+1,v+2,u+8,v+8,u+16,v+2],.7);}
   Z(-28,43,55,5);break;
 case "organ":
   for(let i=-3;i<=3;i++){const u=i*13,h=58-Math.abs(i)*9;Z(u-5,-h*.65,10,h);R(u-3,-h*.65+4,6,2,neon);R(u-2,19,4,2,main);}
   L(face,[-41,30,-20,42,20,42,42,30],2);break;
 case "orchard":
   for(let i=-3;i<=3;i++){const u=i*15,v=-9+(i%2)*8;L(face,[u-14,-38,u,-26,u,v],1.2);C(u,v,7,12,neon);B(u,v,4,main);C(u,v,3,4,hi);}
   L(neon,[-54,29,-35,34,-1,28,26,37,56,29],.9);break;
 case "moon":
   for(let i=-2;i<=2;i++){const u=i*19;P(face,[u-8,34,u-7,-20,u,-26,u+6,-19,u+8,34]);R(u-4,-16,8,.7,neon);R(u-1,-12,2,26,deep);}
   C(0,-14,48,18,neon);C(0,-14,36,12,face);break;
 case "flood":
   Z(-49,-28,98,70);
   for(let u=-47;u<49;u+=9){Z(u,-22,7,53);R(u+2,13,1,10,neon);}
   L(hi,[-44,9,-33,4,-18,9,-2,4,17,9,33,4,46,9],.7);break;
 case "shell":
   for(let i=0;i<6;i++){C(0,0,39-i*4,41-i*5,i%2?neon:face);}
   P(deep,[-11,13,-7,-7,0,-18,7,-7,11,13,8,26,-8,26]);L(neon,[-7,-4,0,-12,7,-4,7,13],1);break;
 case "rig":
   Z(-48,-38,4,83);Z(44,-38,4,83);Z(-44,-31,88,6);Z(-26,13,52,23);
   for(let i=-23;i<25;i+=7){R(i,-16,1,39,main);R(i,14,1,23,neon);}
   L(hi,[-43,-24,-15,-17,0,-1,14,-17,43,-24],.7);break;
 case "screen":
   for(let i=-1;i<2;i++){const u=i*31;Z(u-13,-31,26,60);Z(u-10,-25,20,29);
    for(let j=0;j<7;j++)R(u-9,-21+j*3.25,18,.65,j%4?face:neon);R(u-8,13,16,1,hi);}
   L(face,[-41,30,-20,43,23,43,40,30],1.5);break;
 case "ice":
   P(face,[0,-49,14,-23,39,-27,33,8,46,28,13,24,0,48,-14,24,-43,29,-34,6,-39,-27,-15,-23]);
   P(deep,[0,-44,12,-19,35,-25,29,8,39,25,11,21,0,43,-11,21,-38,26,-29,8,-33,-24,-13,-20]);
   for(let i=0;i<6;i++){const t=i*Math.PI/3;L(neon,[0,0,Math.cos(t)*38,Math.sin(t)*32],.9);}
   B(0,0,8,main);break;
 case "rail":
   for(let i=-3;i<=3;i++){const u=i*13;Z(u-3,-30+Math.abs(i)*4,6,42);
    for(let j=0;j<8;j++)R(u-4,-24+Math.abs(i)*4+j*3,8,.7,j%3?main:neon);}
   Z(-44,15,88,12);L(hi,[-39,20,-17,20,-12,17,10,17,25,21,39,21],.75);break;
 case "city":
   Z(-52,-27,104,15);Z(-50,16,100,15);
   for(let i=-43;i<45;i+=8){R(i,-25,3,4,i%3?main:neon);R(i,20,3,4,i%2?face:neon);}
   Z(-16,-5,32,18);L(hi,[-4,5,0,1,4,5],.75);break;
 case "storm":
   C(0,3,41,23,neon);C(0,3,38,20,face);Z(-41,7,8,36);Z(33,7,8,36);Z(-6,-31,12,60);
   L(hi,[-30,3,-13,3,-8,9,0,-9,6,10,14,3,31,3],1);break;
 case "wheel":
   C(0,0,45,43,face);C(0,0,40,39,neon);for(let i=0;i<8;i++){let t=i*Math.PI/4;const u=Math.cos(t)*37,v=Math.sin(t)*35;L(main,[0,0,u,v],.9);Z(u-4,v-3,8,6);}
   B(0,0,8,face);C(0,0,6,6,hi);break;
 case "relay":
   for(let i=-2;i<=2;i++){const u=i*19,h=Math.abs(i)*4;Z(u-3,-35+h,6,58);C(u,-22+h,11,4,neon);}
   L(hi,[-52,5,-34,5,-28,0,-22,9,-10,-9,-4,5,8,5,15,-7,20,5,52,5],.85);break;
 }
 a.restore();
 if(mechanical.size>=10)mechanical.delete(mechanical.keys().next().value);
 mechanical.set(key,cv);return cv;
}
function washTexture(id){
 if(lanternCache.has(id))return lanternCache.get(id);
 const c=document.createElement("canvas");c.width=100;c.height=100;
 const x=c.getContext("2d"), A=artD(D[id]), col=A[4];
 let grad=x.createRadialGradient(50,50,1,50,50,48);grad.addColorStop(0,A[5]+"74");grad.addColorStop(.35,col+"43");grad.addColorStop(1,col+"00");
 x.fillStyle=grad;x.fillRect(0,0,100,100);
 if(lanternCache.size>=6)lanternCache.delete(lanternCache.keys().next().value);
 lanternCache.set(id,c);return c;
}
function scenePolish(){
 const A=artD(d), light=A[5], dim=A[3], x0=level.gate+115-cam, low=isLite();
 if(x0<W+171){
   const arena=artStamp(d.id,false);
   g.save();g.globalAlpha=.91;g.drawImage(arena,Math.round(x0)-110,43,220,139);
   const at=clamp((frame-presentation.arenaStart)/39,0,1),ill=mode==="win"?.46:boss.active?.23+at*.21:.12;
   if(!low){g.globalAlpha=ill;g.globalCompositeOperation="screen";g.drawImage(washTexture(d.id),x0-70,27,140,147);g.globalCompositeOperation="source-over";}
   if(boss.active){
    for(let i=0;i<ARENA[d.id][3];i++){const n=ARENA[d.id][3], u=x0+Math.cos(i*6.283/n)*41,v=111+Math.sin(i*6.283/n)*34;
     g.globalAlpha=(i===Math.floor(frame/9)%n||mode==="win")?.74:.24;pix(g,u,v,1.7,1.7,light);}
    g.globalAlpha=.66;pix(g,x0-39,150,78,.55,light);
   }
   g.restore();
 }
 for(const f of level.ford){
  if(!f.main||f.tile===0||f.tile===9||f.collapse)continue;
  const x=f.x+f.w*.52-cam,y=f.y;
  if(x<-43||x>W+42)continue;
  if(f.tile===2||f.tile===5||f.tile===8){const sign=artStamp(d.id,true);g.save();g.globalAlpha=.83;g.drawImage(sign,Math.round(x)-35,y-60,70,60);g.restore();}
  else if(f.tile%2===0){
   g.save();g.globalAlpha=.56;pix(g,x-17,y-18,34,1,dim);pix(g,x-16,y-16,32,1,A[4]);pix(g,x-16,y-15,1,15,dim);pix(g,x+15,y-15,1,15,dim);pix(g,x-14,y-11,5,1,light);g.restore();
  }
 }
}
function closeDetails(){
 const A=artD(d), fc=A[4], sharp=A[5], low=isLite();
 // Draw outside the walkable line so glass and machinery never obscure a target.
 for(const f of level.ford){
  const x=f.x-cam,y=f.y,w=f.w;
  if(x+w<0||x>W||f.collapse)continue;
  for(let u=Math.max(4,Math.floor((-x+7)/30)*30);u<Math.min(w-4,W-x+20);u+=30){
   pix(g,x+u,y+10,1.1,1.1,mix(A[3],fc,.65));pix(g,x+u+1,y+10,1,.5,sharp);
   if(!low&&f.main&&u%3===1)pix(g,x+u+7,y+18,5,.5,fc);
  }
  if(!f.main||x+w>=W+8||x+w<0)continue;
  const u=x+w;pix(g,u-2,y+2,2.5,24,A[3]);pix(g,u-.5,y+4,1,19,fc);pix(g,u-.5,y+4,.5,7,sharp);
 }
}
function tellWorld(){
 if(!boss.active||!enc.cue||boss.phase!=="warn"||boss.hp<=0)return;
 const a=art[enc.cue[2]], x=boss.x+boss.w*.53-cam, y=boss.y-10, seq=boss.timer;
 const percent=clamp(1-seq/54,0,1), w=5+percent*8;
 g.save();g.globalAlpha=.69;traced(g,a[5],[x-w,y-2,x-w-2,y+4,x-w+3,y+4],.72);traced(g,a[5],[x+w,y-2,x+w+2,y+4,x+w-3,y+4],.72);
 if(!isLite()){
   const z=floor-1; g.globalAlpha=.14+percent*.15;ellipse(g,x,z,w+14,3,a[4],.75);
 }
 g.restore();
}
function tickAurora(){
 const known=mode==="play"||mode==="win";if(!known||!p)return;
 for(let i=presentation.events.length-1;i>=0;i--){
  if(++presentation.events[i].age>presentation.events[i].life)presentation.events.splice(i,1);
 }
 if(p.on&&Math.abs(p.vx)>.50&&frame-presentation.footFall>(4+Math.max(0,4-Math.abs(p.vx)))&&!isLite()){
   presentation.footFall=frame;afterEvent("step",p.x+6,p.y+p.h,p.dir);
 }
}
function afterEvent(k,x,y,dir=1,id=d.id){
 if(presentation.events.length>=24) presentation.events.shift();
 presentation.events.push({k,x,y,dir,id,age:0,life:k==="anoint"?74:k==="gain"?42:k==="land"?21:15});
}
function auroraImpacts(){
 for(const e of presentation.events){
  const x=e.x-cam,y=e.y;if(x<-68||x>W+68)continue;
  const A=art[e.id],t=e.age/e.life,z=1-(1-t)**3, r=(e.k==="anoint"?29:e.k==="gain"?18:e.k==="land"?12:8)*z+1;
  g.save();g.globalAlpha=(1-t)*(isLite()?.43:.73);
  if(e.k==="anoint"||e.k==="gain"){
    ellipse(g,x,y,4+r,3+r*.56,A[5],.8);ellipse(g,x,y,2+r*.68,2+r*.38,A[4],.65);
    if(!isLite()){g.globalAlpha*=.7;for(let i=0;i<7;i++){let t0=i*6.283/7;pix(g,x+Math.cos(t0)*r,y+Math.sin(t0)*r*.72,1.2,1,A[5]);}}
  } else {
    traced(g,A[5],[x-r,y-.75,x-r*.4,y-2,x+r*.4,y-2,x+r,y-.7],.65);
    if(!isLite())pix(g,x-r*.25,y-2-z*2,2.5,.55,A[4]);
  }
  g.restore();
 }
}
function screenPulse(){
 const modeTag=boss.active?(mode==="win"?"RECOVERED":"BOSS SIGNAL"):mode==="play"?"ACTIVE":"STANDBY";
 if(shell.dataset.playing!==String(mode==="play"))shell.dataset.playing=String(mode==="play");
 if(presentation.ui!==modeTag){presentation.ui=modeTag;$("signal-state").textContent=modeTag;}
}
function transitionStart(keep){
 presentation.events.length=0;presentation.arenaStart=0;presentation.footFall=-999;corona.waves.length=0;corona.recoilAt=-999;
 presentation.ui="";$("sector-label").textContent=ARENA[d.id][0];
 $("sector-name").textContent=d.name;
 if(!keep)afterEvent("gain",p.x+6,p.y+3,1);
}

