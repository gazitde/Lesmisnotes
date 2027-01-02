'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const C={window:{}};vm.runInNewContext(fs.readFileSync('dist/extras.js','utf8'),C);const I=C.window.EXTRA_CONTENT.israel;
const E=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
for(const lang of ['he','en']){
 const html=fs.readFileSync(`dist/${lang}/israel/index.html`,'utf8'),act=y=>html.split(`<div class="is-act is-${y}"`)[1].split('<div class="is-act is-')[0].split('<div class="is-role"')[0];
 test(lang+': five dates, each with its own stage and its own text',()=>{
  for(const y of ['1987','1993','1999','2016','2027']){assert.ok(html.includes(`id="israel-year-${y}"`));assert.ok(act(y));assert.ok((html.match(new RegExp(`data-pick="israel-year-${y}"`,'g'))||[]).length===2,y)}
  for(const s of I.sections)for(const p of s.paragraphs)assert.ok(html.includes(E(p[lang])),s.id);
 });
 test(lang+': every cast credit is on the right year’s stage, with its anchor and role',()=>{
  for(const [id,y] of [['cameri-cast','1987'],['habima-cast','2016']])for(const c of I.castGroups.find(g=>g.id===id).cards){const a=act(y);assert.ok(a.includes(`id="israel-cast-${c.id}" data-israel-id="cast-${c.id}"`),c.id);assert.ok(a.includes(`<b>${E(c.name[lang])}</b> <i>${E(c.role[lang])}</i>`),c.id)}
 });
 test(lang+': names on the 1993 and 1999 stages are names from the text below',()=>{
  const text=I.sections.flatMap(s=>s.paragraphs.map(p=>p[lang])).join(' ');
  for(const y of ['1993','1999'])for(const m of act(y).matchAll(/<b>([^<]+)<\/b> <i>/g))for(const word of m[1].split(' '))assert.ok(text.includes(word),`${y}: ${word}`);
  assert.doesNotMatch(act('2027'),/data-role=/);
 });
 test(lang+': translations, listening stops and deep links stay',()=>{
  for(const c of I.novelTranslations.items){assert.ok(html.includes(`id="israel-book-${c.id}" data-israel-id="book-${c.id}"`));for(const l of c.links)assert.ok(html.includes(`href="${E(l.url)}"`))}
  for(const m of I.media.items)assert.ok(html.includes(`listening/?clip=${m.galleryId}`));
  for(const id of ['israel-listen-in-hebrew','haifa-season','israel-hebrew-words','israel-read-in-hebrew'])assert.equal(html.split(`id="${id}"`).length,2,id);
 });
}
