const T=1000/60;let ts=0,acc=0;
function step(){frame++;if(mode==="play"){updates();if(mode==="play")markRun();}if(mode==="win"&&ending){ending++;if(ending===43)showWin();}if(mode==="play"||mode==="win")micro();edge.clear();released.clear();}
let lastPaint=-100,prevRenderMode=null;
function loop(now){
 if(!ts)ts=now;const dt=now-ts;frameBudget(dt);acc=Math.min(85,acc+dt);ts=now;
 while(acc>=T){step();acc-=T;}
 const active=mode==="play"||mode==="win"||mode!==prevRenderMode;
 if(!document.hidden&&(active||now-lastPaint>=(isLite()?76:35))){playfield();lastPaint=now;prevRenderMode=mode;}
 requestAnimationFrame(loop);
}
function showTitle(){overlay("SUNBREAKER","DEAD CHANNEL / CORONA","Twenty dead signals. Twenty districts still fighting. Steal their powers and bring daylight back.",[["Start game",launch]]);}
loadEnc();modeButtons();powerUI();showTitle();fxPrefs();$("graphics").onclick=onGraphics;
$("runmode").onclick=()=>{enc.mapPractice=!enc.mapPractice;modeButtons();drawMap();};
$("ghostmode").onclick=()=>{enc.ghosts=!enc.ghosts;saveEnc();modeButtons();};
$("backups").onclick=showBackup;
$("quickpower").onclick=()=>{cycle();if(mode==="play")canvas.focus({preventScroll:true});};
canvas.tabIndex=-1;
window.render_game_to_text=()=>JSON.stringify({mode,stage:d.name,id:d.id,frame,stageTime,deaths,kills,select:save.power,total:total(),checkpoint,player:p?{x:p.x,y:p.y,hp:p.hp,energy:p.en,on:p.on}:null,boss:boss?{x:boss.x,y:boss.y,hp:boss.hp,active:boss.active,phase:boss.phase}:null});
requestAnimationFrame(loop);
