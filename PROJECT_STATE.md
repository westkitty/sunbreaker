# Sunbreaker project state

- Current edition: **Corona · Dead Channel upgrade** (ruleset `dc2`, save schema 2).
- The playable, self-contained distribution is still the repository's root `index.html`. It's now generated from `src/` with `python3 tools/build.py`; `--check` confirms the two agree.
- The GitHub Pages workflow is unchanged. The validate workflow adds the build check, browser feature checks and the full-campaign pilot playtest.
- The original template CSS and JavaScript (`app.js`, `styles.css`) are kept for the existing deployment file list. The game doesn't use them.
- Not covered by automated checks: real phones, real gamepads, audible music, and game feel. See [docs/UPGRADE_LEDGER.md](docs/UPGRADE_LEDGER.md).
