const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const C={console};C.window=C;vm.createContext(C);for(const f of ['research.js','extras.js','pieces.js','pieces/hugo-walk.js','pieces/hugo-ink.js'])vm.runInContext(fs.readFileSync('dist/'+f,'utf8'),C);
const R={...C.RESEARCH,...C.EXTRA_CONTENT,sources:[...C.RESEARCH.sources,...C.EXTRA_CONTENT.extraSources]},H=R.hugo,esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;');
for(const lang of ['he','en']){const ctx={lang,route:'hugo',spoiler:false,R,url:p=>`/${lang}/${p}/`},walk=C.Pieces['hugo-walk'].html(ctx),ink=C.Pieces['hugo-ink'].html(ctx);
 test(`${lang}: the seven dated stations are complete and keep their search targets and sources`,()=>{
  H.timeline.forEach((e,i)=>{assert(walk.includes(`data-hugo-date="${i}"`));assert(walk.includes(esc(e.title[lang])));assert(walk.includes(esc(e.body[lang])));for(const id of e.sourceIds)assert(walk.includes(esc(R.sources.find(s=>s.id===id).url)),id)});
  assert.equal((walk.match(/data-hugo-date=/g)||[]).length,7)});
 test(`${lang}: the wait is twelve years long and no year of it adds a page`,()=>{
  assert.equal((walk.match(/class="hw-tally"[\s\S]*?<\/div>/)[0].match(/<i /g)||[]).length,12);
  const track=walk.match(/hw-track">([\s\S]*?)<\/div>/)[1],waiting=[...track.matchAll(/class="is-wait"[^>]*>(\d{4})/g)].map(m=>+m[1]);
  assert.deepEqual(waiting,Array.from({length:11},(_,i)=>1849+i),'1849 to 1859, between the stop in February 1848 and the return in 1860');
  assert(H.sections.find(s=>s.id==='making').body[lang].includes(lang==='he'?'שתים־עשרה שנה':'twelve-year'))});
 test(`${lang}: every control has a name, and the picture is hidden from screen readers`,()=>{
  assert.match(walk,/<input type="range"[^>]*aria-label="[^"]+"[^>]*aria-valuetext="1845"/);assert.match(walk,/class="hw-scene" aria-hidden="true"/);assert.equal((walk.match(/data-step=/g)||[]).length,2);assert(!/[—!]/.test(walk.replace(/<[^>]*>/g,'').replace(/<!--.*?-->/g,'')),'plain punctuation')});
 test(`${lang}: three drawings with their descriptions, credits and the way to the stage`,()=>{
  for(const I of [R.hugoStageObject.image,...R.hugoStageObject.works.map(w=>w.image)]){assert(ink.includes(esc(I.alt[lang])));assert(ink.includes(esc(I.caption[lang])));assert(ink.includes(`href="${I.src}"`))}
  assert.equal((ink.match(/type="radio"/g)||[]).length,3);assert(ink.includes('focus=craft%3Ahugo-art-onstage'));assert(ink.includes('hugo-castle-with-angel-wall.webp'))})}
test('the scene stays small and every picture it asks for exists',()=>{
 const size=f=>fs.statSync(f).size;assert(size('dist/pieces/hugo-walk.js')+size('dist/pieces/hugo-walk.css')<32000);assert(size('dist/assets/hugo-castle-with-angel-wall.webp')<60000);
 for(const f of ['hugo-walk','hugo-ink'])for(const ext of ['js','css'])for(const [u] of fs.readFileSync(`dist/pieces/${f}.${ext}`,'utf8').matchAll(/\/assets\/[\w./-]+\.(?:webp|jpg)/g))assert(fs.existsSync('dist'+u),u)});
