/* Chrisler's World — introductory English. Every spoken English item is an existing Chrisler recording; if a clip does not exist the item is shown silently. */
(function(){
const {h,$,rnd,pick,shuffle,svg,mount,say} = TV;
const GL = TV.HU_GLOSS;
const COLORS = {red:'#e0545a',blue:'#3b82d9',green:'#4caf50',yellow:'#f4c20d',orange:'#f08a24',purple:'#7a5cd6',pink:'#f5a3c7',black:'#222',white:'#fff',brown:'#8a5a2b'};
const SH = {circle:'<circle cx="30" cy="30" r="22" fill="#3b82d9"/>',square:'<rect x="9" y="9" width="42" height="42" fill="#e0545a"/>',triangle:'<path d="M30 7L54 52H6z" fill="#4caf50"/>',rectangle:'<rect x="4" y="16" width="52" height="28" fill="#f08a24"/>',star:'<path d="M30 6l7 15 16 2-12 11 3 16-14-8-14 8 3-16L7 23l16-2z" fill="#f4c20d" stroke="#b58a00" stroke-width="1.5"/>',heart:'<path d="M30 52C8 36 6 18 18 13c6-2 10 1 12 6 2-5 6-8 12-6 12 5 10 23-12 39z" fill="#e0545a"/>'};
const EMO = {cat:'🐱',dog:'🐶',bird:'🐦',fish:'🐟',horse:'🐴',cow:'🐮',rabbit:'🐰',frog:'🐸',duck:'🦆',pig:'🐷',sheep:'🐑',lion:'🦁',elephant:'🐘',monkey:'🐵',mouse:'🐭',bear:'🐻'};
const NUMS = ['one','two','three','four','five','six','seven','eight','nine','ten'];
const PICS = {
  weather:{id:'AI-IB-36',title:'Weather',ic:'☀️',cols:4,rows:3,cells:['sunny','cloudy','rainy','snowy','windy','fog','storm',null,'hot',null,null,'rainbow']},
  actions:{id:'AI-IB-29',title:'Actions',ic:'🏃',cols:4,rows:3,cells:['walk','run','jump','swim','sit','stand','sleep','eat','drink','read','write','cook']},
  nature:{id:'AI-IB-35',title:'Nature',ic:'🏔️',cols:4,rows:3,cells:['mountain',null,'forest',null,'lake',null,'beach',null,null,null,null,null]},
  opposites:{id:'AI-IB-28',title:'Opposites',ic:'↔️',cols:2,rows:3,pairs:[['near','far'],['big','small'],['heavy','light'],['clean','dirty'],['full','empty'],['open','closed']]}
};
const crop = (p,i) => { const c=PICS[p].cols, r=PICS[p].rows, x=i%c, y=Math.floor(i/c); return h('div',{class:'crop',role:'img','aria-label':PICS[p].cells[i]||'picture',style:{backgroundImage:`url(img/${PICS[p].id}.jpg)`,backgroundSize:`${c*100}% ${r*100}%`,backgroundPosition:`${c>1?x/(c-1)*100:0}% ${r>1?y/(r-1)*100:0}%`,aspectRatio:c===2?'2.25':'1.125'}}); };
const numEl = n => { const d=[]; for(let i=0;i<n;i++) d.push(`<circle cx="${10+(i%5)*20}" cy="${12+Math.floor(i/5)*20}" r="8" fill="#e0545a"/>`); const s=svg(d.join(''),'0 0 102 44'); s.style.width='100%'; s.style.height='auto'; return h('div',{style:{padding:'4px 8px'}},s); };

/* ---- hub ---- */
const HUB = [
  ['explore','🖼️','Picture Explorer','Képek felfedezése – érintsd meg, hallgasd meg. Lépésről lépésre (Straight) vagy szabadon (Flow).'],
  ['tap','👂','Listen & Tap','Hallgasd meg a szót, és koppints a jó képre.'],
  ['opposites','↔️','Opposites','Keresd meg az ellentétét!'],
  ['move','🤸','Touch & Move','Mozgásos kihívások Chrisler hangjával.'],
  ['chat','💬','Picture Chat','Kérdések egy képről, beszélgetés. Utána rajzolhatsz és mesét írhatsz.']
];
TV.routes.world = function(){
  mount(h('div',null,
    h('div',{class:'mini-say'},h('img',{src:'img/cinny-mini.png',alt:'Cinny Mini integet'}),h('p',null,'Szia! Itt angolul játszunk. Hallgasd meg Chrislert, mondd utána, és ha kedved van, rajzolj!')),
    h('h1',null,"🌍 Chrisler's World"),h('div',{class:'grid'},HUB.map(x=>h('a',{class:'card',href:'#/world/'+x[0]},h('span',{class:'ic'},x[1]),h('b',null,x[2]),h('span',null,x[3])))),
    h('div',{class:'note'},'A hang Chrisler saját, korábban rögzített hangja. Ha egy szóhoz még nincs felvétel, azt némán mutatjuk – nem helyettesítjük másik hanggal.')));
};

/* ---- Picture Explorer ---- */
TV.routes['world/explore'] = function(){
  const root=h('div'); mount(root);
  function menu(){ TV.put(root,h('h1',null,'🖼️ Picture Explorer'),h('p',{class:'lead'},'Válassz egy képet!'),h('div',{class:'grid'},Object.entries(PICS).map(([k,p])=>h('a',{class:'card',href:'#/world/explore/'+k},h('img',{src:`img/${p.id}.jpg`,alt:p.title,style:{width:'100%',borderRadius:'12px'}}),h('b',null,p.ic+' '+p.title)))),
    h('div',{class:'note'},'Képek: Angolon eredeti illusztrációk (AI-IB-28, 29, 35, 36).')); }
  menu();
};
Object.keys(PICS).forEach(k=>{ TV.routes['world/explore/'+k]=()=>explorer(k); });
function explorer(k){
  const P=PICS[k]; const root=h('div'); mount(root); let mode='straight', sel=null, step=0;
  const info=h('div',{class:'panel'}); const wrap=h('div',{class:'picwrap'});
  const cellsEl=h('div',{class:'cells',style:{gridTemplateColumns:`repeat(${P.cols},1fr)`,gridTemplateRows:`repeat(${P.rows},1fr)`}});
  const n=P.cols*P.rows; const btns=[];
  for(let i=0;i<n;i++){ const w=P.cells?P.cells[i]:null; const b=h('button',{type:'button','aria-label':P.cells?(w||'picture panel '+(i+1)):'pair '+(i+1)}); if(P.cells&&!w) b.classList.add('dim'); b.onclick=()=>choose(i); btns.push(b); cellsEl.append(b); }
  wrap.append(h('img',{src:`img/${P.id}.jpg`,alt:P.title+' picture panels'}),cellsEl);
  function modeBar(){ return h('div',{class:'mode'},[['straight','Straight: lépésről lépésre'],['flow','Flow: szabad felfedezés']].map(([m,t])=>h('button',{type:'button',class:mode===m?'on':'',onclick:()=>{mode=m;step=0;render();}},t))); }
  function choose(i){ btns.forEach(b=>b.classList.remove('on')); btns[i].classList.add('on'); sel=i; step=0; if(P.pairs){ pair(i); return; } const w=P.cells[i]; if(!w){ TV.put(info,h('p',null,'Ehhez a képhez még nincs Chrisler-felvétel, ezért most csak nézegessük meg! Mit látsz rajta?')); TV.toast('Ehhez még nincs felvétel.'); return; } render(); if(mode==='flow') say(w); }
  function pair(i){ const [a,b]=P.pairs[i]; say(a,{done:()=>setTimeout(()=>say(b),400)}); TV.put(info,h('div',{class:'row'},[a,b].map(w=>h('button',{class:'chip on',type:'button',onclick:()=>say(w)},'🔊 '+w+' ('+(GL[w]||'')+')'))),h('p',{class:'note'},TV.hasClip(a)&&TV.hasClip(b)?'Koppints a szavakra, hogy újra hallgasd.':'Az egyik szóhoz még nincs Chrisler-felvétel, azt csak olvashatod.'),
    h('p',null,'Mondd el: ',h('b',null,`This is ${a}. This is ${b}.`)+' (Mondd hangosan, a felnőtt hallgatja.)'),h('button',{class:'btn alt',type:'button',onclick:()=>{ TV.draftWords=[a,b]; location.hash='#/book/draw'; }},'Rajzolj egy '+a+' és egy '+b+' dolgot ✏️')); }
  function render(){
    if(sel==null||P.pairs){ TV.put(info,modeBar(),h('p',null,'Koppints egy képre!')); return; }
    const w=P.cells[sel];
    if(mode==='flow'){ TV.put(info,modeBar(),h('div',{class:'word'},w),h('div',{class:'gloss'},GL[w]||''),h('div',{class:'row'},h('button',{class:'btn',type:'button',onclick:()=>say(w)},'🔊 Újra'),h('button',{class:'btn alt',type:'button',onclick:()=>{ TV.draftWords=[w]; location.hash='#/book/draw'; }},'Rajzold le ✏️')),h('p',{class:'note'},'Kérdezz magadtól: What is this? Mit látsz még a képen? Mondd el angolul vagy magyarul!')); return; }
    const S=['Copy','Ask','Understand','Apply']; const st=h('div',{class:'steps'},S.map((x,i)=>h('span',{class:'step'+(i===step?' cur':i<step?' done':'')},(i+1)+'. '+x)));
    const body=h('div'); const nx=(t)=>h('button',{class:'btn',type:'button',onclick:()=>{step++;render();}},t||'Tovább ▶');
    if(step===0){ body.append(h('div',{class:'word'},w),h('div',{class:'gloss'},GL[w]||''),h('p',null,'Hallgasd meg Chrislert, és mondd utána hangosan!'),h('div',{class:'row'},h('button',{class:'btn alt',type:'button',onclick:()=>say('listen and repeat.',{done:()=>setTimeout(()=>say(w),300)})},'🔊 Listen and repeat'),h('button',{class:'btn ghost',type:'button',onclick:()=>say(w)},'🔊 '+w),nx())); setTimeout(()=>say(w),150); }
    if(step===1){ body.append(h('div',{class:'prompt'},'What is this?'),h('p',null,'Nézd a képet, és válaszolj hangosan! Ha elakadtál: ',h('b',null,w+'.')),h('div',{class:'row'},h('button',{class:'btn alt',type:'button',onclick:()=>say('what is this?')},'🔊 What is this?'),nx('Válaszoltam ▶'))); setTimeout(()=>say('what is this?'),150); }
    if(step===2){ const others=shuffle(P.cells.map((x,i)=>x&&x!==w?i:-1).filter(i=>i>=0)).slice(0,2); const idxs=shuffle([sel,...others]); const fb=h('div',{class:'fb'},'Hallgasd meg és koppints a jó képre!'); let solved=false;
      body.append(h('div',{class:'prompt'},'Listen: tap the picture.'),h('button',{class:'btn alt',type:'button',onclick:()=>say(w)},'🔊 '+'Hallgasd meg újra'),h('div',{class:'opts',style:{gridTemplateColumns:'repeat(3,1fr)'}},idxs.map(i=>{ const b=h('button',{class:'opt',type:'button','aria-label':'kép',style:{padding:'4px'}},crop(k,i)); b.onclick=()=>{ if(solved)return; if(i===sel){ solved=true; b.classList.add('ok'); fb.className='fb good'; fb.textContent=`Igen! ${w} = ${GL[w]||''}.`; say(w); nxt.hidden=false; } else { b.classList.add('no'); fb.className='fb try'; fb.textContent='Még nem ez. Hallgasd meg újra, és nézz jól körül!'; TV.sayEnc(2); } }; return b; })),fb); const nxt=nx(); nxt.hidden=true; body.append(h('div',{class:'row'},nxt)); setTimeout(()=>say(w),150); }
    if(step===3){ body.append(h('div',{class:'prompt'},'Apply: use it!'),h('p',null,'Mondj egy mondatot, vagy rajzolj! Például: ',h('b',null,`I can see ${w}.`)),h('div',{class:'row'},h('button',{class:'btn alt',type:'button',onclick:()=>{ TV.draftWords=[w]; location.hash='#/book/draw'; }},'Rajzold le ✏️'),h('button',{class:'btn',type:'button',onclick:()=>{ addWord(w); TV.toast('A szó bekerült a Szógyűjteménybe.'); }},'➕ Szógyűjtemény'),h('button',{class:'btn ghost',type:'button',onclick:()=>{step=0;sel=null;btns.forEach(b=>b.classList.remove('on'));render();}},'Másik kép'))); }
    TV.put(info,modeBar(),st,body);
  }
  const addWord=(w)=>{ const wl=TV.store.get('words',[]); if(!wl.find(x=>x.en===w)) { wl.push({en:w,hu:GL[w]||'',added:Date.now()}); TV.store.set('words',wl);} };
  TV.addWord=addWord;
  root.append(h('h1',null,P.ic+' '+P.title),wrap,info); render();
}

/* ---- Listen & Tap ---- */
const CATS = {
  colours:{t:'Colours',ic:'🎨',words:Object.keys(COLORS).filter(c=>c!=='white'&&c!=='black').concat(['white','black']),el:w=>h('div',{class:'swatch',style:{background:COLORS[w],minHeight:'80px'}})},
  shapes:{t:'Shapes',ic:'🔷',words:Object.keys(SH),el:w=>{const s=svg(SH[w]);s.style.width='80px';s.style.height='80px';return s;}},
  numbers:{t:'Numbers',ic:'🔢',words:NUMS,el:w=>numEl(NUMS.indexOf(w)+1)},
  animals:{t:'Animals',ic:'🐱',words:Object.keys(EMO),el:w=>h('span',{class:'big-emoji'},EMO[w])},
  actions:{t:'Actions',ic:'🏃',words:['walk','run','jump','swim','sit','stand','sleep','eat','drink','read','write','cook'],el:w=>crop('actions',PICS.actions.cells.indexOf(w))},
  weather:{t:'Weather',ic:'🌦️',words:['sunny','cloudy','rainy','snowy','windy','fog','storm','hot','rainbow'],el:w=>crop('weather',PICS.weather.cells.indexOf(w))}
};
TV.routes['world/tap'] = function(){ mount(h('div',null,h('h1',null,'👂 Listen & Tap'),h('p',{class:'lead'},'Válassz témát!'),h('div',{class:'grid'},Object.entries(CATS).map(([k,c])=>h('a',{class:'card',href:'#/world/tap/'+k},h('span',{class:'ic'},c.ic),h('b',null,c.t)))))); };
Object.keys(CATS).forEach(k=>{ TV.routes['world/tap/'+k]=()=>tapGame(k); });
function tapGame(k){
  const C=CATS[k]; const root=h('div'); mount(root); let round=0; const N=6; const pool=shuffle(C.words);
  function draw(){ const w=pool[round%pool.length]; const n=C.words.length>=4?3:2; const opts=shuffle([w,...shuffle(C.words.filter(x=>x!==w)).slice(0,n)]); let solved=false;
    const fb=h('div',{class:'fb'},'Hallgasd meg Chrislert, és koppints!'); const nxt=h('button',{class:'btn',type:'button',hidden:true,onclick:()=>{round++; if(round>=N) done(); else draw();}},round>=N-1?'Kész ✔':'Next ▶');
    TV.put(root,h('h1',null,C.ic+' '+C.t),TV.progressDots(N,round),h('div',{class:'panel'},h('div',{class:'row'},h('button',{class:'btn alt',type:'button',onclick:()=>say(w)},'🔊 Listen'),h('span',{class:'lead',style:{margin:0}},'Mit hallottál? Koppints a képre!')),
      h('div',{class:'opts',style:{gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))'}},opts.map(o=>{ const b=h('button',{class:'opt',type:'button','aria-label':'választás',style:{minHeight:'110px',flexDirection:'column'}},C.el(o)); b.onclick=()=>{ if(solved)return; if(o===w){ solved=true; b.classList.add('ok'); fb.className='fb good'; fb.textContent=`Yes! ${w} = ${GL[w]||''}`; say(w); nxt.hidden=false; } else { b.classList.add('no'); b.disabled=true; fb.className='fb try'; fb.textContent=`Ez a(z) „${o}” (${GL[o]||''}). Hallgasd meg újra!`; TV.sayEnc(2); setTimeout(()=>say(o),1900);} }; return b; })),fb,h('div',{class:'row'},nxt)));
    setTimeout(()=>say(w),250); }
  function done(){ TV.put(root,h('h1',null,'🌟 Well done!'.replace('Well done!','Szép munka!')),h('div',{class:'panel'},h('p',{class:'prompt'},`Ma ${N} ${C.t.toLowerCase()} szót hallgattál meg.`),h('p',null,'Válassz egyet, és mondd el egy mondatban – vagy rajzold le!'),h('div',{class:'row'},h('button',{class:'btn',type:'button',onclick:()=>{round=0;draw();}},'Again'),h('a',{class:'btn ghost',href:'#/world/tap',style:{textDecoration:'none',display:'inline-flex',alignItems:'center'}},'Másik téma'))),h('img',{src:'img/cinny-mini.png',alt:'Cinny Mini',style:{height:'120px'}})); }
  draw();
}

/* ---- Opposites ---- */
const OPP=[['big','small'],['heavy','light'],['clean','dirty'],['full','empty'],['hot','cold'],['fast','slow'],['up','down'],['tall','short'],['wet','dry'],['old','new'],['happy','sad']];
TV.routes['world/opposites'] = function(){
  const root=h('div'); mount(root); let round=0; const N=6; const order=shuffle(OPP);
  function draw(){ const [a,b]=order[round%order.length]; const flip=Math.random()<.5; const q=flip?b:a, ans=flip?a:b; const others=shuffle(OPP.flat().filter(x=>x!==q&&x!==ans)).slice(0,2); const opts=shuffle([ans,...others]); let solved=false;
    const fb=h('div',{class:'fb'},'Which word is the opposite? Melyik az ellentéte?'); const nxt=h('button',{class:'btn',type:'button',hidden:true,onclick:()=>{round++; if(round>=N) done(); else draw();}},'Next ▶');
    TV.put(root,h('h1',null,'↔️ Opposites'),TV.progressDots(N,round),h('div',{class:'panel'},h('div',{class:'row'},h('div',{class:'word'},q),h('span',{class:'gloss'},GL[q]||''),h('button',{class:'ib',type:'button','aria-label':'listen',onclick:()=>say(q)},'🔊')),h('div',{class:'prompt'},'↔ ?'),
      h('div',{class:'opts'},opts.map(o=>{ const b=h('button',{class:'opt',type:'button'},o); b.onclick=()=>{ say(o); if(solved)return; if(o===ans){ solved=true; b.classList.add('ok'); fb.className='fb good'; fb.textContent=`${q} ↔ ${ans}. (${GL[q]||''} ↔ ${GL[ans]||''}) Mondd el: This is ${q}. That is ${ans}.`; nxt.hidden=false; } else { b.classList.add('no'); fb.className='fb try'; fb.textContent=`„${o}” nem az ellentéte. Próbáld újra!`; } }; return b; })),fb,h('div',{class:'row'},nxt)));
    setTimeout(()=>say(q),250); }
  function done(){ TV.put(root,h('h1',null,'🌟 Szép munka!'),h('div',{class:'panel'},h('p',{class:'prompt'},'Találj ki két ellentétes dolgot a szobádban!'),h('div',{class:'row'},h('a',{class:'btn',href:'#/world/explore/opposites',style:{textDecoration:'none'}},'Képek az ellentétekről'),h('button',{class:'btn ghost',type:'button',onclick:()=>{round=0;draw();}},'Again')))); }
  draw();
};

/* ---- Touch & Move (physical) ---- */
TV.routes['world/move'] = function(){
  const root=h('div'); mount(root); const cols=shuffle(['red','blue','green','yellow','orange','purple','pink','brown']); let i=0;
  function card(){ const c=cols[i%cols.length]; const first=c==='red';
    TV.put(root,h('h1',null,'🤸 Touch & Move'),h('div',{class:'panel'},h('div',{style:{height:'130px',borderRadius:'20px',background:COLORS[c],border:'4px solid #0003'}}),h('div',{class:'prompt',style:{marginTop:'10px'}},`Touch something ${c}!`),h('p',null,`(${GL[c]||''} dolog – keress a szobában, és érintsd meg!)`),
      h('div',{class:'row'},h('button',{class:'btn alt',type:'button',onclick:()=>first?say('touch something red.'):say(c)},'🔊 '+(first?'Touch something red':c)),h('button',{class:'btn',type:'button',onclick:()=>{i++;card();}},'Found it! ▶'))),
      h('div',{class:'grid'},[['touch your nose.','👃','Touch your nose.'],['point to the window.','🪟','Point to the window.']].map(([p,e,t])=>h('button',{class:'card',type:'button',onclick:()=>say(p)},h('span',{class:'ic'},e),h('b',null,t),h('span',null,'🔊 Hallgasd meg, aztán csináld!')))),
      h('div',{class:'note'},'Fizikai kihívás: a felnőtt nézi, nem pontoz. A „Found it!” csak a következő kártyára lép.')); if(first) setTimeout(()=>say('touch something red.'),250); else setTimeout(()=>say(c),250); }
  card();
};

/* ---- Picture Chat (Flow) ---- */
const QS=[['what is this?','What is this?','Mi ez?'],['what is happening in this picture?','What is happening in this picture?','Mi történik a képen?'],['how many things are there?','How many things are there?','Hány dolog van?'],['what color is the object?','What color is the object?','Milyen színű a tárgy?'],['what is your favorite color?','What is your favorite color?','Mi a kedvenc színed?'],['what is your favorite animal?','What is your favorite animal?','Mi a kedvenc állatod?'],['create a story based on the picture.','Create a story based on the picture.','Találj ki egy mesét a képről!']];
TV.routes['world/chat'] = function(){
  const root=h('div'); mount(root); let key=pick(['weather','actions','nature']), cell=null, q=0;
  function pickCell(){ const P=PICS[key]; const ok=P.cells.map((w,i)=>w?i:-1).filter(i=>i>=0); cell=pick(ok); q=0; }
  pickCell();
  function draw(){ const P=PICS[key]; const [clip,en,hu]=QS[q];
    TV.put(root,h('h1',null,'💬 Picture Chat'),h('div',{class:'mode'},Object.keys(PICS).filter(k=>PICS[k].cells).map(k=>h('button',{type:'button',class:key===k?'on':'',onclick:()=>{key=k;pickCell();draw();}},PICS[k].ic+' '+PICS[k].title))),
      h('div',{class:'panel'},h('div',{style:{maxWidth:'420px',margin:'0 auto'}},crop(key,cell)),h('div',{class:'prompt',style:{marginTop:'10px'}},en),h('p',{class:'gloss'},hu),
        h('div',{class:'row'},h('button',{class:'btn alt',type:'button',onclick:()=>say(clip)},'🔊 Ask me'),h('button',{class:'btn',type:'button',onclick:()=>{ if(q<QS.length-1){q++;draw();} else { q=0; pickCell(); draw(); } }},q<QS.length-1?'Next question ▶':'New picture ▶'),h('button',{class:'btn ghost',type:'button',onclick:()=>{ TV.draftWords=[PICS[key].cells[cell]]; location.hash='#/book/draw'; }},'Draw it ✏️'),h('button',{class:'btn ghost',type:'button',onclick:()=>{ TV.draftPic=PICS[key].id; location.hash='#/book/story'; }},'Make a story 📖'))),
      h('div',{class:'note'},'Flow: a kérdésekre szóban válaszolhatsz, bármilyen nyelven – a felnőtt vagy te magad is jegyzetelhet a Füzetben. Nem kell tökéletesnek lennie.')); setTimeout(()=>say(clip),250); }
  draw();
};
})();
