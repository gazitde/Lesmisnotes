'use strict';
// The dilemmas on the scales: every word is there, one subject is open at a time, and nothing behind the story gate shows.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const w={};vm.createContext(w);w.window=w;for(const f of ['research','extras'])vm.runInContext(fs.readFileSync(`dist/${f}.js`,'utf8'),w);const R=Object.assign(w.RESEARCH,w.EXTRA_CONTENT);
const esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
for(const lang of ['he','en'])test(`${lang}: three weights, three hard questions, four closed doors`,()=>{
 const html=fs.readFileSync(`dist/${lang}/ideas/index.html`,'utf8'),main=html.slice(html.indexOf('<main'),html.indexOf('</main>')),d=R.philosophy.dilemmas[0];
 for(const x of R.philosophy.dilemmas)assert.ok(main.includes(esc(x.title[lang])));
 for(const p of d.perspectives)for(const k of ['title','argument','challenge'])assert.ok(main.includes(esc(p[k][lang])),k);
 for(const p of [d.vignette,d.askYourself,...d.contextParagraphs])assert.ok(main.includes(esc(p[lang]))||p===d.vignette);
 assert.equal((main.match(/data-sc-pick=/g)||[]).length,3);assert.equal((main.match(/data-reflection=/g)||[]).length,3);assert.equal((main.match(/<details name="idea-door"/g)||[]).length,4);assert.ok(!/<details[^>]* open/.test(main),'Nothing is open before a choice');
 const ids=[...main.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,'Unique ids');for(const id of ['another-view','dilemma-content','love-line','people-power','people-outcome','director-lab'])assert.ok(ids.includes(id),id);
 for(const p of d.deepening.paragraphs)assert.ok(!main.includes(esc(p[lang])));assert.ok(!main.includes('undefined'));
});
test('the piece stays small',()=>assert.ok(fs.statSync('dist/pieces/scales.js').size+fs.statSync('dist/pieces/scales.css').size<34000));
