# Corona release evidence

Playable artifact: `index.html` (SHA-256 `e06f6bba625978e7a2e4d13db17cb506086247232dc6545df3b39a0c2880507d`).

- Offline Chromium checks exercised mouse taps, held charges, release off the playfield, overlapping mouse/keyboard input, and charge cancellation on pause.
- Native fullscreen, viewport-expanded fallback, and portrait and landscape touch layouts were checked in Chromium with mobile emulation. Physical-phone fullscreen was not tested.
- In deterministic browser fixtures, Corona matched Aurora across 5,100 gameplay ticks. All 21 arenas and all 20 powers were exercised. A first-boss clean controller clear recorded a pace ghost that survived reload; import, rehearsal isolation, and invalid finale unlock checks passed.
- The included stdlib test suite validates distribution structure, controls markup, and repository workflows. The browser checks above were run separately and are not part of that CI suite.
