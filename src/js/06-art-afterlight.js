/* Afterlight: high-resolution pixel-stage art. World coordinates remain unchanged. */
const art=[
 ["SOLAR FOUNDRY","Corona vents · ceramic and copper","#16132d","#81334f","#f59451","#fff4ba","sun","ash",1.2],
 ["PRISM CATHEDRAL","Rose glass · vertical echoes","#0c122c","#393172","#a47bea","#ffdbeb","rose","glass",.7],
 ["REDLINE ASSEMBLY","Carriage lights · black enamel","#151727","#60243a","#ed546a","#ffd6a0","factory","speed",1.7],
 ["THE OUTER HULL","Orbit · cabin heat against vacuum","#090e26","#21285c","#8198ff","#b7ffff","orbit","debris",.42],
 ["WALKING SCRAP REEF","Piston haze · rust and verdigris","#181e2b","#543e3b","#c88651","#b7f0bb","jaw","rust",1.12],
 ["THE INK DISTRICT","Bleached concrete · wet pigment","#181b2a","#535270","#e555bb","#7effcb","ink","pigment",.93],
 ["DEAD LETTER YARD","Sorting lamps · paper in the wind","#241b2f","#633449","#ef9b70","#ffedb0","post","paper",1.04],
 ["THE PIPE CHOIR","Resonant brass · suspended motes","#21172d","#4f3e61","#d48ba3","#ffe1a8","organ","note",.61],
 ["GLASSFRUIT CANOPY","Translucent fruit · furnace seeds","#10262e","#1d5251","#ff9678","#fff7ab","orchard","seed",.8],
 ["THE UNDERTAKER’S SEA","Memorial towers · lunar dust","#171729","#373652","#b1b4e9","#fff0df","moon","dust",.4],
 ["NINETY-NINTH SEAWALL","Breakwater lamps · wave foam","#071a36","#185172","#5ac1eb","#d6fff3","tide","rain",1.35],
 ["MOLT VAULT","Abandoned shells · pearlescent metal","#161b32","#4e3c68","#c6a8d4","#f4ffd3","molt","flakes",.54],
 ["IRON MARIONETTE YARD","Suspended cranes · orange warning cloth","#191e2d","#534458","#faad6c","#ffedb8","crane","flags",.97],
 ["ARCADE GRAVE","Cabinet amber · passing light grids","#170f2e","#4a1861","#e668d2","#95fff4","arcade","glyph",1.4],
 ["THE SLEET COMMUNE","Snow on concrete · blue-hour power","#0f233b","#385b7b","#9ad9f1","#f4fff5","sleet","snow",.9],
 ["VERMIN SUBSTATION","Split insulation · live rail","#181f25","#485242","#d0d776","#fff5ba","rails","wire",1.61],
 ["THE LOWER CITY","Layered streets · crossing lights","#141b34","#3f3e64","#d17885","#bceafe","city","traffic",.79],
 ["BOTTLE THE STORM","Ionized cloud · grounding spires","#1d1632","#56335d","#df87ef","#fff2a1","storm","ion",1.31],
 ["GHOST MIDWAY","Cracked enamel · chase bulbs","#211631","#661d58","#f28e9d","#fff1bb","fair","confetti",.83],
 ["STAR SILK RELAY","Cyan fractures · folded antennae","#10122c","#312e63","#9a7ef0","#80ffec","relay","signal",.69],
 ["THE DAWN ENGINE","Ring furnace · return of daylight","#210f2c","#773347","#f88770","#fff0a0","dawn","dawn",1.03]
];
const bankArt=new Map();const illum="#fff9e4";
const artD=s=>art[s.id]||art[0];const modernScale=2;
function pix(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x*2)/2,Math.round(y*2)/2,w,h)}
function block(c,A,x,y,w,h){
 pix(c,x,y,w,h,A[3]);pix(c,x+1,y+1,w-2,h*.45,A[1]);pix(c,x+1,y+h*.45,w-2,h*.36,A[2]);pix(c,x+1,y+1,w-2,.5,A[0]);pix(c,x+w-1.5,y+1,.5,h-2,A[2]);
}
function traced(c,col,P,w=.6){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(P[0],P[1]);for(let j=2;j<P.length;j+=2)c.lineTo(P[j],P[j+1]);c.stroke()}
function disk(c,x,y,r,col,inner){
 if(r<1)return;
 for(let j=-r;j<r;j+=.5){const w=Math.floor(Math.sqrt(r*r-j*j)*2)/2;pix(c,x-w,y+j,w*2,.5,inner?mix(col,inner,clamp(j/r*.43+.49,0,1)):col)}
}
function ellipse(c,x,y,rx,ry,col,th=1){
 for(let i=0;i<96;i++){const a=i*Math.PI/48;pix(c,x+Math.cos(a)*rx,y+Math.sin(a)*ry,th,th,col)}
}
function bgLayer(s){
 if(bankArt.has(s.id))return bankArt.get(s.id);
 const A=artD(s), k=A[6], c=document.createElement("canvas");c.width=1536;c.height=432;
 const a=c.getContext("2d");a.scale(2,2);a.imageSmoothingEnabled=false;const r=rng(s.id*15477+7529), far=A[2],shade=A[3],mid=A[4],light=A[5];
 const dark=mix(far,"#090d17",.44),faint=mix(far,shade,.57),sil=mix(far,"#0d1527",.40), dim=mix(far,mid,.42),haze=mix(shade,mid,.39); const R=(x,y,w,h,col)=>pix(a,x,y,w,h,col);
 // Atmosphere has a hue curve, broken horizon bands, and isolated high-altitude speckle.
 for(let y=0;y<H;y+=.5){let m=y/H;R(0,y,768,.5,mix(mix(dark,far,.64+m*.24),m>.61?shade:haze,Math.sin(m*Math.PI)**2*(k==="ink"?.25:.47)));}
 const high=["orbit","moon","relay","dawn","sun","storm","arcade"].includes(k);
 for(let j=0;j<(high?310:159);j++){let x=r()*768,y=r()*(high?149:108),co=mix(far,light,.20+r()*(high?.66:.28));R(x,y,r()>.98?2:r()>.65?1:.5,.5,co);if(j%22===0){R(x-.5,y,2,.5,co);R(x+.5,y-.5,.5,1.5,co)}}
 for(let h=0;h<5;h++){let pts=[0,H];for(let x=0;x<=768;x+=6){let y=113+h*14+Math.sin(x*.019+h*1.5)*(5+h*2)+Math.sin(x*.053+h*.6)*6+(r()-.5)*3;pts.push(x,y);}pts.push(768,H);poly(a,mix(far,shade,.67-h*.11),pts);}
 for(let i=0;i<94;i++){let y=65+r()*110;let strength=r();R(r()*768,y,14+r()*102,.5,mix(far,haze,strength*(y<93?.39:.29)));}
 const shell=[light,mid,shade,dark];
 function beam(x,y,w,h){block(a,shell,x,y,w,h);for(let j=8;j<w-4;j+=12){R(x+j,y+1,1,1,light);R(x+j,y+h-2,1,.5,shade)}}
 function spire(x,y,w,h,n){poly(a,sil,[x-w,y+h,x-w*.80,y+10,x-w*.3,y+4,x,y-12,x+w*.34,y+3,x+w*.82,y+10,x+w,y+h]);R(x-w+.5,y+15,1.5,h-15,dim);R(x+w*.23,y+9,1.5,h-9,shade);for(let i=0;i<n;i++){let j=y+17+i*7;R(x-w*.54,j,w*.32,1.5,faint);if(i%2)R(x+w*.18,j,w*.23,1,mid);}}
 function pane(x,y,w,h){poly(a,shade,[x,y+h,x,y+12,x+w*.5,y,x+w,y+12,x+w,y+h]);poly(a,sil,[x+1,y+h,x+1,y+12,x+w*.5,y+3,x+w-1,y+12,x+w-1,y+h]);for(let j=3;j<w-3;j+=2.5){const off=Math.abs(j-w/2)*.68;R(x+j,y+10+off,1.5,h-13-off,mix(mid,light,(j%7)/14));R(x+j,y+21,1.5,.5,light);}R(x,y+h-3,w,2,dim);}
 function wires(x,y,w,h,c=dim){for(let j=0;j<w;j+=1){let v=Math.sin(j/w*Math.PI)*h;R(x+j,y+v,1,.5,c)}}
 function orbArt(x,y,rad){
  for(let j=rad+15;j>rad;j-=3){a.globalAlpha=.032;disk(a,x,y,j,mid);a.globalAlpha=1}
  disk(a,x,y,rad,light,mid);
  for(let j=0;j<43;j++){let offY=(r()-.5)*rad*1.84,w=Math.sqrt(rad**2-offY**2)*2, x2=r()*w*.79;R(x-w*.5+x2,y+offY,Math.min(w-x2,4+r()*18),.5,mix(mid,light,.28+r()*.50));}
 }
 function cranes(x,y){beam(x-55,y,115,6);
  poly(a,sil,[x-11,y+7,x-2,y+7,x-24,y+107,x-37,y+107]);poly(a,sil,[x+13,y+7,x+21,y+7,x+40,y+107,x+31,y+107]);
  for(let j=0;j<5;j++){let dy=13+j*17;traced(a,dim,[x-7-j*4,y+dy,x+12+j*4,y+dy+14],1.3);traced(a,trimCol(),[x+13+j*4,y+dy,x-9-j*4,y+dy+13],.5)}
  R(x+44,y+3,1,44,shade);beam(x+35,y+45,20,6);R(x+36,y+51,1.5,6,mid);R(x+52,y+51,1.5,6,mid);
 }
 function trimCol(){return mix(shade,light,.27)}
 function street(y,n,wMin,wMax,top){
  let x=0;for(let i=0;i<n;i++){let w=wMin+r()*(wMax-wMin),h=7+r()*top,b=y-h;
   poly(a,sil,[x,b+3,x+2,b,x+w*.58,b,x+w*.58,b-4,x+w-1,b-4,x+w,b+1,x+w,y+38,x,y+38]);
   R(x+1,b+8,1,h+1,dim);R(x,b+1,w-2,1,faint);
   for(let j=2;j<w-2;j+=4)for(let m=6;m<h+2;m+=5){let q=r();if(q>.38)R(x+j,b+m,q>.86?2.5:1.5,1,q>.8?mix(shade,light,.59):dim);}
   x+=w+1.6+r()*4;if(x>790)break;
  }
 }
 if(k==="sun"){orbArt(292,87,41);ellipse(a,255,96,116,32,dim,1);ellipse(a,254,95,119,34,mix(mid,shade,.74),1);for(let x of [109,460,694]){cranes(x,81);R(x+35,132,22,30,sil);}}
 if(k==="dawn"){orbArt(214,132,81);ellipse(a,214,132,99,66,light,1);ellipse(a,214,132,102,69,dim,1);ellipse(a,214,132,108,74,mid,.7);for(let [x,y] of [[46,116],[146,91],[290,89],[390,113],[604,122]]){poly(a,sil,[x-28,183,x-10,y+5,x,y,x+11,y+7,x+24,183]);traced(a,trimCol(),[x-14,181,x-5,y+16,x+3,y+13,x+12,y+47],1);R(x-4,y+10,6,4,light);}beam(2,160,768,3);}

 if(k==="rose"){for(let x of [82,285,504,702]){spire(x,68,29,106,13);pane(x-16,80,32,58);ellipse(a,x,67,22,23,shade);ellipse(a,x,67,17,17,mid);for(let j=0;j<8;j++){let t=j*Math.PI/4;traced(a,dim,[x,67,x+Math.cos(t)*20,67+Math.sin(t)*20],.9)}disk(a,x,67,4,light,mid);}street(160,32,7,26,34);}
 if(k==="factory"){for(let x of [25,166,295,453,602,753]){beam(x-22,113,65,70);beam(x-19,68,7,47);beam(x-6,91,9,24);for(let y=122;y<163;y+=9){R(x-11,y,45,2,shade);for(let i=0;i<6;i++)R(x-10+i*8,y,2,1,i%2?mid:light)}}wires(0,83,767,12,faint);}
 if(k==="orbit"){
  orbArt(418,51,81);ellipse(a,381,71,112,28,mid,.7);
  for(let x of [38,221,502,701]){beam(x-52,124,115,7);beam(x-8,103,20,37);R(x-47,108,107,1,light);
  for(let j=-48;j<57;j+=7){R(x+j,97,5,20,shade);R(x+j+1,99,2,13,dim);}
  poly(a,sil,[x+7,137,x+26,132,x+43,138,x+30,143,x+9,144]);R(x+25,138,5,1,mid);}
 }
 if(k==="moon"){
  const xx=125, yy=73;disk(a,xx,yy,33,light,mid);disk(a,xx+11,yy-7,29,mix(far,haze,.28));ellipse(a,xx,yy,51,7,dim,.6);
  for(let n=0;n<17;n++){let x=n*48+6,y=119+(n%4)*7;
   poly(a,sil,[x-12,179,x-9,y+4,x-6,y,x+5,y-3,x+11,y+4,x+10,180]);
   R(x-6,y+7,14,1.5,shade);R(x-3,y+13,6,18,dim);R(x-2,y+15,1,6,mid);
  }
  for(let n=0;n<5;n++)traced(a,dim,[n*161-5,179,n*161+77,143,n*161+155,174],.75);
 }
 if(k==="jaw"){
  for(let x of [105,327,550,754]){const yc=108+((x%5)-2)*5;
   poly(a,sil,[x-82,yc-10,x-54,yc-23,x+30,yc-22,x+68,yc-10,x+85,yc+4,x+56,yc+16,x-40,yc+18,x-79,yc+7]);
   beam(x-64,yc-8,129,12);R(x-53,yc-10,96,1,mid);R(x+40,yc-13,10,5,light);
   for(let d of [-49,-22,28,51]){traced(a,sil,[x+d,yc+10,x+d-9,yc+28,x+d+6,yc+45,x+d+1,181],6);traced(a,dim,[x+d,yc+13,x+d-9,yc+28,x+d+6,yc+45,x+d+1,181],1);disk(a,x+d-9,yc+28,3.3,dim,shade);}
   for(let j=-62;j<63;j+=7)R(x+j,yc-4,2.6,1,j%3?mid:light);
  }
 }
 if(k==="crane"){for(let x of [57,229,378,562,741])cranes(x,66+(x%3)*18);street(186,26,12,30,21);}

 if(k==="ink"){street(158,52,8,18,69);for(let j=0;j<35;j++){let x=r()*768,y=75+r()*76;poly(a,mix(faint,j%2?mid:light,.32),[x,y,x+4,y-8,x+11,y-12,x+22,y-3,x+20,y+7,x+8,y+11]);R(x+8,y+6,1+r()*2,8+r()*26,dim);}}
 if(k==="post"){
  street(171,45,11,26,46);
  for(let x of [62,257,456,652]){beam(x-2,81,4,68);beam(x-42,83,92,5);wires(x-30,95,190,13,dim);
   for(let j=0;j<5;j++){let u=x+j*18-38,v=102+j%3*6;R(u+7,86,1,v-86,shade);beam(u,v,14,10);traced(a,light,[u+1,v+1,u+7,v+6,u+13,v+1],.55);}
  }
 }
 if(k==="rails"){
  for(let x of [57,178,311,449,583,732]){beam(x-26,117,51,45);beam(x-18,100,36,15);R(x-14,108,29,1,light);
   for(let j=-2;j<=2;j++){let v=x+j*8;R(v-1,79-j%2*4,2,23,shade);for(let q=0;q<6;q++)R(v-2,82-j%2*4+q*3,5,1,q%2?mid:dim);}
   for(let q=120;q<147;q+=5)beam(x-21,q,42,2);wires(x+6,99,123,3,dim);
  }
  beam(0,162,768,6);for(let j=6;j<768;j+=13)R(j,165,7,.5,light);
 }

 if(k==="organ"){for(let x of [21,187,350,532,721]){for(let j=-3;j<=3;j++){let w=12,h=59-Math.abs(j)*11,y=153-h;beam(x+j*12-w*.5,y,w,h);R(x+j*12-3,y+4,6,2,light);R(x+j*12-4,y+h-9,8,3,dark);}pane(x-14,104,28,66);}}
 if(k==="orchard"){for(let j=0;j<15;j++){let x=j*54+4,y=81+(j%4)*11;traced(a,sil,[x-12,184,x+2,y+23,x+31,y+6],4);traced(a,shade,[x-13,184,x+2,y+25,x+24,y+8],1);for(let i=0;i<4;i++){let a1=x+i*10-8,b=y+((i+j)%3)*10;disk(a,a1,b,11,dim,shade);disk(a,a1-1,b,8,shade,mid);ellipse(a,a1,b,8,8,mid,.6);R(a1+1,b-4,2,4,light);}}}
 if(k==="tide"){for(let h=0;h<14;h++){let y=126+h*4;R(0,y,768,4,mix(far,shade,h/21+.25));for(let j=0;j<28;j++)R(r()*768,y+r()*4,3+r()*23,.5,mix(shade,light,r()*.46));}for(let x of [55,207,447,655]){spire(x,95,13,79,7);R(x-6,96,13,3,mid);R(x-4,96,8,1,light);}}
 if(k==="molt"){for(let j=0;j<10;j++){let x=j*82,y=88+(j%4)*10;poly(a,sil,[x-32,y+78,x-30,y+24,x-18,y+4,x+1,y,x+18,y+4,x+31,y+24,x+30,y+77]);ellipse(a,x,y+32,24,27,dim,1);for(let i=0;i<4;i++)ellipse(a,x,y+30+i*2,21-i*4,22-i*4,mix(shade,mid,i*.105),.75);R(x-1,y+20,2,24,mid);}}
 if(k==="arcade"){for(let x of [56,223,407,594,753]){poly(a,sil,[x-23,177,x-24,103,x-19,81,x+18,81,x+23,103,x+17,126,x+19,177]);beam(x-17,87,34,29);R(x-14,90,28,19,dim);for(let i=0;i<5;i++)R(x-13,91+i*3,27,.5,mid);R(x-14,123,25,1,light);R(x-13,137,21,3,shade);}}
 if(k==="sleet"){for(let h=0;h<3;h++){let P=[0,194];for(let x=0;x<=768;x+=12)P.push(x,87+h*14+Math.sin(x*.034+h)*17+Math.cos(x*.012+h)*16);P.push(768,208);poly(a,mix(shade,light,.23-h*.05),P);}street(178,34,10,27,25);for(let x=7;x<768;x+=13)R(x,176-(x%7),8,1,light);}
 if(k==="city"){street(130,38,9,26,55);street(180,32,14,31,44);beam(0,135,768,4);beam(0,158,768,3);for(let x=12;x<768;x+=27){R(x,137,1,27,shade);R(x+5,158,6,.6,mid);}}
 if(k==="storm"){for(let x of [52,215,376,535,690]){spire(x,113,22,65,8);R(x-2,78,4,37,mid);R(x,77,1,5,light);wires(x,112,162,9,dim);}}
 if(k==="fair"){for(let [x,y,z] of [[98,107,40],[449,98,49],[699,118,33]]){ellipse(a,x,y,z,z,mid,.9);ellipse(a,x,y,z-3,z-3,dim,.8);for(let i=0;i<8;i++){let t=i*Math.PI/4,u=x+Math.cos(t)*z,v=y+Math.sin(t)*z;traced(a,dim,[x,y,u,v],1);beam(u-4,v-2,8,5)}disk(a,x,y,4,mid,light);traced(a,sil,[x-31,172,x,y,x+27,172],3);}street(180,47,10,23,24);}
 if(k==="relay"){for(let x of [92,246,433,632,740]){spire(x,91,25,91,13);PSpire(a,x,91,mid,light);ellipse(a,x,80,31,10,dim,.8);wires(x,102,177,10,shade);}}
 for(let n=0;n<120;n++){let x=r()*768,y=115+r()*73;if(r()>.58)R(x,y,1+r()*2,.5,mix(faint,light,.3+r()*.14));}
 if(bankArt.size>=4) bankArt.delete(bankArt.keys().next().value);
 bankArt.set(s.id,c);return c;
}
function PSpire(c,x,y,m,l){poly(c,m,[x-9,y+18,x-22,y-17,x-13,y-13,x-2,y+6,x+6,y-12,x+13,y-19,x+9,y+16]);traced(c,l,[x-19,y-14,x-6,y+12,x+4,y+8,x+9,y-15],.7)}
function afterBackdrop(s,cx,t){
 const A=artD(s), b=bgLayer(s), off=Math.floor((cx*.28)%768*2)/2, k=A[6],m=A[7],z=A[8];
 g.drawImage(b,-off,0,768,216);
 if(off>384)g.drawImage(b,768-off,0,768,216);
 const hue=A[4],fire=A[5],low=A[2];
 g.drawImage(rampAtmos(s),0,0,W,H);
 const d0=(x,y,w,h,col)=>pix(g,x,y,w,h,col);
 const pulse=(Math.sin(t*.022)+1)*.5;
 // A different foreground silhouette and animated landmark action for every signal.
 const reduce=reduced?.22:isLite()?.43:1;
 const count=Math.floor((m==="snow"||m==="rain"?34:23)*reduce);
 for(let i=0;i<count;i++){let j=i*67+12, source=((j+t*z*(.36+(i%5)*.033)-cx*.44)%448+448)%448, x=source-32;
 let y=(i*39+12+t*z*(i%3===0?.31:.13))%204, a=(Math.cos(i*.9+t*.07)+1)*.5;
 g.globalAlpha=.29+a*.41;
 switch(m){
 case "ash": d0(x,y,1.5,.5,fire);d0(x-.5,y+1,1,.5,hue);break;
 case "glass": poly(g,i%2?hue:fire,[x,y-2,x+1.5,y,x,y+2,x-1.5,y]);break;
 case "speed": d0(x-7,y+35,9+(i%4)*3,.5,hue);d0(x,y+34,3,.5,fire);break;
 case "debris": d0(x,y,3,1,hue);d0(x+.5,y-1,1.5,1,fire);break;
 case "rust": d0(x,y,1.5,2,hue);d0(x,y+2,1,.5,fire);break;
 case "pigment": disk(g,x,y+Math.sin(t*.064+i)*4,1.25+(i%4)/2,i%2?hue:fire);break;
 case "paper": {let v=Math.sin(t*.064+i)*2;poly(g,fire,[x-2,y,x,y+v-1,x+3,y+v,x+1,y+v+2]);break;}
 case "note": d0(x,y,1,3,hue);d0(x-1,y+2,2,.75,fire);break;
 case "seed": d0(x+Math.sin(t*.04+i)*5,y,2,1,hue);d0(x+Math.sin(t*.04+i)*5+.5,y-.5,1,.5,fire);break;
 case "dust": d0(x+y*.11,80+(y%114),.5,.5,fire);break;
 case "rain": traced(g,hue,[x,y,x-4,y+6],.7);break;
 case "flakes": traced(g,fire,[x-2,y,x+1,y+1,x-1,y+2],.75);break;
 case "flags": poly(g,hue,[x-2,y-1,x+2,y,x-1,y+2]);break;
 case "glyph": d0(x,y,2+(i%2),.5,i%2?hue:fire);if(i%4===0)d0(x,y,1,3,hue);break;
 case "snow": d0(x+Math.cos(i+t*.025)*4,y,1.25,1.25,i%5?fire:hue);break;
 case "wire": d0(x,(i%5)*19+70,3+a*4,.5,fire);break;
 case "traffic": if(i%4===0){d0(x,136+(i%3)*12,5,1,i%2?hue:fire);d0(x+4,135+(i%3)*12,2,1,fire)}break;
 case "ion": if(a>.45){d0(x,y,.5,1.5,hue);d0(x-.5,y+.5,1.5,.5,fire)}break;
 case "confetti": d0(x,y,i%2?2:1,i%2?1:2,i%3===0?fire:i%3===1?hue:A[3]);break;
 case "signal": traced(g,i%2?hue:fire,[x-1,y,x+1,y,x+2,y-1,x+5,y-1],.6);break;
 case "dawn": d0(x,y-6,1+a,.5,fire);d0(x-1,y-5,1,.5,hue);break;
 }}
 g.globalAlpha=1;
 const pan=((cx*.19)%420), x=270-pan;
 g.save();
 switch(k){
 case "sun":case "dawn":
  g.globalAlpha=.57;ellipse(g,x,91,57+(k==="dawn"?10:0),18+pulse*2,hue,1);ellipse(g,x,92,61,21,fire,.5);
  for(let i=0;i<3;i++)d0(x+Math.sin(t*.022+i*2.2)*58,92+Math.cos(t*.022+i*2.2)*20,3,1,fire);break;
 case "rose":
  g.globalAlpha=.19+pulse*.09;poly(g,hue,[x-15,95,x+5,95,x+72,187,x+28,187]);poly(g,fire,[x+7,97,x+12,93,x+77,166,x+56,169]);break;
 case "factory": case "jaw":case "crane": {
  const y=66+pulse*17;traced(g,hue,[x,y-38,x,y],.75);d0(x-9,y,18,3,hue);d0(x+7,y+1,2,5,fire);d0(x-9,y+1,2,5,fire);break;}
 case "orbit":case "moon":
  g.globalAlpha=.49;ellipse(g,x,65,55,15,fire,.5);d0(x+Math.cos(t*.015)*57,65+Math.sin(t*.015)*15,4,1.5,fire);break;
 case "ink":
  g.globalAlpha=.5;for(let i=0;i<5;i++){const h=19+pulse*12+i*5;d0(x+i*5,105,h*.07,h,i%2?fire:hue);}break;
 case "post":
  g.globalAlpha=.56;for(let i=0;i<3;i++){let v=(t*1.25+i*20)%230;d0(x-v+120,125-i*7,7,3,fire);d0(x-v+120,125-i*7,6,.5,hue);}break;
 case "organ":g.globalAlpha=.41;for(let i=0;i<3;i++)ellipse(g,x+5,85,5+pulse*31+i*8,2+pulse*10+i*3,hue,.5);break;
 case "orchard":g.globalAlpha=.55;for(let i=0;i<4;i++){let a1=x+i*13;traced(g,fire,[a1,115,a1+Math.sin(t*.047+i)*6,126],.5);disk(g,a1+Math.sin(t*.047+i)*6,128,2.4,hue,fire);}break;
 case "tide":
  g.globalAlpha=.72;for(let i=0;i<6;i++){const y=165+i*4,k=(i*27+t*(i%2?-.44:.76))%72;for(let j=-2;j<8;j++){let v=j*67+k;d0(v,y+Math.sin(j+i+t*.02)*2,17+(i%3)*8,.9,i%3?fire:hue);}}break;
 case "molt":g.globalAlpha=.20+pulse*.42;ellipse(g,x,126,20+pulse*9,31,fire,.5);break;
 case "arcade":g.globalAlpha=.49;for(let i=0;i<5;i++){let s=((t*.65+i*17)%87);d0(x-23,83+s,46,(i===2)?1.25:.5,hue);}break;
 case "sleet":g.globalAlpha=.43;for(let i=0;i<4;i++)d0(x-28+pulse*25+i*13,173+i*5,31,.7,fire);break;
 case "rails":g.globalAlpha=.56;traced(g,fire,[x-56,113,x-21+pulse*9,113,x-14+pulse*9,108,x+14,108,x+36,111],.5);break;
 case "city":g.globalAlpha=.34;d0(x+40*pulse,148,27,1,fire);d0(x-104*pulse,157,11,1,hue);break;
 case "storm":
  if(!reduced&&t%189<19){g.globalAlpha=.3;traced(g,hue,[x,38,x+7,68,x-4,77,x+3,100,x-7,111,x-2,127],1.4);}break;
 case "fair":g.globalAlpha=.58;for(let i=0;i<17;i++){let a1=i*Math.PI/8+t*.011;d0(x+Math.cos(a1)*39,110+Math.sin(a1)*38,1.5,1.5,i%3?hue:fire);}break;
 case "relay":g.globalAlpha=.28;traced(g,fire,[x-32,87,x-12,82,x-7,86,x+7,72-pulse*11,x+12,91,x+31,84],1.2);break;
 }
 g.restore();
}
function material(s,x,y,w,h,t,isPlat){
 const A=artD(s), k=A[6], deep=mix(A[2],"#0a151d",.5), edge=mix(A[4],A[5],.55), face=mix(A[2],A[3],.57), rel=mix(A[3],A[4],.37), hi=A[5];
 const R=(a,b,c,d,col)=>pix(g,a,b,c,d,col);
 if(w<=0||h<=0)return;R(x,y,w,h,deep);R(x,y,w,2.5,edge);R(x,y,w,.75,hi);R(x,y+2.5,w,3,rel);R(x,y+5.5,w,1,face);if(h<=8)return;
 const lo=Math.max(0,Math.floor((-x-4)/12)*12),to=Math.min(w,W-x+18),mat=(a,b,c,d,flat=face)=>R(a,b,c,d,flat);
 for(let j=lo+4;j<to-2;j+=12){
 let u=x+j;
 switch(k){
 case "sun":case "dawn": mat(u,y+10,8,4,rel);mat(u+.5,y+10,7,1,edge);mat(u-2,y+18,12,.75);mat(u+3,y+21,1,17);if(j%4===0)mat(u+2,y+31,2,3,edge);break;
 case "rose":case "organ": mat(u,y+9,8,16);mat(u+1,y+9,6,.7,rel);mat(u+1,y+11,2,9,rel);mat(u+3,y+18,3,1,edge);mat(u-1,y+29,11,.75);break;
 case "factory":case "jaw":case "crane":case "rails":mat(u,y+12,9,3,rel);mat(u+1,y+12,1,1,hi);mat(u+6,y+12,1,1,edge);mat(u-4,y+18,13,2);traced(g,rel,[u,y+28,u+7,y+20,u+9,y+20],.6);break;
 case "orbit":case "relay": mat(u,y+9,8,6,face);mat(u+2,y+11,4,1.3,rel);mat(u+3,y+16,1,11,edge);mat(u+3,y+28,9,.6,rel);break;
 case "ink":case "arcade": mat(u,y+10,9,1.5,rel);mat(u+6,y+11,2,9,edge);mat(u+2,y+14,2,4,A[4]);mat(u-2,y+27,6,1,A[3]);break;
 case "post":case "city": mat(u,y+9,8,6);mat(u,y+9,8,1,rel);mat(u+3,y+11,2,2,edge);mat(u-2,y+19,13,.8,rel);mat(u+5,y+27,1,8);break;
 case "orchard":mat(u,y+9,1.5,11,rel);mat(u+3,y+14,5,1,rel);mat(u+5,y+20,1,14);if(j%3===1)mat(u+2,y+12,1.5,2,hi);break;
 case "moon":case "sleet": mat(u,y+9,9,5,face);mat(u+.5,y+9,5,.7,rel);mat(u+5,y+18,7,5,face);mat(u-1,y+26,4,6,face);break;
 case "tide":mat(u,y+10,8,9,face);mat(u+1,y+11,5,1,rel);mat(u-2,y+21,11,2,rel);mat(u+4,y+25,2,8,face);break;
 case "molt": ellipse(g,u+5,y+18,5,6,face,.7);mat(u+2,y+12,4,.7,rel);mat(u+7,y+13,1,2,edge);break;
 case "storm":case "fair":mat(u,y+10,9,13);mat(u+1,y+9,7,1,rel);mat(u+3,y+14,3,1.5,j%4?A[4]:hi);mat(u-2,y+28,10,.75,rel);break;
 }
 }
 if(isPlat){for(let j=lo+5;j<to-1;j+=10)R(x+j,y+3,1.2,.75,deep);}
}
const emblems=[
 [0,2,3,0,6,2,3,5],[0,0,6,0,6,6,0,6],[0,2,4,2,4,0,7,3,4,6,4,4,0,4],[-1,3,2,0,5,0,8,3,5,6,2,6],
 [0,1,3,1,3,4,7,4,7,7,0,7],[3,-1,6,3,6,6,0,6,0,3],[0,1,6,1,6,5,0,5],[-1,4,1,2,3,4,5,0,7,4],
 [3,-1,5,1,5,3,7,5,3,7,0,5,1,3],[5,0,3,2,3,4,6,6,2,6,0,4,0,2,2,0],[-1,4,1,1,4,1,7,4,5,5,2,3,0,5],
 [0,0,6,0,5,5,3,7,1,5],[-1,0,2,2,5,2,7,0,7,5,4,7,1,5],[0,0,3,1,6,0,6,5,3,6,0,5],
 [3,-1,4,1,7,1,5,3,7,6,4,5,3,7,2,5,-1,6,1,3,-1,1,2,1],[0,5,1,0,2,0,3,4,5,0,7,0,6,5],[-1,2,2,0,7,0,7,2,3,2,3,6,0,4],
 [1,4,3,-1,6,-1,4,2,7,2,2,7,3,4],[0,1,2,1,3,3,5,1,7,1,6,5,3,7,0,5],[-1,2,1,0,3,2,5,0,7,2,5,4,3,2,1,4]
];
function sigil(i,x,y,w=1,col=illum){
 const E=emblems[i%20];if(E)poly(g,col,E.map((n,j)=>Math.round((n*w+(j%2?y:x))*2)/2));
}
const trailFx=[];
function emitFx(i,x,y,dir,event="cast"){if(trailFx.length<34)trailFx.push({i,x,y,dir,event,t:0,max:event==="clear"?85:event==="cast"?39:24});}
function animationFrame(){
 for(const f of trailFx)f.t++;
 while(trailFx[0]&&trailFx[0].t>=trailFx[0].max)trailFx.shift();
}
function glyphFX(i,x,y,t,dir,alpha){
 const A=art[i%21],c=A[4],l=A[5], f=clamp(t,0,1),q=2+f*14;
 const R=(xx,yy,w,h,col)=>pix(g,x+xx*dir,y+yy,w,h,col);const line=(col,a,z=.75)=>traced(g,col,a.map((n,j)=>(j%2?y+n:x+n*dir)),z);
 g.save();g.globalAlpha=alpha;
 switch(i){
 case 0:for(let j=0;j<4;j++){R(5+j*(5+f*2)-q*.75,6+f*3,4,1.5,c);R(5+j*(5+f*2)-q*.75,5+f*3,4,.5,l);}line(l,[8,0,8,6,30,6,30,2]);break;
 case 1:line(l,[-q,2,0,-q*.86,q,0,q*1.6,-q],1);sigil(1,x+q*dir,y-q*.3,.7,c);break;
 case 2:for(let j=0;j<5;j++)line(j%2?l:c,[-j*q*.4,j*2-4,q*1.5,j*2-4],j%2?.6:1.1);break;
 case 3:for(let j=0;j<7;j++){let a=(-1+j*.24)*Math.PI;R(Math.cos(a)*q,Math.sin(a)*q,2,1,l);}line(c,[0,4,q,-q*1.3],1);break;
 case 4: for(let j=0;j<5;j++)line(j===2?l:c,[-q,-7+j*3,q*.34,3+j*2,q,4+j*2],1);break;
 case 5:for(let j=0;j<10;j++){let a=j*2.242,rad=q*(j%3+1)/5;disk(g,x+Math.cos(a)*rad*dir,y+Math.sin(a)*rad,1.5+(j%4)*.54,j%2?c:l);}break;
 case 6:for(let j=0;j<2;j++){let w=(q-j*3);line(j?l:c,[-w,-w*.5,w,-w*.5,w,w*.5,-w,w*.5,-w,-w*.5],.6);line(l,[-w,-w*.5,0,0,w,-w*.5],.6);}break;
 case 7: for(let j=0;j<3;j++){let z=q+j*4;line(j%2?c:l,[z*.36,-z*.5,z*.72,-z*.31,z,0,z*.72,z*.31,z*.36,z*.5],1); }break;
 case 8:for(let j=0;j<9;j++){let a=j*2.43,u=Math.cos(a)*q,v=Math.sin(a)*q;R(u*.9,v*.9,1.5,3,j%2?l:c);R(u,v-2,.5,2,l);}break;
 case 9:ellipse(g,x,y,q*1.2,q*.36,c,1);ellipse(g,x,y,q*.47,q,l,.7);R(-1,-q,1,q*2,l);break;
 case 10:for(let j=0;j<4;j++){let z=q+j*3;line(j%2?l:c,[-z,-j*2,-z*.35,-j*2-2,z*.2,-j*2+4,z,-j*2],1);}break;
 case 11:for(let j=0;j<6;j++){let a=j*Math.PI/3+f,u=Math.cos(a)*q,v=Math.sin(a)*q;line(j%2?l:c,[u-2,v,u,v-3,u+2,v],1.2);}break;
 case 12:line(l,[-q,3,-q*.3,-4,q*.6,4,q,0],.8);line(c,[q,-3,q,3,q+4,3],1.4);break;
 case 13:for(let j=0;j<4;j++)sigil(13,x+(j*6-q)*dir,y-4+j,.6,j%2?l:c);break;
 case 14:for(let j=0;j<6;j++){let a=j*Math.PI/3,u=Math.cos(a)*q,v=Math.sin(a)*q;line(l,[u*.17,v*.17,u,v],.7);R(u,v,2,2,c);}break;
 case 15:for(let j=0;j<3;j++)line(j%2?l:c,[-q-5,j*2.5,-q*.4,j*2.5,q*.4,j*2.5-2,q+4,j*2.5-2],.8);break;
 case 16:for(let j=0;j<4;j++){let v=j*4-7,w=q*(1-j*.13);line(j%2?l:c,[-w,v,-w*.25,v+v*.15,w*.12,v-1,w,v],.85);}break;
 case 17:line(l,[-q,7,-q*.28,-3,0,1,q*.6,-q*.51,q,0],1.15);line(c,[-q*.3,-8,0,-2,-q*.25,4,q*.2,6],1.1);break;
 case 18:for(let j=0;j<5;j++){let a=j*Math.PI*.4+f*4;disk(g,x+Math.cos(a)*q*.88,y+Math.sin(a)*q*.68,1.4,j%2?l:c);}ellipse(g,x,y,q,q*.7,l,.6);break;
 case 19:for(let j=0;j<3;j++){const w=q-j*3;line(j%2?l:c,[-w,-1,-w*.4,-w,w*.14,-w*.32,w,-w*.78,w,1,w*.4,w,-w*.1,w*.3,-w,w*.8,-w,-1],.67);}break;
 case 20:for(let j=0;j<10;j++){const a=j*Math.PI*.2;line(j%2?l:c,[Math.cos(a)*q*.5,Math.sin(a)*q*.5,Math.cos(a)*q*1.9,Math.sin(a)*q*1.9],1.2);} break;
 }
 g.restore();
}
function drawFx(s){
 for(const f of trailFx){let t=f.t/f.max;if(t>=1)continue;let x=f.x-cam,y=f.y-(f.event==="clear"?t*10:0);
 if(x < -130||x>W+130)continue;
 if(f.event==="clear"){const A=artD(s);g.save();g.globalAlpha=(1-t)*.7;ellipse(g,x,y,13+t*100,9+t*44,A[5],.9);ellipse(g,x,y,10+t*81,6+t*32,A[4],1.0);g.restore();glyphFX(f.i,x,y,t,f.dir,(1-t)*.85);}
 else glyphFX(f.i,x,y,t,f.dir,(1-t)*(reduced?.52:.91));
 }
}
const shotMap={bank:1,pierce:2,hook:3,ink:5,seeker:6,tag:6,cone:7,note:7,wave:10,shell:11,rock:12,echo:13,ghost:13,ice:14,rail:15,arc:17,ball:18,caught:18,sun:20,fire:8};
function boltArt(b,s,t){const x=b.x-cam,y=b.y,k=b.kind, id=b.id??shotMap[k], a=artD(id===undefined?s:D[id])||artD(s), dir=sign(b.vx);
  const col=b.friendly?a[5]:k==="wave"?art[10][4]:mix(a[4],"#ffad89",.38), core=b.friendly?illum:"#fff2bc", trail=mix(a[2],col,.60);
  const R=(xx,yy,w,h,c)=>pix(g,x+xx,y+yy,w,h,c);
  R(-1.25,-1,b.w+2.5,b.h+2,"#161628");
  if(k==="wave"){poly(g,col,[x,y+b.h-1,x+b.w*.25,y+1,x+b.w*.48,y+2,x+b.w*.75,y,x+b.w,y+1,x+b.w-1,y+b.h,x,y+b.h]);R(1,b.h-2,b.w-3,.75,core);return}
  if(k==="charge"||k==="pierce"||k==="rail"||k==="echo"){
   const hh=b.h*.5;poly(g,trail,[x-dir*6,y+hh,x+1,y,x+b.w-1,y,x+b.w+1,y+hh,x+b.w-1,y+b.h,x+2,y+b.h]);
   R(1,1.5,b.w-1,Math.max(1,b.h-3),col);R(2,hh-.5,b.w-2,1,core);R(dir>0?-5:b.w+2,hh-1,4,.75,col);return;
  }
  if(k==="ball"||k==="caught"||k==="shell"||k==="rock"||k==="ice"){
   disk(g,x+b.w*.5,y+b.h*.5,b.w*.55,col,trail);sigil(id??14,x+b.w*.19,y+b.h*.17,Math.max(.42,b.w/13),core);return;
  }
  if(k==="cone"){for(let j=0;j<3;j++){const u=j*b.w*.25;traced(g,j%2?col:core,[x+u,y+b.h*.16,x+u+b.w*.18,y+b.h*.5,x+u,y+b.h*.84],1.15)}return;}
  if(k==="ink"||k==="fire"||k==="arc"||k==="note"||k==="ghost"||k==="bank"||k==="hook"){
   poly(g,col,[x-2*dir,y+b.h*.5,x+b.w*.5,y-.5,x+b.w+.5,y+b.h*.35,x+b.w*.7,y+b.h,x+b.w*.1,y+b.h]);R(b.w*.43,1,1.5,1,core);if(id!==undefined&&t%8<5)R(-dir*3,b.h*.4,1.5,.7,col);return;
  }
  R(0,1,b.w,Math.max(1,b.h-2),col);R(1,1,Math.max(1,b.w-2),.75,core);R(-2*dir,1,1,.7,trail);
}
function bossTrim(b,s){
 const A=artD(s),t=frame, id=s.id,x=Math.round((b.x-cam)*2)/2,y=b.y, warn=b.active&&b.phase==="warn";
 const hue=A[4],hi=A[5],shadow=A[2],flesh=mix(hue,hi,.45),rr=(a,b,c,d,e)=>pix(g,a,b,c,d,e);
 g.save();g.translate(x,y);if(b.dir>0){g.translate(40,0);g.scale(-1,1)}
 const bob=Math.floor(Math.sin(t*.075)*1.3*2)/2, splay=warn?3:0;
 const pill=(u,v,w,h)=>block(g,[hi,hue,mix(shadow,hue,.44),"#11162b"],u,v,w,h);
 // Head, shoulders and weapon arms have one theme-specific articulation on every boss.
 switch(id){
 case 0:pill(22,8+bob,12,9);pill(-5-splay,23,17,10);for(let j=0;j<4;j++)rr(1+j*3,25,1,4,hi);rr(26,11,4,2,illum);break;
 case 1:for(let j=0;j<5;j++){let v=j*3;poly(g,j%2?hue:hi,[22+v,16,20+v,2+bob-j,25+v,8,26+v,16]);}ellipse(g,18,20,18,24,hue,.7);break;
 case 2:poly(g,hi,[12,13,4,11,1,2,7,6,14,7,17,12]);poly(g,hue,[26,8,34,6,38,2,36,12,28,14]);pill(25,28,10,7);break;
 case 3:ellipse(g,24,11,9,7,hi,.75);traced(g,hue,[-5,10,7,16,4,33,1,38],1.3);rr(-4,8+bob,3,3,hi);rr(30,9,5,2,illum);break;
 case 4:poly(g,hue,[23,19,34,13,43,20,44,27,30,27]);pill(28,21,13,5);for(let j=0;j<4;j++)rr(34+j*2,26,1,2,j%2?hi:illum);break;
 case 5:traced(g,hi,[3,22,1,15,6,7,7,13,15,20],1.5);traced(g,hi,[31,20,35,11,36,4,40,9,40,17],1.45);disk(g,26,23+bob,3.5,hue,hi);break;
 case 6:pill(11,4,20,5);poly(g,hi,[10,9,20,11,32,9,28,14,13,14]);rr(24,27,7,5,hue);sigil(6,24,27,.75,hi);break;
 case 7:for(let j=0;j<5;j++){let h=(2+Math.sin(t*.10+j)*1.7);pill(4+j*6,6+h-(j%3)*3,4,17+(j%2)*5);}rr(15,28,11,3,hi);break;
 case 8:traced(g,hi,[11,15,5,8,3,0,7,3,9,8,13,5],1.25);traced(g,hi,[24,11,33,7,37,0,35,9,29,16],1.25);disk(g,20,21+bob,2.5,hue,illum);break;
 case 9:ellipse(g,21,14,14,5,hi,.9);ellipse(g,20,19,21,17,hue,.6);rr(16,23,8,1,hi);break;
 case 10:pill(-4-splay,20,12,9);pill(22,5,12,7);traced(g,hi,[2,16,7,16,11,20,9,26,4,30],1);traced(g,hi,[27,25,32,30,33,37,29,40],1);break;
 case 11:for(let i=0;i<5;i++)ellipse(g,23,10+i*6,8+i*.8,2.8,i%2?hi:hue,.8);rr(31,9,3,1,hi);break;
 case 12:traced(g,hi,[1,22,-4,13,-3,1,4,8,12,11],.9);traced(g,hue,[25,8,34,3,38,-4,40,4,36,20],1.3);pill(17,26+bob,6,5);break;
 case 13:pill(8,7,22,15);for(let q=0;q<6;q++)rr(10,9+q*2,18,.5,q%2?hue:hi);sigil(13,14,10,1,shadow);break;
 case 14:for(let j=0;j<4;j++){let u=9+j*6;poly(g,j%2?hue:hi,[u,10,u+2,1-(j%3)*3,u+5,7,u+3,16]);}pill(28,24,11,5);break;
 case 15:poly(g,hi,[15,13,25,8,31,10,26,14,17,16]);traced(g,hi,[-5,21,3,21,7,25,3,30,-3,29],1);rr(30,33,9,1,hue);break;
 case 16:pill(5,7,26,4);ellipse(g,20,24,15,8,hi,.75);rr(3,21,2,6,hue);rr(33,20,2,5,hue);break;
 case 17:traced(g,hi,[11,12,16,7,22,9,31,4,28,12,31,14],.9);traced(g,hi,[-1,29,5,25,10,30,15,27],1);rr(23,27,7,1,hue);break;
 case 18:pill(9,5+bob,21,7);pill(4,12+bob,31,3);for(let j=0;j<4;j++)disk(g,-4+j*3,24+Math.sin(t*.19+j)*3,1.25,j%2?hi:hue);break;
 case 19:case 20:for(let j=0;j<4;j++){const u=4+j*9;traced(g,j%2?hue:hi,[u-2,9,u+1,0+bob-j,u+3,7,u+6,11],1.2);}ellipse(g,21,18,19,10,hi,.6);sigil(id===20?0:19,18,29,1.05,hi);break;
 }
 if(warn){const s=(Math.sin(t*.18)+1)*.5;g.globalAlpha=.64+s*.30;rr(11,17,8,1.4,illum);traced(g,hi,[-8,20,-3,20,-3,16],1.1);traced(g,hi,[43,20,39,20,39,16],1.1);}
 else rr(13,18,5,.7,illum);
 g.restore();
}
const corona={waves:[],recoilAt:-999,charge:false};
function coronaIgnite(x,y,dir,charge){
 corona.recoilAt=frame;corona.charge=charge;
 if(corona.waves.length===14)corona.waves.shift();
 corona.waves.push({x,y,dir,charge,t:frame});
}
function coronaDraw(){
 const A=artD(d);
 while(corona.waves.length&&frame-corona.waves[0].t>22)corona.waves.shift();
 for(const f of corona.waves){
  let dt=frame-f.t, x=f.x-cam, y=f.y, sig=f.dir;
  let z=clamp(dt/(f.charge?22:10),0,1);
  if(z>=1||x< -65||x>W+25)continue;
  const col=f.charge?A[5]:"#ffce89", core=f.charge?"#eafff8":"#fff2d0";
  g.save();g.translate(x,y);g.scale(sig,1);
  g.globalAlpha=1-z;
  if(reduced){
   pix(g,0,-1.5,f.charge?11:6,3,col);pix(g,0,-.5,f.charge?8:4,1,core);
  }else{
   const r=(f.charge?6:3)+(f.charge?18:8)*z;
   if(!isLite()||f.charge){traced(g,col,[-r*.21,-r*.68,r*.32,-r*.50,r*.56,0,r*.32,r*.50,-r*.21,r*.68],f.charge?1.2:.7);}
   if(z<.38){const w=(f.charge?27:13)*(1-z);poly(g,col,[-3,0,1,-2.4,w,-.65,w+4,0,w,.65,1,2.4]);pix(g,0,-.5,w*.73,1,core);}
   if(f.charge&&!isLite()){for(let i=0;i<5;i++){const edge=(i-2)*.48;pix(g,2+z*(9+i*2),edge*r,1.6+2*(1-z),.72,i%2?core:col);}}
  }
  g.restore();
 }
}
function afterPlayer(t){
 if(!p||p.inv>27&&!reduced&&p.inv%8<2)return;
 const A=save.power<0?art[0]:art[save.power], x=Math.round((p.x-cam+6)*2)/2,y=p.y;
 const stride=t*(p.shed?.50:.37), moving=p.on&&Math.abs(p.vx)>.4, speed=clamp(Math.abs(p.vx)/2.68,0,1);
 let step=moving?Math.sin(stride)*3.7*speed:0, air=!p.on, duck=keys.has("down")&&p.on;
 const lift=moving&&!reduced?Math.cos(stride)*2*speed:0;
 const bob=duck?4.5:air?0:reduced?0:moving?Math.abs(step)*.30:Math.sin(t*.08)*.44, land=p.landFX>0?p.landFX/8:0;
 const recoil=clamp(1-(frame-corona.recoilAt)/(corona.charge?14:8),0,1)**2;
 const jump=clamp(p.vy/5.4,-1,1);
 const col=save.power<0?"#f37c62":A[4], hi=A[5], mid=mix(col,"#503f71",.39), deep="#1d253b", suit="#455276", pale="#b9dbe8", trim="#121b31";
 g.save();g.translate(x,y+bob+land);g.scale(p.dir,1);
 if(!reduced){
  const ease=p.on?1-.044*clamp(land,0,1):1+Math.min(.046,Math.abs(p.vy)*.011);
  g.translate(0,18);
  g.transform(1+(1-ease)*.76,0,p.dash?-.30:((moving?-.093*speed:0)+(air?jump*.045:0)+recoil*.086),ease,0,0);
  g.translate(0,-18);
 }
 if(p.dash&&!reduced){
  if(!isLite())for(let j=3;j>=1;j--){
   g.save();g.translate(-j*8,0);g.globalAlpha=.36-j*.079;
   poly(g,j===1?hi:col,[-5,3,0,1,5,2,6,6,10,7,12,10,6,12,2,14,6,17,3,18,-1,15,-5,18,-9,18,-5,13,-7,9]);
   g.restore();
  }
  g.globalAlpha=.49;
  for(let j=0;j<3;j++)poly(g,j?mid:hi,[-5-j*6,5,-21-j*8,8,-33-j*6,10,-19-j*8,11,-5,14]);
  g.globalAlpha=1;
 }
 const R=(a,b,c,d,e)=>pix(g,a,b,c,d,e), P=(col,arr)=>poly(g,col,arr);
 if(!p.shed){const f=reduced?0:Math.sin(t*.26)*(1.8+speed*1.8)-jump*1.7,f2=reduced?0:Math.cos(t*.33)*(1.3+speed*.95)-jump;
   P(trim,[-4,8,-10,9,-18,f+6,-15,f2+12,-10,13,-4,11]);P(col,[-4,9,-10,10,-16,f+7,-14,f2+11,-9,12,-4,10]);traced(g,hi,[-5,9,-10,10,-15,f+8],.55);}
 let boot=(u,v,dark)=>{R(u-2,v-2,4.7,4,trim);R(u-1.5,v-1.5,3.25,2.3,dark?mid:col);R(u-1.5,v-.5,4,1,dark?suit:hi);R(u-1,v+1,3.3,.6,deep);};
 let a=air?-2.7+jump*.7:step,b=air?2.4-jump: -step;
 let aa=air?-1+jump*.9:-Math.max(0,lift), bb=air?-2.7+jump*1.35:-Math.max(0,-lift);
 if(p.dash){a=-5;b=4.5;aa=-3;bb=-1;}
 traced(g,trim,[-2,12,-1+a*.5,15,-1+a,18+aa],4.4);traced(g,suit,[-2,12,-1+a*.5,15,-1+a,18+aa],2.5);boot(-1+a,18+aa,true);
 traced(g,trim,[2,12,2+b*.4,15,2+b,18+bb],4.8);traced(g,col,[2,12,2+b*.4,15,2+b,18+bb],2.6);boot(2+b,18+bb,false);
 P(trim,[-4.7,7,-1.7,5.7,3,6,5.7,8.2,5.2,11.5,3.4,14.1,-2,14.3,-5.4,11.3]);
 P(suit,[-3.6,7.4,-.7,6.4,2.7,7,4.4,9.5,4.1,11.9,1.2,13.5,-2.3,13.2,-4.2,11]);
 P(col,[-3.9,7.5,-1.2,7.1,.9,8.2,-.5,10.3,-3.6,10.1]);R(-1.3,9.5,1.5,1.2,hi);R(-.8,9.5,.9,.5,illum);R(-2,12.3,4.2,.65,pale);
 P(trim,[-5.1,2,-2.9,.2,2.5,.2,5,1.6,5.8,4.2,4.4,6.3,2,7,-2.7,6.6,-4.3,5.2]);
 P(col,[-4.3,1.9,-2.4,.9,2.4,.9,4.5,2.2,4.2,3.1,-3.8,3.4]);R(-2.7,1,4.5,.55,hi);R(-1.5,3,6.4,2.4,deep);R(.8,3.5,3.8,.65,pale);R(1.1,3.5,2.9,.4,illum);R(-3.7,4.3,1.5,1.45,mid);
 const kick=reduced?0:-(corona.charge?4.5:2.8)*recoil;
 P(trim,[2.9,8.4,4.5,7.5,8.5+kick,7.7,10.3+kick,9.1,10.2+kick,12.3,3.3,12.5]);
 R(4.1+kick,8.4,5.6,3.4,mid);R(4.1+kick,8.4,5.1,.75,hi);R(7.8+kick,9.4,2,.7,pale);R(9.2+kick,10.4,1,.8,illum);
 if(held>=18){const q=Math.max(1,Math.min(3.5,held/10));g.globalAlpha=.74;disk(g,11.8,9.2,q,hi,col);disk(g,12,9.2,q*.35,illum);
 if(!reduced&&!isLite()){const angle=t*.14, span=held>=31?6:4.2;for(let i=0;i<3;i++){const a=angle+i*2.094;const u=12+Math.cos(a)*span,v=9.2+Math.sin(a)*span*.63;pix(g,u,v,1,.8,hi);}}
 g.globalAlpha=1;}
 if(p.mitt||p.caught){ellipse(g,5,9,10,7,hi,.75);if(p.caught)disk(g,11,9,2.2,hi,col);}
 g.restore();
 if(p.swing){traced(g,hi,[x,y+7,p.swing.x-cam,p.swing.y],.7);disk(g,p.swing.x-cam,p.swing.y,2.4,hi,illum);}
 if(p.grab){sigil(12,x-2,y-9,.85,hi);}
 if(p.rail){traced(g,hi,[x-12,y+21,x+11,y+21],.8);}
}
function damageFlashUI(){
 const A=artD(d);
 if(boss.active&&boss.hp>0){
  const col=A[5];pix(g,227,5,153,24,"#111927");pix(g,227,5,153,1,A[4]);pix(g,230,20,146,3,"#352f49");
  pix(g,230,20,146*clamp(boss.hp/boss.max,0,1),3,A[4]);pix(g,230,20,146*clamp(boss.hp/boss.max,0,1),.5,col);
  if(boss.phase==="warn"){pix(g,230,25,12,1.2,col);}
  g.textAlign="right";g.font="600 6.5px system-ui";g.fillStyle=illum;g.fillText(d.boss.toUpperCase(),374,14);
 }
}
const comms=[
 "The deck buckles where the furnace flashes. Clear the warning marks before they split.",
 "Banking bolts come back from above. The Bishop’s shield has a downbeat.",
 "The belt pushes even when you stop. Dash first, then let the runway do the work.",
 "Jumps hang longer outside the hull. Watch the hooks above the gaps.",
 "Finishing a jump isn't the danger. It's the shockwave after Rex lands.",
 "Arc shots land farther than they look. Paint makes footholds above the old route.",
 "The sorting drones bend their shots toward you. Don't stand still after they launch.",
 "The Choir’s wide blasts travel low. Jump the breath, not the wind-up.",
 "Furnace embers blink before they go off. Stand near your own if you want a lift.",
 "Hang time is long. Don't jump under Gravemass when he pulls his legs in.",
 "Foam crests mark the surge. Dash through instead of racing it.",
 "The Baron’s shell catches light when the armor locks. Charge to pierce or wait it out.",
 "Look for hanging lines. The red floor marks show where the weight will land.",
 "The ghost shot comes from where the first one started. The empty spot isn't safe yet.",
 "Ice shots fall on an arc. Frozen shots can become a stepping stone.",
 "Bright rails mark rideable spans. Jump off a ride to break the next formation.",
 "Rosy strips mark thin floors. Phase through them and strike from below.",
 "A near pass while dashing returns energy. Let the first shot get close.",
 "The big painted balls bounce. Catch one before it climbs out of reach.",
 "The Warden can follow up a tell with a second pattern. Save your dash for the second beat.",
 "The Black Sun borrows seven patterns. Listen for the tell and read the shape, not the color."
];
function scoutSprite(f,s){
 if(f.hp<=0)return;let x=f.x-cam,y=f.y;if(x<-22||x>W+22)return;
 const A=artD(s), t=frame, i=s.id%4, core=A[5], glow=A[4], shade=mix(A[3],glow,.53), dark="#17192d";
 const blink=f.flash&&f.flash%4<3, body=blink?illum:glow, swing=Math.sin(t*.19+f.id)*1.15;
 const R=(u,v,w,h,c)=>pix(g,u,v,w,h,c), P=(c,a)=>poly(g,c,a);
 g.save();g.translate(Math.round(x*2)/2,y);if(f.dir>0){g.translate(f.w,0);g.scale(-1,1);}
 if(f.type===2){
   P(dark,[-4,8,1,5,5,5,8,2,12,5,16,4,20,7,16,12,11,14,6,13,0,12]);
   P(shade,[0,8,4,6,8,6,10,4,13,8,16,6,17,8,14,11,7,12,2,10]);
   P(body,[0,8,4,7,7,7,8,9,4,11,0,10]);R(4,7.5,5,.75,core);R(9,4.5,3,.65,body);
   traced(g,body,[12,7,16,6+swing,20,7+swing],1.15);traced(g,core,[12,6.5,16,5+swing,18,6+swing],.5);
   R(11,11.5,3.5,1,"#a7d4d6");if(!reduced)R(12,13,1,1.25+Math.abs(swing),core);
 }else if(f.type===3){
   P(dark,[-2,8,2,8,2,3,7,1,13,2,16,7,15,14,12,17,2,17,0,14]);
   P(shade,[3,5,7,2,12,3,14,7,13,10,4,11]);R(2,11,12,3,body);R(3,11,10,.75,core);R(2,15,11,1,shade);
   R(-1.5,7.5,9,3.5,body);R(-2,7.5,2.3,1.5,core);R(7,4,3,.9,core);R(7,6,5,1,shade);
   if(f.t%107>94){R(2,8,4,1.25,illum);R(-3,9,1.5,1,core);}
 }else{
   const offset=f.type===1&&swing>0?1:0;
   P(dark,[-1,8,2,6,4,1,10,1,13,6,15,9,15,14,10,15,9,17,5,17,0,14]);
   P(shade,[1,9,4,6,11,5,14,9,13,13,9,14,4,13]);P(body,[3,4,6,2,9,3,11,6,6,7,3,6]);
   R(3,6,5,1.4,dark);R(3,6.3,3.8,.6,core);R(2,9,5,2,body);R(1,9,3,.65,core);R(8,10,3,2,shade);
   R(2+swing,13+offset,3.5,2.3,dark);R(2+swing,14.25+offset,3,.77,body);
   R(9-swing,13,3.8,2.3,dark);R(9-swing,14.25,3.1,.7,shade);
 }
 if(i===0){R(11,7,2,1,hueForStage(s));}else if(i===1){R(8,3,1,2,core);}else if(i===2){R(5,1,3,.7,core);}else{R(9,8,2,2,body);}
 if(s.mode===15){poly(g,shade,[8,1,8,-1,10,-1,11,1]); R(9,0,1,.7,core);} // insulated vermin ears
 g.restore();
}
function hueForStage(s){return artD(s)[4]}

/* Finishing pass: cached near-field assets, lighting, and accessible motion scaling. */
const surfaceSkin=[
 ["Copper radiator","heat"],["Rose sill","gothic"],["Ceramic conveyor","belt"],["Hull truss","vacuum"],["Piston collar","rust"],
 ["Ink gutter","ink"],["Sorting slot","post"],["Brass sounding plate","organ"],["Seed cradle","fruit"],["Memorial limestone","moon"],
 ["Saline sluice","water"],["Pearlescent lamella","shell"],["Rigging eye","iron"],["Cabinet panel","arcade"],["Frostlocked slab","ice"],
 ["Insulator rib","rail"],["Transit grate","street"],["Grounding rack","storm"],["Ticket moulding","fair"],["Waveguide","signal"],["Dawn vessel","dawn"]
];
const finishTiles=new Map(), lightAtmos=new Map();
const qualityValues=["auto","full","lite"];
let frameWatch=0, loadScore=0, autoLite=false, fxLevel=1, finishedDrops=0;
function qualityMode(){return qualityValues.includes(save.fx)?save.fx:"auto";}
function isLite(){return reduced||S().lowStim||qualityMode()==="lite"||qualityMode()==="auto"&&autoLite;}
function fxPrefs(){
 const b=$("graphics"), k=qualityMode();if(!b)return;
 b.textContent=k==="auto"?"Effects · Auto":k==="full"?"Effects · Full":"Effects · Light";
 b.setAttribute("aria-label",b.textContent+". Activate to change.");
}
function onGraphics(){save.fx=qualityValues[(qualityValues.indexOf(qualityMode())+1)%3];loadScore=0;autoLite=false;persist();fxPrefs();announce($("graphics").textContent);}
function frameBudget(dt){
 if(mode!=="play"||document.hidden||dt>=100||dt<6||qualityMode()!=="auto")return;
 frameWatch+=1;
 loadScore=loadScore*.966+(dt>23?.034:0);
 if(frameWatch<100)return;
 if(loadScore>.36&&!autoLite){autoLite=true;frameWatch=0;}
 else if(loadScore<.065&&autoLite&&frameWatch>480){autoLite=false;frameWatch=0;}
}
function rampAtmos(s){
 if(lightAtmos.has(s.id))return lightAtmos.get(s.id);
 const a=artD(s), cv=document.createElement("canvas");cv.width=2;cv.height=432;
 const b=cv.getContext("2d"),g0=b.createLinearGradient(0,194,0,432);g0.addColorStop(0,a[2]+"00");g0.addColorStop(1,a[2]+"7a");
 b.fillStyle=g0;b.fillRect(0,0,2,432);
 if(lightAtmos.size>=5)lightAtmos.delete(lightAtmos.keys().next().value);
 lightAtmos.set(s.id,cv);return cv;
}
function tileSkin(s){
 if(finishTiles.has(s.id))return finishTiles.get(s.id);
 const cv=document.createElement("canvas");cv.width=64;cv.height=96;let b=cv.getContext("2d");b.scale(2,2);b.imageSmoothingEnabled=false;
 const A=artD(s),k=surfaceSkin[s.id][1], dark=mix(A[2],"#090e1e",.41), mid=mix(A[3],A[4],.37),lo=mix(A[2],A[3],.60),hi=A[5];
 const R=(x,y,w,h,c)=>pix(b,x,y,w,h,c);
 for(let y=0;y<48;y+=1)R(0,y,32,1,mix(lo,dark,Math.min(.82,y/39)));
 R(0,1,32,1,mid);R(0,2,32,.5,mix(mid,hi,.31));
 for(let x of [1,30]){R(x,3,1,43,mix(dark,lo,.23));R(x+.5,3,.5,15,mid);R(x+1,6,1,1,hi);R(x+1,34,1,1,lo);}
 const fl=(x,y,w,h)=>{R(x,y,w,h,dark);R(x+.5,y+.5,w-1,h-1,lo);R(x+.5,y+.5,w-1,.5,mid);};
 switch(k){
 case "heat":case "dawn":
  fl(5,8,23,30);
  for(let x=7;x<=25;x+=3.5){R(x,10,2,17,lo);R(x,10,1,17,mid);R(x,10,1,1,hi);R(x,31,2,.5,mid);}
  R(6,29,21,1,mid);R(9,17,15,.7,hi);break;
 case "gothic":case "organ":
  for(let j=0;j<3;j++){let x=7+j*7;fl(x,9+Math.abs(j-1)*4,5,25);poly(b,mid,[x,13,x+2.5,7,x+5,13]);R(x+2,15,1,12,hi);}
  R(5,37,22,1,lo);break;
 case "belt":case "rust":case "iron":
  fl(4,7,25,17);for(let x=6;x<28;x+=6){ellipse(b,x+2,16,2.3,4,mid,.6);R(x+1,16,2.5,.5,hi);traced(b,lo,[x-2,24,x+4,33],.5);}
  R(4,27,24,1,lo);R(5,28,22,.5,mid);break;
 case "vacuum":case "signal":
  fl(5,8,23,27);for(let y=11;y<=30;y+=5){R(8,y,17,1,mid);R(8,y+1,17,.6,dark);R(11+(y%3)*4,y,3,.6,hi);}
  R(9,39,14,.5,mid);break;
 case "ink":case "arcade":
  fl(5,8,23,27);poly(b,mid,[7,15,14,9,21,11,26,17,24,22,20,20,17,27,10,24]);R(17,21,1.5,8,mid);R(9,16,6,.75,hi);R(21,15,3,.75,hi);break;
 case "post":case "street":
  for(let y=7;y<35;y+=8){fl(5,y,23,6);R(10,y+1.5,13,1.4,mid);R(14,y+2,5,.5,hi);R(24,y+1,1,2,mid);}break;
 case "fruit":
  traced(b,mid,[5,36,11,27,13,19,17,13,21,8,25,6],1.4);traced(b,hi,[12,25,20,27,25,22],.5);
  for(let n=0;n<5;n++)disk(b,8+n*4,19+(n*7)%13,1.65,mid,lo);break;
 case "moon":case "ice":
  fl(4,8,24,28);for(let i=0;i<6;i++){let x=7+i*3,y=10+i*3;traced(b,lo,[x,y,x-1,y+6,x+3,y+8,x+2,y+13],.8);R(x-1,y,1,.7,mid);}
  R(8,11,17,.5,hi);break;
 case "water":
  fl(5,7,23,29);for(let y=11;y<31;y+=4){R(8,y,17,1,mid);R(9,y+1,16,.5,dark);}R(12,8,2,25,lo);R(24,10,1,21,hi);break;
 case "shell":
  for(let j=0;j<4;j++)ellipse(b,16,22,4+j*2,5+j*3,j%2?mid:lo,.6);
  R(15,15,1,13,hi);break;
 case "rail":case "storm":
  fl(4,11,24,19);traced(b,mid,[6,21,10,21,13,14,17,23,21,16,25,16],1.3);R(11,12,2,.75,hi);R(23,15,3,.5,hi);break;
 case "fair":
  fl(5,8,23,25);for(let j=0;j<5;j++){let x=8+j*4;disk(b,x,18+(j%2)*3,1.3,j%3!==0?mid:hi,lo);}
  R(9,26,14,.8,mid);R(12,28,7,1,dark);break;
 }
 if(finishTiles.size>=5)finishTiles.delete(finishTiles.keys().next().value);
 finishTiles.set(s.id,cv);return cv;
}
const fresnel=[];
function surfaceDetail(s,x,y,w,h){
 if(h<=8)return;
 const tile=tileSkin(s),from=Math.max(0,Math.floor((-x-8)/32)*32),stop=Math.min(w,W-x+32);
 for(let j=from+4;j+23<stop-2;j+=32){
   const renderW=Math.min(32,w-j-3), renderH=Math.min(44,h-8);
   g.drawImage(tile,0,0,renderW*2,renderH*2,Math.floor((x+j)*2)/2,y+7,renderW,renderH);
 }
 pix(g,x,y+.75,w,1.5,mix(artD(s)[4],artD(s)[5],.36));
 // Footings stay visually brighter than all decoration on the same plane.
}
function railLights(s){
 const A=artD(s), low=isLite();
 for(const f of level.ford){
 if(!f.main||f.collapse)continue;
 const x=f.x-cam,y=f.y;if(x+f.w<-3||x>W+3)continue;
 const k=f.tile??0; if(k===0||k===5||k===9){
   const u=x+(k===0?43:k===5?12:79),v=y+1;
   if(!low){g.save();for(let j=0;j<8;j++){const f=j/8,h0=5.5,left=u-3-f*19,right=u+12+f*31;g.globalAlpha=(1-f)**2*.135;poly(g,A[4],[left,v-h0*j,right,v-h0*j,right+3.9,v-h0*(j+1),left-2.4,v-h0*(j+1)]);}g.globalAlpha=.31;pix(g,u,v-1,8,.6,A[5]);g.restore();}
   pix(g,u-3,v+2,15,6,"#14162b");for(let j=0;j<3;j++)pix(g,u+j*4,v+4,2,1,j===Math.floor(frame/12)%3?A[5]:A[3]);
 }
 if(k>0&&(k+s.id)%3===0){const u=x+f.w-33,v=y+12;
   if(u>-17&&u<W+2){pix(g,u,v,23,6,"#141927");pix(g,u+2,v+2,2,2,A[4]);pix(g,u+6,v+2,13,1,A[3]);}}
 }
}
function platformShadow(x,y,w){
 if(isLite())return;g.save();g.globalAlpha=.25;poly(g,"#110f25",[x,y+6,x+w,y+6,x+w+4,y+11,x+2,y+11]);g.restore();
}
function pulseAt(kind,x,y,c,i=0){
 if(fresnel.length>=22)return;
 fresnel.push({kind,x,y,c,i,t:0,max:kind==="boss"?56:kind==="beacon"?51:kind==="death"?42:kind==="reward"?64:24});
}
function tickFinish(){
 for(let i=fresnel.length-1;i>=0;i--)if(++fresnel[i].t>=fresnel[i].max)fresnel.splice(i,1);
}
function practicalLighting(){
 const A=artD(d), low=isLite();
 const foot=level.ford.find(f=>!f.collapse&&p.x+6>=f.x&&p.x+6<=f.x+f.w&&f.y>p.y+10);
 if(foot&&p.y+p.h<foot.y+1){
   const y=foot.y-.5,x=p.x-cam+7,dx=clamp(foot.y-(p.y+p.h),0,52),w=7+dx*.10;
   g.save();g.globalAlpha=.31-dx*.004;ellipse(g,x,y,w,1,"#110f23",1);g.restore();
 }
 for(const f of fresnel){
   const x=f.x-cam,y=f.y;if(x<-85||x>W+85)continue;
   const t=f.t/f.max, s=1-(1-t)**3, alpha=(1-t);
   g.save();g.globalAlpha=alpha*(low?.56:.8);
   if(f.kind==="boss"){ellipse(g,x,y-25,14+s*39,8+s*18,f.c,.7);if(!low)ellipse(g,x,y-24,10+s*30,5+s*13,A[4],1.2);}
   else if(f.kind==="reward"){const w=12+s*53;ellipse(g,x,y-10,w,4+w*.31,f.c,1);for(let j=0;j<7;j++){let u=x+(j-3)*s*11,v=y-t*(8+(j%3)*12);pix(g,u,v,1.15,1.15,f.c);}}
   else if(f.kind==="beacon"){const v=y-18-s*46;pix(g,x-1,v,2,26,f.c);pix(g,x-9*s,y-9,18*s,.75,f.c);}
   else if(f.kind==="death"){for(let j=0;j<8;j++){const u=x+Math.cos(j*.785)*s*18,v=y+Math.sin(j*.785)*s*14;pix(g,u,v,1,1,f.c);}}
   else {let w=3+s*9;traced(g,f.c,[x-w,y-1,x-2,y+1,x+1,y-2,x+w,y-4],.65);pix(g,x+2+s*5,y-4-s*5,1,.7,f.c);}
   g.restore();
 }
}
function finishHUD(){
 if(!level||!p)return;
 const A=artD(d), y=H-8;g.save();
 // A thin progress ribbon, separate from power and hit information.
 pix(g,8,y,W-16,1.5,"#292439");
 pix(g,8,y,(W-16)*clamp((p.x+5)/(level.gate+11),0,1),1,A[4]);
 for(const m of [[level.mid,checkpoint>0],[level.gate,boss.active]]){
   const x=8+(W-16)*m[0]/(level.gate+11);pix(g,x-1,y-1,2,3,m[1]?A[5]:"#7e7287");
 }
 if(save.power>=0){sigil(save.power,126,15,.75,art[save.power][5]);}
 g.restore();
}

/* Encore systems. Presentation and optional training never alter campaign simulation. */
