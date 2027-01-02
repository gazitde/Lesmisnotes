'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const c={window:{}};vm.runInNewContext(fs.readFileSync('dist/extras.js','utf8'),c);
const chapters=c.window.EXTRA_CONTENT.chapterCompanion.chapters;
for(const lang of ['he','en'])test(`year of lights: 365 lights coloured by the five parts, first week questions, tools (${lang})`,()=>{
 const html=fs.readFileSync(`dist/${lang}/reading-2027/index.html`,'utf8'),lights=[...html.matchAll(/<a data-reader-link class="p(\d)([^"]*)" style="--s:[\d.]+" href="[^"]+" aria-label="([^"]+)">/g)];
 assert.equal(lights.length,365);assert.deepEqual(lights.map(m=>+m[1]),Array.from(chapters,x=>x.part),'Each light has the colour of its part');
 assert.equal(lights.filter(m=>m[2].includes('is-on')).length,1);assert.ok(lights[0][2].includes('is-on'),'The built page opens on the first day');assert.ok(!html.includes('is-today')&&!html.includes('is-read"'));
 assert.equal(new Set(lights.map(m=>m[3])).size,365,'Every light says its own date');
 assert.equal((html.match(/data-yl-go="/g)||[]).length,17,'Twelve months and five parts to jump to');
 assert.equal((html.match(/type="radio" name="year-week"/g)||[]).length,7);assert.equal((html.match(/class="year-question"/g)||[]).length,7,'All seven questions are in the page');
 for(const href of ['webcal://www.lesmisnotes.com/LesMisNotes-2027-','calendar.google.com/calendar/render','.ics" download','.pdf" download','data-share-url='])assert.ok(html.includes(href),href);
});
test('year of lights stays small',()=>assert.ok(fs.statSync('dist/pieces/year-lights.js').size+fs.statSync('dist/pieces/year-lights.css').size<32000));
