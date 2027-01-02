'use strict';
// The film strip: actors and roles come from the site's records, and nothing is claimed where the records are silent.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const w={};vm.createContext(w);w.window=w;for(const f of ['research','extras'])vm.runInContext(fs.readFileSync(`dist/${f}.js`,'utf8'),w);
const R=Object.assign(w.RESEARCH,w.EXTRA_CONTENT),code=fs.readFileSync('dist/pieces/reel.js','utf8');
const plain=s=>s.replace(/['’׳]/g,'׳').replace(/ליאה סלונגה/g,'ליה סלונגה'),all=plain(['research','extras','special-events-data'].map(f=>fs.readFileSync(`dist/${f}.js`,'utf8')).join('\n'));
const FILMS=vm.runInNewContext('('+code.match(/const FILMS=([\s\S]*?\n\});/)[1]+')');
const split=([he,en])=>[...he.split(/ ו(?=\S+ \S)/),...en.split(' and ')];
test('ten adaptations, each with its own picture',()=>{assert.deepEqual(Object.keys(FILMS),Array.from(R.adaptations,a=>a.id));for(const f of Object.values(FILMS))for(const s of ['','-t'])assert.ok(fs.existsSync(`dist/assets/sets/${f.set}${s}.webp`))});
test('every actor is named in the site’s own records, in both languages',()=>{for(const f of Object.values(FILMS))for(const p of [...Object.values(f.cast),...(f.with?[f.with]:[])])for(const n of split(p))assert.ok(all.includes(plain(n)),n)});
test('roles agree with the summaries, the comparison and the credits',()=>{
 const summary=id=>plain(R.adaptations.find(a=>a.id===id).summary.en),says=(id,re)=>assert.match(summary(id),re);
 says('screen-1934',/Harry Baur plays Jean Valjean opposite Charles Vanel as Javert/);says('screen-1935',/Fredric March and Charles Laughton play Valjean and Javert/);
 says('screen-1958',/Jean Gabin plays Valjean, Bernard Blier plays Javert and Bourvil plays Thénardier/);says('screen-1978',/Richard Jordan as Jean Valjean and Anthony Perkins as Javert/);says('screen-2026',/Vincent Lindon as Valjean and Tahar Rahim as Javert/);
 for(const c of R.adaptationComparison.cards.filter(c=>c.adaptationId))for(const x of c.cast){assert.equal(FILMS[c.adaptationId].cast[x.characterId][1],x.performer.en);assert.equal(plain(FILMS[c.adaptationId].cast[x.characterId][0]),plain(x.performer.he))}
 const film=Object.values(R.performerCredits).flatMap(p=>p.performers||[]).filter(p=>p.roleEn?.startsWith('2012 film: ')),id={Cosette:'cosette',Marius:'marius',Enjolras:'enjolras','Éponine':'eponine','Madame Thénardier':'thenardiers','Thénardier':'thenardiers'};let n=0;
 for(const p of film){const r=id[p.roleEn.slice(11)];if(!r)continue;n++;assert.ok(FILMS['screen-2012'].cast[r][1].includes(p.nameEn),p.nameEn)}assert.ok(n>=6);
});
test('where the records name the leads without their roles, no role is claimed',()=>{for(const id of ['screen-1998','screen-2000']){assert.deepEqual(Object.keys(FILMS[id].cast),[]);assert.ok(FILMS[id].with)}});
for(const lang of ['he','en'])test(`${lang}: ten cards in full, one strip, and the 2012 answer`,()=>{
 const html=fs.readFileSync(`dist/${lang}/screen/index.html`,'utf8'),esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;');
 for(const a of R.adaptations){assert.ok(html.includes(`<article class="screen-card" id="${a.id}"`));assert.ok(html.includes(`href="#${a.id}" data-rl-film`));for(const k of ['summary','lens','format','title'])assert.ok(html.includes(esc(a[k][lang]).replace(/'/g,'&#39;'))||html.includes(esc(a[k][lang])),a.id+k)}
 assert.ok(!/class="screen-card"[^>]*hidden/.test(html),'Without JavaScript every card is open');assert.ok(!html.includes('undefined'));
 for(const id of ['screen-grid','adaptation-comparison','screen-performances','film-versus-stage','adaptation-compare-1995'])assert.equal(html.split(`id="${id}"`).length,2,id);
 assert.ok(html.indexOf('id="film-versus-stage"')<html.indexOf('id="adaptation-comparison"'));
});
test('the piece stays small',()=>{assert.ok(fs.statSync('dist/pieces/reel.js').size+fs.statSync('dist/pieces/reel.css').size<34000)});
