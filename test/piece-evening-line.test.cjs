'use strict';
// The evening as a line of lights: 38 songs in order, and no face under a light that the site does not already name in the open.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=f=>fs.readFileSync(`dist/${f}.js`,'utf8'),code=read('pieces/evening-line'),app=read('app');
const w={URLSearchParams};vm.createContext(w);w.window=w;for(const f of ['research','extras','character-profiles-data','seo','search','pieces','pieces/evening-line'])vm.runInContext(read(f),w);
const R=Object.assign(w.RESEARCH,w.EXTRA_CONTENT),songs=R.musical.songentries,draw=(lang,spoiler)=>w.Pieces['evening-line'].html({lang,route:'musical-journey',spoiler,R});
const OPEN=vm.runInNewContext('('+code.match(/const OPEN=(\{[\s\S]*?\});/)[1]+')'),cell=(html,id)=>html.match(new RegExp(`<li class="ev-song[^>]*data-ev-song="${id}">[\\s\\S]*?</li>`))[0],faces=html=>[...html.matchAll(/data-ev-face="(\w+)"/g)].map(m=>m[1]);
test('every name shown before the story is opened is already public elsewhere on the site',()=>{
 const home=Object.fromEntries([...app.slice(app.indexOf('const homeSongs=['),app.indexOf('];',app.indexOf('const homeSongs=['))).matchAll(/id:'([\w-]+)'[^\n]*?who:'(\w+)'/g)].map(m=>[m[1],m[2]])),profiles=w.CHARACTER_PROFILES.profiles;
 const alias={thenardiers:/Thénardier/,cosette:/Cosette/,valjean:/Valjean/,javert:/Javert/},finale=app.match(/'one-day-more':\{set:'barricade',cast:\[([^\]]+)\]/)[1].replace(/'/g,'').split(',');
 for(const [id,cast] of Object.entries(OPEN))for(const who of cast){const s=songs.find(s=>s.id===id),title=(w.SiteSearch.safeSongTitle(s)||s.title).en,ok=home[id]===who||profiles.find(p=>p.id===who).safeSongIds.includes(id)||alias[who]?.test(title)||(id==='work-song'&&alias[who]?.test(songs[0].summary.en))||(id==='one-day-more'&&finale.includes(who));assert.ok(ok,`${id}: ${who}`)}
});
for(const lang of ['he','en'])test(`${lang}: closed story, 38 links in order, safe titles only`,()=>{
 const html=draw(lang,false),page=fs.readFileSync(`dist/${lang}/musical-journey/index.html`,'utf8');
 assert.deepEqual([...html.matchAll(/data-songbook-stop="([\w-]+)"/g)].map(m=>m[1]),Array.from(songs,s=>s.id));assert.ok(!html.includes('data-score-song'));
 for(const s of songs){const c=cell(html,s.id),safe=w.SiteSearch.safeSongTitle(s);assert.equal(faces(c).join(),(OPEN[s.id]||[]).slice(0,1).join(),s.id);if(safe){assert.ok(c.includes(safe[lang]));if(!safe[lang].includes(s.title[lang]))assert.ok(!html.includes(s.title[lang].replace(/&/g,'&amp;')),s.title[lang])}assert.equal((page.match(new RegExp(`data-songbook-stop="${s.id}"`,'g'))||[]).length,1)}
 for(const s of songs.slice(1))assert.ok(!html.includes(s.summary[lang]),'Only the opening tells what happens');assert.ok(html.includes(songs[0].summary[lang])&&html.includes(songs[0].question[lang]));assert.ok(!html.includes('undefined'));
});
for(const lang of ['he','en'])test(`${lang}: open story, everyone in the records hangs under their light`,()=>{
 const html=draw(lang,true);assert.ok(!html.includes('ev-stage')&&!html.includes('data-songbook-stop'));
 for(const s of songs){if(s.id!=='one-day-more')assert.equal(faces(cell(html,s.id)).join(),[...new Set(s.characterIds||[])].join(),s.id);assert.ok(cell(html,s.id).includes('ev-many')===s.characters.some(c=>/^(Prisoners|Police|Factory workers|Women|Women and customers|Customers|Students|Citizens|Gang|Company|Guests)$/.test(c.en)),s.id)}
 assert.equal((html.match(/data-ev-who="\w+"/g)||[]).length,10,'Ten people to follow');
});
test('the piece stays small',()=>assert.ok(fs.statSync('dist/pieces/evening-line.js').size+fs.statSync('dist/pieces/evening-line.css').size<34000));
