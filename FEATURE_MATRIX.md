# Feature matrix

Dead Channel upgrade (ruleset `dc2`). Per-item status and evidence: [docs/UPGRADE_LEDGER.md](docs/UPGRADE_LEDGER.md).

| Area | Current implementation |
| --- | --- |
| Campaign | 20 authored districts with their own route, hazard, zone and enemy mix, plus the 4-stage Final Relay |
| Bosses | Every boss has 2 or more phases, telegraphed attacks and a phase shift that transforms its arena |
| World | 20-edge restoration graph: clears change later districts and show on the regional Intercept Board |
| Powers | 20 powers, 9 authored synergies, power wheel with 4 favourite slots, Q cycling kept |
| Enemies | 10 families with caps on shots, healers and summons |
| Input | Keyboard, mouse, touch (with Wheel button), standard gamepads, remapping |
| Accessibility | Settings for volume buses, low stimulation, haptics, touch size/opacity/left hand/raise, deadzone |
| Modes | Campaign, Boss Rehearsal, Signal Laboratory, Boss Rush, Blackout (New Game Plus) |
| Mastery | Speed/Clean/Precision/Traversal ranks, splits, mastery routes, route-versioned pace ghosts |
| Archive | Districts, bosses, powers, transmissions, restoration, music and records |
| Audio | 21 procedural district themes, music/sfx buses, jukebox |
| Persistence | Schema 2 save migrated from Corona without loss; backup format v2 (v1 still imports) |
| Distribution | One offline HTML file built from `src/` by `tools/build.py` |
