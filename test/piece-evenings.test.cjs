'use strict';
// The concert stage: every name on it is one the site already holds, and the page reads in full without JavaScript.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const w={};vm.createContext(w);w.window=w;for(const f of ['research','extras','special-events-data','pieces','pieces/evenings'])vm.runInContext(fs.readFileSync(`dist/${f}.js`,'utf8'),w);
const R=Object.assign(w.RESEARCH,w.EXTRA_CONTENT),events=R.specialEvents,code=fs.readFileSync('dist/pieces/evenings.js','utf8');
const plain=s=>s.replace(/['’׳]/g,'׳').normalize('NFC'),all=plain(['research','extras','special-events-data','app','stories'].map(f=>fs.readFileSync(`dist/${f}.js`,'utf8')).join('\n'));
const table=name=>vm.runInNewContext('('+code.match(new RegExp(`const ${name}=([\\s\\S]*?\\n[}\\]]);`))[1]+')');
const CAST=table('CAST'),GUESTS=table('GUESTS'),CROWD=table('CROWD');
const people=([he,en])=>[...he.split(' ו').length===2?he.split(/ ו(?=\S+ )/):[he],...en.split(' and ')];
test('every singer on the stage is named in the site’s own records, in both languages',()=>{
 const names=[...Object.values(CAST).flatMap(c=>Object.values(c)),...GUESTS.map(g=>g[1])];assert.ok(names.length>35);
 for(const pair of names)for(const n of people(pair))assert.ok(all.includes(plain(n)),n);
});
test('roles agree with the cast lines of the concerts',()=>{
 const word={valjean:/Valjean/,javert:/Javert/,fantine:/Fantine/,eponine:/Éponine/,marius:/Marius/,cosette:/Cosette/,enjolras:/Enjolras/,thenardiers:/Thénardier/};
 let checked=0;
 for(const e of events)for(const part of e.cast.en.split(/; |\. (?=Also)|\.$/)){const [name,role]=part.split(' — ');if(!role)continue;for(const [id,re] of Object.entries(word))if(re.test(role)&&CAST[e.id]){assert.equal(CAST[e.id][id][1],name.trim(),e.id+' '+id);checked++}}
 assert.ok(checked>=22,String(checked));
 // The 2010 roles that the cast line leaves out are in the credits of the filmed concert.
 const credits=R.gallery.items.flatMap(x=>x.credits||[]).filter(c=>c.url?.includes('25th-anniversary-concert-at-the-o2'));
 for(const c of credits){const id=Object.keys(word).find(k=>word[k].test(c.role.en));assert.ok(CAST['concert-2010'][id][1].includes(c.name.en),c.name.en)}
 assert.ok(credits.length>=8);
});
test('the numbers behind the singers are the numbers in the stories',()=>{
 const text=id=>JSON.stringify(events.find(e=>e.id===id));
 for(const [id,[n]] of Object.entries(CROWD))assert.ok(text(id).includes(String(n)),id);
 assert.match(events[0].paragraphs[0].en,/Seventeen performers.*each singing in his own language/);
});
for(const lang of ['he','en'])test(`${lang}: five stories in full, five links between them, no spoilers or players`,()=>{
 const html=fs.readFileSync(`dist/${lang}/special-events/index.html`,'utf8'),esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;');
 for(const e of events){assert.ok(html.includes(`href="#${e.id}" data-ev-year`),e.id);for(const p of e.paragraphs)assert.ok(html.includes(esc(p[lang])));assert.ok(html.includes(esc(e.cast[lang])));for(const l of e.links)assert.ok(html.includes(esc(l.url)))}
 assert.ok(!/<article class="special-event"[^>]*hidden/.test(html),'Without JavaScript every story is open');
 assert.ok(!html.includes('undefined'));assert.equal((html.match(/data-ev-role=/g)||[]).length,8);
 assert.match(html,/<script src="\/pieces\/evenings\.js/);
});
test('the piece stays small',()=>{assert.ok(fs.statSync('dist/pieces/evenings.js').size+fs.statSync('dist/pieces/evenings.css').size<34000)});
