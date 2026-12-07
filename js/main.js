(function(){
const {h,$} = TV;
function home(){
  TV.mount(h('div',null,
    h('div',{class:'mini-say'},h('img',{src:'img/cinny-mini.png',alt:'Cinny Mini integet'}),h('p',null,'Szia! Válassz, mit szeretnél ma csinálni!')),
    h('div',{class:'big3'},
      h('a',{class:'dest d-school',href:'#/school'},h('span',{class:'em'},'📘'),'Iskolai tanulás',h('small',null,'számolás, alakzatok, betűk, szótagok')),
      h('a',{class:'dest d-world',href:'#/world'},h('img',{src:'img/cinny-mini.png',alt:''}),"Chrisler's World",h('small',null,'angol szavak, képek, játék')),
      h('a',{class:'dest d-book',href:'#/book'},h('span',{class:'em'},'📒'),'Füzetem',h('small',null,'rajz, írás, mese, szavak'))),
    h('p',{class:'note'},'Eredeti feladatok, Chrisler hangjával és az Angolon illusztrációival. Nincs bejelentkezés, nincs pontgyűjtés, minden csak ezen az eszközön marad. Ez egy korai kísérleti változat, nem hivatalos tankönyv és nincs állami oktatási jóváhagyása.'),
    h('footer',{class:'small'},`Tanulóvilág × Angolon Kids · ${TV.version}`)));
}
function route(){
  TV.stopAudio();
  const p=(location.hash||'#/home').replace(/^#\//,'').split('?')[0]; const fn = p==='home'||p===''?home:TV.routes[p];
  $('#back').hidden = (p==='home'||p==='');
  try{ (fn||home)(); }catch(e){ console.error(e); TV.mount(h('div',{class:'panel'},h('p',null,'Hoppá, valami nem sikerült.'),h('a',{class:'btn',href:'#/home'},'Főoldal'))); }
  $('#app').focus({preventScroll:true});
}
$('#back').onclick=()=>{ const p=(location.hash||'').replace(/^#\//,'').split('/'); if(p.length>1){ p.pop(); location.hash='#/'+p.join('/'); } else location.hash='#/home'; };
$('#mute').onclick=()=>TV.setMuted(!TV.muted);
$('#replay').onclick=()=>TV.replay();
TV.setMuted(TV.muted);
addEventListener('hashchange',route); route();
if('serviceWorker' in navigator && location.protocol==='https:') { /* offline caching intentionally not enabled in pilot-0.1 */ }
})();
