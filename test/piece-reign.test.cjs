const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const C={console};C.window=C;vm.createContext(C);for(const f of ['research.js','extras.js','pieces.js','pieces/reign.js'])vm.runInContext(fs.readFileSync('dist/'+f,'utf8'),C);
const R={...C.RESEARCH,...C.EXTRA_CONTENT,sources:[...C.RESEARCH.sources,...C.EXTRA_CONTENT.extraSources]},H=R.history,esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;');
for(const lang of ['he','en']){const html=spoiler=>C.Pieces.reign.html({lang,route:'history',spoiler,R,url:p=>`/${lang}/${p}/`}),shut=html(false),open=html(true);
 test(`${lang}: all eight years keep their ids, links, full texts and sources`,()=>{
  for(const e of H.timeline){assert(open.includes(`id="history-${e.id}"`));assert(open.includes(`href="#history-${e.id}"`));assert(open.includes(`data-history-event="${e.id}"`));for(const part of [e.title,e.body,e.importance,e.storyConnection,...(e.context?[e.context.title,e.context.body]:[])])assert(open.includes(esc(part[lang])),e.id);
   for(const id of e.sourceIds)assert(open.includes(esc(R.sources.find(s=>s.id===id).url)),id)}
  assert.equal((shut.match(/data-history-jump=/g)||[]).length,8);assert.equal((shut.match(/class="rg-year /g)||[]).length,8)});
 test(`${lang}: what came after 1832 stays closed, in words and in pictures`,()=>{
  const e=H.timeline.find(x=>x.id==='1848');for(const part of [e.title,e.body,e.importance,e.storyConnection,e.context.title,e.context.body])assert(!shut.includes(esc(part[lang])));
  assert(!shut.includes('data-history-event="1848"'));assert(shut.includes('data-action="enable-spoilers"'));for(const words of lang==='he'?['הרפובליקה השנייה','ואז שוב קיסרות']:['The Second Republic','then an empire again']){assert(!shut.includes(words),words);assert(open.includes(words),words)}});
 test(`${lang}: the strip is drawn to scale`,()=>{for(const [,id,at] of shut.matchAll(/data-history-jump="(\d{4})"[^>]*--a:([\d.]+)%/g))assert.equal(+at,+((id-1789)/73*100).toFixed(2));assert.equal(1832-1789,43)})}
test('every picture of the strip exists and the files stay small',()=>{const size=f=>fs.statSync(f).size;assert(size('dist/pieces/reign.js')+size('dist/pieces/reign.css')<34000);
 for(const [u] of (fs.readFileSync('dist/pieces/reign.css','utf8')+C.Pieces.reign.html({lang:'en',spoiler:true,R,url:p=>p})).matchAll(/\/assets\/[\w./-]+\.webp/g))assert(fs.existsSync('dist'+u),u)});
