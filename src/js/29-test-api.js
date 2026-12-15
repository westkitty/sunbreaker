
/* ===== Deterministic test surface. Read-only helpers plus a manual stepper for automated
   browser tests; it does nothing unless a test calls it. */
const sbTest={
 hold:false,
 freeze(){this.hold=true},
 step(n=1){for(let i=0;i<n;i++)step();return this.state()},
 press(k){if(k==="fire")firePress("t:test");else down(k)},
 release(k){if(k==="fire")fireRelease("t:test");else up(k)},
 state(){return {mode,run:RUN.kind,id:d.id,tick,stageTime,deaths,checkpoint,cam,power:save.power,player:p?{x:p.x,y:p.y,vx:p.vx,vy:p.vy,hp:p.hp,en:p.en,on:p.on}:null,boss:boss?{x:boss.x,y:boss.y,hp:boss.hp,max:boss.max,active:boss.active,phase:boss.phase,pi:boss.pi,phases:boss.def?boss.def.length:0}:null,foes:foes.filter(f=>f.hp>0).length,shots:shots.length,hostile:hostileShots(),sig:level?.sig}},
 save(){return JSON.parse(JSON.stringify({save,blackout:blackoutSave,rush:rushSave,laps:[...enc.laps.keys()],legacy:[...enc.legacyLaps.keys()]}))},
 setPad(m){pad.mock=m},
 level(){return level},
};
window.sunbreakerTest=sbTest;
window.render_game_to_text=()=>JSON.stringify({mode,stage:d.name,id:d.id,frame,stageTime,deaths,kills,select:save.power,total:total(),checkpoint,run:RUN.kind,player:p?{x:p.x,y:p.y,hp:p.hp,energy:p.en,on:p.on}:null,boss:boss?{x:boss.x,y:boss.y,hp:boss.hp,active:boss.active,phase:boss.phase,stage:boss.pi}:null});
