'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const C={window:{__PRERENDER_STATIC:true},URLSearchParams};for(const f of ['world-data','world'])vm.runInNewContext(fs.readFileSync(`dist/${f}.js`,'utf8'),C);
const W=C.window,D=W.WORLD_STAGES,site={window:{}};vm.runInNewContext(fs.readFileSync('dist/seo.js','utf8'),site);const origin=site.window.SITE_METADATA.origin;
test('every production has a place, a date, both languages and at least one source',()=>{
 const slugs=new Set();
 for(const c of D.cities){
  assert.match(c.s,/^[a-z0-9-]+$/);assert(!slugs.has(c.s),c.s);slugs.add(c.s);
  assert(Math.abs(c.la)<=90&&Math.abs(c.lo)<=180,c.s);assert(c.n.he&&c.n.en&&c.c.he&&c.c.en,c.s);
  for(const p of c.p){assert.match(p.f,/^\d{4}(-\d\d){0,2}$/,c.s);if(p.t)assert(p.t>=p.f.slice(0,p.t.length),c.s+' ends after it starts');assert(p.h.he&&p.h.en&&(typeof p.v==='string'?p.v:p.v.he&&p.v.en),c.s);assert(p.u.length,c.s+' source');for(const [u,n] of p.u){assert.match(u,/^https?:\/\//);assert(n)}}
 }
 assert(D.cities.length>=99);assert.match(D.checked,/^\d{4}-\d\d-\d\d$/);
});
test('a production without a known closing date is never shown as running, unless it is an open run',()=>{
 for(const c of D.cities)for(const p of c.p)if(!p.t&&!p.o&&p.f<D.checked)assert.notEqual(W.WorldStage.status({p:[p]}),'now',c.s+' '+p.f);
});
test('each city has a readable page in both languages, with its own title, address and picture',()=>{
 const titles=new Set();
 for(const c of D.cities)for(const lang of ['he','en']){
  const html=fs.readFileSync(`dist/${lang}/world/${c.s}/index.html`,'utf8'),title=html.match(/<title>([^<]*)/)[1];
  assert(!titles.has(title),title);titles.add(title);
  assert(html.includes(`id="world-city"`));for(const [u] of c.p[0].u)assert(html.includes('href="'+u.replace(/&/g,'&amp;')),c.s);
  if(origin){assert(html.includes(`rel="canonical" href="${origin}/${lang}/world/${c.s}/"`),c.s);assert(html.includes(`${origin}/assets/share/world/${c.s}.jpg`),c.s)}
  const jpg=fs.readFileSync(`dist/assets/share/world/${c.s}.jpg`);assert.equal(jpg.readUInt16BE(0),0xffd8);assert(jpg.length<200000);
 }
});
