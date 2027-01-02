const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const w=global.window=global.window||{};global.document=global.document||{};
for(const f of ['my-words','my-story','which-pairs','which-data','which','door-data','door-scene-data','door','door-scene'])require('../dist/'+f+'.js');
const page=p=>fs.readFileSync('public-dist/'+p+'/index.html','utf8');
const heb=/[֐-׿]/;
// Pages are built by `npm run build`; without a build only the data is checked.
const built=fs.existsSync('public-dist/he/door/index.html');
test('The maker’s story is there in both languages, without song lyrics or the lines of a social post',()=>{
 const plain=x=>JSON.stringify(x);assert.ok(plain(w.MyStory.text('he')).length>7000);assert.ok(plain(w.MyStory.text('en')).length>7000);
 const all=fs.readFileSync('dist/my-story.js','utf8');
 for(const gone of ['הולכת לאיבוד','איתו עד אור הבוקר','ביחד, בלעדיו','בתגובה הראשונה','בתגובות','פני האלוהים','first comment'])assert.ok(!all.includes(gone),gone);
 for(const kept of ['סבתא רינה','ג׳ואי','דקל'])assert.ok(all.includes(kept),kept);
 if(built){for(const l of ['he','en']){const s=page(l+'/my-story');assert.match(s,/Mea49KwLiMg/);assert.match(s,/\/assets\/share\/my-story\.png/);assert.match(page(l+'/home'),new RegExp(`/${l}/my-story/`));assert.match(page(l+'/on-my-own'),new RegExp(`/${l}/my-story/`))}}
});
test('Every two characters have a pair of their own, a page and a picture',()=>{
 const cast=(w.WhichCharacter.cast||[]).map(c=>c.id||c),P=w.WHICH_PAIRS;assert.equal(cast.length,10);let n=0;
 for(let i=0;i<cast.length;i++)for(let j=i;j<cast.length;j++){const k=[`${cast[i]}-${cast[j]}`,`${cast[j]}-${cast[i]}`].find(x=>P[x]);assert.ok(k,cast[i]+'+'+cast[j]);n++;
  const v=P[k];assert.equal(v.length,4);assert.ok(heb.test(v[0])&&heb.test(v[2])&&!heb.test(v[1]+v[3]));assert.ok(fs.existsSync(`dist/assets/share/which/${k}.jpg`),k);
  if(built)for(const l of ['he','en'])assert.ok(page(`${l}/which-character/${k}`).includes(`/assets/share/which/${k}.jpg`))}
 assert.equal(n,55);assert.equal(Object.keys(P).length,55);
});
test('The daily door: one visitor a night, four clues each, every one tied to a chapter that exists',()=>{
 const D=w.DOOR_PEOPLE,N=w.DOOR_NIGHTS,real=new Set();
 for(let p=1;p<=5;p++)for(const m of fs.readFileSync(`dist/reading/part-${p}.json`,'utf8').matchAll(/"p(\d)-b(\d+)-c(\d+)"/g))real.add(m.slice(1).join('.'));
 assert.ok(real.size>=365);
 for(const [id,x] of Object.entries(D)){assert.equal(x.c.length,4,id);for(const ref of [].concat(x.ref))assert.ok(real.has(ref),id+' '+ref);for(const [he,en] of [x.n,x.r,...x.c,x.w])assert.ok(heb.test(he)&&en&&!heb.test(en),id);
  x.c.forEach(c=>assert.ok(!c[0].includes(x.n[0])&&!c[1].includes(x.n[1]),id+' names itself'))}
 assert.equal(new Set(N.order).size,N.order.length);for(const id of [...N.order,...Object.values(N.special)])assert.ok(D[id.split(':')[0]],id);
 assert.equal(w.NightDoor.nightOf(new Date(2027,0,1)),1);assert.equal(w.NightDoor.nightOf(new Date(2027,1,26)),57);
 assert.equal(w.NightDoor.visitor(57),'hugo');assert.equal(w.NightDoor.visitor(156),'enjolras');assert.equal(w.NightDoor.visitor(157),'gavroche');
 for(let n=1;n<=400;n++){const s=w.NightDoor.suspects(n),v=w.NightDoor.visitor(n);assert.equal(s.length,6);assert.equal(new Set(s).size,6);assert.ok(s.includes(v));assert.deepEqual(s,w.NightDoor.suspects(n))}
});
test('The maker’s five short passages stand on their pages, in both languages',()=>{
 for(const id of ['reading','before','eponine','bishop','world']){assert.ok(heb.test(w.MyWords.words(id,'he',1)));assert.ok(!heb.test(w.MyWords.words(id,'en',1)))}
 if(built)for(const l of ['he','en'])for(const [p,id] of [['before','before'],['novel-journey','reading'],['world','world']]){const f=`public-dist/${l}/${p}/index.html`;if(!fs.existsSync(f))continue;const s=fs.readFileSync(f,'utf8');assert.ok(s.includes('my-words'),p);assert.ok(s.includes(w.MyWords.words(id,l,136).slice(0,40)),p)}
});
