'use strict';
// The page before the show: an evening on a clock, five scenes and a seat to choose. Everything must be readable in the page itself.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const C={window:{}};vm.createContext(C);for(const f of ['research','extras'])vm.runInContext(fs.readFileSync(`dist/${f}.js`,'utf8'),C);
const {beforePractical:P,curtain,musical:M}=C.window.EXTRA_CONTENT;
const E=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
for(const lang of ['he','en']){const html=fs.readFileSync(`dist/${lang}/before/index.html`,'utf8'),he=lang==='he',part=n=>html.split(`data-piece="${n}"`)[1].split('</section></div>')[0];
 test(lang+': the running time, the interval, the age and the effects are in the page',()=>{const s=part('evening-clock');
  for(const id of ['runtime','effects','interval','age'])assert.equal(s.split(`class="fact-${id}"`).length,2,id);
  for(const f of P.quickFacts)assert.ok(s.includes(E(f.value[lang])),f.id);
  for(const c of P.visit.checklist)assert.ok(s.includes(E(c.text[lang])),c.id);
  assert.ok(s.includes(E(P.visit.homeward.body[lang])));assert.ok(s.includes(E(P.scope[lang])));
  for(const time of he?['18:45','19:30','22:20']:['6:45pm','7:30pm','10:20pm'])assert.ok(s.includes(time),time)});
 test(lang+': the interval gets a place among the songs and never an hour',()=>{const s=part('evening-clock').split('ec-moment is-break"')[1].split('ec-more')[0];assert.match(s,/One Day More/);assert.doesNotMatch(s,/\d:\d\d/);assert.equal(M.songentries.findIndex(x=>x.id===M.reference.intervalAfterId)+1,20)});
 test(lang+': five scenes, one of them open, in the words of the site',()=>{const s=part('five-scenes');assert.equal((s.match(/<details class="curtain-stop /g)||[]).length,5);assert.equal((s.match(/ open>/g)||[]).length,1);
  for(const x of curtain.before.stops)assert.ok(s.includes(`id="curtain-before-${x.id}"`));
  for(const c of curtain.before.stops[1].characterIntros)assert.ok(s.includes(E(c.body[lang])));assert.doesNotMatch(s,/mtishows/)});
 test(lang+': six seats, each with what the picture shows and the advice that belongs to it',()=>{const s=part('seat-view');assert.ok(html.includes('id="seat-advice"'));
  const seats=[...s.matchAll(/id="sv-(\w+)" value="\w+" data-seat-choice="([\w-]+)"/g)];assert.equal(seats.length,6);
  for(const c of P.seats.choices){assert.ok(seats.some(x=>x[2]===c.id));for(const k of ['label','consider','tradeoff','check'])assert.ok(s.includes(E(c[k][lang])),c.id+k)}
  for(const [,id] of seats)assert.equal((s.match(new RegExp(`data-for="[^"]*\\b${id}\\b[^"]*"`,'g'))||[]).length,2,id);
  assert.ok(s.includes(E(P.seats.accessCaution[lang]))&&s.includes(E(P.access.body[lang]))&&s.includes(P.access.contact.email));
  assert.ok(s.includes(he?'זה אולם מצויר':'This is a drawn theatre'),'It says that it is only a feeling')});
 test(lang+': the family part is whole, and the owner’s words open the page',()=>{const F=P.family;for(const x of [F.judgmentNote,F.editorialContentNote.body,...F.admissionRules.map(r=>r.text),...F.themeDetails.items.map(i=>i.body),...F.preparation.steps,...F.parentQuestions])assert.ok(html.includes(E(x[lang])));
  assert.ok(html.indexOf('my-words')<html.indexOf('data-piece="evening-clock"'));for(const id of ['before-practical','seat-advice','before-family'])assert.equal(html.split(`id="${id}"`).length,2,id)});
}
