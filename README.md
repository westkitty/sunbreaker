# Sunbreaker: Dead Channel

**Corona Edition · Dead Channel upgrade** is an offline action platformer. Restore 20 districts, take each boss's power, then face the Final Relay. Pick any available district, rehearse bosses without advancing the campaign, or race a saved ghost of your own clean clear.

## Play

Download [`index.html`](https://raw.githubusercontent.com/westkitty/sunbreaker/main/index.html) and open the saved file in a browser. That's the whole game. No install, connection, server, or other files required.

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Move / duck | Arrows or A/D/S | Movement buttons |
| Jump | Z or Space | Jump |
| Fire / charge | X or left mouse button; hold and release to charge | Fire |
| Dash | C | Dash |
| Activate power | V | Power |
| Cycle unlocked powers | Q | Next power |
| Power wheel / favourites | E or Tab; 1–4 | Wheel |
| Gamepad | A jump · B dash · X fire · Y power · LB wheel · RB cycle · Start pause | — |
| Fullscreen | F or the Fullscreen button | Fullscreen button |
| Pause | Esc (outside fullscreen) or the Pause button | Pause button |

Shots travel in the direction the runner faces. If native fullscreen is unavailable, the game expands to fill the browser viewport.

The game keeps progress in browser storage where available. Use **Stages → Progress backup** to move it between browsers or builds. **Boss Rehearsal** does not modify campaign progress.

## Modes

- **Campaign**: clear districts in any order. Each clear restores something in later districts (see the Intercept Board).
- **Boss Rehearsal**: practise a boss without changing campaign progress.
- **Signal Laboratory**: try any recovered power and the 9 synergies with no stakes.
- **Boss Rush: Dead Frequency**: chain bosses with health and energy carried over.
- **Blackout**: New Game Plus after the Final Relay, with remixed enemies and an extra boss phase. It has its own save.
- **Archive**: lore, dossiers, transmissions, restoration notes, music and records.

## Build from source

```sh
python3 tools/build.py          # writes index.html from src/
python3 tools/build.py --check  # fails if index.html and src/ disagree
```

## Verify

```sh
python3 -m unittest discover -s tests -v
node tools/features.mjs index.html        # needs Node 22+ and Chrome/Chromium
node tools/playtest.mjs index.html campaign
```

See [EVIDENCE.md](EVIDENCE.md) for the release checks and what they cover.
