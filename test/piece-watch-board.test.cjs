'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const W={window:{}};vm.runInNewContext(fs.readFileSync('dist/world-data.js','utf8'),W);const S=W.window.WORLD_STAGES;
const live=S.cities.flatMap(c=>c.p.map(p=>({c,p}))).filter(({p})=>p.o||p.f>S.checked||p.t&&(p.t+'-31').slice(0,10)>=S.checked);
for(const lang of ['he','en']){
 const html=fs.readFileSync(`dist/${lang}/watch/index.html`,'utf8');
 test(lang+': every production is a ticket in the page itself, with its city page, theatre and source',()=>{
  const tickets=html.match(/<li class="wb-ticket[\s\S]*?<\/li>/g);assert.equal(tickets.length,live.length);
  for(const {c,p} of live){const one=tickets.find(x=>x.includes(`data-id="${p.id}"`));assert.ok(one,p.id);assert.ok(one.includes(`href="/${lang}/world/${c.s}/"`));assert.match(one,/class="show-source" href="https:\/\//);assert.match(one,/class="show-when">[^<]+/);assert.doesNotMatch(one,/ hidden/);assert.doesNotMatch(one,/undefined|null/)}
 });
 test(lang+': Haifa stands first for Hebrew readers, without invented dates',()=>{
  const at=html.indexOf('data-id="haifa-2027"');assert.ok(at>0);if(lang==='he')assert.ok(at<html.indexOf('data-id="london-1985"'));
  assert.match(html.slice(at,at+900),lang==='he'?/המועדים עוד לא פורסמו/:/no dates yet/);
 });
 test(lang+': the old anchors and the search answer still have a place to land',()=>{
  for(const id of ['show-calendar-title','haifa-season','watch-london','watch-madrid','watch-north-america','watch-japan','watch-israel','watch-at-home','watch-choose-format','watch-completed-tours','watch-before-booking'])assert.equal(html.split(`id="${id}"`).length,2,id);
  assert.ok(html.includes('/pieces/watch-board.js?v=')&&html.includes('/pieces/watch-board.css?v=')&&html.includes('/world-data.js?v='));
 });
}
test('a link that leads to a newspaper does not promise tickets',()=>{
 const html=fs.readFileSync('dist/en/watch/index.html','utf8');for(const m of html.matchAll(/class="show-source" href="([^"]+)"[^>]*><span>([^<]+)/g))if(/ynet|mtishows|dailymemphian|elnuevodia/.test(m[1]))assert.equal(m[2],'Source',m[1]);
});
