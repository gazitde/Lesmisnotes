'use strict';
// One Day More, one voice at a time; On My Own, beside an empty light.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const page=(l,p)=>fs.readFileSync(`dist/${l}/${p}/index.html`,'utf8'),inside=(l,p,n)=>page(l,p).split(`data-piece="${n}"`)[1].split('</section></div>')[0];
for(const lang of ['he','en']){
 test(lang+': seven voices, each with a note and one of the three recordings',()=>{const s=inside(lang,'one-day-more','one-voice'),ids=[...s.matchAll(/id="ov-(\w+)" value="\w+"/g)].map(m=>m[1]);
  assert.deepEqual(ids,['enjolras','marius','cosette','eponine','valjean','javert','thenardiers','all']);for(const id of ids)assert.ok(s.includes(`ov-note is-${id}`),id);
  assert.deepEqual([...s.matchAll(/listening\/\?clip=([\w-]+)/g)].map(m=>m[1]),['HKRzlaQcfUI','wNNBrg4u9d0','6yRGaY4UU04']);
  const suited=[...s.matchAll(/data-voices="([^"]*)"/g)].flatMap(m=>m[1].split(' '));assert.deepEqual(suited.sort(),ids.slice(0,7).sort())});
 test(lang+': three performances of On My Own, each with its question, and the owner’s words after them',()=>{const s=inside(lang,'on-my-own','empty-light'),html=page(lang,'on-my-own');
  assert.deepEqual([...s.matchAll(/listening\/\?clip=([\w-]+)/g)].map(m=>m[1]),['Mea49KwLiMg','d4sPDLqMxDs','wCnn89ZJpeE']);assert.equal((s.match(/name="el-take"/g)||[]).length,3);assert.equal((s.match(/class="el-take /g)||[]).length,3);
  assert.ok(html.indexOf('data-piece="empty-light"')<html.indexOf('my-story-card'))});
}
