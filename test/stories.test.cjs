'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const C={window:{__PRERENDER_STATIC:true}};vm.runInNewContext(fs.readFileSync('dist/stories.js','utf8'),C);const F=C.window.FieldNotes,D=F.data;
const chapters=new Set();const walk=o=>{if(Array.isArray(o))o.forEach(walk);else if(o&&typeof o==='object'){if(/^p\d-b\d+-c\d+$/.test(o.id||''))chapters.add(o.id);Object.values(o).forEach(walk)}};
for(let i=1;i<6;i++)walk(JSON.parse(fs.readFileSync(`dist/reading/part-${i}.json`,'utf8')));
const both=a=>assert(Array.isArray(a)&&a.length===2&&a.every(Boolean),JSON.stringify(a));
test('every chapter link points to a chapter that exists',()=>{
 assert.equal(chapters.size,365);
 for(const r of F.routes)for(const lang of ['he','en']){const links=[...F.page(r,{lang,spoiler:true}).body.matchAll(/focus=chapter%3A(p\d-b\d+-c\d+)/g)];if(r!=='paris-1980')assert(links.length>5,r);for(const [,id] of links)assert(chapters.has(id),r+' '+id)}
});
test('both languages are complete, and every listed source is a secure address',()=>{
 for(const m of D.MOVES){both(m.sa);both(m.sb);both(m.d)}for(const p of D.PRICES){both(p.a);both(p.w);both(p.d)}for(const w of D.WAGES){both(w.n);both(w.d)}for(const n of D.NAMES){assert(n.p[0]);both(n.m)}for(const w of D.WORDS)both(w[2]);for(const p of D.PEOPLE){both(p.n);both(p.v);both(p.d);p.r.forEach(i=>assert(D.SRC[i]))}for(const l of D.LEGENDS){both(l.c);both(l.d);assert(l.r.length);l.r.forEach(i=>assert(D.SRC[i]))}for(const [,items] of D.YEARS)for(const i of items)both(i.n||i.f||i.h);
 for(const s of Object.values(D.SRC))assert(/^https:\/\//.test(s[1]),s[1]);
 for(const r of F.routes)for(const lang of ['he','en'])assert(!/undefined|NaN/.test(F.page(r,{lang,spoiler:true}).body),r);
 for(const r of F.routes)assert(!/[\u0590-\u05FF]/.test(F.page(r,{lang:'en',spoiler:true}).body),r+' has Hebrew in the English page');
});
test('plot turns stay closed until the visitor opens them',()=>{
 for(const [r,words] of Object.entries({'paris-1980':['Suicide','Little Fall of Rain','Empty Chairs'],prices:['dowry in','ransom','Two front teeth'],names:['Taitbout'],timeline:['marry','Fantine dies','Madeleine','Javert dies']})){const shut=F.page(r,{lang:'en',spoiler:false}).body,open=F.page(r,{lang:'en',spoiler:true}).body;assert(shut.includes('data-action="enable-spoilers"'));assert(!open.includes('data-action="enable-spoilers"'));assert(open.length>shut.length);for(const w of words)assert(!shut.includes(w),r+': '+w)}
});
test('days of work follow the price and the wage',()=>{
 assert.equal(F.days(30,30),'One day’s work');assert.equal(F.days(2195,30),'73 days’ work');assert.equal(F.days(15,30),'50% of a day’s work');assert.match(F.days(11680000,30),/^About 1,067 years/);assert.equal(F.days(600,12,'he'),'50 ימי עבודה');
 const sums=D.PRICES.map(p=>p.q).join();assert.equal(sums,D.PRICES.map(p=>p.q).sort((a,b)=>a-b).join());
});
test('each page is published in both languages with its own card',()=>{
 for(const r of F.routes){for(const lang of ['he','en']){const html=fs.readFileSync(`dist/${lang}/${r}/index.html`,'utf8');assert(html.includes('/stories.js?v='));assert(html.includes('/stories.css?v='));assert(html.includes(`/assets/share/${r}.png`)||!html.includes('og:image'));assert(html.includes('content="index, follow'))}assert(fs.statSync(`dist/assets/share/${r}.png`).size>20000)}
 assert(!fs.readFileSync('dist/he/home/index.html','utf8').includes('/stories.js'));
});
