/* Tanulóvilág × Angolon Kids — core: helpers, single-channel audio, local storage. No network, no accounts, no tracking. */
(function(){
const TV = window.TV = { version:'pilot-0.1-2026-12-07', routes:{}, last:null };
const $ = TV.$ = (s, r) => (r||document).querySelector(s);
TV.h = function(tag, attrs, ...kids){
  const e = document.createElement(tag);
  for (const [k,v] of Object.entries(attrs||{})){
    if (v==null || v===false) continue;
    if (k==='class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k==='html') e.innerHTML = v; else if (k==='style' && typeof v==='object') Object.assign(e.style, v); else e.setAttribute(k, v===true?'':v);
  }
  for (const c of kids.flat(9)) if (c!=null && c!==false) e.append(c.nodeType?c:document.createTextNode(c));
  return e;
};
const h = TV.h;
TV.shuffle = a => { a=a.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };
TV.rnd = (a,b) => a + Math.floor(Math.random()*(b-a+1));
TV.pick = a => a[Math.floor(Math.random()*a.length)];
TV.toast = function(t){ const el=$('#toast'); el.textContent=t; el.classList.add('on'); clearTimeout(TV._tt); TV._tt=setTimeout(()=>el.classList.remove('on'),3200); };

/* ---------- storage (device only; unique prefix) ---------- */
const P='tvak1:';
TV.store = {
  get(k,d){ try{ const v=localStorage.getItem(P+k); return v==null?d:JSON.parse(v);}catch(e){return d;} },
  set(k,v){ try{ localStorage.setItem(P+k, JSON.stringify(v)); return true; }catch(e){ TV.toast('Nincs több hely az eszközön. Exportálj, majd törölj régi elemeket.'); return false; } },
  keys(){ const o=[]; for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i); if(k.startsWith(P)) o.push(k);} return o; },
  exportAll(){ const o={schema:'tanulovilag-kids.export.v1',version:TV.version,exported:new Date().toISOString(),data:{}}; TV.store.keys().forEach(k=>o.data[k.slice(P.length)]=JSON.parse(localStorage.getItem(k))); return o; },
  importAll(o){ if(!o||o.schema!=='tanulovilag-kids.export.v1') throw new Error('Nem ilyen mentés'); Object.entries(o.data).forEach(([k,v])=>TV.store.set(k,v)); },
  reset(){ TV.store.keys().forEach(k=>localStorage.removeItem(k)); }
};

/* ---------- audio: ONE channel, never overlapping; Chrisler recordings only for English ---------- */
const A = new Audio(); A.preload='auto'; let segEnd=null, segTimer=null;
TV.muted = TV.store.get('muted', false);
TV.stopAudio = function(){ try{A.pause();}catch(e){} segEnd=null; clearInterval(segTimer); if(window.speechSynthesis) speechSynthesis.cancel(); };
TV.hasClip = t => !!(window.TV_AUDIO && window.TV_AUDIO[String(t).trim().toLowerCase()]);
TV.say = function(text, opts){            // English: exact approved Chrisler clip, else silent (never a substitute voice)
  const key = String(text).trim().toLowerCase(); const f = window.TV_AUDIO && window.TV_AUDIO[key];
  TV.last = {kind:'en', text};
  if (!f) return false; if (TV.muted) return true;
  TV.stopAudio(); A.src = f; A.currentTime = 0; A.play().catch(()=>{}); if(opts&&opts.done) A.onended = opts.done; else A.onended=null; return true;
};
TV.sayEnc = function(i){                  // timed segment of the authentic encouragement recording
  const s = window.TV_SEG && window.TV_SEG['enc'+i]; if(!s||TV.muted) return false; TV.last={kind:'enc',i};
  TV.stopAudio(); A.src=s.file; const go=()=>{A.currentTime=s.t0; A.play().catch(()=>{}); clearInterval(segTimer); segTimer=setInterval(()=>{ if(A.currentTime>=s.t1-0.03){A.pause();clearInterval(segTimer);} },40); };
  if(A.readyState>=1) go(); else A.addEventListener('loadedmetadata',go,{once:true}); return true;
};
TV.sayHu = function(text){                // Hungarian: only an explicit hu voice on the device; never an English fallback
  TV.last = {kind:'hu', text}; if(TV.muted) return;
  if(!('speechSynthesis' in window)){ TV.toast('Ezen az eszközön nincs felolvasás.'); return; }
  const v = speechSynthesis.getVoices().find(v=>/^hu([-_]|$)/i.test(v.lang));
  if(!v){ TV.toast('Nincs magyar hang ezen az eszközön – olvasd fel te, vagy kérd a felnőttet.'); return; }
  TV.stopAudio(); const u=new SpeechSynthesisUtterance(text); u.voice=v; u.lang=v.lang; u.rate=.85; speechSynthesis.speak(u);
};
TV.replay = function(){ const l=TV.last; if(!l) return; if(l.kind==='en') TV.say(l.text); else if(l.kind==='hu') TV.sayHu(l.text); else if(l.kind==='enc') TV.sayEnc(l.i); };
TV.setMuted = function(m){ TV.muted=m; TV.store.set('muted',m); if(m) TV.stopAudio(); const b=$('#mute'); if(b){ b.textContent=m?'🔇':'🔊'; b.setAttribute('aria-pressed',String(m)); } };
if(window.speechSynthesis) speechSynthesis.getVoices();

/* ---------- small shared pieces ---------- */
TV.progressDots = (n,cur) => h('div',{class:'progress','aria-label':`${cur+1}. feladat / ${n}`}, Array.from({length:n},(_,i)=>h('span',{class:'dot'+(i<cur?' on':'')+(i===cur?' cur':'')})));
TV.speakBtn = (text, lang) => h('button',{class:'ib',type:'button','aria-label':'Hallgasd meg',onclick:()=> lang==='hu'?TV.sayHu(text):TV.say(text)},'🔊');
TV.put = (el,...k) => { el.replaceChildren(...k.flat(9).filter(x=>x!=null&&x!==false).map(x=>x.nodeType?x:document.createTextNode(String(x)))); return el; };
TV.mount = function(el){ const a=$('#app'); a.replaceChildren(el); window.scrollTo(0,0); };
TV.svg = (inner, vb='0 0 60 60') => { const s=document.createElementNS('http://www.w3.org/2000/svg','svg'); s.setAttribute('viewBox',vb); s.setAttribute('aria-hidden','true'); s.innerHTML=inner; return s; };
TV.HU_GLOSS = {red:'piros',blue:'kék',green:'zöld',yellow:'sárga',orange:'narancssárga',purple:'lila',pink:'rózsaszín',black:'fekete',white:'fehér',brown:'barna',
 circle:'kör',square:'négyzet',triangle:'háromszög',rectangle:'téglalap',star:'csillag',heart:'szív',
 one:'egy',two:'kettő',three:'három',four:'négy',five:'öt',six:'hat',seven:'hét',eight:'nyolc',nine:'kilenc',ten:'tíz',
 cat:'macska',dog:'kutya',bird:'madár',fish:'hal',horse:'ló',cow:'tehén',rabbit:'nyúl',frog:'béka',duck:'kacsa',pig:'malac',sheep:'bárány',lion:'oroszlán',elephant:'elefánt',monkey:'majom',mouse:'egér',bear:'medve',
 run:'fut',jump:'ugrik',walk:'sétál',swim:'úszik',sit:'ül',stand:'áll',sleep:'alszik',eat:'eszik',drink:'iszik',read:'olvas',write:'ír',cook:'főz',
 big:'nagy',small:'kicsi',heavy:'nehéz',light:'könnyű',clean:'tiszta',dirty:'piszkos',full:'tele',empty:'üres',hot:'forró',cold:'hideg',near:'közel',far:'messze',open:'nyitott',closed:'zárt',fast:'gyors',slow:'lassú',up:'fel',down:'le',tall:'magas',short:'alacsony',wet:'nedves',dry:'száraz',old:'régi',new:'új',happy:'boldog',sad:'szomorú',
 sunny:'napos',cloudy:'felhős',rainy:'esős',snowy:'havas',windy:'szeles',fog:'köd',storm:'vihar',rainbow:'szivárvány',mountain:'hegy',lake:'tó',beach:'part',forest:'erdő',apple:'alma'};
})();
