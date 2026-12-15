
/* ===== Authored districts (P01/P03/P07) =====
   Each district is data: ground runs, gaps, platforms, hooks, enemies, hazards, zones and optional
   mastery routes. buildLevel() compiles that data into the shape the Corona renderer and physics
   already use (ford/platforms/props/drops/routes/enemy/gate/end/mid) plus new world systems.
   Baseline routes only use static ground and static platforms; every gap obeys the jump envelope
   checked by validateLevel(). Item codes:
   r=run [w,h,o]  g=gap [w,o]  p=platform [dx,dy,w,o]  k=hook [dx,dy]  e=enemy [dx,family,o]
   h=timed hazard [dx,kind,o]  z=zone [dx,w,kind,o]  s=spring [dx,o]  c=cache [dx,dy,kind,o]
   m=landmark [name]  cp=checkpoint  sec=sector split  mr=mastery route [name,powers,dx,items,o] */
const FAMILIES={W:{base:0,hp:3,name:"Walker"},H:{base:1,hp:3,name:"Hopper"},F:{base:2,hp:3,name:"Flyer"},T:{base:3,hp:4,name:"Turret"},
 S:{base:0,hp:4,name:"Shield bearer"},P:{base:1,hp:3,name:"Pursuer"},I:{base:2,hp:2,name:"Interceptor"},R:{base:3,hp:3,name:"Repair drone"},A:{base:0,hp:3,name:"Ambusher"},X:{base:1,hp:3,name:"Sapper"}};
const DISTRICTS=[
/*0 Sunbreaker — crumbling furnace decks and vent bursts*/ {sig:"Crumbling crack-decks over furnace vents; collapse timing and short hops.",items:[
 ["r",190,0],["m","Solar Furnace stack"],["e",150,"W"],["g",36],["r",120,0,{cr:1}],["h",40,"vent",{p:150,on:34,t:"press"}],["g",40],["r",140,1],["p",30,40,46],["e",100,"S"],["c",40,58,"energy"],
 ["mr","Furnace catwalk",[0,9,3,8],70,[["p",70,66,60],["p",150,70,54],["k",215,92],["p",250,64,70]],{reward:"heart"}],
 ["g",44],["r",130,1,{cr:1}],["h",50,"vent",{p:150,on:34,off:60,t:"press"}],["sec"],["g",38,{b:"fn0"}],["r",160,2],["cp"],["e",110,"X"],["g",36],["r",120,1],["e",60,"W"],["g",42],["r",150,0,{cr:1}],["h",30,"vent",{p:140,on:30,off:20,t:"press"}],["h",100,"vent",{p:140,on:30,off:90,t:"press"}],["sec"],["g",40],["r",150,1],["e",90,"T"],["g",38],["r",130,0],["e",50,"P"]]},
/*1 Ricochet Saint — vertical cathedral climb, stacked glass ledges, bouncing prism fire*/ {sig:"Vertical cathedral climb on stacked glass ledges; bank-shot ceilings and prism turrets.",items:[
 ["r",180,0],["m","Rose window nave"],["e",130,"T"],["g",30],["r",90,2],["p",20,40,40],["g",28],["r",90,4],["e",40,"W",{r:30}],["g",30],["r",100,5],["p",10,40,40,{t:"lamp",need:"prism"}],["c",30,64,"energy",{need:"prism"}],["e",60,"F"],["sec"],["g",36],["r",130,3],["cp"],["e",80,"S"],["g",34],["r",100,5],
 ["mr","Clerestory run",[0,9,3,5],10,[["p",10,66,50],["p",90,74,50],["k",160,100],["p",200,66,60]],{reward:"energy"}],
 ["g",40],["r",120,4],["e",60,"R"],["g",32],["r",110,2],["sec"],["g",36],["r",120,0],["e",70,"T"],["g",34],["r",120,1],["e",60,"F"],["g",36],["r",130,0],["e",80,"S"]]},
/*2 Redline Relay — conveyor runways, pursuit units, long momentum lines*/ {sig:"Conveyor runways that push both ways; pursuit units and momentum dashes.",items:[
 ["r",200,0],["m","Overclock assembly line"],["e",160,"P"],["g",40],["r",200,0,{carry:.85}],["e",120,"W"],["g",44],["r",180,1,{carry:-.55}],["p",60,40,50],["e",90,"P"],["sec"],["g",42],["r",210,1,{carry:.85}],["cp"],["e",120,"I"],
 ["mr","Express overpass",[2,0,9,15],30,[["p",30,64,80],["p",140,64,90,{mv:[30,0,180]}],["p",260,66,70]],{reward:"energy"}],
 ["g",46],["r",160,0,{carry:-.55}],["e",80,"S"],["g",40,{m:"rail"}],["r",200,1,{carry:.85}],["c",90,40,"heart",{need:"oxcache"}],["sec"],["g",44],["r",170,0],["e",70,"P"],["e",130,"W"],["g",40],["r",140,1,{carry:.85}]]},
/*3 Zero-G Undertow — low-gravity bays, wide hooked gaps, drifting platforms*/ {lowg:1,sig:"Low-gravity bays with wide hooked gaps and drifting docks; aerial momentum.",items:[
 ["r",190,0],["m","Capstan dry dock"],["e",140,"F"],["g",48],["k",-24,70],["r",110,1],["z",-10,140,"lowg"],["g",48],["k",-24,74],["r",120,1],["e",50,"I"],["p",20,46,40,{mv:[0,14,200]}],["sec"],["g",48],["k",-24,70],["r",140,0],["cp"],["z",20,180,"water",{lv:22,t:"flood",drop:"drain"}],["e",70,"W"],
 ["mr","Hook gallery",[3,9,0],40,[["k",40,96],["p",110,74,50],["k",190,100],["p",250,70,60]],{reward:"heart"}],
 ["g",46],["k",-23,72],["r",120,2],["c",40,64,"energy",{need:"prismcache"}],["g",44],["r",120,1],["e",60,"P"],["sec"],["g",48],["k",-24,70],["p",-34,30,26,{need:"dock"}],["r",130,0],["e",70,"T"],["g",44],["r",130,1],["e",60,"I"]]},
/*4 Rivet Raptor — timed piston presses over stepped forge floors, shield bearers*/ {sig:"Timed piston presses over stepped forge floors; shield bearers guard the steps.",items:[
 ["r",190,0],["m","Hammer bed gantry"],["e",140,"S"],["g",34],["r",110,1],["h",40,"crusher",{p:150,on:22,t:"press"}],["g",34],["r",110,2],["h",30,"crusher",{p:150,on:22,off:70,t:"press"}],["e",80,"W"],["g",40,{b:"fn0"}],["r",130,1],["sec"],["g",36],["r",140,0],["cp"],["e",90,"S"],
 ["mr","Rafter line",[0,4,9,8],30,[["p",30,64,50],["p",110,70,40],["p",170,66,60]],{reward:"energy"}],
 ["g",38],["r",120,1],["h",20,"crusher",{p:130,on:22,t:"press"}],["h",80,"crusher",{p:130,on:22,off:65,t:"press"}],["g",36],["r",120,2],["e",60,"R"],["sec"],["g",40],["r",140,1],["e",60,"S"],["e",110,"H"],["g",34],["r",130,0]]},
/*5 The Last Saturation — paint walls, ambushers in pigment pools, tall stepped walls*/ {sig:"Tall stepped walls and pigment pools; ambushers rise out of the paint.",items:[
 ["r",180,0],["m","Pigment court mural"],["e",130,"A"],["g",36],["r",80,2],["r",80,4],["e",30,"W",{r:24}],["g",38],["r",130,3],["z",10,110,"water",{lv:14,kind:"ink"}],["e",70,"A"],["sec"],["g",36],["r",90,1],["r",90,3],["cp"],["e",40,"T"],
 ["mr","Mural scaffold",[5,0,9,3],20,[["p",20,64,40],["p",80,76,40],["p",140,70,60],["k",200,96]],{reward:"heart"}],
 ["g",40],["r",120,2],["e",60,"A"],["g",34],["r",100,4],["p",30,38,40,{need:"paintmark"}],["sec"],["g",38],["r",130,2],["e",60,"X"],["g",34],["r",140,0],["e",70,"A"]]},
/*6 Dead Letter Express — parcel carts over sorting gaps, seeker drones*/ {sig:"Parcel carts shuttle over wide sorting gaps; seeker drones bend their shots.",items:[
 ["r",190,0],["m","Sorting wheel tower"],["e",150,"F"],["g",44,{m:"transit"}],["r",120,0],["e",60,"W"],["g",46,{m:"post"}],["r",130,1],["e",70,"I"],["sec"],["g",42,{b:"underpass"}],["r",150,1],["cp"],["e",80,"T"],
 ["mr","Mail chute line",[6,0,9,3],40,[["p",40,64,60,{mv:[40,0,160]}],["p",170,70,50],["k",230,96],["p",280,66,50]],{reward:"energy"}],
 ["g",46,{m:"post"}],["r",120,0],["e",50,"I"],["g",44],["r",130,1],["e",70,"R"],["sec"],["g",44,{m:"transit"}],["r",140,0],["e",80,"F"],["g",42],["r",140,1],["e",60,"S"]]},
/*7 Choir of Steel — beat platforms and rhythmic organ pulses on the tempo*/ {sig:"Beat-locked platforms and organ pulses that fire on the tempo; rhythm reading.",items:[
 ["r",190,0],["m","The Pipe Crown"],["e",140,"W"],["g",36],["r",120,0],["h",40,"pulse",{p:120,on:24,t:"beat"}],["p",50,40,40,{bl:[120,72,0],t:"beat"}],["g",40],["r",120,1],["h",30,"pulse",{p:120,on:24,off:60,t:"beat"}],["e",80,"S"],["sec"],["g",38],["r",140,1],["cp"],["e",90,"F"],
 ["mr","Organ pipes",[0,9,7,3],30,[["p",30,64,40,{bl:[120,84,0]}],["p",90,72,40,{bl:[120,84,60]}],["p",150,66,70]],{reward:"heart"}],
 ["g",40],["r",120,0],["h",30,"pulse",{p:120,on:24,t:"beat"}],["h",90,"pulse",{p:120,on:24,off:60,t:"beat"}],["g",36],["r",130,1],["e",60,"T"],["sec"],["g",38],["r",140,0],["e",70,"S"],["g",36],["r",130,1],["e",60,"W"]]},
/*8 Cinder Orchard — ember vents bursting in sequence under fruit-glass platforms*/ {sig:"Ember vents burst in timed sequence beneath fruit-glass canopies; sappers plant embers.",items:[
 ["r",190,0],["m","Glassfruit kiln"],["e",140,"X"],["g",38],["r",130,0],["h",20,"vent",{p:130,on:30,t:"ember"}],["h",80,"vent",{p:130,on:30,off:44,t:"ember"}],["p",40,44,50],["g",40],["r",120,1],["e",70,"H"],["sec"],["g",36],["r",140,1],["cp"],["e",80,"X"],
 ["mr","Canopy walk",[8,0,9,3],30,[["p",30,64,50],["p",110,72,40],["p",170,66,70]],{reward:"energy"}],
 ["g",40],["r",130,0],["h",20,"vent",{p:120,on:30,t:"ember"}],["h",60,"vent",{p:120,on:30,off:40,t:"ember"}],["h",100,"vent",{p:120,on:30,off:80,t:"ember"}],["g",38],["r",120,1],["e",60,"R"],["sec"],["g",40],["r",140,0],["e",70,"X"],["g",36],["r",130,1]]},
/*9 The Undertaker's Moon — lunar low gravity, long drifting jumps, memorial towers*/ {lowg:1,sig:"Lunar low gravity with long drifting jumps between memorial towers.",items:[
 ["r",190,0],["m","Lunar array towers"],["e",140,"F"],["g",48],["r",100,2],["g",48],["r",100,1],["e",40,"I"],["g",48,{m:"moon"}],["r",130,3],["sec"],["g",48],["r",130,1],["cp"],["z",10,120,"water",{lv:18,t:"flood",drop:"drain"}],["e",80,"W"],
 ["mr","Memorial spires",[9,3,0],30,[["p",30,70,40],["p",100,84,40],["p",170,76,60]],{reward:"heart"}],
 ["g",48],["r",120,2],["e",60,"I"],["g",48],["r",120,0],["s",40,{need:"moonpad"}],["sec"],["g",48],["r",140,2],["e",60,"R"],["g",44],["r",130,0]]},
/*10 Tidebreaker 99 — surging tidewater bays and breakwater waves*/ {sig:"Tidewater bays and breakwater surges; swim, dash the foam, ride the wave back.",items:[
 ["r",190,0],["m","Floodgate 99 sluice"],["e",140,"W"],["g",36],["r",160,0],["z",0,160,"water",{lv:26,t:"tide",drop:"tide"}],["e",80,"X"],["g",40],["r",120,1],["e",60,"S"],["sec"],["g",38],["r",180,0],["cp"],["z",20,140,"water",{lv:30,t:"tide",drop:"tide"}],["e",90,"A"],
 ["mr","Breakwater lamps",[10,0,9,3],40,[["p",40,64,50],["p",120,70,50],["p",200,64,50]],{reward:"energy"}],
 ["g",40],["r",120,1],["e",60,"I"],["g",36],["r",160,0],["z",0,160,"water",{lv:24,t:"tide",drop:"tide"}],["sec"],["g",38],["r",140,1],["e",60,"S"],["g",36],["r",130,0]]},
/*11 Chrome Molt — armored corridors, shield walls and turrets; evasion*/ {sig:"Armored corridors of shield walls and turrets; evasion and armor-breaking.",items:[
 ["r",190,0],["m","Vacant shell vault"],["e",140,"S"],["g",34],["r",140,0],["e",60,"T"],["e",110,"S"],["g",36],["r",130,1],["p",30,40,50],["e",90,"S"],["sec"],["g",36],["r",150,1],["cp"],["e",70,"R"],["e",120,"S"],
 ["mr","Molt rafters",[11,0,9,18],30,[["s",30,{need:"carnival"}],["p",50,64,60],["p",140,70,60]],{reward:"heart"}],
 ["g",38],["r",130,0],["e",60,"T"],["g",34],["r",140,1],["e",60,"S"],["e",110,"A"],["sec"],["g",36],["r",140,0],["e",60,"S"],["g",34],["r",130,1]]},
/*12 Wreck Choreographer — debris drops on marked lanes, swinging crane platforms*/ {sig:"Debris drops on marked lanes and swinging crane platforms; snag and throw.",items:[
 ["r",190,0],["m","Crane pit rigging"],["e",140,"W"],["g",40],["r",130,0],["h",40,"drop",{p:150,on:1,t:"crane"}],["h",100,"drop",{p:150,on:1,off:75,t:"crane"}],["g",40],["r",120,1],["p",30,44,40,{mv:[0,16,180]}],["e",80,"H"],["sec"],["g",40,{b:"girder"}],["r",150,1],["cp"],["e",80,"S"],
 ["mr","Crane jibs",[12,3,0,9],30,[["p",30,64,50,{mv:[24,0,200]}],["k",120,96],["p",170,70,60]],{reward:"energy"}],
 ["g",40],["r",130,0],["h",30,"drop",{p:140,on:1,t:"crane"}],["h",90,"drop",{p:140,on:1,off:70,t:"crane"}],["c",60,30,"heart",{need:"maildrop"}],["g",36],["r",130,1],["e",60,"X"],["sec"],["g",40],["r",140,0],["e",70,"S"],["g",36],["r",130,1]]},
/*13 Exit Wound Arcade — blinking cabinet platforms and echo turrets*/ {sig:"Blinking cabinet platforms and echo turrets whose shots repeat from their origin.",items:[
 ["r",190,0],["m","Attract-mode cabinet stack"],["e",140,"T"],["g",38],["r",120,0],["p",30,44,40,{bl:[150,90,0]}],["e",80,"A"],["g",40],["r",120,1],["e",60,"T"],["sec"],["g",38],["r",140,1],["cp"],["e",90,"I"],
 ["mr","High-score ledge",[0,9,3,13],30,[["p",30,64,40,{bl:[150,100,0],t:"screen"}],["p",90,72,40,{bl:[150,100,75],t:"screen"}],["p",150,66,70]],{reward:"heart"}],
 ["g",40],["r",120,0],["e",60,"A"],["p",20,40,40,{need:"paintmark2"}],["g",38],["r",130,1],["e",60,"T"],["sec"],["g",38],["r",140,0],["e",70,"I"],["g",36],["r",130,1]]},
/*14 Hailstorm Union — ice floors and hail volleys under the observatory*/ {sig:"Slick ice floors and telegraphed hail volleys; freeze shots into footholds.",items:[
 ["r",190,0],["m","Sleet observatory lens"],["e",140,"W"],["g",36],["r",140,0,{ice:1,t:"ice",drop:"thaw"}],["h",60,"hail",{p:160,on:1,t:"hail"}],["g",38],["r",120,1,{ice:1,t:"ice",drop:"thaw"}],["e",60,"S"],["sec"],["g",36],["r",150,1],["cp"],["e",80,"T"],
 ["mr","Icicle eaves",[14,0,9,3],30,[["p",30,64,50,{ice:1}],["p",110,72,40,{ice:1}],["p",170,66,60]],{reward:"energy"}],
 ["g",40],["r",140,0,{ice:1,t:"ice",drop:"thaw"}],["h",40,"hail",{p:150,on:1,t:"hail"}],["h",110,"hail",{p:150,on:1,off:75,t:"hail"}],["g",36],["r",120,1],["e",60,"P"],["sec"],["g",38],["r",140,0,{ice:1,t:"ice",drop:"thaw"}],["e",70,"T"],["g",36],["r",130,1]]},
/*15 Vermin Voltage — electrified floor strips, rails over the bus bars*/ {sig:"Electrified floor strips pulse under rideable rails; ride, jump, fire.",items:[
 ["r",190,0],["m","Insulator junction"],["e",140,"W"],["g",40,{m:"rail"}],["r",140,0],["h",30,"zap",{p:130,on:40,w:70,t:"bus"}],["g",40],["r",130,1],["e",60,"I"],["sec"],["g",40],["r",150,1],["cp"],["e",80,"S"],
 ["mr","Bus-bar rail line",[15,3,0,9],30,[["p",30,64,50],["p",120,66,80,{mv:[40,0,180]}],["p",250,64,50]],{reward:"heart"}],
 ["g",40],["r",140,0],["h",20,"zap",{p:120,on:40,w:50,t:"bus"}],["h",80,"zap",{p:120,on:40,w:50,off:60,t:"bus"}],["g",38],["r",130,1],["e",60,"P"],["sec"],["g",40,{m:"rail"}],["r",140,0],["e",70,"I"],["g",36],["r",130,1]]},
/*16 The City Beneath the Jump — two-layer streets: thin floors above, under-city below*/ {sig:"Two-layer streets: thin floors above an under-city route; manhole ambushers.",items:[
 ["r",190,0],["m","Under-city lift stack"],["e",140,"A"],["g",36],["r",150,0],["p",20,40,110,{thin:1}],["e",60,"A"],["g",40,{b:"girder2"}],["r",140,1],["p",20,40,100,{thin:1}],["z",30,90,"water",{lv:16,t:"flood",drop:"drain"}],["sec"],["g",38],["r",150,1],["cp"],["e",80,"A"],
 ["mr","Rooftop line",[16,0,9,3],30,[["p",30,64,60,{thin:1}],["p",120,72,50,{thin:1}],["p",190,66,60]],{reward:"energy"}],
 ["g",38],["r",140,0],["p",20,40,100,{thin:1}],["e",60,"X"],["g",36],["r",130,1],["e",60,"A"],["sec"],["g",38],["r",140,0],["e",60,"A"],["g",36],["r",130,1]]},
/*17 One More Spark — arc pylons zapping on a cycle, interceptors in the storm*/ {sig:"Arc pylons zap in cycles; interceptors dive through the storm; near-miss energy.",items:[
 ["r",190,0],["m","Jackal's spire ring"],["e",140,"I"],["g",38],["r",130,0],["h",50,"arc",{p:140,on:36,t:"beat"}],["g",40],["r",120,1],["h",40,"arc",{p:140,on:36,off:70,t:"beat"}],["e",80,"I"],["sec"],["g",38],["r",140,1],["cp"],["p",40,40,50,{mv:[30,0,170],need:"powerline"}],["e",80,"P"],
 ["mr","Spark spires",[17,0,9,3],30,[["p",30,64,40],["p",90,74,40],["p",150,66,60]],{reward:"heart"}],
 ["g",40],["r",130,0],["h",40,"arc",{p:130,on:36,t:"beat"}],["h",100,"arc",{p:130,on:36,off:65,t:"beat"}],["g",36],["r",120,1],["e",60,"I"],["sec"],["g",38],["r",140,0],["e",60,"P"],["g",36],["r",130,1]]},
/*18 Carnival of Collisions — spring pads, ride carts, bouncing ringmaster balls*/ {sig:"Spring pads and ride carts; bouncing hazards and catch-and-throw chances.",items:[
 ["r",190,0],["m","Ride drum big top"],["e",140,"H"],["s",100],["g",40],["r",130,0],["p",30,46,40,{mv:[36,0,150]}],["e",80,"W"],["g",40,{m:"cart"}],["r",120,1],["s",60],["sec"],["g",38],["r",150,1],["cp"],["e",80,"H"],
 ["mr","Big-top trapeze",[18,3,0,9],30,[["s",30],["p",50,70,50],["k",130,98],["p",180,70,60]],{reward:"energy"}],
 ["g",40],["r",130,0],["e",60,"S"],["g",38],["r",130,1],["s",40],["e",80,"H"],["sec"],["g",38],["r",140,0],["e",60,"H"],["g",36],["r",130,1]]},
/*19 Signalbreaker — mixed signal gates: every earlier hazard family in short bursts*/ {sig:"Signal gates that splice earlier hazards: vents, presses, zaps and beat platforms.",items:[
 ["r",190,0],["m","Signal array mast"],["e",140,"S"],["g",38],["r",130,0],["h",40,"vent",{p:140,on:30}],["h",100,"crusher",{p:140,on:22,off:70}],["g",40],["r",120,1],["e",60,"R"],["sec"],["g",38],["r",140,1],["cp"],["e",80,"I"],["c",40,50,"heart",{need:"husk"}],
 ["mr","Antenna crossing",[0,3,9,19],30,[["p",30,64,40],["k",100,98],["p",150,70,40,{bl:[140,90,0]}],["p",210,66,60]],{reward:"heart"}],
 ["g",40],["r",140,0],["h",30,"zap",{p:130,on:40,w:60}],["p",50,40,40,{bl:[130,78,0]}],["g",38],["r",130,1],["e",60,"P"],["sec"],["g",38],["r",140,0],["h",50,"arc",{p:140,on:36}],["e",60,"S"],["g",36],["r",130,1],["c",50,40,"energy",{need:"warden"}]]},
/*20 The Final Relay — an approach that echoes every region before the Dawn Engine*/ {sig:"Relay approach echoing all four regions, then a four-stage Black Sun arena.",items:[
 ["r",190,0],["m","Relay causeway"],["e",150,"S"],["g",38],["r",130,0,{cr:1}],["h",40,"vent",{p:150,on:30}],["g",40],["r",120,1,{carry:.6}],["e",60,"P"],["sec"],["g",44],["k",-22,72],["r",120,1],["z",-6,120,"lowg"],["g",38],["r",140,1],["cp"],["p",40,40,40,{bl:[120,72,0]}],["e",80,"I"],
 ["mr","Dawn gantry",[0,3,9,15],30,[["p",30,64,50],["k",100,96],["p",160,70,60]],{reward:"heart"}],
 ["g",40],["r",140,0,{ice:1}],["h",40,"hail",{p:160,on:1}],["g",38],["r",130,1],["h",30,"zap",{p:130,on:40,w:60}],["e",80,"X"],["sec"],["g",38],["r",140,0],["h",50,"arc",{p:140,on:36}],["e",80,"S"],["g",36],["r",130,1],["e",60,"R"]]}
];
/* Restoration graph (P03). Clearing "from" activates "tag" inside every "to" district. Bounded,
   acyclic in effect (effects never gate clears), and every effect is optional. */
const RESTORE=[
 {from:0,to:[0,4],tag:"fn0",text:"Foundry girders bridge a pit in Sunbreaker and Rivet Raptor."},
 {from:1,to:[1,3],tag:"prism",text:"Prism lamps light a ledge and cache in Ricochet Saint; Zero-G Undertow gains a lit cache.",also:"prismcache"},
 {from:2,to:[2,6,15],tag:"transit",text:"Overclock Ox restores transit: carts run across gaps in Dead Letter Express and Vermin Voltage.",also:"oxcache"},
 {from:3,to:[3,9],tag:"dock",text:"Capstan's docks return: a mooring ledge in Zero-G Undertow; moon gaps gain a drifting barge."},
 {from:4,to:[0,4],tag:"press",calm:true,text:"Rex's presses idle: furnace vents in Sunbreaker and presses in Rivet Raptor slow down."},
 {from:5,to:[5,13],tag:"paintmark",text:"Paint marks reveal footholds in The Last Saturation and Exit Wound Arcade.",also:"paintmark2"},
 {from:6,to:[6,12],tag:"maildrop",text:"Dead letters delivered: a repair cache drops in Wreck Choreographer; mail chutes run again.",also:"post"},
 {from:7,to:[7,17],tag:"beat",calm:true,text:"The Choir harmonises: beat pulses and Livewire arcs keep a slower tempo."},
 {from:8,to:[8,14],tag:"thaw",text:"Orchard heat thaws Hailstorm Union's ice floors; Cinder Orchard's embers burn steadier."},
 {from:9,to:[9,18],tag:"moonpad",text:"Gravemass's lunar pads appear in The Undertaker's Moon and lift carts in Carnival of Collisions.",also:"moon"},
 {from:10,to:[3,9,16,10],tag:"drain",text:"Flood Ram's defeat drains the submerged routes in Zero-G Undertow, the Moon and the Under-City; tide bays calm.",also:"tide"},
 {from:11,to:[11,19],tag:"husk",text:"Shed armour becomes cover: a repair cache in Signalbreaker."},
 {from:12,to:[12,16],tag:"girder",text:"The Marionette's cranes lay girders across pits in Wreck Choreographer and the Under-City.",also:"girder2"},
 {from:13,to:[13,7],tag:"screen",calm:true,text:"Attract Mode releases the screens: blinking platforms hold longer in the Arcade."},
 {from:14,to:[14,8],tag:"ember",calm:true,text:"Sleet Scab's frost tames Cinder Orchard's ember vents."},
 {from:15,to:[15,17],tag:"powerline",text:"Rail power returns: a powered shuttle runs in One More Spark; rails hum in Vermin Voltage.",also:"rail"},
 {from:16,to:[16,6],tag:"underpass",text:"The under-city opens a shortcut slab in Dead Letter Express."},
 {from:17,to:[17,15],tag:"bus",calm:true,text:"Livewire's storm settles: bus-bar zaps in Vermin Voltage slow down."},
 {from:18,to:[18,11],tag:"carnival",text:"The Ringmaster's springs reach Chrome Molt's rafters.",also:"cart"},
 {from:19,to:[19,2],tag:"warden",text:"The Warden's array powers caches in Signalbreaker and Redline Relay.",also:"oxcache"}
];
function restorationFor(id,clears){
 const tags=new Set(),calm=new Set(),texts=[];
 for(const e of RESTORE)if(clears[e.from]&&e.to.includes(id)){(e.calm?calm:tags).add(e.tag);if(e.also)tags.add(e.also);texts.push(e.text);}
 return {tags,calm,texts};
}
function restorationOf(from){return RESTORE.filter(e=>e.from===from)}
const ARENA_FLOOR=[[-5,83,0],[78,44,1],[122,43,0],[165,44,1],[209,96,0]];
function buildLevel(s,opt={}){
 const src=DISTRICTS[s.id], clears=opt.clears||{}, blackout=!!opt.blackout;
 const R=restorationFor(s.id,clears), active=o=>(!o||((!o.need||R.tags.has(o.need))&&(!o.drop||!R.tags.has(o.drop))));
 const ford=[],platforms=[],props=[],drops=[],routes=[],enemy=[],hazards=[],zones=[],springs=[],landmarks=[],sectors=[],mastery=[],gaps=[];
 let x=0,top=floor,runX=0,runW=0,mid=0,tile=0,lastRun=null,anchor=0;
 const sigParts=[ROUTE_EPOCH,s.id,blackout?"B":"C"];
 const place=(it,baseX,baseTop,routeName)=>{
  const [k]=it;
  if(k==="p"){const [,dx,dy,w,o={}]=it;if(!active(o))return;const pl={x:baseX+dx,y:baseTop-dy,w,h:8,one:true,thin:!!o.thin,ice:!!o.ice,crumble:!!o.cr,route:routeName||null};
   if(o.mv)pl.mv={ax:o.mv[0],ay:o.mv[1],period:o.mv[2],x0:pl.x,y0:pl.y,dx:0,dy:0};if(o.bl)pl.bl={period:o.bl[0],on:o.bl[1],off:o.bl[2]||0,calm:!!(o.t&&R.calm.has(o.t))};platforms.push(pl);sigParts.push("p"+pl.x+","+pl.y+","+w+(o.mv?"m":"")+(o.bl?"b":""));}
  else if(k==="k"){const [,dx,dy]=it;props.push({x:baseX+dx,y:baseTop-dy,wx:baseX+dx-20,w:40,top:baseTop-dy+76,hook:true});sigParts.push("k"+(baseX+dx));}
  else if(k==="e"){const [,dx,fam,o={}]=it;if(!active(o))return;const F=FAMILIES[blackout?remixFamily(fam,s.id,enemy.length):fam]||FAMILIES.W;const r=o.r||40, ex=baseX+dx;
   enemy.push({x:ex,y:baseTop-23,ground:baseTop,min:Math.max(lastRun?lastRun.x+4:0,ex-r),max:Math.min(lastRun?lastRun.x+lastRun.w-4:ex+r,ex+r),type:F.base,family:blackout?remixFamily(fam,s.id,enemy.length):fam});}
  else if(k==="h"){const [,dx,kind,o={}]=it;if(!active(o))return;const calm=!!(o.t&&R.calm.has(o.t));const w=o.w||(kind==="crusher"?30:kind==="arc"?8:kind==="pulse"?28:kind==="vent"?22:16);
   const hz={kind,x:baseX+dx,y:baseTop,w,period:Math.round((o.p||140)*(calm?1.5:1)),on:Math.max(1,Math.round((o.on||30)*(calm?.75:1))),off:o.off||0,warn:kind==="drop"||kind==="hail"?40:kind==="crusher"?45:36,calm};
   hazards.push(hz);sigParts.push("h"+kind+hz.x+","+hz.period);}
  else if(k==="z"){const [,dx,w,kind,o={}]=it;if(!active(o))return;zones.push({kind:o.kind||kind,phys:kind,x:baseX+dx,w,top:kind==="water"?baseTop-(o.lv||20):0,bottom:baseTop,force:o.f||0});sigParts.push("z"+kind+(baseX+dx));}
  else if(k==="s"){const [,dx,o={}]=it;if(!active(o))return;springs.push({x:baseX+dx-8,y:baseTop-4,w:16,h:4,t:0});sigParts.push("s"+(baseX+dx));}
  else if(k==="c"){const [,dx,dy,kind,o={}]=it;if(!active(o))return;drops.push({x:baseX+dx,y:baseTop-dy,kind,restored:!!o.need});}
  else if(k==="m"){landmarks.push({x:baseX+20,y:baseTop,name:it[1]});}
 };
 for(const it of src.items){
  const k=it[0];
  if(k==="r"){const [,w,h,o={}]=it;const off=!!(o.drop&&R.tags.has(o.drop));top=floor-12*h;const f={x,y:top,w,h:90,main:true,tile:tile++,carry:o.carry||0,ice:!!o.ice&&!off,crumble:!!o.cr&&!off};anchor=x;ford.push(f);lastRun=f;runX=x;runW=w;x+=w;sigParts.push("r"+w+","+h+(o.carry?"c"+o.carry:"")+(f.ice?"i":"")+(f.crumble?"x":""));
   if(gaps.length&&gaps[gaps.length-1].next==null)gaps[gaps.length-1].next=f;}
  else if(k==="g"){const [,w,o={}]=it;const gp={x,w,prev:lastRun,next:null};gaps.push(gp);
   if(o.b&&R.tags.has(o.b)){platforms.push({x:x-6,y:top,w:w+12,h:8,one:true,restored:o.b});sigParts.push("B"+x);}
   if(o.m&&R.tags.has(o.m)){platforms.push({x:x+4,y:top-26,w:Math.max(18,w-8),h:8,one:true,restored:o.m,mv:{ax:Math.max(0,w/2-14),ay:0,period:170,x0:x+4,y0:top-26,dx:0,dy:0}});sigParts.push("M"+x);}
   x+=w;anchor=x;sigParts.push("g"+w);}
  else if(k==="cp"){mid=runX+14;}
  else if(k==="sec"){sectors.push(runX);}
  else if(k==="mr"){const [,name,powers,dx,items,o={}]=it;const bx=runX,bt=top;const first=items[0];
   for(const sub of items)place(sub,bx,bt,name);
   const last=items[items.length-1];const rx=bx+(last[1]||0)+((last[3]||40)/2), ry=bt-(last[2]||60)-12;
   mastery.push({name,powers,x:bx+(first[1]||dx),y:bt-(first[2]||64),rx,ry,reward:o.reward||"energy",taken:false});
   sigParts.push("mr"+name);}
  else place(it,anchor,top,null);
 }
 for(const gp of gaps){const a=gp.prev,b=gp.next;if(!a||!b)continue;const high=Math.min(a.y,b.y);
  if(!props.some(q=>q.hook&&q.x>gp.x-30&&q.x<gp.x+gp.w+30))props.push({x:gp.x+gp.w/2,y:high-76,wx:gp.x,w:gp.w,top:a.y});
  else props.push({x:gp.x+gp.w/2,y:high-76,wx:gp.x,w:gp.w,top:a.y,railOnly:true});
  const gi=gaps.indexOf(gp);if(gi===2||gi===6)routes.push({x:gp.x+gp.w/2-10,y:high-94,kind:s.weak});}
 if(!mid)mid=ford[Math.floor(ford.length/2)].x+14;
 const gate=x+30;
 if(src.lowg)zones.push({kind:"lowg",phys:"lowg",x:-40,w:gate+40,top:0,bottom:floor+90,force:0,wide:true});
 for(const [dx,w,br] of ARENA_FLOOR)ford.push({x:x+dx,y:floor,w,h:90,arena:true,breakable:!!br});
 const sig=fnv(sigParts.join(";")+"|"+[...R.tags].sort().join(",")+"|"+[...R.calm].sort().join(","));
 return {ford,platforms,props,drops,routes,enemy,gate,end:gate+258,w:gate+270,mid,hazards,zones,springs,landmarks,sectors,mastery,gaps,sig,restore:R,arena:null,blackout};
}
/* Blackout remix: deterministic family upgrades so the same district plays differently. */
function remixFamily(f,id,i){const up={W:"S",H:"P",F:"I",T:"R",S:"S",P:"P",I:"I",R:"T",A:"A",X:"X"};return (id+i)%3===0?f:(up[f]||f);}
/* Jump-envelope validator for baseline reachability (Pulse + ordinary movement only). */
const JUMP={rise:40,flat:50,up1:46,up2:40,up3:30};
function validateLevel(L,low=false){
 const errs=[];const runs=L.ford.filter(f=>f.main);
 for(let i=0;i+1<runs.length;i++){const a=runs[i],b=runs[i+1];const gap=b.x-(a.x+a.w), rise=a.y-b.y;
  const bridge=L.platforms.some(pl=>!pl.mv&&!pl.bl&&!pl.restored&&!pl.route&&pl.x<b.x&&pl.x+pl.w>a.x+a.w&&a.y-pl.y<=JUMP.rise&&pl.y-b.y<=JUMP.rise);
  const limit=rise<=0?JUMP.flat:rise<=12?JUMP.up1:rise<=24?JUMP.up2:rise<=36?JUMP.up3:-1;
  const hook=L.props.some(q=>q.hook&&q.x>a.x+a.w-30&&q.x<b.x+30);
  const lowg=L.zones.some(z=>z.phys==="lowg"&&z.x<=a.x+a.w&&z.x+z.w>=b.x);
  const lim=(low?limit*1.5:limit)*(lowg?1.6:1)+(hook?40:0);
  if(gap>lim&&!bridge)errs.push("gap "+i+" w="+gap+" rise="+rise);
  if(gap<=0&&rise>JUMP.rise&&!bridge)errs.push("wall "+i+" rise="+rise);}
 if(L.gate<=runs[runs.length-1].x)errs.push("gate before last run");
 if(!(L.mid>0&&L.mid<L.gate))errs.push("checkpoint outside route");
 if(L.mastery.length<1)errs.push("no mastery route");
 for(const h of L.hazards){if(h.on>=h.period*0.6)errs.push("hazard without safe window at "+h.x);}
 return errs;
}
