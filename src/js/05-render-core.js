function poly(ctx,col,pts){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1]);ctx.closePath();ctx.fill();}
const px=(ctx,col,x,y,w,h)=>{ctx.fillStyle=col;ctx.fillRect(x|0,y|0,w,h)};
const ink="#131327";
const mix=(a,b,q)=>"#"+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-q)+parseInt(b.slice(i,i+2),16)*q).toString(16).padStart(2,"0")).join("");
const shells=[
 [0,9,5,1,19,1,25,8,35,12,40,30,33,42,30,51,11,51,8,38,0,34],
 [0,17,10,12,11,4,19,0,26,5,27,13,37,18,34,42,27,40,29,51,12,51,14,40,4,42],
 [0,10,4,0,9,8,17,8,22,1,28,9,40,19,37,37,31,51,7,51,6,35,0,30],
 [1,15,8,13,13,6,28,6,33,13,39,14,37,32,33,38,35,47,27,51,22,42,11,50,5,47,7,36,0,31],
 [0,20,5,10,17,10,21,3,34,6,40,16,35,24,27,23,26,31,31,42,41,48,27,51,18,44,11,50,1,47,7,39],
 [0,19,7,9,15,12,18,2,23,2,26,12,35,9,40,19,34,40,39,48,26,51,21,43,15,51,2,47,8,40],
 [2,16,9,13,8,5,32,5,34,13,40,15,32,33,32,50,25,51,20,42,15,51,8,50,8,33,0,29],
 [0,18,8,18,8,2,16,2,16,12,24,12,24,0,32,0,32,18,40,18,38,38,29,48,8,48,1,38],
 [0,0,6,1,10,10,15,5,19,12,23,12,27,5,31,10,37,1,40,0,37,20,31,23,35,38,29,51,22,51,18,41,13,51,7,51,8,38,2,25],
 [1,19,9,18,10,7,18,1,27,2,32,9,33,17,40,20,35,38,28,41,24,51,15,51,11,41,5,40],
 [0,11,7,9,10,3,30,3,31,10,39,10,40,33,34,44,28,50,11,50,6,43,0,33],
 [0,10,9,3,31,3,40,11,40,30,35,43,27,49,13,49,5,43,0,30],
 [0,13,9,12,12,2,27,3,31,12,39,13,39,31,31,35,30,50,24,50,20,39,16,50,9,50,10,35,1,30],
 [1,10,7,3,32,3,39,10,39,35,32,41,33,50,27,50,26,42,14,42,13,50,7,50,8,41,1,35],
 [0,21,7,15,12,2,20,9,26,0,32,13,40,21,38,36,33,39,34,51,26,50,20,43,14,51,6,51,8,39,2,38],
 [0,23,5,10,16,10,21,6,35,7,40,19,36,28,29,31,27,43,37,48,25,51,17,43,11,49,2,46,8,37],
 [2,16,7,6,12,6,16,1,25,1,28,6,33,6,38,16,37,37,32,44,30,51,10,51,7,44,3,37],
 [0,20,8,15,11,8,11,1,17,5,22,11,29,1,35,0,33,13,40,22,33,36,30,50,23,50,17,42,12,50,6,49,8,37],
 [0,12,10,10,14,2,29,2,31,7,40,10,37,16,30,17,36,26,34,42,31,50,9,50,5,42,6,27,11,17],
 [0,5,11,9,16,0,23,4,27,0,33,8,40,5,37,28,30,35,32,47,26,51,20,43,13,51,7,47,10,35,3,27],
 [0,5,9,12,9,3,16,6,20,0,25,6,32,3,31,13,40,5,38,32,30,41,34,50,24,47,20,51,16,47,6,50,10,41,2,31]
];
function mech(b,s){
 const x=Math.round(b.x-cam), y=Math.round(b.y);let t=b.timer,col=b.flash&&b.flash%4<3?"#fff7cb":s.mid;
 let lit=s.light,shade=mix(artD(s)[2],artD(s)[4],.37),deep=mix(s.dark,ink,.31);g.save();g.translate(x,y+(s.id%3===1&&b.phase==="wait"?Math.floor(Math.sin(frame*.08)*2):0));if(b.dir>0){g.translate(40,0);g.scale(-1,1)}
 poly(g,ink,shells[s.mode]);g.save();g.clip();
 rect(3,3,35,37,shade);rect(3,5,31,4,col);
 poly(g,col,[2,15,10,11,16,18,31,9,37,14,35,26,28,32,40,38,32,41,23,35,17,42,7,40,5,28]);
 poly(g,deep,[0,34,10,34,14,39,22,33,27,39,40,30,40,54,0,54]);
 poly(g,col,[5,37,15,39,17,48,7,49]);poly(g,col,[24,39,33,33,34,47,24,49]);
 rect(13,8,15,16,ink);rect(13,10,14,5,col);rect(11,16,15,6,deep);rect(10,18,14,2,lit);rect(11,18,5,1,"#fffbdc");rect(10,24,17,2,mix(col,lit,.5));rect(20,29,8,7,deep);rect(23,30,3,4,lit);
 rect(1,22,12,9,ink);rect(1,22,10,6,col);rect(1,23,3,4,lit);rect(2,32,9,3,mix(col,lit,.34));
 for(let j=0;j<6;j++){let v=(j*7+s.id*2)%32+4,k=(j*11+s.id*5)%34+8;rect(v,k,2,1,mix(col,lit,.56))}
 if(s.id===8){rect(3,3,2,11,lit);rect(34,2,3,11,lit)}
 if(s.id===13){rect(10,10,18,13,"#121633");for(let i=11;i<23;i+=3)rect(11,i,16,1,mix(s.light,s.mid,.25));}
 if(s.id===18){rect(6,10,27,3,lit);rect(16,4,9,7,col)}
 if(b.phase==="warn"&&b.active&&t%12<6){rect(9,17,18,3,"#fff4c4");rect(0,24,8,2,"#fff4c4")}
 g.restore();
 if(b.shield>0){g.globalAlpha=.4;g.strokeStyle=lit;g.strokeRect(-3,3,45,46);g.globalAlpha=1}
 g.restore();
 bossTrim(b,s);
 if(b.phase==="warn"&&b.active){rect(x+10,y-9,22,2,"#241621");rect(x+10,y-9,22*(1-b.timer/47),2,"#ffc073")}
}
function terrain(s){
 for(const f of [...level.ford,...level.platforms]){
  let x=f.x-cam,y=f.y;if(x+f.w<0||x>W||f.collapse)continue;
  if(f.one)platformShadow(x,y,f.w);material(s,x,y,f.w,f.h,frame,!!f.one);surfaceDetail(s,x,y,f.w,f.h);
  if(f.main&&f.tile>0&&f.tile%2===0){const u=x+f.w-22;rect(u,y-14,8,14,ink);rect(u+1,y-12,6,11,mix(s.dark,s.mid,.49));rect(u+2,y-9,4,3,s.mid);rect(u+2,y-9,1,1,s.light);rect(u-1,y-1,10,1,s.light);}
  if(s.mode===2&&f.main)for(let j=(frame*.5)%16;j<f.w;j+=16)rect(x+j,y+1,4,2,s.mid)
  if(s.mode===16&&f.thin)for(let j=4;j<f.w;j+=10)rect(x+j,y+2,4,2,"#ffb0a5")
 }
 for(const q of level.props){let x=q.x-cam;if(x<-80||x>W+80)continue;
  if([3,7,19,15].includes(s.mode)||save.clears[3]){rect(x-6,q.y-3,12,6,s.dark);rect(x-4,q.y-2,8,3,s.light);rect(x-1,q.y-3,2,7,"#ffe9bc");}
  if(s.mode===15||save.clears[15]){rect(x-34,q.top-54,67,1,s.mid);rect(x-34+(frame%17),q.top-54,8,1,s.light);rect(x+32,q.top-55,1,6,s.light)}
  if(s.mode!==9){for(let i=0;i<3;i++)rect(x-14+i*11,204+(i%2)*3,8,1,mix(s.dark,s.mid,.68));}
 }
 for(const r of level.routes){if(r.taken||r.kind!==save.power)continue;const y=r.y+Math.sin(frame*.07)*3,x=r.x-cam;if(x<0||x>W)continue;poly(g,"#38263e",[x,y-7,x+7,y,x,y+7,x-7,y]);poly(g,D[r.kind].light,[x,y-5,x+5,y,x,y+5,x-5,y]);rect(x-1,y-3,2,6,"#fffadb")}
 for(const f of level.ford){if(!f.main||f.collapse)continue;let x=f.x+f.w-4-cam;if(x<-16||x>W+16)continue;for(let q=0;q<3;q++)rect(x-6+q*3,f.y+1,2,4,q%2?"#2b223b":d.mid);}
 let x=level.mid-cam;if(x>=0&&x<W){rect(x,110,3,62,s.mid);rect(x-6,109,15,10,ink);rect(x-3,111,9,5,checkpoint>0?s.light:"#715374");}
 x=level.gate-cam; if(x>-19&&x<W+12){rect(x,47,8,140,s.dark);rect(x+1,47,2,140,s.mid);for(let i=0;i<9;i++)rect(x+4,56+i*13,2,4,boss.active?s.light:s.mid);rect(x-7,47,19,4,s.light);}
}
function enemyDraw(f,s){
 let x=f.x-cam,y=f.y,c=f.flash&&f.flash%4<3?"#fff3c1":s.mid;
 if(x<-22||x>W+22||f.hp<=0)return;
 if(f.type===2){poly(g,ink,[x-5,y+4,x+5,y+5,x+7,y+1,x+12,y+1,x+14,y+4,x+21,y+3,x+18,y+12,x+12,y+15,x+3,y+14]);rect(x+2,y+7,14,4,c);rect(x+5,y+7,5,2,s.light);rect(x-3,y+5+(frame%6<3?2:0),4,2,c);rect(x+17,y+6,3,2,c);}
 else if(f.type===3){poly(g,ink,[x,y+3,x+3,y,x+12,y,x+16,y+6,x+16,y+16,x,y+16]);rect(x+3,y+3,9,8,c);rect(x+2,y+6,4,3,s.light);rect(x-3,y+9,6,3,c);rect(x+4,y+12,11,2,s.light);}
 else{poly(g,ink,[x,y+8,x+3,y+4,x+5,y+1,x+11,y+1,x+15,y+7,x+15,y+15,x+10,y+18,x+3,y+18,x,y+14]);rect(x+3,y+7,10,7,c);rect(x+(f.dir<0?2:9),y+6,4,2,s.light);rect(x+(frame%9<4?1:3),y+15,5,3,c);rect(x+8,y+14,6,3,c);}
}
function playfield(){
 if(!level){afterBackdrop(D[0],frame*.25,frame);g.save();g.globalAlpha=.92;material(D[0],204,177,192,39,frame,false);let old=cam;cam=0;mech({x:298,y:125,h:51,timer:50,active:false,dir:-1,phase:"wait",hp:1},D[0]);cam=old;g.restore();return;}
 afterBackdrop(d,cam,frame);g.save();if(shake&&!isLite()){const n=Math.min(shake,4);g.translate(Math.sin(frame*1.3)*n*.26,Math.cos(frame*.9)*n*.12);}
 scenePolish();drawWorldBack();terrain(d);closeDetails();railLights(d);practicalLighting();drawWorld();
 for(const c of constructs){let x=c.x-cam;if(c.kind==="husk"){rect(x,c.y,c.w,c.h,"#384355");rect(x+3,c.y+3,8,3,d.light);continue;}
  if(c.kind==="ember"){rect(x+3,c.y,7,6,c.t%9<4?"#ffe88b":"#f76952");rect(x+5,c.y-2,3,2,d.light);continue;}
  rect(x,c.y,c.w,c.h,ink);rect(x+1,c.y+1,c.w-2,2,c.kind==="ice"?"#e3fffa":c.kind==="paint"?"#fd9be9":"#d8fff6");for(let i=2;i<c.w-1;i+=4)rect(x+i,c.y+3,2,2,c.kind==="ice"?"#71b5ed":d.mid);
 }
 for(const e of events){let x=e.x-cam;if(e.t>0){if(tick%10<6)rect(x,e.type==="debris"?floor-2:e.y+3,e.w,2,"#ff8b78");if(e.type==="debris")rect(x+5,34,2,116,"#553846");}
 else if(e.type==="crack"){if(e.life>58){rect(x,e.y,e.w,3,"#49253d");rect(x+3,e.y+2,e.w-6,1,"#ffd17e");}}
 else if(e.type==="pulse"){rect(x-e.w,e.y,13,7,"#ff977d");rect(x+e.w,e.y,13,7,"#ff977d");}
 else if(e.type==="debris"){rect(x,e.y,e.w,13,ink);rect(x+2,e.y+2,e.w-3,9,d.mid);rect(x+2,e.y+2,e.w-3,2,d.light);}
 else if(e.type!=="ghost"&&e.life>16){rect(x-2,e.y-5,e.w+4,10,"#ed685e");rect(x+1,e.y-8,e.w-2,10,"#ffe39e");}}
 for(const c of chips){
 if(c.dead||c.x-cam<-12||c.x-cam>W+12)continue;
 const x=c.x-cam,y=c.y+(reduced?0:1.4*Math.sin(frame*.10)), heart=c.kind==="heart", col=heart?"#f77386":"#6df3da";
 poly(g,"#172036",[x-6,y-2,x-2,y-6,x+2,y-6,x+6,y-2,x+5,y+4,x+2,y+6,x-2,y+6,x-5,y+4]);
 poly(g,col,[x-4,y-1,x-2,y-4,x+2,y-4,x+4,y-1,x+3,y+3,x-3,y+3]);
 rect(x-2,y-1,4,.75,illum);if(heart)rect(x-.4,y-2.6,.8,4,illum);
 }
 drawFoes();if(boss.hp>0&&boss.x-cam<W+60)mech(boss,d);
 if(p.tag&&p.tag.hp>0){const f=p.tag;rect(f.x-cam+f.w/2-2,f.y-5,5,2,"#ffd084");}
 for(const q of shots){if(q.x-cam<-29||q.x-cam>W+29)continue;boltArt(q,d,frame);}
 drawPace();tellWorld();drawFx(d);drawEncore();auroraImpacts();afterPlayer(frame);coronaDraw();drawFeedback();
 for(const q of sparks){rect(q.x-cam,q.y,q.t>11?2:1,1,q.c)}
 for(const l of labels){g.font="bold 8px monospace";g.textAlign="center";g.fillStyle=ink;g.fillText(l.text,clamp(l.x-cam,Math.min(W/2,l.text.length*2.6+4),Math.max(W/2,W-l.text.length*2.6-4)),l.y+1);g.fillStyle=l.c;g.fillText(l.text,clamp(l.x-cam,Math.min(W/2,l.text.length*2.6+4),Math.max(W/2,W-l.text.length*2.6-4)),l.y);}
 g.restore();
 if(flash>0&&!isLite()){g.globalAlpha=Math.min(.105,flash*.008);rect(0,0,W,H,"#ffd5af");g.globalAlpha=1;}
 rect(5,5,115,23,"#171629");rect(6,6,113,1,d.mid);
 for(let i=0;i<maxHP();i++){let w=maxHP()===10?9:15;rect(9+i*(w+2),10,w,6,i<p.hp?"#ff8f75":"#4c3141");if(i<p.hp)rect(9+i*(w+2),10,w,1,"#ffcc9f");}
 rect(9,21,100,3,"#342c45");rect(9,21,p.en,3,"#8df9dc");
 g.textAlign="right";g.font="bold 8px monospace";g.fillStyle="#ffedcd";g.fillText((d.id+1+"").padStart(2,"0")+" / "+(boss.active?"BOSS":"SIGNAL"),374,15);
 if(boss.active&&boss.hp>0){rect(229,20,145,6,ink);rect(231,21,141*boss.hp/boss.max,4,d.mid);}
 else{rect(268,21,106,3,ink);rect(268,21,106*clamp(p.x/(level.gate+10),0,1),3,d.light);}
 damageFlashUI();finishHUD();screenPulse();
 renderTell();drawHUDExtras();
 if(p.quick)rect(9,25,100*p.quick/95,1,"#ffe48c");
}
function micro(){animationFrame();tickFeedback();tickFinish();tickEncore();tickAurora();if(enc.sig)enc.sig--;
 for(const q of sparks){q.x+=q.vx;q.y+=q.vy;q.vy+=.11;q.t--;}sparks=sparks.filter(q=>q.t>0);
 for(const q of labels){q.t--;q.y-=.12;}labels=labels.filter(q=>q.t>0);
}
