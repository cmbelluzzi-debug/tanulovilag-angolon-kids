/* My Notebook — notes, drawing, guided drawing, handwriting, word bank, stories, observations, local export/reset. Everything stays on this device. */
(function(){
const {h,$,pick,shuffle,mount,store,svg} = TV;
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const fmt=t=>new Date(t).toLocaleDateString('hu-HU',{year:'numeric',month:'short',day:'numeric'});
const PAL=['#1d2733','#e0545a','#f08a24','#f4c20d','#4caf50','#22a99b','#3b82d9','#7a5cd6','#f5a3c7','#8a5a2b'];
const back=()=>h('a',{class:'btn ghost',href:'#/book',style:{textDecoration:'none',display:'inline-flex',alignItems:'center'}},'← Füzetem');
const delBtn=(fn)=>h('button',{class:'x',type:'button','aria-label':'Törlés',onclick:()=>{ if(confirm('Biztosan törlöd?')) fn(); }},'🗑');

const HUB=[['notes','📝','Jegyzetek','Írj le gondolatokat.'],['draw','🎨','Szabad rajz','Rajzolj, írd le, tanulj szavakat, találj ki mesét.'],['guided','✏️','Vezetett rajz','Kövesd az alakzatokat.'],['write','🖊️','Írásgyakorlat','Követés, másolás vagy szabad írás.'],['words','🔤','Szógyűjtemény','Szavaid egy helyen.'],['story','📖','Mese és képeskönyv','Képekből és mondatokból könyv.'],['obs','👩‍🏫','Felnőtt megfigyelések','Szülői / tanári jegyzetek (nem pontozás).'],['data','💾','Mentés és törlés','Exportálás, visszatöltés, törlés.']];
TV.routes.book=function(){ const sz=Math.round(store.keys().reduce((a,k)=>a+localStorage.getItem(k).length,0)/1024);
  mount(h('div',null,h('h1',null,'📒 Füzetem'),h('p',{class:'lead'},'Minden, amit ide írsz vagy rajzolsz, csak ezen az eszközön marad.'),h('div',{class:'grid'},HUB.map(x=>h('a',{class:'card',href:'#/book/'+x[0]},h('span',{class:'ic'},x[1]),h('b',null,x[2]),h('span',null,x[3])))),h('div',{class:'note'},`Tárhely használat: ${sz} KB. Nincs fiók, nincs szerver, nincs elemzés.`))); };

/* ---- notes ---- */
TV.routes['book/notes']=function(){ const root=h('div'); mount(root);
  function draw(){ const list=store.get('notes',[]); const t=h('input',{type:'text',placeholder:'Cím (nem kötelező)','aria-label':'Cím'}); const b=h('textarea',{placeholder:'Mit szeretnél megjegyezni?','aria-label':'Jegyzet'});
    TV.put(root,h('h1',null,'📝 Jegyzetek'),h('div',{class:'panel'},t,h('div',{style:{height:'8px'}}),b,h('div',{class:'row',style:{marginTop:'8px'}},h('button',{class:'btn',type:'button',onclick:()=>{ if(!b.value.trim()&&!t.value.trim()) return; list.unshift({id:uid(),title:t.value.trim(),text:b.value.trim(),t:Date.now()}); store.set('notes',list); draw(); }},'Mentés'),back())),
      list.map(n=>h('div',{class:'entry'},h('div',null,h('b',null,n.title||'Jegyzet'),h('div',{class:'meta'},fmt(n.t)),h('p',{style:{whiteSpace:'pre-wrap',margin:'4px 0 0'}},n.text)),delBtn(()=>{store.set('notes',list.filter(x=>x.id!==n.id));draw();})))); }
  draw(); };

/* ---- sketch engine (pointer events: touch, pen, mouse) ---- */
function sketch({w=900,hh=600,guide=null,lines=false}){
  const wrap=h('div',{class:'canvaswrap'}); const g=h('canvas',{width:w,height:hh,style:{position:'absolute',inset:0,pointerEvents:'none',height:'100%'}}); const c=h('canvas',{width:w,height:hh,style:{position:'relative'}});
  wrap.append(g,c); const x=c.getContext('2d'); const gx=g.getContext('2d'); x.lineCap='round'; x.lineJoin='round';
  const S={color:PAL[0],size:8,erase:false,undo:[],drew:false,showGuide:true};
  function bg(){ gx.clearRect(0,0,w,hh); if(lines){ gx.strokeStyle='#cfe3f2'; gx.lineWidth=2; [0.2,0.4,0.6,0.8].forEach((f,i)=>{ gx.setLineDash(i===1||i===2?[8,8]:[]); gx.strokeStyle=i===3||i===0?'#9cc':'#cfe3f2'; gx.beginPath(); gx.moveTo(20,hh*f); gx.lineTo(w-20,hh*f); gx.stroke(); }); gx.setLineDash([]); } if(guide&&S.showGuide) guide(gx,w,hh); }
  S.redraw=bg; bg();
  let down=false,lx,ly; const pos=e=>{ const r=c.getBoundingClientRect(); return [(e.clientX-r.left)*w/r.width,(e.clientY-r.top)*hh/r.height]; };
  const snap=()=>{ S.undo.push(x.getImageData(0,0,w,hh)); if(S.undo.length>25) S.undo.shift(); };
  c.addEventListener('pointerdown',e=>{ e.preventDefault(); c.setPointerCapture(e.pointerId); snap(); down=true; [lx,ly]=pos(e); x.globalCompositeOperation=S.erase?'destination-out':'source-over'; x.strokeStyle=S.color; x.lineWidth=S.erase?S.size*3:S.size; x.beginPath(); x.moveTo(lx,ly); x.lineTo(lx+.1,ly+.1); x.stroke(); S.drew=true; });
  c.addEventListener('pointermove',e=>{ if(!down) return; e.preventDefault(); const [px,py]=pos(e); x.beginPath(); x.moveTo(lx,ly); x.lineTo(px,py); x.stroke(); lx=px; ly=py; });
  ['pointerup','pointercancel','pointerleave'].forEach(ev=>c.addEventListener(ev,()=>{down=false;}));
  S.el=wrap; S.canvas=c;
  S.clear=()=>{ snap(); x.clearRect(0,0,w,hh); S.drew=false; };
  S.undoOne=()=>{ const s=S.undo.pop(); if(s) x.putImageData(s,0,0); };
  S.png=(withGuide)=>{ const o=document.createElement('canvas'); o.width=w; o.height=hh; const ox=o.getContext('2d'); ox.fillStyle='#fff'; ox.fillRect(0,0,w,hh); if(withGuide) ox.drawImage(g,0,0); ox.drawImage(c,0,0); return o.toDataURL('image/jpeg',.8); };
  S.toolbar=(opts={})=>{ const cols=h('div',{class:'colors',role:'group','aria-label':'Színek'},PAL.map((p,i)=>h('button',{type:'button','aria-label':'szín '+(i+1),class:i===0?'on':'',style:{background:p},onclick:e=>{ S.color=p; S.erase=false; [...cols.children].forEach(b=>b.classList.remove('on')); e.currentTarget.classList.add('on'); er.classList.remove('on'); }})));
    const er=h('button',{class:'chip',type:'button',onclick:()=>{ S.erase=!S.erase; er.classList.toggle('on',S.erase); }},'🩹 Radír');
    const sz=h('input',{type:'range',min:3,max:28,value:8,'aria-label':'Vonalvastagság',oninput:e=>{S.size=+e.target.value;}});
    return h('div',{class:'panel'},cols,h('div',{class:'row',style:{marginTop:'8px'}},sz,er,h('button',{class:'chip',type:'button',onclick:S.undoOne},'↩ Vissza'),h('button',{class:'chip',type:'button',onclick:S.clear},'🧹 Törlés'),opts.extra||'')); };
  return S;
}

/* ---- free drawing + Draw → Describe → Words → Story ---- */
const VOC={Colours:['red','blue','green','yellow','orange','purple','pink','brown','black','white'],Shapes:['circle','square','triangle','rectangle','star','heart'],Animals:['cat','dog','bird','fish','horse','cow','rabbit','frog','duck','pig','sheep','lion','elephant','monkey','mouse','bear'],Actions:['walk','run','jump','swim','sit','sleep','eat','drink','read','write','cook'],Describing:['big','small','heavy','light','clean','dirty','full','empty','hot','cold','fast','slow','happy','sad'],Weather:['sunny','cloudy','rainy','snowy','windy','rainbow'],Nature:['mountain','lake','beach','forest','sun','cloud']};
TV.routes['book/draw']=function(){ const root=h('div'); mount(root); const S=sketch({}); const pre=TV.draftWords||[]; TV.draftWords=null;
  function start(){ const hint=pre.length?h('div',{class:'note'},'Rajzold le: ',pre.map(w=>h('b',{style:{marginRight:'8px'}},w+(TV.HU_GLOSS[w]?' ('+TV.HU_GLOSS[w]+')':'')))):null;
    TV.put(root,h('h1',null,'🎨 Szabad rajz'),hint,S.el,S.toolbar({extra:h('button',{class:'btn',type:'button',onclick:save},'💾 Mentés a füzetbe')}),back()); }
  function save(){ if(!S.drew){ TV.toast('Előbb rajzolj valamit!'); return; } const d={id:uid(),img:S.png(false),desc:'',words:pre.slice(),t:Date.now()}; const L=store.get('drawings',[]); L.unshift(d); if(!store.set('drawings',L)) return; describe(d); }
  function describe(d){ const sel=new Set(d.words); const ta=h('textarea',{placeholder:'Mit rajzoltál? Írd le vagy mondd el a felnőttnek.','aria-label':'Leírás'});
    const chips=h('div'); Object.entries(VOC).forEach(([g,ws])=>{ chips.append(h('h3',null,g),...ws.map(w=>{ const b=h('button',{class:'chip'+(sel.has(w)?' on':''),type:'button',onclick:()=>{ sel.has(w)?sel.delete(w):sel.add(w); b.classList.toggle('on'); if(TV.hasClip(w)) TV.say(w); }},w+' · '+(TV.HU_GLOSS[w]||'')); return b; })); });
    TV.put(root,h('h1',null,'🖼 Szép rajz! Mesélj róla!'),h('div',{class:'panel'},h('img',{src:d.img,alt:'A rajzod',style:{maxWidth:'100%',borderRadius:'14px',border:'3px solid var(--line)'}}),h('h2',null,'1. Írd le, mit rajzoltál'),ta,h('h2',null,'2. Válassz angol szavakat, amik illenek hozzá'),chips,h('div',{class:'row',style:{marginTop:'12px'}},h('button',{class:'btn',type:'button',onclick:()=>{ commit(); }},'3. Mentés'),h('button',{class:'btn alt',type:'button',onclick:()=>{ commit(true); }},'4. Mentés és mese 📖'))));
    function commit(story){ const L=store.get('drawings',[]); const it=L.find(x=>x.id===d.id); it.desc=ta.value.trim(); it.words=[...sel]; store.set('drawings',L); const wl=store.get('words',[]); [...sel].forEach(w=>{ if(!wl.find(x=>x.en===w)) wl.push({en:w,hu:TV.HU_GLOSS[w]||'',added:Date.now()}); }); store.set('words',wl); TV.toast('Elmentve a füzetbe.'); if(story){ TV.draftPic='draw:'+d.id; location.hash='#/book/story'; } else location.hash='#/book/gallery'; } }
  start(); };
TV.routes['book/gallery']=function(){ const root=h('div'); mount(root); function draw(){ const L=store.get('drawings',[]); TV.put(root,h('h1',null,'🖼 Rajzaim'),L.length?null:h('p',null,'Még nincs rajz.'),L.map(d=>h('div',{class:'entry'},h('img',{src:d.img,alt:'rajz'}),h('div',null,h('div',{class:'meta'},fmt(d.t)),h('p',{style:{margin:'2px 0'}},d.desc||'(nincs leírás)'),h('div',null,(d.words||[]).map(w=>h('span',{class:'chip on',style:{minHeight:'30px',fontSize:'14px'}},w)))),delBtn(()=>{store.set('drawings',L.filter(x=>x.id!==d.id));draw();}))),h('div',{class:'row'},h('a',{class:'btn',href:'#/book/draw',style:{textDecoration:'none'}},'Új rajz'),back())); } draw(); };

/* ---- guided drawing ---- */
const GUIDES={
  nap:{t:'Nap',steps:'1. Rajzolj egy nagy kört. 2. Rajzolj sugarakat körülötte. 3. Színezd sárgára!',f:(g,w,h2)=>{g.strokeStyle='#b8c4d0';g.lineWidth=5;g.setLineDash([12,10]);g.beginPath();g.arc(w/2,h2/2,110,0,7);g.stroke();for(let i=0;i<12;i++){const a=i*Math.PI/6;g.beginPath();g.moveTo(w/2+Math.cos(a)*140,h2/2+Math.sin(a)*140);g.lineTo(w/2+Math.cos(a)*210,h2/2+Math.sin(a)*210);g.stroke();}}},
  haz:{t:'Ház',steps:'1. Rajzolj egy négyzetet. 2. Tedd rá a háromszög tetőt. 3. Rajzolj téglalap ajtót és négyzet ablakot.',f:(g,w,h2)=>{g.strokeStyle='#b8c4d0';g.lineWidth=5;g.setLineDash([12,10]);g.strokeRect(w/2-150,h2/2-40,300,240);g.beginPath();g.moveTo(w/2-185,h2/2-40);g.lineTo(w/2,h2/2-210);g.lineTo(w/2+185,h2/2-40);g.closePath();g.stroke();g.strokeRect(w/2-35,h2/2+80,70,120);g.strokeRect(w/2+60,h2/2+10,60,60);g.strokeRect(w/2-120,h2/2+10,60,60);}},
  macska:{t:'Macska',steps:'1. Nagy kör a fejnek. 2. Két háromszög a fülnek. 3. Kis körök a szemnek, háromszög az orrnak. 4. Vonalak a bajusznak.',f:(g,w,h2)=>{g.strokeStyle='#b8c4d0';g.lineWidth=5;g.setLineDash([12,10]);g.beginPath();g.arc(w/2,h2/2+20,150,0,7);g.stroke();g.beginPath();g.moveTo(w/2-140,h2/2-60);g.lineTo(w/2-110,h2/2-230);g.lineTo(w/2-20,h2/2-110);g.stroke();g.beginPath();g.moveTo(w/2+140,h2/2-60);g.lineTo(w/2+110,h2/2-230);g.lineTo(w/2+20,h2/2-110);g.stroke();[[-55,0],[55,0]].forEach(([dx])=>{g.beginPath();g.arc(w/2+dx,h2/2,22,0,7);g.stroke();});g.beginPath();g.moveTo(w/2-18,h2/2+45);g.lineTo(w/2+18,h2/2+45);g.lineTo(w/2,h2/2+70);g.closePath();g.stroke();}},
  hal:{t:'Hal',steps:'1. Rajzolj egy nagy ovált. 2. Tedd mögé a háromszög farkot. 3. Kis kör a szemnek.',f:(g,w,h2)=>{g.strokeStyle='#b8c4d0';g.lineWidth=5;g.setLineDash([12,10]);g.beginPath();g.ellipse(w/2-30,h2/2,170,100,0,0,7);g.stroke();g.beginPath();g.moveTo(w/2+130,h2/2);g.lineTo(w/2+250,h2/2-90);g.lineTo(w/2+250,h2/2+90);g.closePath();g.stroke();g.beginPath();g.arc(w/2-120,h2/2-25,16,0,7);g.stroke();}},
  fa:{t:'Fa',steps:'1. Rajzolj egy téglalap törzset. 2. Rajzolj egy nagy kört a lombnak.',f:(g,w,h2)=>{g.strokeStyle='#b8c4d0';g.lineWidth=5;g.setLineDash([12,10]);g.strokeRect(w/2-35,h2/2+20,70,200);g.beginPath();g.arc(w/2,h2/2-70,140,0,7);g.stroke();}}
};
TV.routes['book/guided']=function(){ const root=h('div'); mount(root); let key='nap', S;
  function draw(){ S=sketch({guide:GUIDES[key].f}); const tg=h('button',{class:'chip on',type:'button',onclick:e=>{ S.showGuide=!S.showGuide; e.currentTarget.classList.toggle('on',S.showGuide); S.redraw(); }},'👁 Vezető');
    TV.put(root,h('h1',null,'✏️ Vezetett rajz'),h('div',{class:'mode'},Object.entries(GUIDES).map(([k,g])=>h('button',{type:'button',class:key===k?'on':'',onclick:()=>{key=k;draw();}},g.t))),h('div',{class:'note'},GUIDES[key].steps),S.el,S.toolbar({extra:h('span',{class:'row'},tg,h('button',{class:'btn',type:'button',onclick:()=>{ if(!S.drew){TV.toast('Előbb rajzolj!');return;} const L=store.get('drawings',[]); L.unshift({id:uid(),img:S.png(false),desc:'Vezetett rajz: '+GUIDES[key].t,words:[],t:Date.now()}); store.set('drawings',L); TV.toast('Elmentve: Rajzaim.'); }},'💾 Mentés'))}),back()); }
  draw(); };

/* ---- handwriting: trace / copy / free ---- */
const HW={'Kisbetűk':'a á b c d e é f g h i í j k l m n o ó ö ő p r s t u ú ü ű v z'.split(' '),'Nagybetűk':'A Á B C D E É F G H I Í J K L M N O Ó Ö Ő P R S T U Ú Ü Ű V Z'.split(' '),'Számok':'0 1 2 3 4 5 6 7 8 9'.split(' '),'Szavak':['ma','alma','ház','kutya','labda','fa','tej','nap','ló','hal']};
TV.routes['book/write']=function(){ const root=h('div'); mount(root); let mode='trace', set='Kisbetűk', item='a', S;
  function draw(){ const guide=(g,w,hh)=>{ if(mode==='trace'){ g.fillStyle='#d5dde5'; g.textAlign='center'; g.textBaseline='alphabetic'; const fs=item.length>2?170:300; g.font=`${fs}px "Avenir Next","Century Gothic",Arial,sans-serif`; g.fillText(item,w/2,hh*.6+fs*.02); g.setLineDash([]); } };
    S=sketch({w:900,hh:400,guide,lines:true});
    const model=mode==='copy'?h('div',{class:'panel',style:{textAlign:'center'}},h('div',{style:{font:'800 90px "Avenir Next",Arial,sans-serif',color:'var(--blue)'}},item),h('div',{class:'meta'},'Nézd meg, majd másold le a vonalakra.')):null;
    TV.put(root,h('h1',null,'🖊️ Írásgyakorlat'),h('div',{class:'mode'},[['trace','Követés'],['copy','Másolás'],['free','Szabad írás']].map(([m,t])=>h('button',{type:'button',class:mode===m?'on':'',onclick:()=>{mode=m;draw();}},t))),h('div',{class:'mode'},Object.keys(HW).map(s=>h('button',{type:'button',class:set===s?'on':'',onclick:()=>{set=s;item=HW[s][0];draw();}},s))),h('div',{class:'mode'},HW[set].map(x=>h('button',{type:'button',class:item===x?'on':'',onclick:()=>{item=x;draw();}},x))),model,S.el,
      S.toolbar({extra:h('button',{class:'btn',type:'button',onclick:()=>{ if(!S.drew){TV.toast('Előbb írj valamit!');return;} const L=store.get('writing',[]); L.unshift({id:uid(),img:S.png(true),mode,item,t:Date.now()}); store.set('writing',L.slice(0,40)); TV.toast('Befejeztem – elmentve a füzetbe.'); }},'✔ Befejeztem és mentem')}),
      h('div',{class:'warn'},'A betűalakok egy általános betűtípusból származnak, nem hivatalos iskolai írásminták. A „Befejeztem” csak azt jelenti, hogy végeztél a gyakorlással – nem értékelés. A felnőtt nézze meg a vonalvezetést és a betűk irányát.'),back()); }
  draw(); };

/* ---- word bank ---- */
TV.routes['book/words']=function(){ const root=h('div'); mount(root);
  function draw(){ const L=store.get('words',[]); const en=h('input',{type:'text',placeholder:'English word','aria-label':'English word'}); const hu=h('input',{type:'text',placeholder:'Magyarul','aria-label':'Magyarul'});
    TV.put(root,h('h1',null,'🔤 Szógyűjtemény'),h('div',{class:'panel'},h('div',{class:'row'},en,hu,h('button',{class:'btn',type:'button',onclick:()=>{ const e=en.value.trim().toLowerCase(); if(!e) return; if(!L.find(x=>x.en===e)) L.push({en:e,hu:hu.value.trim(),added:Date.now()}); store.set('words',L); draw(); }},'➕ Hozzáad'))),
      L.length?null:h('p',null,'Még nincs szó. A rajzoló és a képfelfedező is ide gyűjti a szavakat.'),L.map(w=>h('div',{class:'entry'},h('button',{class:'ib',type:'button',onclick:()=>TV.say(w.en),'aria-label':'hallgasd meg'},TV.hasClip(w.en)?'🔊':'🔈'),h('div',null,h('b',{style:{fontSize:'22px'}},w.en),h('div',{class:'meta'},w.hu||'')),delBtn(()=>{store.set('words',L.filter(x=>x.en!==w.en));draw();}))),back()); }
  draw(); };

/* ---- stories / illustrated mini-books ---- */
const PICLIST=[['AI-IB-36','Weather'],['AI-IB-29','Actions'],['AI-IB-35','Nature'],['AI-IB-28','Opposites'],['cinny-mini','Cinny Mini']];
const picSrc=(id)=>{ if(!id) return null; if(id.startsWith('draw:')){ const d=store.get('drawings',[]).find(x=>x.id===id.slice(5)); return d&&d.img; } return id==='cinny-mini'?'img/cinny-mini.png':`img/${id}.jpg`; };
const FRAMES=['Once there was …','One day …','Then …','At the end …'];
TV.routes['book/story']=function(){ const root=h('div'); mount(root); const dp=TV.draftPic||null; TV.draftPic=null;
  function list(){ const L=store.get('stories',[]); TV.put(root,h('h1',null,'📖 Mese és képeskönyv'),h('div',{class:'row'},h('button',{class:'btn',type:'button',onclick:()=>edit(null)},'➕ Új mese'),back()),L.map(s=>h('div',{class:'entry'},s.pages[0]&&picSrc(s.pages[0].pic)?h('img',{src:picSrc(s.pages[0].pic),alt:''}):null,h('div',null,h('b',null,s.title||'Mesém'),h('div',{class:'meta'},fmt(s.t)+' · '+s.pages.length+' oldal'),h('button',{class:'chip',type:'button',onclick:()=>view(s,0)},'👀 Megnézem'),h('button',{class:'chip',type:'button',onclick:()=>edit(s)},'✏️ Szerkeszt')),delBtn(()=>{store.set('stories',L.filter(x=>x.id!==s.id));list();})))); }
  function edit(s){ const st=s||{id:uid(),title:'',pages:[{pic:dp,text:''},{pic:null,text:''},{pic:null,text:''},{pic:null,text:''}],t:Date.now()}; const title=h('input',{type:'text',value:st.title,placeholder:'A mese címe','aria-label':'Cím'});
    const own=store.get('drawings',[]);
    const pages=st.pages.map((p,i)=>{ const ta=h('textarea',{placeholder:FRAMES[i]||'…','aria-label':'Oldal '+(i+1)}); ta.value=p.text||''; ta.oninput=()=>p.text=ta.value; const pv=h('img',{alt:'',style:{maxWidth:'260px',borderRadius:'12px',display:p.pic?'block':'none'}}); const upd=()=>{ const src=picSrc(p.pic); pv.src=src||''; pv.style.display=src?'block':'none'; };
      const sel=h('select',{'aria-label':'Kép'},h('option',{value:''},'– nincs kép –'),PICLIST.map(([id,t])=>h('option',{value:id},t)),own.map((d,j)=>h('option',{value:'draw:'+d.id},'Rajzom '+(j+1)))); sel.value=p.pic||''; sel.onchange=()=>{p.pic=sel.value||null;upd();}; upd();
      return h('div',{class:'panel'},h('h3',null,(i+1)+'. oldal'),sel,pv,ta); });
    TV.put(root,h('h1',null,'📖 Mese'),h('div',{class:'panel'},title),pages,h('div',{class:'note'},'Írhatsz magyarul vagy angolul. A segítő kezdetek: '+FRAMES.join(' / ')),h('div',{class:'row'},h('button',{class:'btn',type:'button',onclick:()=>{ st.title=title.value.trim(); st.t=Date.now(); const L=store.get('stories',[]); const k=L.findIndex(x=>x.id===st.id); if(k>=0) L[k]=st; else L.unshift(st); store.set('stories',L); TV.toast('A mese elmentve.'); list(); }},'💾 Mentés'),h('button',{class:'btn ghost',type:'button',onclick:list},'Mégse'))); }
  function view(s,i){ const p=s.pages[i]; const src=picSrc(p.pic); TV.put(root,h('h1',null,s.title||'Mesém'),h('div',{class:'panel',style:{textAlign:'center'}},src?h('img',{src,alt:'',style:{maxWidth:'100%',maxHeight:'55vh',borderRadius:'14px'}}):null,h('p',{style:{fontSize:'26px',whiteSpace:'pre-wrap'}},p.text||''),h('div',{class:'row',style:{justifyContent:'center'}},h('button',{class:'btn ghost',type:'button',disabled:i===0,onclick:()=>view(s,i-1)},'◀'),h('span',null,(i+1)+' / '+s.pages.length),h('button',{class:'btn ghost',type:'button',disabled:i===s.pages.length-1,onclick:()=>view(s,i+1)},'▶'))),h('div',{class:'row'},h('button',{class:'btn ghost',type:'button',onclick:list},'← Mesék'),h('button',{class:'btn ghost',type:'button',onclick:()=>window.print()},'🖨 Nyomtatás'))); }
  if(dp) edit(null); else list(); };

/* ---- observations (adult) ---- */
TV.routes['book/obs']=function(){ const root=h('div'); mount(root);
  function draw(){ const L=store.get('obs',[]); const who=h('select',{'aria-label':'Ki írta'},['Szülő','Tanár','Más felnőtt'].map(x=>h('option',null,x))); const act=h('input',{type:'text',placeholder:'Tevékenység (pl. Számolj!, Picture Chat)','aria-label':'Tevékenység'}); const txt=h('textarea',{placeholder:'Mit láttál? Mit mondott vagy csinált? Mivel kellett segíteni? (leírás, nem pont)','aria-label':'Megfigyelés'});
    const lvl=h('select',{'aria-label':'Segítség'},['Segítség nélkül','Kis segítséggel','Sok segítséggel','Nem látszott / nem kipróbált'].map(x=>h('option',null,x)));
    TV.put(root,h('h1',null,'👩‍🏫 Felnőtt megfigyelések'),h('div',{class:'warn'},'Ez a rész felnőtteknek szól. A bejegyzés leírás, nem pontszám és nem jelent elsajátítási szintet. Nem tartalmaz névvonatkozású adatot, ha te sem írsz be ilyet; csak ezen az eszközön marad.'),h('div',{class:'panel'},who,h('div',{style:{height:'8px'}}),act,h('div',{style:{height:'8px'}}),lvl,h('div',{style:{height:'8px'}}),txt,h('div',{class:'row',style:{marginTop:'8px'}},h('button',{class:'btn',type:'button',onclick:()=>{ if(!txt.value.trim()) return; L.unshift({id:uid(),who:who.value,act:act.value.trim(),help:lvl.value,text:txt.value.trim(),t:Date.now()}); store.set('obs',L); draw(); }},'Mentés'),back())),
      L.map(o=>h('div',{class:'entry'},h('div',null,h('div',{class:'meta'},fmt(o.t)+' · '+o.who+(o.act?' · '+o.act:'')+' · '+o.help),h('p',{style:{whiteSpace:'pre-wrap',margin:'4px 0 0'}},o.text)),delBtn(()=>{store.set('obs',L.filter(x=>x.id!==o.id));draw();})))); }
  draw(); };

/* ---- export / import / reset ---- */
TV.routes['book/data']=function(){ const fi=h('input',{type:'file',accept:'application/json',hidden:true,onchange:e=>{ const f=e.target.files[0]; if(!f) return; f.text().then(t=>{ try{ store.importAll(JSON.parse(t)); TV.toast('Visszatöltve.'); location.hash='#/book'; }catch(err){ TV.toast('Ez a fájl nem tölthető vissza.'); } }); }});
  mount(h('div',null,h('h1',null,'💾 Mentés és törlés'),h('div',{class:'panel'},h('p',null,'Minden adatod csak ezen a böngészőn van. Ha másik eszközre költöznél, vagy biztonsági mentést szeretnél, exportáld.'),
    h('div',{class:'row'},h('button',{class:'btn',type:'button',onclick:()=>{ const b=new Blob([JSON.stringify(store.exportAll(),null,1)],{type:'application/json'}); const a=h('a',{href:URL.createObjectURL(b),download:'tanulovilag-kids-mentes-'+new Date().toISOString().slice(0,10)+'.json'}); document.body.append(a); a.click(); a.remove(); }},'⬇ Exportálás'),h('button',{class:'btn alt',type:'button',onclick:()=>fi.click()},'⬆ Visszatöltés'),fi,
      h('button',{class:'btn red',type:'button',onclick:()=>{ if(confirm('Minden jegyzet, rajz, szó, mese és megfigyelés törlődik erről az eszközről. Folytatod?') && confirm('Biztos vagy benne? Ezt nem lehet visszavonni (ha nem exportáltál).')){ store.reset(); TV.toast('Minden törölve.'); location.hash='#/book'; } }},'🗑 Mindent törlök')),
    h('p',{class:'note'},'Nincs fiók, nincs szerver, nincs elemzés, nincs mikrofonfelvétel. A mentés fájl csak a te eszközödre kerül.')),back())); };
})();
