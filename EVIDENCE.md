# Dead Channel upgrade evidence

Playable artifact: `index.html` (SHA-256 `7b1b003938a6d29fc68dee21705c73671f1dd11014824ed39852740043f9174b`), generated from `src/` by `python3 tools/build.py`.

All checks below ran in headless Chrome with networking disabled.

- `node tools/features.mjs`: 31 of 31 checks pass. They cover save migration, district validation, restoration, synergies, arenas, mastery routes, the wheel, the gamepad mock, settings, music, ranks, mode isolation, the Laboratory, Boss Rush, Blackout, the map, the archive, the finale, feedback, backups, ghosts, offline boot and a 390x844 mobile layout. Results: `evidence/features/features.json`.
- `node tools/playtest.mjs`: the scripted pilot clears all 21 districts, including every boss phase, in both Campaign and Blackout. Results: `evidence/playtest/`.
- `python3 -m unittest discover -s tests -v`: 8 OK, 1 skipped (needs Ruby YAML).
- Performance before and after: `evidence/perf/`, summarised in [docs/UPGRADE_LEDGER.md](docs/UPGRADE_LEDGER.md).
- Not tested: real touch devices, real gamepads, audible audio, and the deployed Pages build.

---

## Corona release evidence

Playable artifact: `index.html` (SHA-256 `e06f6bba625978e7a2e4d13db17cb506086247232dc6545df3b39a0c2880507d`).

- Offline Chromium checks exercised mouse taps, held charges, release off the playfield, overlapping mouse/keyboard input, and charge cancellation on pause.
- Native fullscreen, viewport-expanded fallback, and portrait and landscape touch layouts were checked in Chromium with mobile emulation. Physical-phone fullscreen was not tested.
- In deterministic browser fixtures, Corona matched Aurora across 5,100 gameplay ticks. All 21 arenas and all 20 powers were exercised. A first-boss clean controller clear recorded a pace ghost that survived reload; import, rehearsal isolation, and invalid finale unlock checks passed.
- The included stdlib test suite validates distribution structure, controls markup, and repository workflows. The browser checks above were run separately and are not part of that CI suite.
