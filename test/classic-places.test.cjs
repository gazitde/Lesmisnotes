'use strict';
// The classic views of the globe, the board of dates and the two maps: everything is there, and the choice goes over and back.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {page}=require('./helpers/tiny-dom.cjs');
const read=f=>fs.readFileSync(`dist/${f}.js`,'utf8'),load=(p,...files)=>{vm.createContext(p.window);for(const f of files)vm.runInContext(read(f),p.window);return p};
const bodyOf=(lang,route)=>fs.readFileSync(`dist/${lang}/${route}/index.html`,'utf8');
function world(lang,city=''){const p=load(page(lang),'world-data','pieces','world'),W=p.window.WorldStage,visits=[];p.body.innerHTML=W.page({lang,city,search:''});W.mount(p.body,{navigate:s=>visits.push(s)});return {...p,W,visits,D:p.window.WORLD_STAGES,$:s=>p.body.querySelector(s),$$:s=>p.body.querySelectorAll(s)}}

for(const lang of ['he','en'])test(lang+': the plain list of the world holds every production, with place, date, words and all sources',()=>{
 const w=world(lang);assert.equal(w.$('.classic-room'),null);w.flip(true);const room=w.$('.classic-room');assert.ok(room);assert.ok(w.$('.world-hero').classList.contains('vb-off'));
 assert.equal(room.querySelectorAll('[data-c]').length,w.D.cities.length);assert.equal(room.querySelectorAll('.world-line').length,w.D.cities.reduce((n,c)=>n+c.p.length,0));
 for(const c of w.D.cities){const b=room.querySelector(`[data-c="${c.s}"]`);assert.ok(b.textContent.includes(c.n[lang]));b.click();assert.equal(b.getAttribute('aria-expanded'),'true');const more=b.nextElementSibling;
  for(const x of c.p){assert.ok(more.textContent.includes(x.h[lang]),x.id);assert.ok(b.textContent.includes(typeof x.v==='string'?x.v:x.v[lang]),x.id);assert.ok(b.textContent.includes(x.f.slice(0,4))||x.t&&b.textContent.includes(x.t.slice(0,4)),x.id);for(const [u] of x.u)assert.ok(more.querySelectorAll('a').some(a=>a.getAttribute('href')===u),u)}
  assert.equal(w.visits.at(-1),c.s)}
 assert.doesNotMatch(room.textContent,/undefined|null|NaN/);
});
test('the city open on the globe is open in the list, and the other way round',()=>{
 const w=world('he','madrid');w.flip(true);assert.equal(w.$('[data-c="madrid"]').getAttribute('aria-expanded'),'true');for(const f of w.window.later.splice(0))f();assert.equal(w.scrolled().dataset.c,'madrid');
 w.$('[data-c="oslo"]').click();w.flip(false);assert.equal(w.$('.classic-room'),null);assert.equal(w.$('.world-page').dataset.world,'oslo');assert.ok(w.$('#world-city').textContent.includes('אוסלו'));assert.equal(w.$('[data-world-jump]').value,'oslo');
});
test('the list can be narrowed, ordered by year, and a city chosen elsewhere on the page opens in it',()=>{
 const w=world('en');w.flip(true);const room=w.$('.classic-room'),lines=()=>room.querySelectorAll('.world-line').length,pick=(n,v)=>w.set(room.querySelector(`[name=${n}][value=${v}]`),v),total=lines();
 let sum=0;for(const s of ['now','coming','past']){pick('world-when',s);assert.ok(lines()>0,s);sum+=lines()}assert.equal(sum,total);
 pick('world-by','year');pick('world-when','all');assert.equal(lines(),total);assert.equal(room.querySelector('h3').textContent,'1980');
 const find=room.querySelector('input[type=search]');w.set(find,'israel');assert.ok(lines()>0&&lines()<15);w.set(find,'qqq');assert.equal(lines(),0);assert.match(room.querySelector('.classic-count').textContent,/No production/);
 w.set(w.$('[data-world-jump]'),'paris');assert.equal(room.querySelector('[data-c="paris"]').getAttribute('aria-expanded'),'true');assert.equal(w.focused().dataset.c,'paris');
 room.querySelector('[data-world-seen="paris"]').click();assert.equal(room.querySelector('[data-world-seen="paris"]').getAttribute('aria-pressed'),'true');
 w.$('[data-world-start]').click();assert.equal(w.$('.world-page').dataset.world,'');
 room.querySelector('[data-back]').click();assert.equal(w.$('.classic-room'),null);w.W.cleanup();
});

function board(lang){const p=load(page(lang),'world-data','pieces','pieces/watch-board');const el=p.body;vm.runInContext('window.all=window.Pieces',p.window);const piece=p.window.Pieces['watch-board'];el.innerHTML=piece.html({lang});const end=piece.mount(el,{lang});return {...p,end,$:s=>el.querySelector(s),$$:s=>el.querySelectorAll(s)}}
for(const lang of ['he','en'])test(lang+': the board in one list holds every ticket, its dates and its link',()=>{
 const b=board(lang),tickets=b.$$('.wb-ticket');assert.ok(tickets.length>30);b.flip(true);const room=b.$('.classic-room'),rows=room.querySelectorAll('li');assert.equal(rows.length,tickets.length);
 for(const t of tickets){const li=rows.find(x=>x.dataset.id===t.dataset.id);assert.ok(li,t.dataset.id);for(const s of ['.show-when','.wb-note','.show-city'])assert.ok(li.textContent.includes(t.querySelector(s).textContent),t.dataset.id+s);for(const s of ['.show-source','.show-city'])assert.ok(li.querySelectorAll('a').some(a=>a.getAttribute('href')===t.querySelector(s).getAttribute('href')))}
 assert.doesNotMatch(room.textContent,/undefined|null|NaN/);b.end();assert.equal(b.$('.classic-room'),null);
});
test('month and place go from the board to the list and back',()=>{
 const b=board('en');b.set(b.$('[name=wb-region][value=asia]'),'asia');b.$('[data-step="1"]').click();const shown=b.$$('.wb-ticket').filter(x=>!x.hidden).length,month=b.$('.wb-month b').textContent;
 b.flip(true);const room=b.$('.classic-room'),f=k=>room.querySelector(`[data-f="${k}"]`);assert.equal(f('month').value,'1');assert.equal(f('where').value,'asia');assert.equal(room.querySelectorAll('li').length,shown);
 b.flip(false);assert.equal(b.$('.wb-month b').textContent,month);b.flip(true);
 const again=b.$('.classic-room');b.set(again.querySelector('[data-f="month"]'),'');b.set(again.querySelector('[data-f="where"]'),'cc-US');assert.ok(again.querySelectorAll('li').length>3);b.set(again.querySelector('[data-f="q"]'),'zzz');assert.equal(again.querySelectorAll('li').length,0);
 b.set(b.$('[data-wb-jump]'),b.$$('.wb-ticket').find(x=>x.textContent.includes('Madrid')).dataset.id);assert.ok(b.focused().textContent.includes('Madrid'));
 b.flip(false);assert.ok(b.$('.wb-ticket.is-lead').textContent.includes('Madrid'));assert.ok(b.$('[name=wb-region][value=all]').checked);
 b.set(b.$('[data-wb-jump]'),b.$$('.wb-ticket').find(x=>x.textContent.includes('Haifa')).dataset.id);assert.equal(b.$$('.wb-ticket').find(x=>x.textContent.includes('Haifa')).hidden,false);
});

function maps(lang,{spoiler=false,search=''}={}){const p=load(page(lang),'places-data','pieces','places');p.window.location.search=search;const A=p.window.PlaceAtlas;let loads=0;p.window.document.head.append=p.window.document.head.appendChild=()=>{loads++};
 p.body.innerHTML=A.mapSection({lang,spoiler,route:'map'});A.mount({lang,spoiler,route:'map'});return {...p,A,loads:()=>loads,$:s=>p.body.querySelector(s),$$:s=>p.body.querySelectorAll(s)}}
for(const lang of ['he','en'])test(lang+': the map as a list has all nine places, where they are and what is known, and keeps the story closed',()=>{
 const m=maps(lang);assert.equal(m.loads(),1);m.flip(true);const room=m.$('.classic-room');assert.equal(room.querySelectorAll('[data-fold]').length,9);
 for(const x of m.window.PLACE_CONTENT.places){const d=room.querySelector(`[data-fold="${x.id}"]`),text=d.textContent;for(const k of ['name','precisionLabel','region','shortIntro','mapNote'])assert.ok(text.includes(x[k][lang]),x.id+k);assert.ok(!text.includes(x.novel[lang]));for(const s of [...x.historySources,...x.novelRefs,{url:x.photo.sourceUrl}])assert.ok(d.querySelectorAll('a').some(a=>a.getAttribute('href')===s.url));assert.ok(d.querySelector(`[data-place-essay="${x.id}"]`))}
 const open=maps(lang,{spoiler:true});open.flip(true);assert.ok(open.$('.classic-room').textContent.includes(open.window.PLACE_CONTENT.places[0].novel[lang]));
});
test('the place open in the list is the place on the map, and the street map is not fetched for the list',()=>{
 const m=maps('en',{search:'?place=bastille'});m.flip(true);assert.ok(m.$('[data-fold="bastille"]').open);m.$('[data-fold="montfermeil"]').querySelector('summary').click();assert.match(m.window.address,/place=montfermeil/);m.flip(false);assert.match(m.$('#geo-card').textContent,/Montfermeil/);
 m.A.cleanup();m.flip(true);const before=m.loads();m.A.mount({lang:'en',spoiler:false,route:'map'});assert.ok(m.$('.classic-room'));assert.equal(m.loads(),before);
});
function guide(lang,search='',spoiler=false){const p=page(lang),w=p.window,kept=new Map(spoiler?[['barricade-spoilers','on']]:[]),store={getItem:k=>kept.get(k)??null,setItem:(k,v)=>kept.set(k,v),removeItem:k=>kept.delete(k)};
 p.body.innerHTML='<a class="skip"></a><div id="app"></div><div id="toast"></div>';w.document.addEventListener=()=>{};w.document.head.appendChild=w.document.head.append=()=>{};w.location.pathname=`/${lang}/map/`;w.location.search=search;w.location.hash='';
 Object.assign(w,{localStorage:store,sessionStorage:store,scrollTo(){},Comfort:{...w.Comfort,stop(){},refresh(){}}});w.matchMedia=()=>({matches:true,addEventListener(){}});
 load(p,...[...bodyOf(lang,'map').matchAll(/<script src="\/([a-z/-]+)\.js\?/g)].map(m=>m[1]).filter(f=>f!=='comfort'));return p}
for(const lang of ['he','en'])test(lang+': the drawn map as a list has all nine stops with their sources, and its choice goes back to the drawing',()=>{
 const g=guide(lang),w=g.window,places=(w.EXTRA_CONTENT.map||w.RESEARCH.map).places,$=s=>g.body.querySelector(s);assert.equal(places.length,9);g.flip(true);const room=$('#story-atlas').querySelector('.classic-room');assert.equal(room.querySelectorAll('[data-fold]').length,9);
 for(const x of places){const d=room.querySelector(`[data-fold="${x.id}"]`);for(const k of ['name','region','storyRole'])assert.ok(d.textContent.includes(x[k][lang]),x.id+k);if(x.journey){assert.ok(!d.textContent.includes(x.journey.event[lang]));assert.ok(d.textContent.replace(/\s/g,'').includes(x.journey.dateLabel[lang].replace(/\s/g,'')))}}
 room.querySelector('[data-fold="plumet"]').querySelector('summary').click();g.flip(false);assert.equal($('.place-tabs [data-place="plumet"]').getAttribute('aria-pressed'),'true');assert.equal($('.atlas-switch [data-map-scope="paris"]').getAttribute('aria-pressed'),'true');
});
test('the bar stands in the built pages and the plain lists do not',()=>{for(const lang of ['he','en']){for(const [route,n] of [['world',1],['world/paris',1],['watch',1],['map',2]]){const html=bodyOf(lang,route);assert.equal(html.split('data-view-bar').length-1,n,route);assert.ok(!html.includes('classic-room'),route)}assert.ok(!bodyOf(lang,'home').includes('data-world-jump'))}});
