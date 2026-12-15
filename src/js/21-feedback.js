
/* ===== Combat feedback (P13). Presentation only: nothing here changes simulation state, so
   collision, timing and records are identical at every effect level. No mechanical hit-stop. */
const fxBursts=[];
function powerCategory(id){if(!Number.isInteger(id)||id<0)return -1;return POWER_GROUPS.findIndex(([,ids])=>ids.includes(id));}
function fxScale(){const e=S().effects;return lowStim()?.55:e===0?.45:e===2?1.3:1}
function feedback(kind,x,y,s){
 if(kind==="hurt"){if(S().haptics){if(lastDevice==="touch")try{navigator.vibrate?.(35)}catch{};padRumble(120,.6);}return;}
 if(fxBursts.length>=32)fxBursts.shift();const id=s&&Number.isInteger(s.id)?s.id:s&&s.kind==="charge"?-2:-1;
 fxBursts.push({kind,x,y,cat:powerCategory(id),id,dir:s&&typeof s.vx==="number"?sign(s.vx):1,t:0,life:kind==="crit"?26:kind==="break"?30:kind==="phase"?50:kind==="synergy"?40:kind==="defeat"?24:16,col:id>=0?D[id].light:id===-2?"#d0ffef":"#ffe39e"});
 if((kind==="crit"||kind==="break"||kind==="synergy")&&S().haptics)padRumble(60,.3);
}
function tickFeedback(){for(let i=fxBursts.length-1;i>=0;i--)if(++fxBursts[i].t>=fxBursts[i].life)fxBursts.splice(i,1);}
function drawFeedback(){
 const k=fxScale();
 for(const e of fxBursts){const x=e.x-cam,y=e.y,a0=e.t/e.life,z=1-(1-a0)**3;if(x<-50||x>W+50)continue;g.save();g.globalAlpha=(1-a0)*.9;
  const r=(e.kind==="phase"?38:e.kind==="crit"?16:e.kind==="synergy"?20:e.kind==="defeat"?14:9)*z*k+2;
  if(e.kind==="crit"){ellipse(g,x,y,r,r*.8,"#fff3aa",1.1);ellipse(g,x,y,r*.6,r*.5,"#ffd06b",.8);g.font="bold 6px monospace";g.textAlign="center";g.fillStyle="#fff3aa";g.fillText("WEAK",x,y-r-2);}
  else if(e.kind==="break"){for(let i=0;i<6;i++){const t=i*1.047+e.t*.05;pix(g,x+Math.cos(t)*r,y+Math.sin(t)*r*.8,2,2,"#d8f0ff");}}
  else if(e.kind==="phase"){ellipse(g,x,y,r,r*.7,"#ffe7a8",1.2);}
  else if(e.kind==="defeat"){for(let i=0;i<8;i++){const t=i*.785;pix(g,x+Math.cos(t)*r,y+Math.sin(t)*r,1.5,1.5,e.col);}}
  else switch(e.cat){
   case 0:traced(g,e.col,[x-r,y+r*.4,x,y-r*.5,x+r,y+r*.4],1);break; // traverse: chevron
   case 1:traced(g,e.col,[x-r,y,x+r,y],1);traced(g,e.col,[x,y-r,x,y+r],1);break; // strike: cross
   case 2:g.strokeStyle=e.col;g.lineWidth=1;g.strokeRect(x-r,y-r,r*2,r*2);break; // impact: square
   case 3:{const pts=[];for(let i=0;i<6;i++){const t=i*1.047;pts.push(x+Math.cos(t)*r,y+Math.sin(t)*r);}pts.push(pts[0],pts[1]);traced(g,e.col,pts,1);break;} // guard: hex
   default:ellipse(g,x+e.dir*z*3,y,r,r*.6,e.col,.8);
  }
  g.restore();}
 // Charge state around the runner, and an energy-cost marker on the HUD.
 if(p&&mode==="play"&&keys.has("fire")&&held>8){const q=clamp(held/31,0,1),x=p.x+6-cam,y=p.y+10;g.save();g.strokeStyle=q>=1?"#d0ffef":"#ffd17e";g.lineWidth=1;g.beginPath();g.arc(x,y,13,-Math.PI/2,-Math.PI/2+q*Math.PI*2);g.stroke();
  if(q>=1){g.font="bold 6px monospace";g.textAlign="center";g.fillStyle=frame%10<6?"#d0ffef":"#9be8d8";g.fillText("READY",x,y-16);}g.restore();}
}
function drawHUDExtras(){
 if(!p)return;rect(9+18,20,1,5,"#ffe7a8");if(p.en<18&&save.power>=0){g.font="bold 5px monospace";g.textAlign="left";g.fillStyle=frame%20<12?"#ffb0a0":"#c08070";g.fillText("LOW",111,25);}
 g.font="bold 6px monospace";g.textAlign="left";g.fillStyle="#ffe7a8";g.fillText(RUN.kind==="campaign"?"":MODE_LABEL[RUN.kind].toUpperCase(),124,12);
 if(RUN.kind==="rush"&&RUN.rush)g.fillText("ROUND "+(RUN.rush.round+1)+"/"+RUN.rush.seq.length,124,20);
 if(boss.active&&boss.def&&boss.hp>0){const ph=bossPhase();g.textAlign="right";g.fillStyle="#ffe7a8";g.fillText(ph.name.toUpperCase()+"  "+(boss.pi+1)+"/"+boss.def.length,374,33);
  for(let i=1;i<boss.def.length;i++){const xx=231+141*boss.def[i].at;rect(xx,20,1,6,"#fff");}
  if(boss.open>0){g.fillStyle="#fff3aa";g.fillText("OPEN",228,33-0);} }
 if(RUN.kind==="blackout"){g.save();g.globalAlpha=.16;rect(0,0,W,H,"#05030c");g.restore();}
}
