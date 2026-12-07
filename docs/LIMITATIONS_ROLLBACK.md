# Remaining limitations

1. **Hungarian audio:** no Hungarian recordings exist. Read-aloud buttons use an explicit hu-HU device voice if the device has one, otherwise show a message. Hungarian phonics (syllables, first sounds) are therefore visual, and short/long sound tasks are not included. Needs native Hungarian recordings or an approved Hungarian voice, verified by a native speaker.
2. **Chrisler coverage:** 128 English words/prompts + 4 encouragement segments. Missing clips: "far", "closed" (shown silently), icy, frosty, hail, and spoken praise phrases ("Well done"). A later pass can generate them with the approved Voice A pipeline; this pilot generated nothing.
3. **Hungarian wording** has not been reviewed by a native-speaking teacher.
4. **Handwriting models** are a generic typeface, not official school letterforms.
5. **Curriculum map is proposed coverage.** Nothing is verified against a specific school's sequence.
6. **Local data isolation:** GitHub Pages serves all of `cmbelluzzi-debug.github.io` from one origin, so other apps on that origin could technically read `tvak1:*` keys (and this app never reads theirs). A custom domain per app would give true isolation.
7. **Storage:** localStorage ~5 MB; about 40 drawings. A warning appears when the device refuses a save. Clearing the browser's site data deletes the notebook: export first.
8. **No offline mode / PWA** in this pilot (no service worker) to avoid caching surprises.
9. **Bobül adventures** not included: canon, likeness and map rights need Chris's decisions.
10. **Not yet tested on a physical iPhone/iPad** (audio unlock, touch drawing, hu voice): automated tests use headless Chromium only.
11. Illustrations used: 4 of the 57 (AI-IB-28, 29, 35, 36). No Chrisler portrait; Cinny Mini is the guide.

# Rollback
- **Take the pilot offline:** GitHub → repository → Settings → Pages → Unpublish, or `gh api -X DELETE repos/<owner>/<repo>/pages`.
- **Roll back a version:** `git revert <commit>` or reset Pages to the tagged commit `pilot-0.1`.
- **Delete entirely:** `gh repo delete <owner>/<repo>`.
- Nothing else was changed: production Angolon sites, the assessment system, the older `tanulovilag` repo and the source archives are untouched. The local source copy remains at `~/angolon-workspace/tanulovilag-kids` and in Drive.
