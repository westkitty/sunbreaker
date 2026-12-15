
"use strict";
const raw=[
["Sunbreaker","Foreman Null","Hardlight","Shoot a temporary foothold beneath you.","#22203c","#ef7b43","#ffd083",0,"crack",[0,0,1,0,-1,0,2,0,1,0],1],
["Ricochet Saint","Glass Bishop","Bank Shot","Reflect your shot off ceilings and walls.","#292347","#b294ed","#7dffe6",1,"glass",[0,1,2,0,1,2,1,-1,0,1],0],
["Redline Relay","Overclock Ox","Momentum Battery","Dash to store speed, then release a piercing bolt.","#251e30","#f26a62","#fbb361",2,"belt",[0,0,0,1,0,0,1,1,0,0],0],
["Zero-G Undertow","Capstan","Anchor Shot","Swing from visible hooks; jump again to release.","#161d3d","#6482df","#8affff",3,"hook",[0,2,1,-1,1,2,0,2,1,0],7],
["Rivet Raptor","Pile-Driver Rex","Rebound Drill","Dive onto enemies or surfaces and bounce.","#30222e","#fb864a","#ffe29b",4,"piston",[0,-1,0,2,1,0,2,0,-1,1],3],
["The Last Saturation","Prism Widow","Ink Burst","Paint a wall grip above and ahead of you.","#242439","#c55cea","#7df4c4",5,"ink",[0,1,1,2,2,0,1,2,0,1],4],
["Dead Letter Express","Postmaster Vex","Return Address","Tag a target; a hit elsewhere sends a second shot to it.","#382937","#e59669","#fff6ab",6,"parcel",[0,1,-1,0,1,0,0,2,-1,0],5],
["Choir of Steel","Pipe Major","Bass Kick","Blast close targets and launch yourself the other way.","#29243b","#df6992","#c1eaff",7,"note",[0,-1,0,1,2,1,0,2,1,0],2],
["Cinder Orchard","Kiln Stag","Ember Stamp","Plant a timed ember; its burst launches you.","#23343b","#fa8245","#ffde83",8,"ember",[0,2,1,2,-1,0,2,1,2,0],10],
["The Undertaker’s Moon","Gravemass","Weight Dial","Activate low gravity; activate again to slam.","#212337","#a2a9f5","#e0cfff",9,"moon",[0,1,2,-1,2,0,1,0,2,0],6],
["Tidebreaker 99","Flood Ram","Undertow Blade","Dash through waves and send a wave back.","#16314b","#337ecb","#8bfff4",10,"wave",[0,-1,0,0,1,-1,0,2,0,1],9],
["Chrome Molt","Shell Baron","Decoy Husk","Shed armor. Your husk pulls fire; you move faster.","#2b293b","#b9b8db","#fdee9e",11,"shell",[0,1,0,1,0,2,1,0,-1,2],8],
["Wreck Choreographer","Iron Marionette","Snag Line","Snag nearby debris or an enemy; activate to throw.","#34253d","#dc8a54","#fbe398",12,"debris",[0,0,1,0,2,1,-1,0,1,0],13],
["Exit Wound Arcade","Attract Mode","Aftershot","Charge then fire to repeat the shot from its origin.","#211739","#ed65e5","#67f8fd",13,"ghost",[0,2,0,2,0,1,2,0,-1,1],12],
["Hailstorm Union","Sleet Scab","Flash Freeze","Freeze hostile shots and bounce off their ice.","#203b50","#76bff8","#e6fdff",14,"ice",[0,1,-1,2,1,0,2,1,0,2],14],
["Vermin Voltage","Breaker Badger","Rail Bite","Grab a marked rail, ride it, then jump to fire.","#2d2d33","#c18a5b","#ecff92",15,"rail",[0,1,2,2,0,1,-1,2,1,0],15],
["The City Beneath the Jump","Manhole King","Phase Drop","Slip through thin floors then burst upward to attack.","#242945","#637bd7","#fb9e81",16,"floor",[0,0,1,1,2,1,2,0,1,0],16],
["One More Spark","Livewire Jackal","Borrowed Beat","Dash close to a shot to refill power and arc back.","#312332","#f5a24d","#fdff9d",17,"arc",[0,-1,0,2,0,1,1,0,2,0],17],
["Carnival of Collisions","The Ringmaster","Catch Mitt","Catch a hostile shot; use power again to throw it.","#332040","#ee789c","#98fff0",18,"cart",[0,2,0,1,1,0,2,-1,1,0],18],
["Signalbreaker: Dead Channel","Relay Warden","Hot Swap","Once earned, a power hit primes a different power. Activate Hot Swap to prime it with a Pulse hit instead.","#151a3d","#9569e3","#6effed",19,"signal",[0,1,2,0,2,1,-1,2,0,1],3],
["The Final Relay","The Black Sun","Dawn Transmission","All twenty signals restored.","#291a30","#ff8958","#fff1a8",20,"sun",[0,1,0,2,-1,2,0,2,1,0],19]
];
const D=raw.map(([name,boss,power,desc,dark,mid,light,mode,theme,path,weak],id)=>({id,name,boss,power,desc,dark,mid,light,mode,theme,path,weak}));
