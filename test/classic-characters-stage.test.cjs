'use strict';
// The classic views of the characters, the songs, the stages and the screen. The whole site runs here on its built pages, in a page without a browser
// (helpers/mini-dom.cjs): the switch is pressed, every item must be in the list, and what is chosen in one view is chosen in the other.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {site}=require('./helpers/mini-dom.cjs');
const w={};vm.createContext(w);w.window=w;for(const f of ['research','extras','special-events-data'])vm.runInContext(fs.readFileSync(`dist/${f}.js`,'utf8'),w);const R=Object.assign(w.RESEARCH,w.EXTRA_CONTENT);
const open=(name,at,o)=>{const p=site(at,o);p.tick();p.el=()=>p.doc.querySelector(`[data-piece="${name}"]`);return p},flat=s=>s.replace(/\s+/g,' ');
const list=(name,at,o)=>{const p=open(name,at,o);p.toggle(p.el());assert.ok(p.room(p.el()),name);return p},words=p=>flat(p.room(p.el()).textContent),links=p=>p.room(p.el()).querySelectorAll('a').map(a=>a.getAttribute('href')),marked=p=>p.el().querySelector('[data-row][aria-current=true]')?.dataset.row;
const PAGES={'people-list':'characters',ties:'character-valjean','evening-line':'musical-journey','one-voice':'one-day-more','empty-light':'on-my-own','israel-stage':'israel',scales:'ideas',reel:'screen',evenings:'special-events'};

for(const [name,route] of Object.entries(PAGES))test(`${name}: a bar in both languages, and nothing of the classic view until somebody asks`,()=>{
 for(const lang of ['he','en']){const html=fs.readFileSync(`dist/${lang}/${route}/index.html`,'utf8');assert.equal((html.match(/data-vb-switch/g)||[]).length,1);assert.doesNotMatch(html,/classic-room|classic-list|classic-table/);
  const help=html.match(/<p class="vb-line"[^>]*>([^<]+)<\/p>/)[1];assert.match(help,lang==='he'?/[א-ת]/:/^[^א-ת]+$/);assert.doesNotMatch(help,/[—–!]/);
  const p=open(name,`/${lang}/${route}/`);assert.ok(!p.room(p.el()));p.toggle(p.el());const text=words(p);assert.doesNotMatch(text,/undefined|null|NaN|\[object/);p.toggle(p.el());assert.ok(!p.room(p.el()));assert.ok(!p.el().querySelector('.vb-off'))}
 const next=open(name,`/he/${route}/`,{view:true});assert.ok(next.room(next.el()),'The choice holds on the next page');
});
test('the map: every tie of every person, by the map’s own spoiler rules',()=>{
 for(const lang of ['he','en'])for(const spoiler of [false,true]){const p=list('people-list',`/${lang}/characters/`,{spoiler}),text=words(p),pairs=new Set();
  for(const c of R.characters){assert.ok(text.includes(c.name[lang])&&text.includes(flat(c.safeIntro[lang])));if(spoiler)for(const e of c.connections){const pair=[c.id,e.id].sort().join('-');pairs.add(pair);assert.ok(text.includes(e.label[lang]),pair);assert.equal(p.el().querySelectorAll(`[data-row="${pair}"]`).length,2,pair)}}
  for(const r of R.relationships){const safe=r.spoilerLevel===0;if(spoiler){assert.ok(text.includes(r.label[lang])&&text.includes(flat(r.context[lang])));if(r.canonNote)assert.ok(text.includes(flat(r.canonNote[lang])));for(const x of r.references)assert.ok(links(p).includes(x.url),r.id)}
   else{assert.equal(text.includes(r.label[lang]),false,r.id);assert.ok(!text.includes(flat(r.context[lang])));if(safe){assert.ok(text.includes(r.safeLabel[lang])&&text.includes(flat(r.safeContext[lang])));for(const x of r.safeReferences)assert.ok(links(p).includes(x.url))}}}}
});
test('the map: the person chosen in one view is chosen in the other, and a link to one tie opens it',()=>{
 const p=open('people-list','/he/characters/'),map=p.doc.getElementById('relationship-person'),name=id=>R.characters.find(c=>c.id===id).name.he;
 map.choose('fantine');p.toggle(p.el());assert.equal(p.el().querySelector('select').value,'fantine');assert.ok(p.rows(p.el()).every(r=>r.dataset.who==='fantine'));
 p.el().querySelector('select').choose('javert');assert.match(p.w.location.search,/person=javert/);p.toggle(p.el());assert.equal(map.value,'javert');assert.equal(p.doc.getElementById('relationship-current-name').textContent,name('javert'));
 const q=open('people-list','/he/characters/?person=valjean&edge=bishop-valjean&view=all#relationship-map',{view:true});assert.equal(q.doc.reached.dataset.row,'bishop-valjean');assert.equal(q.doc.reached.getAttribute('aria-current'),'true');
 const all=list('people-list','/he/characters/'),before=all.rows(all.el()).length;all.press(all.el(),'input[name=kind][value=conflict]');const after=all.rows(all.el());assert.ok(after.length&&after.length<before&&after.every(r=>r.dataset.kind==='conflict'));
});
test('ties: the same words, and the same person in the light',()=>{
 for(const c of R.characters)for(const spoiler of [false,true]){const p=open('ties',`/he/character-${c.id}/`,{spoiler}),el=p.el(),people=el.querySelectorAll('[data-ti-with]').map(b=>b.dataset.tiWith);if(!people.length){assert.ok(!el.querySelector('.view-bar'));continue}
  const last=people.at(-1),said=el.querySelectorAll('.ti-tie').map(a=>[a.dataset.tiTie,...a.querySelectorAll('h3,p').slice(1,-1).map(x=>flat(x.textContent))]);p.press(el,`[data-ti-with="${last}"]`);p.toggle(el);assert.equal(marked(p),last);assert.deepEqual(p.rows(el).map(r=>r.dataset.row).sort(),people.slice().sort());
  for(const [who,...x] of said){const row=flat(el.querySelector(`[data-row="${who}"]`).textContent);for(const s of x)assert.ok(row.includes(s),`${c.id} ${who}`)}
  p.press(el,`[data-row="${people[0]}"]`);p.toggle(el);assert.equal(el.querySelector('[data-ti-with][aria-pressed=true]').dataset.tiWith,people[0])}
});
test('the evening: 38 songs by act with who sings, and the same choice in both views',()=>{
 for(const lang of ['he','en'])for(const spoiler of [false,true]){const p=list('evening-line',`/${lang}/musical-journey/`,{spoiler}),el=p.el(),rows=p.rows(el);assert.deepEqual(rows.map(r=>r.dataset.row),Array.from(R.musical.songentries,s=>s.id));
  for(const s of R.musical.songentries){const row=flat(el.querySelector(`li[data-row="${s.id}"]`).textContent),safe=p.w.SiteSearch.safeSongTitle(s),faces=flat(el.querySelector(`[data-ev-song="${s.id}"] .ev-sr`)?.textContent||'').replace(/^\. /,'');assert.ok(row.includes((!spoiler&&safe||s.title)[lang]),s.id);assert.ok(row.includes(faces),s.id);if(!spoiler&&safe&&!safe[lang].includes(s.title[lang]))assert.ok(!row.includes(s.title[lang]),s.id)}
  if(!spoiler)for(const s of R.musical.songentries.slice(1))assert.ok(!words(p).includes(flat(s.summary[lang])),'Only the opening tells what happens')}
 const p=open('evening-line','/he/musical-journey/'),el=p.el();p.press(el,'[data-ev-who=javert]');p.press(el,'[data-ev-song=stars] a');p.toggle(el);assert.equal(marked(p),'stars');assert.equal(el.querySelector('select').value,'javert');assert.ok(p.rows(el).length>1&&p.rows(el).every(r=>r.dataset.who.split(' ').includes('javert')));
 el.querySelector('select').choose('');p.press(el,'li[data-row=beggars]');el.querySelector('select').choose('gavroche');p.toggle(el);assert.equal(el.querySelector('.ev-song [aria-current=true]').dataset.songbookStop,'beggars');assert.equal(el.querySelector('[data-ev-who][aria-pressed=true]').dataset.evWho,'gavroche');
});
test('the evening: find, act, a link to one song, and the door to the whole story',()=>{
 const p=list('evening-line','/he/musical-journey/'),el=p.el(),n=R.musical.songentries.filter(s=>s.act===1).length;p.press(el,'input[name=act][value="1"]');assert.equal(p.rows(el).length,n);assert.equal(el.querySelectorAll('[data-group]').filter(g=>!g.hidden).length,1);p.press(el,'input[name=act][value=""]');
 el.querySelector('input[name=find]').choose('on my own');assert.deepEqual(p.rows(el).map(r=>r.dataset.row),['on-my-own']);assert.match(el.querySelector('.classic-count').textContent,/שיר אחד/);
 assert.equal(open('evening-line','/en/musical-journey/?focus=song:bring-him-home&view=journey',{view:true}).doc.reached.dataset.row,'bring-him-home');
 p.press(el,'.classic-room [data-songbook-stop="on-my-own"]');p.tick();assert.ok(!p.doc.querySelector('[data-songbook-stop]'),'The story is open');assert.ok(p.room(p.el()),'The list stays after the story is opened');assert.equal(marked(p),'on-my-own');p.press(p.el(),'.classic-room [data-score-song=stars]');assert.match(p.w.location.search,/song%3Astars/);assert.equal(marked(p),'stars');
});
test('one day more: seven voices and everyone, with the recording that suits each',()=>{
 const p=open('one-voice','/en/one-day-more/'),el=p.el(),ids=el.querySelectorAll('[name=ov-voice]').map(r=>r.value);p.press(el,'#ov-eponine');p.toggle(el);assert.equal(el.querySelector('button[data-row][aria-pressed=true]').dataset.row,'eponine');assert.deepEqual(p.rows(el).map(r=>r.dataset.row).sort(),ids.slice().sort());
 const text=words(p);for(const note of el.querySelectorAll('.ov-note'))for(const x of note.querySelectorAll('h3,p:not(.ov-want)'))assert.ok(text.includes(flat(x.kids[0].textContent).trim()),x.textContent);assert.ok(links(p).some(a=>/^https/.test(a)),'The analysis');
 p.press(el,'button[data-row=javert]');p.toggle(el);assert.equal(el.querySelector('#ov-javert').checked,true);assert.equal(el.querySelector('#ov-eponine').checked,false);
});
test('on my own: three performances, each with its question and link',()=>{
 const p=open('empty-light','/he/on-my-own/'),el=p.el(),plays=el.querySelectorAll('.el-play').map(a=>a.getAttribute('href')),asks=el.querySelectorAll('.el-take p').map(x=>x.textContent);p.press(el,'#el-concert');p.toggle(el);assert.equal(marked(p),'concert');assert.deepEqual(links(p),plays);for(const a of asks)assert.ok(words(p).includes(a));p.press(el,'[data-row=video]');p.toggle(el);assert.equal(el.querySelector('#el-video').checked,true);
});
test('israel: every name by year and role, and every note',()=>{
 for(const lang of ['he','en']){const p=list('israel-stage',`/${lang}/israel/`),el=p.el(),text=words(p);for(const act of el.querySelectorAll('.is-act')){for(const n of act.querySelectorAll('.is-names > span'))assert.ok(p.rows(el).some(r=>r.textContent.includes(n.querySelector('b').textContent)&&r.textContent.includes(n.querySelector('i').textContent)),n.textContent);const line=act.querySelectorAll('.is-head p').at(-1).textContent;assert.ok(text.includes(flat(line)))}
  for(const c of R.israel.castGroups.flatMap(g=>g.cards)){if(c.body)assert.ok(text.includes(c.body[lang]));if(c.galleryId)assert.ok(links(p).some(a=>a.endsWith(c.galleryId)))}}
 const p=open('israel-stage','/he/israel/'),el=p.el();p.press(el,'#israel-year-2016');p.toggle(el);assert.ok(p.rows(el).length===8&&p.rows(el).every(r=>r.dataset.year==='2016'));p.press(el,'.classic-room input[value="1999"]');p.toggle(el);assert.equal(el.querySelector('[name=israel-year]:checked').value,'1999');
 p.press(el,'.is-1999 [data-role=javert]');p.toggle(el);assert.equal(el.querySelector('select').value,'javert');assert.deepEqual(p.rows(el).map(r=>r.dataset.year),['1987','1999','2016']);el.querySelector('select').choose('valjean');p.toggle(el);assert.equal(el.querySelector('.is-1999 [data-role=valjean]').getAttribute('aria-pressed'),'true');
 for(const at of ['#israel-cast-dadon','?focus=israel:cast-dadon'])assert.equal(open('israel-stage','/he/israel/'+at,{view:true}).doc.reached.dataset.row,'cast-dadon');
});
test('ideas: every dilemma in a list, and the chosen one with all its views and hard questions open',()=>{
 const p=open('scales','/he/ideas/'),el=p.el(),D=R.philosophy.dilemmas;p.press(el,'.dilemma-tabs [data-dilemma="1"]');p.tick();p.toggle(el);const room=p.room(el);assert.equal(el.children[0],room,'The list stands first');assert.deepEqual(room.querySelectorAll('button').map(b=>b.textContent),Array.from(D,d=>d.title.he));assert.equal(room.querySelector('[aria-pressed=true]').dataset.dilemma,'1');
 p.press(el,'.classic-room [data-dilemma="3"]');p.tick();assert.ok(el.querySelectorAll('.challenge').every(d=>d.open));const text=flat(el.textContent);for(const x of D[3].perspectives)for(const k of ['title','argument','challenge'])assert.ok(text.includes(flat(x[k].he)));
 p.toggle(el);assert.equal(el.querySelector('.dilemma-tabs [aria-pressed=true]').dataset.dilemma,'3');assert.ok(el.querySelectorAll('.challenge').every(d=>!d.open));
});
test('screen: ten versions by year with every name, and all the cards open',()=>{
 for(const lang of ['he','en']){const p=list('reel',`/${lang}/screen/`),el=p.el();assert.deepEqual(p.rows(el).map(r=>r.dataset.row),Array.from(R.adaptations,a=>a.id));assert.ok(el.querySelectorAll('.screen-card').every(a=>!a.hidden));
  for(const a of R.adaptations){const row=el.querySelector(`[data-row="${a.id}"]`).textContent;assert.ok(row.includes(a.year)&&row.includes(a.title[lang])&&row.includes(a.format[lang]))}
  for(const c of R.adaptationComparison.cards.filter(c=>c.adaptationId))for(const x of c.cast)assert.ok(el.querySelector(`[data-row="${c.adaptationId}"]`).dataset.role.split(' ').includes(x.characterId))}
 const p=open('reel','/he/screen/'),el=p.el();p.press(el,'.rl-faces [data-rl-role=eponine]');p.press(el,'[data-rl-film="screen-2012"]');p.toggle(el);assert.equal(el.querySelector('select').value,'eponine');assert.deepEqual(p.rows(el).map(r=>r.dataset.row),['screen-2010-concert','screen-2012']);assert.equal(el.querySelectorAll('.screen-card').filter(a=>!a.hidden).length,2);assert.equal(marked(p),'screen-2012');
 p.press(el,'[data-row="screen-2010-concert"]');el.querySelector('select').choose('javert');p.toggle(el);assert.equal(el.querySelector('.rl-faces [aria-pressed=true]').dataset.rlRole,'javert');assert.equal(el.querySelector('[data-rl-film][aria-current]').dataset.rlFilm,'screen-2010-concert');assert.deepEqual(el.querySelectorAll('.screen-card').filter(a=>!a.hidden).map(a=>a.id),['screen-2010-concert']);
 const q=open('reel','/he/screen/#screen-1958',{view:true});assert.equal(q.doc.reached.id,'screen-1958');
});
test('anniversaries: who sang what on five evenings, and all five stories open',()=>{
 for(const lang of ['he','en']){const p=list('evenings',`/${lang}/special-events/`),el=p.el(),text=words(p);assert.equal(p.rows(el).length,8+8+7+7+8);for(const e of R.specialEvents)assert.ok(text.includes(e.year)&&text.includes(e.title[lang])&&text.includes(e.date[lang])&&links(p).includes('#'+e.id));assert.ok(el.querySelectorAll('.special-event').every(a=>!a.hidden))}
 const p=open('evenings','/he/special-events/'),el=p.el(),on=n=>el.querySelectorAll('.ev-cast .ev-name').map(x=>flat(x.querySelector('b').textContent)).length===n;p.press(el,'[data-ev-year="concert-2019"]');assert.ok(on(7));p.toggle(el);assert.ok(p.rows(el).every(r=>r.dataset.year==='concert-2019'));assert.deepEqual(el.querySelectorAll('.special-event').filter(a=>!a.hidden).map(a=>a.id),['concert-2019']);
 p.press(el,'.classic-room input[value="album-2026"]');p.toggle(el);assert.equal(el.querySelector('.ev').dataset.evening,'album-2026');p.press(el,'[data-ev-role=marius]');p.toggle(el);assert.equal(el.querySelector('select').value,'marius');assert.equal(p.rows(el).length,5);el.querySelector('select').choose('fantine');p.toggle(el);assert.equal(el.querySelector('.ev-cast [aria-pressed=true]').dataset.evRole,'fantine');
 assert.equal(open('evenings','/he/special-events/#gala-2025',{view:true}).doc.reached.id,'gala-2025');
});
