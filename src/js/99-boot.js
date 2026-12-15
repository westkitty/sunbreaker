
/* ===== Boot: runs after every system above has initialised. ===== */
applyKeyMap();applyTouch();applyComfort();
loadEnc();modeButtons();powerUI();showTitle();fxPrefs();updatePrompts();$("graphics").onclick=onGraphics;
$("runmode").onclick=()=>{if(RUN.kind==="blackout")setBlackout(false);enc.mapPractice=!enc.mapPractice;RUN.kind=enc.mapPractice?"rehearsal":"campaign";modeButtons();drawMap();mapOverlay();};
$("blackoutmode").onclick=()=>setBlackout(RUN.kind!=="blackout");
$("rushmode").onclick=openRushPanel;
$("labmode").onclick=()=>labEnter(save.power>=0?save.power:undefined);
$("archivemode").onclick=()=>openArchive();
$("settingsBtn").onclick=openSettings;
$("touchwheel").onclick=()=>{if(mode==="wheel")closeWheel();else openWheel();};
$("ghostmode").onclick=()=>{enc.ghosts=!enc.ghosts;saveEnc();modeButtons();};
$("backups").onclick=showBackup;
$("quickpower").onclick=()=>{cycle();if(mode==="play")canvas.focus({preventScroll:true});};
canvas.tabIndex=-1;
requestAnimationFrame(loop);
