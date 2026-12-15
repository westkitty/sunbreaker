const T=1000/60;let ts=0,acc=0;
function step(){frame++;pollPad();if(mode==="play"||jukebox.on)score();if(mode==="play"){updates();if(mode==="play")markRun();}if(mode==="win"&&ending){ending++;if(ending===43)showWin();}if(mode==="play"||mode==="win")micro();edge.clear();released.clear();}
let lastPaint=-100,prevRenderMode=null;
function loop(now){
 if(!ts)ts=now;const dt=now-ts;frameBudget(dt);acc=Math.min(85,acc+dt);ts=now;
 if(sbTest.hold)acc=0;else while(acc>=T){step();acc-=T;}
 const active=mode==="play"||mode==="win"||mode!==prevRenderMode;
 if(!document.hidden&&(active||now-lastPaint>=(isLite()?76:35))){playfield();lastPaint=now;prevRenderMode=mode;}
 requestAnimationFrame(loop);
}
function showTitle(){overlay("SUNBREAKER","DEAD CHANNEL / CORONA","Twenty dead signals. Twenty districts still fighting. Steal their powers and bring daylight back.",[["Start game",launch],["Settings",openSettings]]);}
