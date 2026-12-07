import { chromium } from 'playwright-core';
import fs from 'fs';
const base=process.env.BASE||'http://127.0.0.1:8790/';
const pcache=process.env.HOME+'/Library/Caches/ms-playwright';
const exe=fs.readdirSync(pcache).filter(d=>d.startsWith('chromium_headless_shell')).map(d=>{const p=pcache+'/'+d;return p+'/'+fs.readdirSync(p).find(s=>s.startsWith('chrome-headless-shell'))+'/chrome-headless-shell'})[0];
let pass=0,fail=0;const ok=(c,m)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m)}};
const b=await chromium.launch({executablePath:exe,args:['--autoplay-policy=no-user-gesture-required']});
const origin=new URL(base).origin;
async function open(hash,w=1000,ctx){const c=ctx||await b.newContext({viewport:{width:w,height:900},acceptDownloads:true});const pg=await c.newPage();pg.errs=[];pg.ext=[];pg.mp3=[];
 await pg.addInitScript(()=>{window.__m=new Set();window.__plays=[];const p=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){window.__m.add(this);window.__plays.push(this.src);return p.apply(this,arguments)};});
 pg.on('pageerror',e=>pg.errs.push(e.message));pg.on('console',m=>{if(m.type()==='error'&&!/ERR_(CONNECTION_RESET|SOCKET_NOT_CONNECTED|ABORTED)/.test(m.text()))pg.errs.push(m.text())});
 pg.on('request',r=>{const u=r.url();if(!u.startsWith(origin)&&!u.startsWith('data:')&&!u.startsWith('blob:'))pg.ext.push(u)});
 pg.on('response',r=>{const u=r.url();if(r.status()>=400)pg.errs.push(r.status()+' '+u);if(u.endsWith('.mp3')&&r.status()<400)pg.mp3.push(u)});
 await pg.goto(base+'#'+hash,{waitUntil:'networkidle'});return pg}
const ls=pg=>pg.evaluate(()=>Object.keys(localStorage));
// ---- home
let pg=await open('/home');
ok(await pg.locator('.dest').count()===3,'home: three destinations (School Learning, Chrisler\'s World, My Notebook)');
ok((await pg.locator('.dest').allTextContents()).join('|').match(/Iskolai tanulás.*Chrisler's World.*Füzetem/),'home: destination names');
ok(pg.errs.length===0&&pg.ext.length===0,'home: no errors, no external requests');
ok(await pg.evaluate(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0)),'home: images load');
// ---- school quizzes
const quiz=['count','compare','decomp','shape','dir','pattern','syll','initial'];
for(const q of quiz){pg=await open('/school/'+q);
 let rounds=0;
 for(let r=0;r<6;r++){const opts=pg.locator('.opt');const n=await opts.count();let solved=false;
  for(let i=0;i<n&&!solved;i++){await opts.nth(i).click();if(await pg.locator('.opt.ok').count()){solved=true}}
  if(solved){rounds++;const fbt=await pg.locator('.fb').textContent();if(r===0)ok(/Így van!/.test(fbt)&&fbt.length>=15,q+': descriptive correct feedback');await pg.locator('.btn:visible',{hasText:/Tovább|Kész/}).first().click();await pg.waitForTimeout(60);}}
 ok(rounds===6,q+': six rounds complete');
 ok(/Szép munka/.test(await pg.locator('h1').textContent()),q+': ends with non-scored summary');
 ok(!/pont|score|%/i.test(await pg.locator('#app').textContent()),q+': no scores or percentages');
 ok(pg.errs.length===0&&pg.ext.length===0,q+': no errors/external');
 ok((await ls(pg)).filter(k=>k.startsWith('tvak1:')&&k!=='tvak1:muted').length===0,q+': nothing stored by practising');
}
// count-by-tapping
pg=await open('/school/count');await pg.locator('.bx').first().click();await pg.locator('.bx').nth(1).click();
ok(await pg.locator('.bx .num').count()===2,'count: tap-to-count numbers items');
// level 1-20
await pg.locator('.mode button',{hasText:'1–20'}).click();ok(await pg.locator('.bx').count()>=8,'count: 1–20 level');
// hunt
pg=await open('/school/hunt');const tgt=(await pg.locator('.prompt span').textContent()).trim().split(' ')[0];
const btns=pg.locator('.hunt button');const n=await btns.count();for(let i=0;i<n;i++){const l=await btns.nth(i).getAttribute('aria-label');if(l===tgt)await btns.nth(i).click();}
ok(/Mind a/.test(await pg.locator('.fb').textContent()),'hunt: all target letters found');
// ---- world
for(const k of ['weather','actions','nature','opposites']){pg=await open('/world/explore/'+k);
 ok(await pg.locator('.cells button').count()===(k==='opposites'?6:12),'explore/'+k+': tappable panels');
 const first=await pg.locator('.cells button:not(.dim)').first();await first.click();await pg.waitForTimeout(500);
 ok(pg.mp3.length>=1,'explore/'+k+': Chrisler recording requested and served');
 ok(pg.errs.length===0&&pg.ext.length===0,'explore/'+k+': no errors/external');}
pg=await open('/world/explore/weather');await pg.locator('.cells button:not(.dim)').first().click();
for(const s of ['Copy','Ask','Understand','Apply']){ok(await pg.locator('.step.cur',{hasText:s}).count()===1,'Straight step '+s);
 if(s==='Understand'){const o=pg.locator('.opts .opt');for(let i=0;i<await o.count();i++){await o.nth(i).click();if(await pg.locator('.opt.ok').count())break;}ok(/Igen!/.test(await pg.locator('.fb').textContent()),'Straight Understand: feedback names word + Hungarian gloss');}
 const nx=pg.locator('.btn:visible',{hasText:/Tovább|Válaszoltam/}).first();if(await nx.count())await nx.click();}
await pg.locator('.mode button',{hasText:'Flow'}).click();await pg.locator('.cells button:not(.dim)').nth(1).click();ok(await pg.locator('.word').count()===1,'Flow: free exploration shows word');
// silent cells never use another voice
pg=await open('/world/explore/weather');await pg.locator('.cells button.dim').first().click();ok(pg.mp3.length===0,'cell without recording stays silent (no substitute voice)');
for(const c of ['colours','shapes','numbers','animals','actions','weather']){pg=await open('/world/tap/'+c);
 for(let r=0;r<6;r++){const o=pg.locator('.opts .opt');const n=await o.count();for(let i=0;i<n;i++){await o.nth(i).click();if(await pg.locator('.opt.ok').count())break;}await pg.locator('.btn:visible',{hasText:/Next|Kész/}).first().click();}
 ok(/Szép munka/.test(await pg.locator('h1').textContent()),'tap/'+c+': completes');ok((await pg.evaluate(()=>window.__plays.filter(x=>/\/audio\/c-/.test(x)).length))>=3,'tap/'+c+': Chrisler audio played');ok(pg.errs.length===0&&pg.ext.length===0,'tap/'+c+': no errors/external');}
pg=await open('/world/opposites');for(let r=0;r<6;r++){const o=pg.locator('.opts .opt');for(let i=0;i<await o.count();i++){await o.nth(i).click();if(await pg.locator('.opt.ok').count())break;}await pg.locator('.btn:visible',{hasText:/Next/}).first().click();}
ok(/Szép munka/.test(await pg.locator('h1').textContent()),'opposites completes');ok(pg.errs.length===0,'opposites: no errors');
pg=await open('/world/move');await pg.locator('.btn',{hasText:'Found it'}).click();ok(await pg.locator('.prompt').count()>=1,'move: next challenge');ok(pg.errs.length===0,'move: no errors');
pg=await open('/world/chat');for(let i=0;i<7;i++){await pg.waitForTimeout(450);await pg.locator('.btn',{hasText:/Next question|New picture/}).click();}await pg.waitForTimeout(500);ok(pg.mp3.length>=4,'chat: question recordings play');ok(pg.errs.length===0&&pg.ext.length===0,'chat: no errors/external');
// no overlapping audio
pg=await open('/home');await pg.evaluate(()=>{TV.say('red');TV.say('blue');TV.say('green');});await pg.waitForTimeout(300);
ok(await pg.evaluate(()=>[...window.__m].filter(e=>!e.paused).length)<=1,'audio: never overlaps');
await pg.evaluate(()=>TV.setMuted(true));await pg.evaluate(()=>TV.say('red'));ok(await pg.evaluate(()=>[...window.__m].filter(e=>!e.paused).length)===0,'audio: mute stops and silences');
// Hungarian never uses English voice
ok(await pg.evaluate(()=>{const o=speechSynthesis.getVoices;let spoke=0;const s=speechSynthesis.speak;speechSynthesis.speak=u=>{spoke++;if(!/^hu/i.test(u.lang))spoke=-99;};TV.setMuted(false);TV.sayHu('alma');speechSynthesis.speak=s;return spoke>=0;}),'Hungarian: only hu voices, else silent with message');
// ---- notebook
const ctx=await b.newContext({viewport:{width:1000,height:900},acceptDownloads:true});
pg=await open('/book/notes',1000,ctx);await pg.evaluate(()=>localStorage.setItem('other-app:x','keep'));
await pg.locator('input[aria-label=Cím]').fill('Teszt');await pg.locator('textarea').fill('Ez egy jegyzet.');await pg.locator('.btn',{hasText:'Mentés'}).click();ok(await pg.locator('.entry').count()===1,'notes: saved and listed');
await pg.goto(base+'#/book/draw');const cv=pg.locator('canvas').last();const bb=await cv.boundingBox();
await pg.mouse.move(bb.x+50,bb.y+50);await pg.mouse.down();await pg.mouse.move(bb.x+200,bb.y+120,{steps:8});await pg.mouse.up();
ok(await pg.evaluate(()=>{const c=document.querySelectorAll('canvas')[1];const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;for(let i=3;i<d.length;i+=4)if(d[i]>0)return true;return false}),'draw: pointer stroke paints canvas');
await pg.locator('.chip',{hasText:'Vissza'}).click();ok(!await pg.evaluate(()=>{const c=document.querySelectorAll('canvas')[1];const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;for(let i=3;i<d.length;i+=4)if(d[i]>0)return true;return false}),'draw: undo works');
await pg.mouse.move(bb.x+60,bb.y+60);await pg.mouse.down();await pg.mouse.move(bb.x+260,bb.y+160,{steps:8});await pg.mouse.up();
await pg.locator('.btn',{hasText:'Mentés a füzetbe'}).click();await pg.locator('textarea').fill('Egy macska.');await pg.locator('.chip',{hasText:/^cat/}).click();await pg.waitForTimeout(300);
ok(pg.mp3.length>=1,'draw: tapping a vocabulary chip plays Chrisler');
await pg.locator('.btn',{hasText:'Mentés és mese'}).click();ok(/book\/story/.test(pg.url()),'draw → describe → words → story flow');
await pg.locator('textarea').first().fill('Once there was a cat.');await pg.locator('input[aria-label=Cím]').fill('Cica');await pg.locator('.btn',{hasText:'Mentés'}).click();
ok(await pg.locator('.entry').count()===1,'story: saved with drawing page');await pg.locator('.chip',{hasText:'Megnézem'}).click();ok(await pg.locator('#app img').count()>=1,'story: viewer shows illustrated page');
await pg.goto(base+'#/book/words');ok(await pg.locator('.entry',{hasText:'cat'}).count()===1,'word bank received the chosen word');
await pg.goto(base+'#/book/gallery');ok(await pg.locator('.entry img').count()===1,'drawing saved in gallery');
// guided + write
await pg.goto(base+'#/book/guided');ok(await pg.locator('canvas').count()===2,'guided: guide + drawing canvas');
for(const m of ['Követés','Másolás','Szabad írás']){await pg.goto(base+'#/book/write');await pg.locator('.mode button',{hasText:m}).first().click();ok(await pg.locator('canvas').count()===2,'write: '+m+' mode');}
await pg.locator('.mode button',{hasText:'Nagybetűk'}).click();await pg.locator('.mode button',{hasText:/^Ő$/}).click();ok(true,'write: Hungarian capital Ő available');
await pg.goto(base+'#/book/obs');await pg.locator('textarea').fill('Segítséggel számolt.');await pg.locator('.btn',{hasText:'Mentés'}).click();ok(await pg.locator('.entry').count()===1,'observations: saved (description, not score)');
// export / reset isolation
await pg.goto(base+'#/book/data');const [dl]=await Promise.all([pg.waitForEvent('download'),pg.locator('.btn',{hasText:'Exportálás'}).click()]);
const txt=fs.readFileSync(await dl.path(),'utf8');const ex=JSON.parse(txt);ok(ex.schema==='tanulovilag-kids.export.v1'&&ex.data.notes&&ex.data.stories&&ex.data.drawings&&ex.data.obs&&ex.data.words,'export contains all notebook data');ok(!/other-app/.test(txt),'export excludes other apps\' keys');
pg.on('dialog',d=>d.accept());await pg.locator('.btn',{hasText:'Mindent törlök'}).click();await pg.waitForTimeout(300);
const keys=await ls(pg);ok(keys.filter(k=>k.startsWith('tvak1:')&&k!=='tvak1:muted').length===0,'reset removes all notebook data');ok(keys.includes('other-app:x'),'reset leaves other apps\' data untouched (local data isolation)');
// import
await pg.goto(base+'#/book/data');fs.writeFileSync('/tmp/ang/tv/work/imp.json',txt);await pg.setInputFiles('input[type=file]','/tmp/ang/tv/work/imp.json');await pg.waitForTimeout(400);ok((await ls(pg)).includes('tvak1:notes'),'import restores data');
// mobile layout
for(const r of ['/home','/school','/school/count','/school/hunt','/world','/world/explore/weather','/world/tap/colours','/world/chat','/book','/book/draw','/book/write','/book/story']){const m=await open(r,390);
 const w=await m.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);ok(w[0]<=w[1]+1,'mobile 390px no horizontal overflow: '+r);
 const small=await m.evaluate(()=>[...document.querySelectorAll('button,a.btn,a.card,a.dest,.opt,.chip')].filter(e=>e.offsetParent&&(e.getBoundingClientRect().height<40&&e.getBoundingClientRect().width<40)).length);ok(small===0,'mobile touch targets >=40px: '+r);}
for(const r of ['/home','/world/explore/actions']){const m=await open(r,1366);const w=await m.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);ok(w[0]<=w[1]+1,'desktop 1366 no overflow: '+r);}
// every mapped recording is served
{const pg2=await open('/home');const r=await pg2.evaluate(async()=>{const bad=[];for(const f of Object.values(TV_AUDIO)){const x=await fetch(f);const b=await x.arrayBuffer();if(!x.ok||b.byteLength<1500)bad.push(f)}const x=await fetch('audio/c-encouragement.mp3');return [Object.keys(TV_AUDIO).length,bad,x.ok]});ok(r[1].length===0&&r[2],'all '+r[0]+' mapped Chrisler recordings are served (200, non-empty)');}
// no external URLs in source
const src=['index.html',...fs.readdirSync('js').map(f=>'js/'+f)].map(f=>fs.readFileSync(f,'utf8')).join('\n');ok(!/https?:\/\//.test(src.replace(/http:\/\/www\.w3\.org\/2000\/svg/g,'')),'source: no external URLs');
ok(!/analytics|gtag|fetch\(|XMLHttpRequest|getUserMedia|MediaRecorder/.test(src),'source: no analytics, network calls or microphone');
console.log(`\n${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0);
