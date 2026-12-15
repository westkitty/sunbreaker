# Dead Channel Upgrade Ledger (P01–P20)

Branch `feature/dead-channel-upgrade`. Ruleset `dc2`, save schema 2. Every status below comes from a command that was run; "headless" means headless Chrome with networking disabled on a Linux box, not a real phone, gamepad or speaker.

## Acceptance matrix

| ID | Improvement | Status | What shipped | Evidence |
| --- | --- | --- | --- | --- |
| P01 | Twenty districts, twenty identities | PASS (headless) | Authored item data per district (`src/js/11-levels.js`), jump-envelope validator, pilot clears all 21 in real step() loop | evidence/playtest/campaign.json, evidence/features/features.json |
| P02 | Multi-phase bosses | PASS (headless) | 20 bosses ≥2 phases, finale 4 (+1 Blackout overdrive); 60-tick shift state; telegraphs (ATTACK_TELL); damage re-enabled after every shift | evidence/features/features.json (P02/P06), evidence/playtest/*.json phases |
| P03 | World that remembers | PASS (headless) | 20-edge RESTORE graph, route signatures versioned; rehearsal/lab/rush cannot write campaign clears; restoration rides in backups | evidence/features/features.json (P03) |
| P04 | Power synergies | PASS (headless) | 9 synergies through real cast(); Pendulum/Railgun seed swing/rail state in test; 45-tick cooldown, no energy refunds | evidence/features/features.json (P04) |
| P05 | Instant weapon switching | PASS (headless) / UNVERIFIED touch on device | Grouped wheel (E/Tab, pad LB, touch Wheel), 4 favourites (1–4, pad d-pad/select), sim paused while open, Q cycling kept | evidence/features/features.json (P05) |
| P06 | Transforming arenas | PASS (headless) | Each boss's later phase transforms its arena (collapse/blink/conveyor/gravity/crusher/flood/platforms/lanes/debris/ice/rails/wind/dawn) | evidence/features/features.json (P06/P02) |
| P07 | Traversal mastery routes | PASS (headless) | One named mastery route per district with power hints and reward; reward collection verified | evidence/features/features.json (P07) |
| P08 | Signal Laboratory | PASS (headless) | Practice mode with goals, synergy tracking, reset (R), exit; campaign save fields unchanged | evidence/features/features.json (P08) |
| P09 | Enemy ecology | PASS (headless) | 10 families (W/H/F/T/S/P/I/R/A/X), shot caps, shield break, sapper caps; all families used | evidence/features/features.json (P09) |
| P10 | Living Intercept Board | PASS (headless) | Regional board, SVG restoration links for the selected district, inspector, lighting animation, accessible list | evidence/features/features.json (P10) |
| P11 | Final Relay | PASS (headless) | 4-stage finale borrowing earlier bosses, skippable ending sequence and credits | evidence/features/features.json (P11), evidence/playtest/campaign.json id 20 |
| P12 | Full gamepad support | PASS (mock) / UNVERIFIED real pad | Standard mapping, remap, deadzone, spatial menu nav; tested with pad.mock only | evidence/features/features.json (P12) |
| P13 | Combat feedback | PASS (headless) / UNVERIFIED feel | Hit/crit/defeat/hurt/synergy/phase bursts, charge ring, READY, phase name HUD | evidence/features/features.json (P13) |
| P14 | Twenty district soundtracks | PASS (runs) / UNVERIFIED audible | 21 procedural themes, buses (master/music/sfx), voice cap 40, jukebox; headless runs muted | evidence/features/features.json (P14) |
| P15 | Boss Rush: Dead Frequency | PASS (headless) | Custom/sequential rush, per-round carry-over, records in separate key | evidence/features/features.json (P15) |
| P16 | District mastery rankings | PASS (headless) | Speed/Clean/Precision/Traversal S–C ranks, splits, deltas; Corona bests kept as legacy | evidence/features/features.json (P16) |
| P17 | New Game Plus: Blackout | PASS (headless) | Unlocked by finale; remixed families + overdrive phase; separate save; pilot clears all 21 | evidence/playtest/blackout.json, evidence/features/features.json (P17) |
| P18 | Mobile controls & accessibility | PASS (emulated 390x844) / UNVERIFIED real phones | Settings (volumes, low-stim, haptics, touch size/opacity/left-hand/raise, deadzone, remap), ≥44px targets, no overflow | evidence/features/features.json (P18) |
| P19 | Campaign archive | PASS (headless) | 7 tabs (Districts, Bosses, Powers, Transmissions, Restoration, Music, Records), unlocked from campaign state | evidence/features/features.json (P19) |
| P20 | Engineering, one-file delivery | PASS (local) / CI pending | src/ + stdlib build → single index.html (build --check), v1→v2 save migration, v1 ghosts untouched, backup v2 atomic merge, tests wired into CI | evidence/features/features.json (P20), tests/, .github/workflows/validate.yml |

## Test commands

```
python3 tools/build.py --check                      # index.html matches src/
python3 -m unittest discover -s tests -v            # original stdlib suite (8 OK, 1 skipped: needs Ruby YAML)
node tools/features.mjs index.html evidence/features/features.json   # 31 feature checks
node tools/playtest.mjs index.html campaign evidence/playtest/campaign.json
node tools/playtest.mjs index.html blackout evidence/playtest/blackout.json
node tools/perf.mjs index.html LABEL                 # writes evidence/perf/LABEL.json
```

The pilot holds right and fire, jumps at ledges and walls, learns earlier take-offs after a pit, and has HP refilled. It proves every route and boss can be finished through the real simulation; it is not a difficulty test. One pit-recovery nudge was needed in district 18 (Carnival of Collisions) after six falls at the same spot; the static jump-envelope validator passes that gap.

## Performance (headless, 1280x800, ms for one step()+render)

| Run | Startup loadEvent ms | Traversal med/p95/p99 | Boss med/p95/p99 | Restart med/p95/p99 |
| --- | --- | --- | --- | --- |
| baseline-corona | 56 | 0.2/0.5/19.4 | 0.3/0.7/33.1 | 7.9/23.2/41.6 |
| after-dead-channel-1 | 31 | 0.2/0.6/17.9 | 0.3/0.8/24.1 | 6.8/18.7/33 |
| after-dead-channel-2 | 31 | 0.2/0.7/18.3 | 0.3/0.8/23.8 | 6.2/22.6/43 |
| after-dead-channel-3 | 29 | 0.2/0.6/17.9 | 0.3/0.8/24 | 5.8/17.8/30.3 |

Heap reads 9766 KB in every run because headless Chrome quantises `performance.memory`; treat it as unmeasured.

## Districts (P01, P02, P06, P07, P09)

| # | District | Signature | Boss phases [arena] | Mastery route | Families |
| --- | --- | --- | --- | --- | --- |
| 0 | Sunbreaker | Crumbling crack-decks over furnace vents; collapse timing and short hops. | Foreman's Shift → Meltdown [collapse] | Furnace catwalk | WSXTP |
| 1 | Ricochet Saint | Vertical cathedral climb on stacked glass ledges; bank-shot ceilings and prism turrets. | Sermon of Glass → Rose Window Shatter [blink] | Clerestory run | TWFSR |
| 2 | Redline Relay | Conveyor runways that push both ways; pursuit units and momentum dashes. | Idle Torque → Redline [conveyor] | Express overpass | PWIS |
| 3 | Zero-G Undertow | Low-gravity bays with wide hooked gaps and drifting docks; aerial momentum. | Mooring → Undertow [gravity] | Hook gallery | FIWPT |
| 4 | Rivet Raptor | Timed piston presses over stepped forge floors; shield bearers guard the steps. | Rivet Line → Hammer Bed [crusher] | Rafter line | SWRH |
| 5 | The Last Saturation | Tall stepped walls and pigment pools; ambushers rise out of the paint. | First Coat → Saturation [flood] | Mural scaffold | AWTX |
| 6 | Dead Letter Express | Parcel carts shuttle over wide sorting gaps; seeker drones bend their shots. | Sorting Run → Return to Sender [platforms] | Mail chute line | FWITRS |
| 7 | Choir of Steel | Beat-locked platforms and organ pulses that fire on the tempo; rhythm reading. | Overture → Crescendo [blink] | Organ pipes | WSFT |
| 8 | Cinder Orchard | Ember vents burst in timed sequence beneath fruit-glass canopies; sappers plant embers. | Kindling → Wildfire [lanes] | Canopy walk | XHR |
| 9 | The Undertaker’s Moon | Lunar low gravity with long drifting jumps between memorial towers. | Grave Orbit → Tidal Lock [gravity] | Memorial spires | FIWR |
| 10 | Tidebreaker 99 | Tidewater bays and breakwater surges; swim, dash the foam, ride the wave back. | High Tide → Breach [flood] | Breakwater lamps | WXSAI |
| 11 | Chrome Molt | Armored corridors of shield walls and turrets; evasion and armor-breaking. | Locked Shell → Molt [platforms] | Molt rafters | STRA |
| 12 | Wreck Choreographer | Debris drops on marked lanes and swinging crane platforms; snag and throw. | Puppet Dance → Strings Cut [debris] | Crane jibs | WHSX |
| 13 | Exit Wound Arcade | Blinking cabinet platforms and echo turrets whose shots repeat from their origin. | Attract Loop → Continue? [blink] | High-score ledge | TAI |
| 14 | Hailstorm Union | Slick ice floors and telegraphed hail volleys; freeze shots into footholds. | Sleet → Whiteout [ice] | Icicle eaves | WSTP |
| 15 | Vermin Voltage | Electrified floor strips pulse under rideable rails; ride, jump, fire. | Breaker Trip → Live Bus [rails] | Bus-bar rail line | WISP |
| 16 | The City Beneath the Jump | Two-layer streets: thin floors above an under-city route; manhole ambushers. | Street Level → Under-City [collapse] | Rooftop line | AX |
| 17 | One More Spark | Arc pylons zap in cycles; interceptors dive through the storm; near-miss energy. | Static → Storm Front [wind] | Spark spires | IP |
| 18 | Carnival of Collisions | Spring pads and ride carts; bouncing hazards and catch-and-throw chances. | Opening Act → Grand Finale [conveyor] | Big-top trapeze | HWS |
| 19 | Signalbreaker: Dead Channel | Signal gates that splice earlier hazards: vents, presses, zaps and beat platforms. | Handshake → Splice [lanes] → Dead Channel [crusher] | Antenna crossing | SRIP |
| 20 | The Final Relay | Relay approach echoing all four regions, then a four-stage Black Sun arena. | Eclipse · Borrowed Light [eclipse] → Corona Storm [flood] → The Black Sun [gravity] → Last Light [dawn] | Dawn gantry | SPIXR |

## Restoration graph (P03)

- 0→4: Foundry girders bridge a pit in Sunbreaker and Rivet Raptor.
- 1→3: Prism lamps light a ledge and cache in Ricochet Saint; Zero-G Undertow gains a lit cache.
- 2→6,15: Overclock Ox restores transit: carts run across gaps in Dead Letter Express and Vermin Voltage.
- 3→9: Capstan's docks return: a mooring ledge in Zero-G Undertow; moon gaps gain a drifting barge.
- 4→0: Rex's presses idle: furnace vents in Sunbreaker and presses in Rivet Raptor slow down.
- 5→13: Paint marks reveal footholds in The Last Saturation and Exit Wound Arcade.
- 6→12: Dead letters delivered: a repair cache drops in Wreck Choreographer; mail chutes run again.
- 7→17: The Choir harmonises: beat pulses and Livewire arcs keep a slower tempo.
- 8→14: Orchard heat thaws Hailstorm Union's ice floors; Cinder Orchard's embers burn steadier.
- 9→18: Gravemass's lunar pads appear in The Undertaker's Moon and lift carts in Carnival of Collisions.
- 10→3,9,16: Flood Ram's defeat drains the submerged routes in Zero-G Undertow, the Moon and the Under-City; tide bays calm.
- 11→19: Shed armour becomes cover: a repair cache in Signalbreaker.
- 12→16: The Marionette's cranes lay girders across pits in Wreck Choreographer and the Under-City.
- 13→7: Attract Mode releases the screens: blinking platforms hold longer in the Arcade.
- 14→8: Sleet Scab's frost tames Cinder Orchard's ember vents.
- 15→17: Rail power returns: a powered shuttle runs in One More Spark; rails hum in Vermin Voltage.
- 16→6: The under-city opens a shortcut slab in Dead Letter Express.
- 17→15: Livewire's storm settles: bus-bar zaps in Vermin Voltage slow down.
- 18→11: The Ringmaster's springs reach Chrome Molt's rafters.
- 19→2: The Warden's array powers caches in Signalbreaker and Redline Relay.

## Synergy recipes (P04)

- Resonant Step (Hardlight + Bass Kick): Place Hardlight, stand on or beside it, then Bass Kick: the step shatters into a launch and three shards.
- Shatter Dive (Flash Freeze + Rebound Drill): Flash Freeze to make ice, then Rebound Drill onto the ice: it explodes into four shards and you bounce higher.
- Ricochet Echo (Aftershot + Bank Shot): Prime Aftershot (activate it), then cast Bank Shot: an echo bank shot repeats from the origin with an extra bounce.
- Pendulum Slam (Anchor Shot + Weight Dial): Swing on Anchor Shot, then activate Weight Dial: you release into a heavy slam that sends shock waves both ways on landing.
- Railgun (Rail Bite + Momentum Battery): Ride a rail with Rail Bite, then cast Momentum Battery: the rail fully charges a long piercing bolt.
- Firecatch (Catch Mitt + Ember Stamp): Plant Ember Stamp, catch a hostile shot with Catch Mitt near the ember, then throw it: the shot ignites and bursts on impact.
- Ink Surge (Ink Burst + Phase Drop): Paint an Ink Burst grip, Phase Drop beneath it, then burst upward through the paint: a higher launch and an ink spray.
- Freeze Tag (Return Address + Flash Freeze): Tag a target with Return Address, then cast Flash Freeze: the tagged target is frozen in place (bosses briefly).
- Husk Bomb (Decoy Husk + Snag Line): Shed a Decoy Husk, then Snag Line it and throw: the husk detonates where it lands.

## Save, ghost and backup migration (P20)

- Campaign key `sunbreaker-dead-channel-01` is upgraded in place to schema 2. Every v1 field (clears, best, audio, assist, power, fx) is kept; `best` is shown as the Corona-route legacy record because the routes changed.
- Pace ghosts move to `sunbreaker-ghosts-02`, keyed by route signature. The v1 key `sunbreaker-encore-01` is never rewritten unless it already held laps, and is then preserved as legacy.
- Blackout (`sunbreaker-blackout-01`) and Boss Rush (`sunbreaker-rush-01`) have their own keys, so they can't touch campaign progress.
- Backups are format "Sunbreaker Backup" version 2. Version 1 files still import. Import validates everything first and changes nothing when the file is invalid.

## Still unverified

- Real touch devices, real gamepads (only the mock was tested), audible music and mix balance, and game feel.
- GitHub Actions run of the new browser steps (needs the PR's CI run).
- Deployed GitHub Pages build (this work doesn't deploy).
