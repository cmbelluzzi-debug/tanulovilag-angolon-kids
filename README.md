# Tanulóvilág × Angolon Kids — pilot-0.1 (2026-12-07)

An isolated, private-by-design children's learning pilot: **School Learning** (original Hungarian activities), **Chrisler's World** (introductory English in Chrisler's own recorded voice, Straight and Flow) and **My Notebook** (notes, drawing, guided drawing, handwriting, word bank, stories, adult observations). Static files only: no login, no backend, no analytics, no microphone, no external requests. Notes and drawings stay on the device (localStorage keys start `tvak1:`).

Not an official textbook; no endorsement by or affiliation with Hungarian educational authorities. Not the production Angolon website; it does not touch the assessment system.

## Run locally
`python3 -m http.server 8790` in this folder, then open `http://127.0.0.1:8790/`.

## Structure
`index.html` · `css/app.css` · `js/{core,school,world,notebook,main}.js` · `data/audio-map.js` (generated) · `audio/` (reused Chrisler clips) · `img/` · `docs/` · `tests/pilot_test.mjs` (Playwright; `BASE=<url> node pilot_test.mjs`) · `tools/build_audio.py` (reuses recordings; needs the private Angolon site checkout).

## Rules built in
- One audio channel; replay and mute; English speech only from existing Chrisler recordings, silent otherwise.
- Hungarian read-aloud only through an explicit hu-HU device voice (never an English fallback); otherwise a message is shown.
- Practice awards no points, scores or mastery; feedback is descriptive. Adult observations are descriptions, not levels.
- Export / import / reset in Notebook → Mentés és törlés.

## Docs
`docs/CURRICULUM_ALIGNMENT.md` · `docs/ORIGINALITY_AUDIT.md` · `docs/AUDIO_COVERAGE.md` · `docs/LIMITATIONS_ROLLBACK.md`
