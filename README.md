# Sunbreaker: Dead Channel

**Corona Edition** is an offline action platformer. Restore 20 districts, take each boss's power, then face the Final Relay. Pick any available district, rehearse bosses without advancing the campaign, or race a saved ghost of your own clean clear.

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
| Fullscreen | F or the Fullscreen button | Fullscreen button |
| Pause | Esc (outside fullscreen) or the Pause button | Pause button |

Shots travel in the direction the runner faces. If native fullscreen is unavailable, the game expands to fill the browser viewport.

The game keeps progress in browser storage where available. Use **Stages → Progress backup** to move it between browsers or builds. **Boss Rehearsal** does not modify campaign progress.

## Verify

```sh
python3 -m unittest discover -s tests -v
```

See [EVIDENCE.md](EVIDENCE.md) for the release checks and what they cover.
