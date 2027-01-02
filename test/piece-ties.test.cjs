'use strict';
// A character's scene: with the story closed only the ties marked safe, in their safe words; with it open, all of them.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const w={URLSearchParams};vm.createContext(w);w.window=w;for(const f of ['research','extras','character-profiles-data','character-profiles','seo','search','pieces','pieces/ties'])vm.runInContext(fs.readFileSync(`dist/${f}.js`,'utf8'),w);
const R=Object.assign(w.RESEARCH,w.EXTRA_CONTENT),esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;');
for(const p of w.CHARACTER_PROFILES.profiles)for(const lang of ['he','en'])test(`${p.id} ${lang}`,()=>{
 const draw=spoiler=>w.Pieces.ties.html({lang,route:'character-'+p.id,spoiler,R}),safe=draw(false),full=draw(true),page=fs.readFileSync(`dist/${lang}/character-${p.id}/index.html`,'utf8'),with_=h=>[...h.matchAll(/data-ti-with="(\w+)"/g)].map(m=>m[1]).sort().join();
 const mine=p.relationshipIds.map(id=>R.relationships.find(r=>r.id===id)),other=r=>r.from===p.id?r.to:r.from,open=mine.filter(r=>r.spoilerLevel===0);
 assert.equal(with_(safe),[...open.map(other),...(p.id==='eponine'?['thenardiers']:[])].sort().join());assert.equal(with_(full),mine.map(other).sort().join());
 for(const r of mine){assert.ok(full.includes(esc(r.label[lang]))&&full.includes(esc(r.context[lang])));for(const out of [safe,page]){assert.ok(!out.includes(esc(r.context[lang])),r.id);if(r.spoilerLevel===0)assert.ok(out.includes(esc(r.safeLabel[lang]))&&out.includes(esc(r.safeContext[lang])))}}
 if(p.id==='eponine')assert.ok(p.safeIntro.en.startsWith('Éponine is the eldest daughter')||/daughter/.test(p.safeIntro.en.split('.')[0]),'Her own introduction says whose daughter she is');
 const song=h=>[...h.matchAll(/focus=song%3A([\w-]+)/g)].map(m=>m[1]).join();assert.equal(song(safe),p.safeSongIds.join());assert.equal(song(full),p.songIds.join());
 const c=R.chapterCompanion.chapters.find(x=>x.id===p.firstAppearance.chapterId);assert.ok(page.includes('focus='+encodeURIComponent('chapter:'+c.id))&&safe.includes(` ${c.ordinal} `));
 assert.ok(safe.includes('?view=full')&&!full.includes('?view=full'));assert.ok(page.includes(`person=${p.id}&view=all#relationship-map`));assert.ok(!/undefined|null/.test(safe+full));
});
test('the piece stays small',()=>assert.ok(fs.statSync('dist/pieces/ties.js').size+fs.statSync('dist/pieces/ties.css').size<34000));
