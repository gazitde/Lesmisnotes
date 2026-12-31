'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const C={window:{__PRERENDER_STATIC:true}};vm.runInNewContext(fs.readFileSync('dist/which.js','utf8'),C);const W=C.window.WhichCharacter;
test('every character can come out, and none dominates',()=>{
 const n=Object.fromEntries(W.cast.map(c=>[c,0]));let seed=7;const r=()=>(seed=(seed*48271)%2147483647)/2147483647;const N=60000;
 for(let i=0;i<N;i++)n[W.winner(W.questions.map(q=>Math.floor(r()*q.a.length)))]++;
 for(const c of W.cast)assert(n[c]/N>.03&&n[c]/N<.2,c+' '+(n[c]/N).toFixed(3));
});
test('questions and results are complete in both languages and score only known characters',()=>{
 for(const q of W.questions){assert(q.q.every(Boolean));assert(q.a.length>=4&&q.a.length<=6);for(const [he,en,p] of q.a){assert(he&&en);for(const k of Object.keys(p))assert(W.cast.includes(k),k)}}
 for(const c of W.cast){const w=W.names[c];assert(w.n.every(Boolean)&&w.x.every(Boolean));assert(W.cast.includes(w.w)&&W.cast.includes(w.v))}
});
test('each result has its own shareable page and picture, kept out of the search index',()=>{
 for(const c of W.cast)for(const lang of ['he','en']){const html=fs.readFileSync(`dist/${lang}/which-character/${c}/index.html`,'utf8');assert(html.includes(`data-result="${c}"`));assert(html.includes(`/assets/share/which/${c}.jpg`)||!html.includes('og:image'));assert(html.includes('content="noindex, follow"'));assert.equal(fs.readFileSync(`dist/assets/share/which/${c}.jpg`).readUInt16BE(0),0xffd8)}
});
