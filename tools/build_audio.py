#!/usr/bin/env python3
"""Reuse existing Chrisler recordings only. Copies the clips the pilot needs and writes data/audio-map.js + docs/AUDIO_COVERAGE.md.
Source: Angolon site audio (Chrisler authentic + Voice A educational set). No new audio is generated."""
import json, os, re, shutil, sys, hashlib
SRC = os.path.expanduser('~/angolon-workspace/angolon-source/site/audio/chrisler')
OUT = os.path.join(os.path.dirname(__file__), '..')
idx = json.load(open('/tmp/ang/tv/work/chrisler_idx.json'))
W = {
 'colours': 'red blue green yellow orange purple pink black white brown gray gold silver'.split(),
 'shapes': 'circle square triangle rectangle star heart oval diamond'.split(),
 'numbers': 'one two three four five six seven eight nine ten eleven twelve twenty'.split(),
 'animals': 'cat dog bird fish horse cow rabbit frog duck pig sheep lion elephant monkey mouse bear'.split(),
 'actions': 'run jump walk swim sit stand sleep eat drink read write cook'.split(),
 'opposites': 'big small heavy light clean dirty full empty hot cold open fast slow up down near tall short wet dry old new happy sad'.split(),
 'weather': 'sunny cloudy rainy snowy windy fog storm rainbow'.split(),
 'nature': 'mountain lake beach forest'.split(),
 'words': 'apple draw drawing picture point look listen colour opposite again cloud rain snow wind sun'.split(),
}
PHRASES = ['what is this?','listen and repeat.','repeat after me.','what is your favorite color?','what is your favorite animal?',
 'what is happening in this picture?','how many things are there?','say it again, please.','say what it is.','what color is the object?',
 'touch something red.','create a story based on the picture.','what is your name?','touch your nose.','tap happy.','point to the window.']
os.makedirs(OUT+'/audio', exist_ok=True)
amap = {}; rows = []; miss = []
def add(key, group):
    k = key.lower()
    f = idx.get(k) or idx.get(k + '.')
    if not f: miss.append((group, key)); return
    src = os.path.join(SRC, f)
    h = hashlib.sha1(k.encode()).hexdigest()[:8]
    name = 'c-' + re.sub(r'[^a-z0-9]+', '-', k)[:24].strip('-') + '-' + h + '.mp3'
    shutil.copyfile(src, os.path.join(OUT, 'audio', name))
    amap[k] = 'audio/' + name
    rows.append((group, key, f, hashlib.sha256(open(src, 'rb').read()).hexdigest()[:12], 'authentic' if '/authentic' in f or 'authentic' in f else 'Voice A / Chrisler educational set'))
for g, ws in W.items():
    for w in ws: add(w, g)
for p in PHRASES: add(p, 'prompts')
# encouragement: authentic recording, played by timing cues (no new audio)
enc_src = SRC + '/encouragement-authentic-v1.mp3'
shutil.copyfile(enc_src, OUT + '/audio/c-encouragement.mp3')
cues = json.load(open(SRC + '/encouragement-authentic-v1.timing.json'))['cues']
seg = {'enc' + str(i + 1): {'file': 'audio/c-encouragement.mp3', 't0': c['t0'], 't1': c['t1'], 'text': c['text']} for i, c in enumerate(cues)}
open(OUT + '/data/audio-map.js', 'w').write('window.TV_AUDIO=' + json.dumps(amap, ensure_ascii=False) + ';window.TV_SEG=' + json.dumps(seg, ensure_ascii=False) + ';\n')
md = ['# Chrisler voice coverage (R01 pilot)', '', f'Reused recordings: **{len(amap)}** unique English clips + {len(seg)} timed segments of the authentic encouragement recording. No new audio generated; no other voice substituted; no browser English voice used.', '',
      '| Group | Text | Source clip | sha256 (12) | Voice set |', '|---|---|---|---|---|']
md += [f'| {a} | {b} | {c} | {d} | {e} |' for a, b, c, d, e in rows]
md += ['', '## Not recorded yet (text shown, no sound; nothing is substituted)', '', *[f'- {g}: {k}' for g, k in miss]]
md += ['', '## Hungarian', 'No Hungarian Chrisler recordings exist. Hungarian prompts are text plus an optional speaker button that uses an explicit hu-HU device voice only if the device has one; it never falls back to an English voice. Hungarian phonics need native recordings (see limitations).']
open(OUT + '/docs/AUDIO_COVERAGE.md', 'w').write('\n'.join(md) + '\n')
print(len(amap), 'clips;', len(miss), 'missing:', miss)
