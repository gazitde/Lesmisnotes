'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {MAIN,HELD}=require('./fixtures-search-queries.cjs');
const c={window:{},URLSearchParams};vm.createContext(c);
for(const f of ['research','extras','special-events-data','character-profiles-data','places-data','recipes-data','seo','search-data','search'])vm.runInContext(fs.readFileSync(`dist/${f}.js`,'utf8'),c);
const S=c.window.SiteSearch,D=c.window.SITE_SEARCH_DATA,index=S.buildIndex(),open=S.buildIndex(undefined,{spoiler:true});
const first=(q,lang,ix=index)=>S.search(ix,q,{lang,limit:3});
test('What people type leads to the right page first, in both languages',()=>{const missed=[];for(const {lang,q,re} of [...MAIN,...HELD]){const r=first(q,lang);if(!re.test(r.results[0]?.href||''))missed.push(`${lang} ${q} -> ${r.results[0]?.href}`)}assert.deepEqual(missed,[])});
test('Every answer and every section leads to a real page and a real place on it',()=>{
 for(const item of [...D.answers,...D.sections])for(const lang of ['he','en']){const u=new URL('/'+lang+item.to,'https://x.test'),file=`dist${u.pathname}index.html`;assert(fs.existsSync(file),file);if(!u.hash||item.s)continue;assert(fs.readFileSync(file,'utf8').includes(`id="${u.hash.slice(1)}"`),lang+item.to)}
});
test('Answers are complete in both languages and carry no long dashes',()=>{for(const a of D.answers){assert(a.k.length);for(const text of [...a.q,...a.a]){assert(text);assert(!/[—–]/.test(text),text)}assert(/[א-ת]/.test(a.q[0])&&/[א-ת]/.test(a.a[0])&&!/[א-ת]/.test(a.q[1]+a.a[1]))}});
test('Plot items on the background pages stay out of the index until spoilers are on',()=>{const hidden=D.sections.filter(s=>s.s);assert(hidden.length>5);const has=(ix,id)=>ix.some(d=>d.id==='section:'+id);for(const s of hidden){assert(!has(index,s.id));assert(has(open,s.id))}const text=JSON.stringify(index);for(const s of hidden)assert(!text.includes(s.b[1]))});
test('A corrected word is always declared, and nonsense finds nothing',()=>{for(const [q,lang,id] of [['ולגאן','he','character:valjean'],['jabert','en','character:javert'],['mariuss','en','character:marius']]){const r=first(q,lang);assert.equal(r.results[0].doc.id,id);if(q!=='mariuss'){assert(r.corrected);assert(S.resultsHTML(r,q,lang).includes('site-search-notice'))}}assert.equal(first('xyzqwk','en').total,0);assert.equal(first('giraffe','en').total,0)});
test('Search still works when the answers file did not arrive',()=>{const bare={window:{},URLSearchParams};vm.createContext(bare);for(const f of ['research','extras','seo','search'])vm.runInContext(fs.readFileSync(`dist/${f}.js`,'utf8'),bare);const s=bare.window.SiteSearch;assert.equal(s.search(s.buildIndex(),'Valjean',{lang:'en'}).results[0].doc.id,'character:valjean')});
test('Ordinary pages do not load the answers file',()=>{for(const r of ['home','before','names'])assert(!fs.readFileSync(`dist/en/${r}/index.html`,'utf8').includes('search-data.js'))});
test('The click handler accepts every address search can offer',()=>{const source=fs.readFileSync('dist/app.js','utf8'),re=eval(source.match(/const match=(\/\^\\\/\(he\|en\).*?\/)\.exec\(href\)/)[1]);for(const d of open)for(const lang of ['he','en'])assert(re.test(S.hrefFor(d,lang)),S.hrefFor(d,lang));assert(!re.test('https://evil.test/he/home/'));assert(!re.test('/he/home/?q=free text'))});
