/* School Learning — original Hungarian activities. All items are generated here; nothing is copied from any textbook, worksheet or official text.
   Objectives are proposed coverage (see docs/CURRICULUM_ALIGNMENT.md); activities never award scores or mastery. */
(function(){
const {h,$,rnd,pick,shuffle,svg,mount,store} = TV;
const COL = {piros:'#e0545a',kék:'#3b82d9',sárga:'#f4c20d',zöld:'#4caf50',lila:'#7a5cd6',narancs:'#f08a24'};
const OBJ = {
  alma:{acc:'almát',draw:c=>`<circle cx="30" cy="34" r="17" fill="${c||'#e0545a'}"/><path d="M30 18 q2-9 9-10" stroke="#5a3b1a" stroke-width="3" fill="none"/><ellipse cx="38" cy="14" rx="6" ry="3" fill="#4caf50"/>`},
  csillag:{acc:'csillagot',draw:c=>`<path d="M30 6l7 15 16 2-12 11 3 16-14-8-14 8 3-16L7 23l16-2z" fill="${c||'#f4c20d'}" stroke="#b58a00" stroke-width="1.5"/>`},
  labda:{acc:'labdát',draw:c=>`<circle cx="30" cy="30" r="20" fill="${c||'#3b82d9'}"/><path d="M12 24q18 8 36 0M12 38q18-8 36 0" stroke="#fff" stroke-width="3" fill="none"/>`}
};
const objEl = (k,c) => svg(OBJ[k].draw(c));
const SHAPES = {
  'kör':c=>`<circle cx="30" cy="30" r="22" fill="${c}"/>`,
  'négyzet':c=>`<rect x="9" y="9" width="42" height="42" fill="${c}"/>`,
  'háromszög':c=>`<path d="M30 7L54 52H6z" fill="${c}"/>`,
  'téglalap':c=>`<rect x="4" y="16" width="52" height="28" fill="${c}"/>`
};
const shEl = (n,c) => svg(SHAPES[n](c||'#3b82d9'));
const ARROW = {fel:0,jobbra:90,le:180,balra:270};
const arEl = d => { const s=svg('<path d="M30 6L50 30H38V54H22V30H10z" fill="#e0545a"/>'); s.style.transform=`rotate(${ARROW[d]}deg)`; return s; };
const num = (n) => String(n);

/* ---- generators: each returns {prompt, visual?, opts:[{t|el, ok}], explain, hu?} ---- */
const G = {};
G.count = (lv) => { const max = lv===2?20:10, n = rnd(lv===2?8:3,max), k = pick(Object.keys(OBJ));
  const stage = h('div',{class:'stage','aria-label':`${n} darab`}); let c=0;
  for(let i=0;i<n;i++){ const bx=h('span',{class:'bx',role:'button',tabindex:'0','aria-label':'Koppints, hogy megszámold'}); bx.append(objEl(k, k==='labda'?pick(['#3b82d9','#e0545a','#4caf50']):null));
    const on=()=>{ if(bx.querySelector('.num')) return; c++; bx.append(h('span',{class:'num'},c)); }; bx.onclick=on; bx.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();on();}}; stage.append(bx); }
  const near=[]; for(let d=1;d<=max;d++) if(d!==n&&Math.abs(d-n)<=3) near.push(d); const wrong=new Set([n,...shuffle(near).slice(0,3)]);
  return {prompt:`Hány ${OBJ[k].acc} látsz? Koppints rájuk és számold meg!`, visual:stage, opts:[...wrong].sort((a,b)=>a-b).map(v=>({t:num(v),ok:v===n})), explain:`${n} ${k==='alma'?'alma':k==='csillag'?'csillag':'labda'} van. Minden elemhez egy számot mondtunk.`, hu:`Hány ${OBJ[k].acc} látsz?`};
};
G.compare = () => { const k=pick(Object.keys(OBJ)); let a=rnd(2,9), b=rnd(2,9); if(Math.random()<.25) b=a; const q=pick(['több','kevesebb']);
  const side=(n)=>{const s=h('div',{class:'stage'}); for(let i=0;i<n;i++){ const bx=h('span',{class:'bx'}); bx.append(objEl(k)); s.append(bx);} return s;};
  const vis=h('div',{class:'cmp'}, side(a), side(b)); const ans = a===b?'Ugyanannyi':(q==='több'?(a>b?'Bal':'Jobb'):(a<b?'Bal':'Jobb'));
  return {prompt:a===b?'Hol van több: balra vagy jobbra?':`Hol van ${q}: balra vagy jobbra?`, visual:vis, opts:['Bal','Jobb','Ugyanannyi'].map(t=>({t,ok:t===ans})), explain:a===b?`Mindkét oldalon ${a} van – ugyanannyi.`:`Bal: ${a}, jobb: ${b}. Ezért a(z) ${ans.toLowerCase()} oldalon van ${q}.`};
};
G.decomp = () => { const total=pick([5,10,10]); const have=rnd(1,total-1);
  const w=total===5?5:5; const rows=total/ w; const cells=[]; for(let i=0;i<total;i++) cells.push(`<circle cx="${12+(i%w)*30}" cy="${14+Math.floor(i/w)*30}" r="11" fill="${i<have?'#e0545a':'#fff'}" stroke="#667" stroke-width="2"/>`);
  const v=svg(cells.join(''),`0 0 ${w*30+2} ${rows*30+2}`); v.style.width='min(420px,90%)'; v.style.height='auto';
  const stage=h('div',{class:'stage'},v); const miss=total-have; const wrong=new Set([miss]); while(wrong.size<4){const d=rnd(1,total-1); wrong.add(d);} 
  return {prompt:`Hány üres kör hiányzik, hogy ${total} legyen?`, visual:stage, opts:[...wrong].sort((a,b)=>a-b).map(x=>({t:num(x),ok:x===miss})), explain:`${have} piros kör van és ${miss} üres: ${have} + ${miss} = ${total}.`};
};
G.shape = () => { const names=Object.keys(SHAPES), n=pick(names), col=pick(['#3b82d9','#e0545a','#4caf50','#f08a24','#7a5cd6']);
  if(Math.random()<.5){ return {prompt:'Melyik alakzat ez?', visual:h('div',{class:'stage'}, (()=>{const s=shEl(n,col); s.style.width='120px';s.style.height='120px';return s;})()), opts:shuffle(names).map(t=>({t,ok:t===n})), explain:`Ez egy ${n}.`}; }
  const others=shuffle(names.filter(x=>x!==n)).slice(0,3); const cols=shuffle(['#3b82d9','#e0545a','#4caf50','#f08a24']);
  const all=shuffle([n,...others]); return {prompt:`Koppints a(z) ${n} alakzatra!`, opts:all.map((s,i)=>({el:(()=>{const e=shEl(s,cols[i]);e.style.width='70px';e.style.height='70px';return e;})(),ok:s===n,label:s})), explain:`Ez a(z) ${n}.`};
};
G.dir = () => { const d=pick(Object.keys(ARROW));
  if(Math.random()<.5){ const e=arEl(d); e.style.width='110px'; e.style.height='110px'; return {prompt:'Merre mutat a nyíl?', visual:h('div',{class:'stage'},e), opts:shuffle(Object.keys(ARROW)).map(t=>({t,ok:t===d})), explain:`A nyíl ${d} mutat.`}; }
  const ds=shuffle(Object.keys(ARROW)); return {prompt:`Koppints a(z) ${d} mutató nyílra!`, opts:ds.map(x=>({el:(()=>{const e=arEl(x);e.style.width='64px';e.style.height='64px';return e;})(),ok:x===d,label:x})), explain:`Ez mutat ${d}.`};
};
G.pattern = () => { const kinds=['kör','négyzet','háromszög'], cs=['#e0545a','#3b82d9','#f4c20d']; const type=pick(['AB','AAB','ABC']);
  const unit = type==='AB'?[0,1]:type==='AAB'?[0,0,1]:[0,1,2]; const seq=[]; for(let i=0;i<7;i++) seq.push(unit[i%unit.length]);
  const useShape=Math.random()<.5; const pickN=(i)=> useShape? shEl(kinds[i],'#3b82d9') : shEl('kör',cs[i]); const ans=seq[6]; const shown=seq.slice(0,6);
  const st=h('div',{class:'stage'}); shown.forEach(i=>{const e=pickN(i); st.append(e);}); st.append(h('b',{style:{fontSize:'44px',margin:'0 8px'}},'?'));
  const labels=(i)=> useShape?kinds[i]:['piros','kék','sárga'][i];
  const op=[0,1,2].map(i=>({el:(()=>{const e=pickN(i);e.style.width='64px';e.style.height='64px';return e;})(),ok:i===ans,label:labels(i)}));
  return {prompt:'Melyik jön ezután a mintában?', visual:st, opts:shuffle(op), explain:`A minta ismétlődik, ezért a következő: ${labels(ans)}.`};
};
const SYL = [['al','ma'],['ku','tya'],['mac','ska'],['lab','da'],['ház'],['au','tó'],['te','hén'],['vi','rág'],['ló'],['hal'],['ma','dár'],['sa','lá','ta'],['te','le','fon'],['cso','ko','lá','dé'],['fa'],['ke','nyér'],['bi','cik','li'],['ba','nán'],['ka','csa'],['ze','be','ra']];
G.syll = () => { const w=pick(SYL), word=w.join(''), n=w.length;
  const st=h('div',{class:'syl','aria-label':word}, w.map((s,i)=>[i?h('i',null,'·'):null, s]));
  const box=h('div',{class:'stage',style:{flexDirection:'column'}}, h('div',{class:'syl'},word), h('div',{class:'note'},'Tapsolj a szó ritmusára (tapsolj vagy koppints az asztalra), majd válassz!'));
  const wrong=new Set([n]); [1,2,3,4].forEach(x=>{ if(wrong.size<4) wrong.add(x); });
  return {prompt:'Hány szótagból áll a szó?', visual:box, hu:word, opts:[...wrong].sort((a,b)=>a-b).map(x=>({t:num(x),ok:x===n})), explain:`${w.join(' – ')}: ${n} szótag.`};
};
const INI = [['alma','a'],['ház','h'],['labda','l'],['kutya','k'],['macska','m'],['csiga','cs'],['szél','sz'],['nyúl','ny'],['tyúk','ty'],['gyerek','gy'],['zsák','zs'],['béka','b'],['dió','d'],['fa','f'],['róka','r'],['tej','t'],['virág','v'],['egér','e'],['nap','n'],['pók','p'],['zebra','z'],['ujj','u']];
const INI_SET=['a','b','cs','d','e','f','gy','h','k','l','m','n','ny','p','r','sz','t','ty','u','v','z','zs'];
G.initial = () => { const [w,a]=pick(INI); const wrong=new Set([a]); const pool=shuffle(INI_SET); for(const x of pool){ if(wrong.size>=4)break; wrong.add(x); }
  return {prompt:'Melyik hanggal kezdődik a szó?', visual:h('div',{class:'stage'},h('div',{class:'syl'},w)), hu:w, opts:shuffle([...wrong]).map(t=>({t,ok:t===a})), explain:`A(z) „${w}” szó ${a} hanggal kezdődik. (A ${['cs','sz','ny','ty','gy','zs'].includes(a)?'két betűvel írt hang is egyetlen hang':'szó első hangja'}.)`};
};
const ACT = [
  {id:'count',ic:'🍎',t:'Számolj!',d:'Koppints és számold meg a dolgokat.',tag:'előkészítő · 1–2. évf. sáv',obj:['M-count'],lv:true},
  {id:'compare',ic:'⚖️',t:'Több vagy kevesebb?',d:'Hasonlíts össze két csoportot.',tag:'előkészítő · 1–2. évf. sáv',obj:['M-pair','M-compare']},
  {id:'decomp',ic:'🔴',t:'Hány hiányzik?',d:'Számok részekre bontása 5-ig és 10-ig.',tag:'1–2. évf. sáv',obj:['M-decompose']},
  {id:'shape',ic:'🔺',t:'Alakzatok',d:'Kör, négyzet, háromszög, téglalap.',tag:'előkészítő',obj:['M-space']},
  {id:'dir',ic:'➡️',t:'Merre?',d:'Balra, jobbra, fel, le.',tag:'előkészítő · 1–2. évf. sáv',obj:['M-space']},
  {id:'pattern',ic:'🔁',t:'Mi következik?',d:'Folytasd a mintasort.',tag:'előkészítő · 1–2. évf. sáv',obj:['M-pattern']},
  {id:'syll',ic:'👏',t:'Szótagolás',d:'Hány szótagból áll a szó?',tag:'1–2. évf. sáv',obj:['H-segment']},
  {id:'initial',ic:'🔤',t:'Kezdőhang',d:'Melyik hanggal kezdődik a szó?',tag:'1–2. évf. sáv',obj:['H-initial']},
  {id:'hunt',ic:'🔍',t:'Betűvadász',d:'Találd meg a hasonló betűk közül a keresettet.',tag:'előkészítő',obj:['H-read']}
];
TV.school = {ACT};

TV.routes.school = function(){
  const tiles = ACT.map(a=>h('a',{class:'card',href:'#/school/'+a.id},h('span',{class:'ic'},a.ic),h('b',null,a.t),h('span',null,a.d),h('span',{class:'tag'+(a.tag.startsWith('előkészítő')&&!a.tag.includes('1–2')?' ready':'')},a.tag)));
  mount(h('div',null,h('h1',null,'📘 Iskolai tanulás'),h('p',{class:'lead'},'Rövid, eredeti feladatok. Nincs pont és nincs idő – csak gyakorlás.'),
    h('div',{class:'grid'},tiles),
    h('div',{class:'note'},'„előkészítő” = óvoda–iskola közötti alapozó készség; „1–2. évf. sáv” = az alsó tagozat első két évére szóló célok sávja (nem egy adott évfolyam határideje). Az összehasonlítás a nemzeti alaptanterv célkitűzéseivel javasolt, nem hivatalos jóváhagyás.')));
};

TV.routes['school/hunt'] = function(){
  const SETS=[['o','ó','ö','ő'],['u','ú','ü','ű'],['e','é'],['a','á'],['i','í'],['b','d','p'],['m','n'],['s','z']];
  let cur=null; const root=h('div'); mount(root);
  function round(){ const set=pick(SETS), tgt=pick(set); cur={tgt,found:0,total:0}; const cells=[]; const n=24; const tc=rnd(6,8);
    const pos=new Set(); while(pos.size<tc) pos.add(rnd(0,n-1)); cur.total=tc;
    for(let i=0;i<n;i++){ const letter=pos.has(i)?tgt:pick(set.filter(x=>x!==tgt)); cells.push(letter); }
    const grid=h('div',{class:'hunt'}); const fb=h('div',{class:'fb',role:'status'},'Koppints az összes ilyen betűre!');
    cells.forEach(l=>{ const up=Math.random()<.35; const b=h('button',{type:'button','aria-label':l}, up?l.toUpperCase():l); b.onclick=()=>{ if(b.classList.contains('ok'))return; if(l===tgt){ b.classList.add('ok'); cur.found++; fb.className='fb good'; fb.textContent=`Megvan! ${cur.found} / ${cur.total}`; if(cur.found===cur.total){ fb.textContent=`Mind a ${cur.total} „${tgt}” betűt megtaláltad. Figyeld meg, mi különbözteti meg a hasonló betűktől!`; next.hidden=false; } } else { b.classList.add('no'); fb.className='fb try'; fb.textContent='Ez egy másik betű. Nézd meg a jelet a betű fölött vagy alatt!'; setTimeout(()=>b.classList.remove('no'),700);} }; grid.append(b); });
    const next=h('button',{class:'btn',type:'button',hidden:true,onclick:round},'Újabb betű ▶');
    TV.put(root,h('h1',null,'🔍 Betűvadász'),h('div',{class:'panel'},h('div',{class:'prompt'},'Keresd meg ezt a betűt: ',h('span',{style:{fontSize:'54px',color:'var(--blue)'}},`${tgt} ${tgt.toUpperCase()}`)),grid,fb,h('div',{class:'row'},next,h('a',{class:'btn ghost',href:'#/school',style:{textDecoration:'none',display:'inline-flex',alignItems:'center'}},'Kész'))),
      h('div',{class:'note'},'Figyelj a pontokra és ékezetekre: o – ó – ö – ő különböző betűk.'));
  }
  round();
};

function runQuiz(id){
  const a=ACT.find(x=>x.id===id); let lv=1, round=0, N=6, item=null; const root=h('div'); mount(root);
  function draw(){
    item=G[id](lv); TV.last = item.hu?{kind:'hu',text:item.hu}:null;
    const fb=h('div',{class:'fb',role:'status'},'Válassz egy választ!'); const nextBtn=h('button',{class:'btn',type:'button',hidden:true},round>=N-1?'Kész ✔':'Tovább ▶');
    const opts=h('div',{class:'opts'}); let solved=false;
    item.opts.forEach(o=>{ const b=h('button',{class:'opt',type:'button','aria-label':o.label||o.t}, o.el||o.t); b.onclick=()=>{ if(solved)return; if(o.ok){ solved=true; b.classList.add('ok'); fb.className='fb good'; fb.textContent='Így van! '+item.explain; nextBtn.hidden=false; nextBtn.focus&&nextBtn.focus(); } else { b.classList.add('no'); b.disabled=true; fb.className='fb try'; fb.textContent='Még nem ez – nézd meg újra, és próbáld ki újra! Segít, ha ujjal követed.'; } }; opts.append(b); });
    nextBtn.onclick=()=>{ round++; if(round>=N){ done(); } else draw(); };
    const lvBtns = a.lv ? h('div',{class:'mode'},[1,2].map(x=>h('button',{type:'button',class:lv===x?'on':'',onclick:()=>{lv=x;round=0;draw();}},x===1?'1–10':'1–20'))) : null;
    TV.put(root,h('h1',null,a.ic+' '+a.t), lvBtns, TV.progressDots(N,round),
      h('div',{class:'panel'}, h('div',{class:'row'},h('div',{class:'prompt',style:{flex:1}},item.prompt), TV.speakBtn(item.hu||item.prompt,'hu')), item.visual||'', opts, fb, h('div',{class:'row'},nextBtn)));
  }
  function done(){ TV.put(root,h('h1',null,'🌟 Szép munka!'),h('div',{class:'panel'},h('p',{class:'prompt'},`Ma ${N} feladatot néztél meg: „${a.t}”.`),h('p',null,'A gyakorlás nem teszt. Beszélgess a felnőttel arról, mi volt könnyű, és min gondolkodtál sokat.'),h('div',{class:'row'},h('button',{class:'btn',type:'button',onclick:()=>{round=0;draw();}},'Még egyszer'),h('a',{class:'btn ghost',href:'#/school',style:{textDecoration:'none',display:'inline-flex',alignItems:'center'}},'Másik feladat'))),h('img',{src:'img/cinny-mini.png',alt:'Cinny Mini integet',style:{height:'140px'}})); }
  draw();
}
ACT.filter(a=>a.id!=='hunt').forEach(a=>{ TV.routes['school/'+a.id]=()=>runQuiz(a.id); });
TV.G = G;
})();
