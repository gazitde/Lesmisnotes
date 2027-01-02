'use strict';
// The five volumes at the entrance of the reading companion, as they are built into the page.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const c={window:{}};vm.runInNewContext(fs.readFileSync('dist/extras.js','utf8'),c);
const E=c.window.EXTRA_CONTENT,chapters=E.chapterCompanion.chapters,parts=E.readingLocator.parts;
for(const lang of ['he','en'])test(`shelf: every volume, book and chapter is a real link, one volume is open (${lang})`,()=>{
 const html=fs.readFileSync(`dist/${lang}/novel-journey/index.html`,'utf8'),shelf=html.slice(html.indexOf('data-piece="book-shelf"'),html.indexOf('shelf-below'));
 assert.equal((shelf.match(/data-bs-tab="/g)||[]).length,5);
 for(const p of parts){assert.ok(shelf.includes(`id="reader-part-overview-p${p.part}"`),'The old address of each part still lands');assert.ok(shelf.includes(`style="--n:${chapters.filter(x=>x.part===p.part).length}"`),'A volume is as thick as its chapters')}
 assert.equal((shelf.match(/class="bs-volume[^>]* hidden="until-found">/g)||[]).length,4,'One volume open');
 const links=[...shelf.matchAll(/data-c="(p\d-b\d+-c\d+)" href="([^"]+)"/g)];
 assert.deepEqual(links.map(m=>m[1]),Array.from(chapters,x=>x.id),'365 chapters in the order of the novel');
 for(const [,id,href] of links)assert.equal(href,`/${lang}/novel-journey/?focus=chapter%3A${id}`);
 for(const p of parts)for(const b of p.books)assert.ok(shelf.includes(`?focus=book%3A${b.id}"`));
 assert.ok(!/is-read|is-here|has-ribbon/.test(shelf),'The built page knows nothing of a visitor');
 for(const p of parts)for(const x of p.overviewParagraphs)assert.ok(!shelf.includes(x[lang].slice(0,40)),'Overviews stay closed');
 assert.equal((shelf.match(/data-c="[^"]+" href="[^"]+" class="is-extra"/g)||[]).length,32,'The 32 background chapters are marked');
});
test('shelf: reading progress has one store, and it is not here',()=>{
 const code=fs.readFileSync('dist/pieces/book-shelf.js','utf8');assert.ok(!/localStorage|sessionStorage|ctx\.save|fetch\(/.test(code));
 assert.ok(code.length+fs.statSync('dist/pieces/book-shelf.css').size<32000);
});
